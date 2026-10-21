#!/usr/bin/env python3
"""Audit every quoted Latin form in the Latin course against the Clementine text.

The only authority used here is the eBible latVUC USFM (public domain), parsed
verse by verse. The derived latin-clementine.json index is deliberately NOT used:
it only contains forms that were linked to a lemma and cannot prove a word is
absent from scripture.

Step 1: `npx tsx scripts/dump-latin-lessons.ts /tmp/latin-lessons.json`
Step 2: `python3 scripts/audit-latin-forms.py`

Outputs /tmp/latin-fidelity.json (machine readable) and a console summary.
The summary includes an injection test: 200 passing quotations lose one interior
word, and the audit must stop calling every one of them contiguous.
"""
from __future__ import annotations

import json
import re
import sys
import unicodedata
import zipfile
from pathlib import Path

ZIP = Path("/tmp/latVUC_usfm.zip")
EXTRACT = Path("/tmp/latvuc")
LESSONS = Path("/tmp/latin-lessons.json")
OUT = Path("/tmp/latin-fidelity.json")

# Same book map as scripts/build-latin-lexicon.py so passage names line up.
BOOKS = {
    "GEN": "Genesis", "EXO": "Exodus", "LEV": "Leviticus", "NUM": "Numbers", "DEU": "Deuteronomy",
    "JOS": "Joshua", "JDG": "Judges", "RUT": "Ruth", "1SA": "1 Samuel", "2SA": "2 Samuel",
    "1KI": "1 Kings", "2KI": "2 Kings", "1CH": "1 Chronicles", "2CH": "2 Chronicles",
    "EZR": "Ezra", "NEH": "Nehemiah", "EST": "Esther", "JOB": "Job", "PSA": "Psalms",
    "PRO": "Proverbs", "ECC": "Ecclesiastes", "SNG": "Song of Songs", "ISA": "Isaiah",
    "JER": "Jeremiah", "LAM": "Lamentations", "EZK": "Ezekiel", "DAN": "Daniel",
    "HOS": "Hosea", "JOL": "Joel", "AMO": "Amos", "OBA": "Obadiah", "JON": "Jonah",
    "MIC": "Micah", "NAM": "Nahum", "HAB": "Habakkuk", "ZEP": "Zephaniah", "HAG": "Haggai",
    "ZEC": "Zechariah", "MAL": "Malachi", "TOB": "Tobit", "JDT": "Judith", "WIS": "Wisdom",
    "SIR": "Sirach", "BAR": "Baruch", "1MA": "1 Maccabees", "2MA": "2 Maccabees",
    "MAT": "Matthew", "MRK": "Mark", "LUK": "Luke", "JHN": "John", "ACT": "Acts",
    "ROM": "Romans", "1CO": "1 Corinthians", "2CO": "2 Corinthians", "GAL": "Galatians",
    "EPH": "Ephesians", "PHP": "Philippians", "COL": "Colossians",
    "1TH": "1 Thessalonians", "2TH": "2 Thessalonians", "1TI": "1 Timothy", "2TI": "2 Timothy",
    "TIT": "Titus", "PHM": "Philemon", "HEB": "Hebrews", "JAS": "James",
    "1PE": "1 Peter", "2PE": "2 Peter", "1JN": "1 John", "2JN": "2 John", "3JN": "3 John",
    "JUD": "Jude", "REV": "Revelation",
}

BOOK_ALIASES = {
    "psalm": "Psalms", "psalms": "Psalms", "ps": "Psalms",
    "song of songs": "Song of Songs", "canticles": "Song of Songs",
    "sirach": "Sirach", "ecclesiasticus": "Sirach",
    "revelation": "Revelation", "apocalypse": "Revelation",
    "1 john": "1 John", "2 john": "2 John", "3 john": "3 John",
    "1 peter": "1 Peter", "2 peter": "2 Peter",
    "1 corinthians": "1 Corinthians", "2 corinthians": "2 Corinthians",
    "1 thessalonians": "1 Thessalonians", "2 thessalonians": "2 Thessalonians",
    "1 timothy": "1 Timothy", "2 timothy": "2 Timothy",
    "1 kings": "1 Kings", "2 kings": "2 Kings",
    "1 samuel": "1 Samuel", "2 samuel": "2 Samuel",
    "1 chronicles": "1 Chronicles", "2 chronicles": "2 Chronicles",
    "1 maccabees": "1 Maccabees", "2 maccabees": "2 Maccabees",
}

TOKEN_RE = re.compile(r"[A-Za-z\u00c0-\u00ff\u0152\u0153]+")


def norm(token: str) -> str:
    """Lowercase, fold ae/oe ligatures. j/i and u/v stay distinct on purpose."""
    text = token.lower().replace("\u00e6", "ae").replace("\u0153", "oe")
    text = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in text if unicodedata.category(ch) != "Mn")


def tokens(text: str) -> list[str]:
    return [norm(match.group(0)) for match in TOKEN_RE.finditer(text)]


def parse_corpus() -> dict[tuple[str, int, int], list[str]]:
    """Return {(book, chapter, verse): [normalized tokens]} for all 73 books."""
    footnote = re.compile(r"\\f\b.*?\\f\*", re.S)
    marker = re.compile(r"\\[a-z0-9]+\*?")
    verses: dict[tuple[str, int, int], list[str]] = {}
    files: list[tuple[str, str]] = []
    if EXTRACT.exists() and len(list(EXTRACT.glob("*.usfm"))) == 73:
        files = [(path.name, path.read_text(encoding="utf-8", errors="replace")) for path in sorted(EXTRACT.glob("*.usfm"))]
    else:
        with zipfile.ZipFile(ZIP) as archive:
            for name in sorted(n for n in archive.namelist() if n.endswith(".usfm")):
                files.append((name, archive.read(name).decode("utf-8", "replace")))
    for name, raw in files:
        match = re.search(r"\\id\s+([A-Z0-9]+)", raw)
        code = match.group(1) if match else ""
        book = BOOKS.get(code, code)
        raw = footnote.sub(" ", raw)
        chapter = 0
        verse = 0
        parts: list[str] = []

        def flush() -> None:
            if chapter and verse and parts:
                joined = " ".join(parts).replace("[", " ").replace("]", " ")
                key = (book, chapter, verse)
                verses[key] = verses.get(key, []) + tokens(joined)

        for line in raw.splitlines():
            chapter_match = re.match(r"\\c\s+(\d+)", line)
            if chapter_match:
                flush()
                parts = []
                chapter = int(chapter_match.group(1))
                verse = 0
                continue
            verse_match = re.match(r"\\v\s+(\d+)\s*(.*)", line)
            if verse_match:
                flush()
                parts = [verse_match.group(2)]
                verse = int(verse_match.group(1))
                continue
            if not chapter or not verse:
                continue
            if line.startswith("\\"):
                stripped = marker.sub(" ", line).strip()
                if stripped:
                    parts.append(stripped)
            elif line.strip():
                parts.append(line)
        flush()
    return verses


def chapter_index(verses: dict[tuple[str, int, int], list[str]]) -> dict[tuple[str, int], list[str]]:
    chapters: dict[tuple[str, int], list[str]] = {}
    for (book, chapter, verse), toks in sorted(verses.items()):
        chapters.setdefault((book, chapter), []).extend(toks)
    return chapters


def book_of(name: str) -> str:
    key = name.strip().lower()
    if key in BOOK_ALIASES:
        return BOOK_ALIASES[key]
    for alias, canon in BOOK_ALIASES.items():
        if key == alias:
            return canon
    return name.strip()


def strip_parentheticals(reference: str) -> str:
    # Parentheticals carry English numbering or Vulgate hints; the leading
    # number is always the Clementine one this corpus uses.
    return re.sub(r"\([^)]*\)", "", reference).strip()


def parse_reference(reference: str):
    """Yield (book, chapter, [verses] or None for whole chapter)."""
    text = strip_parentheticals(reference)
    for part in [p.strip() for p in text.split(";") if p.strip()]:
        match = re.match(r"^((?:[1-3]\s*)?[A-Za-z][A-Za-z ]*?)\s+(.+)$", part)
        if not match:
            continue
        book = book_of(match.group(1))
        rest = match.group(2).strip()
        if ":" in rest:
            chapter_text, spec = rest.split(":", 1)
            if not chapter_text.strip().isdigit():
                continue
            chapter = int(chapter_text)
            numbers: list[int] = []
            for chunk in spec.split(","):
                chunk = chunk.strip()
                if not chunk:
                    continue
                span = re.split(r"[\u2013\u2014-]", chunk)
                if len(span) == 2 and span[0].strip().isdigit() and span[1].strip().isdigit():
                    start, end = int(span[0]), int(span[1])
                    numbers.extend(range(start, end + 1))
                elif chunk.isdigit():
                    numbers.append(int(chunk))
            if numbers:
                yield book, chapter, numbers
        else:
            # "Psalms 22, 50, 129" lists whole chapters.
            for chunk in rest.split(","):
                chunk = chunk.strip()
                if chunk.isdigit():
                    yield book, int(chunk), None


def units_for_reference(
    reference: str,
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    citation_gaps: set[tuple[str, int, int]] | None = None,
) -> list[tuple[str, list[str]]]:
    """The verse runs a citation points at, in corpus order."""
    units: list[tuple[str, list[str]]] = []
    for book, chapter, numbers in parse_reference(reference):
        if numbers is None:
            key = (book, chapter)
            if key in chapters:
                units.append((f"{book} {chapter}", chapters[key]))
            continue
        run: list[str] = []
        for number in numbers:
            if (book, chapter, number) not in verses:
                if citation_gaps is not None:
                    citation_gaps.add((book, chapter, number))
                continue
            run.extend(verses[(book, chapter, number)])
        if run:
            label = f"{book} {chapter}:{numbers[0]}" + (f"-{numbers[-1]}" if len(numbers) > 1 else "")
            units.append((label, run))
    return units


def contiguous(haystack: list[str], needle: list[str]) -> int | None:
    if not needle:
        return None
    width = len(needle)
    for start in range(len(haystack) - width + 1):
        if haystack[start : start + width] == needle:
            return start
    return None


def subsequence_gaps(haystack: list[str], needle: list[str]) -> tuple[bool, list[str]]:
    """Greedy in-order match; returns (matched_all, verse words skipped inside the match)."""
    index = 0
    gaps: list[str] = []
    for token in haystack:
        if index >= len(needle):
            break
        if token == needle[index]:
            index += 1
        elif index > 0:
            gaps.append(token)
        # words skipped before the first lesson word are not interior drops
    return index == len(needle), gaps


def injection_test(
    lines: list[dict],
    verses: dict[tuple[str, int, int], list[str]],
    chapters: dict[tuple[str, int], list[str]],
    samples: int = 200,
) -> dict:
    """Delete one interior word from passing forms; every mutant must fail.

    Without this, a matcher that returned "contiguous" for everything would make
    the audit green and worthless. The mutation is on the raw form so it behaves
    like a real editing mistake, and the check is the same contiguous() call the
    audit uses.
    """
    eligible = [line for line in lines if len(tokens(line["form"])) >= 3]
    step = max(1, len(eligible) // samples)
    picked: list[dict] = []
    for index in range(0, len(eligible), step):
        line = eligible[index]
        units = units_for_reference(line["reference"], verses, chapters)
        needle = tokens(line["form"])
        if any(contiguous(unit, needle) is not None for _, unit in units):
            picked.append(line)
        if len(picked) >= samples:
            break

    missed: list[str] = []
    for index, line in enumerate(picked):
        words = line["form"].split()
        remove = 1 + ((index * 7 + 3) % (len(words) - 2))
        mutant = " ".join(word for position, word in enumerate(words) if position != remove)
        units = units_for_reference(line["reference"], verses, chapters)
        needle = tokens(mutant)
        if any(contiguous(unit, needle) is not None for _, unit in units):
            missed.append(f"{line.get('slug', '?')}: {mutant}")
    return {"checked": len(picked), "missed": missed}


def main() -> None:
    if not LESSONS.exists():
        sys.exit("run: npx tsx scripts/dump-latin-lessons.ts /tmp/latin-lessons.json")
    data = json.loads(LESSONS.read_text())
    verses = parse_corpus()
    chapters = chapter_index(verses)
    print(f"corpus verses={len(verses)} books={len({k[0] for k in verses})}")

    # whole-corpus lookup for deliberate cross-references
    all_units: list[tuple[tuple[str, int, int], list[str]]] = list(verses.items())

    results = []
    counts = {
        "total": 0,
        "contiguous": 0,
        "noncontiguous": 0,
        "outside": 0,
        "outside_exact_elsewhere": 0,
        "outside_absent_everywhere": 0,
        "no_tokens": 0,
        "unresolved_reference": 0,
    }
    citation_gaps: set[tuple[str, int, int]] = set()
    for line in data["lines"]:
        counts["total"] += 1
        form = line["form"]
        needle = tokens(form)
        if not needle:
            counts["no_tokens"] += 1
            results.append({**line, "status": "no-tokens"})
            continue
        units = units_for_reference(line["reference"], verses, chapters, citation_gaps)
        if not units:
            counts["unresolved_reference"] += 1
            results.append({**line, "status": "unresolved-reference", "needle": needle})
            continue

        found = None
        for label, unit in units:
            position = contiguous(unit, needle)
            if position is not None:
                found = (label, position, unit)
                break
        if found is not None:
            counts["contiguous"] += 1
            results.append({**line, "status": "contiguous", "unit": found[0], "offset": found[1]})
            continue

        # diagnostics: try in-order subsequence on each unit to spot dropped words
        best = None
        for label, unit in units:
            ok, gaps = subsequence_gaps(unit, needle)
            if ok:
                score = len(gaps)
                if best is None or score < best[2]:
                    best = (label, gaps, score)
        if best is not None:
            counts["noncontiguous"] += 1
            results.append({
                **line,
                "status": "noncontiguous",
                "needle": needle,
                "unit": best[0],
                "dropped": best[1],
            })
            continue

        counts["outside"] += 1
        # is the phrase an exact quotation found elsewhere in scripture?
        elsewhere = None
        for key, unit in all_units:
            if contiguous(unit, needle) is not None:
                elsewhere = key
                break
        if elsewhere is not None:
            counts["outside_exact_elsewhere"] += 1
        else:
            counts["outside_absent_everywhere"] += 1
        missing = []
        available = {token for _, unit in units for token in unit}
        for token in needle:
            if token not in available and token not in missing:
                missing.append(token)
        results.append({
            **line,
            "status": "outside-passage",
            "needle": needle,
            "missing": missing,
            "elsewhere": list(elsewhere) if elsewhere else None,
        })

    injection = injection_test(data["lines"], verses, chapters)
    payload = {
        "counts": counts,
        "citation_gaps": sorted(citation_gaps),
        "injection": injection,
        "results": results,
    }
    OUT.write_text(json.dumps(payload, ensure_ascii=False, indent=1))
    print(json.dumps({**counts, "citation_gaps": payload["citation_gaps"], "injection": injection}, indent=2))
    print(f"wrote {OUT}")


if __name__ == "__main__":
    main()
