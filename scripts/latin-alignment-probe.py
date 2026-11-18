#!/usr/bin/env python3
"""Probe the alignment bridge: can a verse's Latin lemma be tied to a Strong's number?

Read-only. It downloads one book's Greek tokens through the project's public REST
API, pairs each verse with the Vulgate verse text, lemmatises the Latin through
the committed index, and reports how often a Latin lemma's co-occurrence with a
Strong's number is unambiguous.

It never writes to the database. The whole point is to find out whether the
verse-scoped co-occurrence signal is strong enough to be shown as an alignment,
or whether it is noise that would be presented as authority.

    python3 scripts/latin-alignment-probe.py --book John
"""

from __future__ import annotations

import argparse
import json
import re
import unicodedata
import urllib.parse
import urllib.request
import zipfile
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
LEMMAS = ROOT / "lib" / "data" / "latin-lemmas.json"
VULGATE = Path("/tmp/latVUC_usfm.zip")

BOOK_CODES = {"John": "JHN", "Genesis": "GEN", "Matthew": "MAT", "Romans": "ROM"}


def env() -> tuple[str, str]:
    values: dict[str, str] = {}
    for line in (ROOT / ".env.local").read_text().splitlines():
        match = re.match(r"^([A-Z0-9_]+)=(.*)$", line.strip())
        if match:
            values[match.group(1)] = match.group(2).strip().strip('"')
    url = values["NEXT_PUBLIC_SUPABASE_URL"].rstrip("/")
    key = values.get("NEXT_PUBLIC_SUPABASE_ANON_KEY") or values["NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY"]
    return url, key


def rest(url: str, key: str, path: str, params: dict[str, str]) -> list[dict]:
    out: list[dict] = []
    while True:
        query = urllib.parse.urlencode(params)
        request = urllib.request.Request(
            f"{url}/rest/v1/{path}?{query}",
            headers={"apikey": key, "Authorization": f"Bearer {key}"},
        )
        page = json.loads(urllib.request.urlopen(request, timeout=60).read())
        out.extend(page)
        if len(page) < int(params.get("limit", "1000")):
            return out
        params = {**params, "offset": str(len(out))}


def strongs_verses(book: str) -> dict[tuple[int, int], set[str]]:
    url, key = env()
    hebrew = book == "Genesis"
    rows = rest(
        url,
        key,
        "hebrew_occurrences" if hebrew else "greek_occurrences",
        {
            # Hebrew occurrences carry the word id; the number lives on hebrew_words.
            "select": "chapter,verse,hebrew_words(strongs_number)"
            if hebrew
            else "chapter,verse,strongs_number",
            "book": f"eq.{book}",
            "limit": "1000",
            "order": "chapter,verse",
        },
    )
    verses: dict[tuple[int, int], set[str]] = defaultdict(set)
    for row in rows:
        if hebrew:
            joined = row.get("hebrew_words") or {}
            number = joined.get("strongs_number") if isinstance(joined, dict) else None
        else:
            number = row.get("strongs_number")
        if not number:
            continue
        verses[(row["chapter"], row["verse"])].add(number)
    return verses


def fold(value: str) -> str:
    text = value.lower().replace("æ", "ae").replace("œ", "oe").replace("j", "i")
    text = unicodedata.normalize("NFD", text)
    return re.sub(r"[^a-z]", "", "".join(c for c in text if unicodedata.category(c) != "Mn"))


def vulgate(book: str) -> dict[tuple[int, int], list[str]]:
    code = BOOK_CODES[book]
    with zipfile.ZipFile(VULGATE) as archive:
        name = next(n for n in archive.namelist() if n.endswith(f"-{code}latVUC.usfm"))
        raw = archive.read(name).decode("utf-8", "replace")
    raw = re.sub(r"\\f .*?\\f\*", " ", raw, flags=re.S)
    verses: dict[tuple[int, int], list[str]] = {}
    chapter = 0
    for line in raw.splitlines():
        match = re.match(r"\\c\s+(\d+)", line)
        if match:
            chapter = int(match.group(1))
            continue
        match = re.match(r"\\v\s+(\d+)\s*(.*)", line)
        if not match or not chapter:
            continue
        body = re.sub(r"\\[a-z0-9]+\*? ?", " ", match.group(2))
        body = re.sub(r"[\[\]]", " ", body)
        verses[(chapter, int(match.group(1)))] = re.findall(r"[A-Za-zÀ-ÿÆæŒœ]+", body)
    return verses


def lemma_verses(book: str, tokens: dict[tuple[int, int], list[str]]) -> tuple[dict[tuple[int, int], set[str]], list[str]]:
    data = json.loads(LEMMAS.read_text())
    forms = data["forms"]
    vias = data["vias"]
    out: dict[tuple[int, int], set[str]] = {}
    flat: list[str] = []
    for key, words in tokens.items():
        lemmas: set[str] = set()
        for word in words:
            rows = forms.get(fold(word))
            if not rows:
                continue
            # Only readings the dictionary matched head-on: prefix-stripped and
            # syncopated readings are inferences and would inflate co-occurrence.
            direct = [row for row in rows if vias[row[2]] == "direct"]
            if direct:
                lemmas.add(data["lemmas"][direct[0][0]]["h"])
                flat.append(data["lemmas"][direct[0][0]]["h"])
        out[key] = lemmas
    return out, flat


def glosses(language: str, numbers: list[str]) -> dict[str, str]:
    url, key = env()
    table = "greek_words" if language == "greek" else "hebrew_words"
    rows = rest(
        url,
        key,
        table,
        {
            "select": "strongs_number,definition",
            "strongs_number": "in.(" + ",".join(f'"{n}"' for n in numbers) + ")",
            "limit": "1000",
        },
    )
    return {row["strongs_number"]: row["definition"] for row in rows}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--book", default="John")
    parser.add_argument("--min-support", type=int, default=8)
    parser.add_argument("--top", type=int, default=60)
    args = parser.parse_args()

    book = args.book
    latin, flat = lemma_verses(book, vulgate(book))
    greek = strongs_verses(book)
    shared = [key for key in latin if key in greek]

    lemma_count: Counter[str] = Counter()
    pair_count: Counter[tuple[str, str]] = Counter()
    strongs_count: Counter[str] = Counter()
    for key in shared:
        for lemma in latin[key]:
            lemma_count[lemma] += 1
        for number in greek[key]:
            strongs_count[number] += 1
        for lemma in latin[key]:
            for number in greek[key]:
                pair_count[(lemma, number)] += 1

    total = len(shared)
    candidates = []
    for lemma, support in lemma_count.items():
        if support < args.min_support:
            continue
        scored = []
        for (left, number), together in pair_count.items():
            if left != lemma:
                continue
            coverage = together / support          # P(G | L): does the Latin word predict this number?
            exclusivity = together / strongs_count[number]  # P(L | G): does the number predict this word?
            base = strongs_count[number] / total   # how common the number is anyway
            lift = coverage / base if base else 0.0
            # A number in nine verses out of ten "predicts" nothing; require the
            # pairing to be at least twice as likely as the number's base rate.
            if coverage < 0.35 or exclusivity < 0.3 or lift < 2.0:
                continue
            scored.append({
                "number": number,
                "coverage": coverage,
                "exclusivity": exclusivity,
                "lift": lift,
                "together": together,
            })
        if not scored:
            continue
        scored.sort(key=lambda row: -min(row["coverage"], row["exclusivity"]))
        best = scored[0]
        candidates.append({
            "lemma": lemma,
            "support": support,
            "best": best["number"],
            "coverage": round(best["coverage"], 3),
            "exclusivity": round(best["exclusivity"], 3),
            "lift": round(best["lift"], 2),
            "together": best["together"],
            "rivals": len(scored) - 1,
        })

    candidates.sort(key=lambda row: (-min(row["coverage"], row["exclusivity"]), -row["support"]))
    unique = [row for row in candidates if row["rivals"] == 0]
    ambiguous = [row for row in candidates if row["rivals"] > 0]
    top = candidates[: args.top]

    mapped = {row["lemma"] for row in unique}
    token_total = len(flat)
    token_mapped = sum(1 for lemma in flat if lemma in mapped)
    lemma_hits = sum(1 for lemma in lemma_count if lemma in mapped)

    numbers = sorted({row["best"] for row in top})
    greek_gloss = glosses("greek" if book != "Genesis" else "hebrew", numbers)
    data = json.loads(LEMMAS.read_text())
    latin_gloss = {row["h"]: row["g"] for row in data["lemmas"]}

    print(f"book {book}: {len(shared)} verses with both sides, {len(lemma_count)} distinct Latin lemmas")
    print(f"lemmas with support >= {args.min_support}: {len(candidates)}")
    print(f"one-to-one candidates (no rival above the thresholds): {len(unique)}")
    print(f"ambiguous (a rival also clears the thresholds): {len(ambiguous)}")
    print(f"lemmas that would carry an alignment: {lemma_hits} of {len(lemma_count)} "
          f"({lemma_hits / max(1, len(lemma_count)):.1%} of lemma types)")
    print(f"tokens that would carry an alignment: {token_mapped} of {token_total} "
          f"({token_mapped / max(1, token_total):.1%} of running words)")
    print()
    print(f"{'latin lemma':38} {'sup':>4} {'strongs':8} {'cover':>6} {'excl':>6} {'lift':>5} {'rival':>5}")
    for row in top:
        print(f"{row['lemma'][:38]:38} {row['support']:4} {row['best']:8} "
              f"{row['coverage']:6.2f} {row['exclusivity']:6.2f} {row['lift']:5.1f} {row['rivals']:5}")
        print(f"    la: {latin_gloss.get(row['lemma'], '')[:110]}")
        print(f"    gr: {(greek_gloss.get(row['best']) or '')[:110]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
