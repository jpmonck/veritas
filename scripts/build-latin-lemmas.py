#!/usr/bin/env python3
"""Build `lib/data/latin-lemmas.json`: a lemma and gloss for every Latin form
the Clementine Vulgate uses.

Source of the morphology and the glosses: William Whitaker's WORDS, a Latin
dictionary (Col. William A. Whitaker, 1936-2010). Its own LICENCE.txt grants
"permission ... freely given for any and all use of program and data" and asks
only to be told when the work is passed on. The data files are fetched from the
project's maintained mirror at a pinned commit; nothing here is generated,
paraphrased, or model-written. The gloss printed for a form is the `mean` field
of the dictionary entry the inflection resolves to, cut at its first sense.

Usage:
    python3 scripts/build-latin-lemmas.py            # fetch data if needed, build
    python3 scripts/build-latin-lemmas.py --measure  # only report coverage

The output is committed so the app never fetches anything at runtime.
"""

from __future__ import annotations

import json
import os
import re
import sys
import unicodedata
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(os.environ.get("WHITAKERS_CACHE", "/tmp/whitakers-words"))
OUT = ROOT / "lib" / "data" / "latin-lemmas.json"
LEXICON = ROOT / "lib" / "data" / "latin-clementine.json"

PIN = "fb7fb6f04c0c05b68d496a521d8c32abe823e57b"
BASE = f"https://raw.githubusercontent.com/mk270/whitakers-words/{PIN}/"
FILES = ("DICTLINE.GEN", "INFLECTS.LAT", "ADDONS.LAT", "LICENCE.txt")

VULGATE_URL = "https://ebible.org/Scriptures/latVUC_usfm.zip"
VULGATE_CACHE = Path("/tmp/latVUC_usfm.zip")

BOOKS = {
    "GEN": "Genesis", "EXO": "Exodus", "LEV": "Leviticus", "NUM": "Numbers",
    "DEU": "Deuteronomy", "JOS": "Joshua", "JDG": "Judges", "RUT": "Ruth",
    "1SA": "1 Samuel", "2SA": "2 Samuel", "1KI": "1 Kings", "2KI": "2 Kings",
    "1CH": "1 Chronicles", "2CH": "2 Chronicles", "EZR": "Ezra", "NEH": "Nehemiah",
    "EST": "Esther", "JOB": "Job", "PSA": "Psalms", "PRO": "Proverbs",
    "ECC": "Ecclesiastes", "SNG": "Song of Songs", "ISA": "Isaiah", "JER": "Jeremiah",
    "LAM": "Lamentations", "EZK": "Ezekiel", "DAN": "Daniel", "HOS": "Hosea",
    "JOL": "Joel", "AMO": "Amos", "OBA": "Obadiah", "JON": "Jonah", "MIC": "Micah",
    "NAM": "Nahum", "HAB": "Habakkuk", "ZEP": "Zephaniah", "HAG": "Haggai",
    "ZEC": "Zechariah", "MAL": "Malachi", "TOB": "Tobit", "JDT": "Judith",
    "WIS": "Wisdom", "SIR": "Sirach", "BAR": "Baruch", "1MA": "1 Maccabees",
    "2MA": "2 Maccabees", "MAT": "Matthew", "MRK": "Mark", "LUK": "Luke",
    "JHN": "John", "ACT": "Acts", "ROM": "Romans", "1CO": "1 Corinthians",
    "2CO": "2 Corinthians", "GAL": "Galatians", "EPH": "Ephesians",
    "PHP": "Philippians", "COL": "Colossians", "1TH": "1 Thessalonians",
    "2TH": "2 Thessalonians", "1TI": "1 Timothy", "2TI": "2 Timothy",
    "TIT": "Titus", "PHM": "Philemon", "HEB": "Hebrews", "JAS": "James",
    "1PE": "1 Peter", "2PE": "2 Peter", "1JN": "1 John", "2JN": "2 John",
    "3JN": "3 John", "JUD": "Jude", "REV": "Revelation",
}


# ------------------------------------------------------------------ folding ---

def fold(value: str) -> str:
    """The same fold `latinKey()` in lib/services/latin-lexicon.ts applies."""
    text = value.lower().replace("æ", "ae").replace("œ", "oe").replace("j", "i")
    text = unicodedata.normalize("NFD", text)
    return re.sub(r"[^a-z]", "", "".join(c for c in text if unicodedata.category(c) != "Mn"))


def norm(value: str) -> str:
    """Whitaker's own equivalence: i/j and u/v are the same letter."""
    return fold(value).replace("v", "u")


# ---------------------------------------------------------------- dictionary ---

def fetch() -> None:
    CACHE.mkdir(parents=True, exist_ok=True)
    for name in FILES:
        target = CACHE / name
        if target.exists() and target.stat().st_size > 0:
            continue
        with urllib.request.urlopen(BASE + name) as response:
            target.write_bytes(response.read())
        print(f"fetched {name}")


def parse_dictline(path: Path) -> list[dict]:
    entries = []
    with path.open(encoding="latin-1") as handle:
        for line in handle:
            line = line.rstrip("\n")
            if not line.strip() or line.startswith("--"):
                continue
            stems = [line[i * 19:(i + 1) * 19].strip() for i in range(4)]
            pos = line[76:83].strip()
            if not pos:
                continue
            decl = line[83:84].strip() or "0"
            var = line[85:86].strip() or "0"
            tail = line[87:100].strip()
            gender = ""
            kind = tail
            if pos == "N":
                gender = tail[:1]
                kind = tail[1:].strip() or "T"
            entries.append({
                "stems": stems,
                "pos": pos,
                "decl": decl,
                "var": var,
                "gender": gender,
                "kind": kind,
                "freq": line[106:107].strip() or "X",
                "mean": line[109:].strip(),
            })
    return entries


def add_sum(entries: list[dict]) -> None:
    """The standalone sum/esse entry the Ada build synthesizes from its STEMFILE.

    Stems and codes are INFLECTS.LAT's own comment ("Ex: sum esse fui futurus =>
    s . fu fut"); the gloss is what the canonical program prints for esse, from
    the project's own test/10_aeneid/expected.txt.
    """
    entries.append({
        "stems": ["s", "", "fu", "fut"],
        "pos": "V",
        "decl": "5",
        "var": "1",
        "gender": "",
        "kind": "TO_BE",
        "freq": "A",
        "mean": "be; exist; (also used to form verb perfect passive tenses) with NOM PERF PPL",
    })


def parse_addons(path: Path) -> tuple[list[str], list[tuple[str, str]]]:
    """Prefixes and tackons from ADDONS.LAT, in the file's own order.

    A PREFIX record is the fragment, then a `root target` line, then a meaning.
    A TACKON record is the fragment, then a meaning. Whitaker's note ("checked
    in order, longer prefix earlier") is why the prefix list is not sorted.
    """
    lines = [line.rstrip() for line in path.read_text(encoding="latin-1").splitlines()]
    prefixes: list[str] = []
    tackons: list[tuple[str, str]] = []
    index = 0
    while index < len(lines):
        line = lines[index]
        if line.startswith("PREFIX"):
            fragment = line[len("PREFIX"):].strip()
            if fragment and " " not in fragment:
                prefixes.append(fragment.lower())
        elif line.startswith("TACKON"):
            fragment = line[len("TACKON"):].strip()
            meaning = lines[index + 1].strip() if index + 1 < len(lines) else ""
            if meaning.startswith("--"):
                meaning = ""
            if fragment and " " not in fragment and "!" not in fragment:
                tackons.append((fragment.lower(), meaning))
        index += 1
    return prefixes, tackons


def parse_inflects(path: Path) -> list[dict]:
    rules = []
    with path.open(encoding="latin-1") as handle:
        for line in handle:
            line = line.split("--")[0].rstrip()
            if not line.strip():
                continue
            toks = line.split()
            if len(toks) < 5:
                continue
            rest = toks[1:-2]
            if not rest:
                continue
            if rest[-1].isdigit():
                ending = ""
                key = rest[-2]
                fields = rest[:-2]
            else:
                ending = rest[-1]
                key = rest[-3]
                fields = rest[:-3]
            rules.append({
                "pos": toks[0],
                "fields": fields,
                "key": key,
                "ending": ending,
                "age": toks[-2],
                "freq": toks[-1],
            })
    return rules


# ---------------------------------------------------------------- morphology ---

def integer(value: str, default: int = 0) -> int:
    try:
        return int(value)
    except (TypeError, ValueError):
        return default


def decn_compatible(a: tuple[int, int], b: tuple[int, int]) -> bool:
    def contains(dec_a, var_a, dec_b, var_b):
        return ((dec_b == dec_a and var_b == var_a)
                or (dec_b == 0 and var_b == 0 and dec_a != 9)
                or (dec_b == dec_a and var_b == 0))
    return contains(a[0], a[1], b[0], b[1]) or contains(b[0], b[1], a[0], a[1])


def compatible(rule: dict, entry: dict, stem_key: int) -> bool:
    """POS, declension and stem-key compatibility (Whitaker's containment model)."""
    fields = rule["fields"]
    pos = rule["pos"]
    epos = entry["pos"]

    if pos != epos:
        if pos == "PACK" and epos == "PRON":
            pass
        elif pos in ("VPAR", "SUPINE") and epos == "V":
            pass
        else:
            return False

    key = rule["key"]
    if key not in ("0", "X") and integer(key) != stem_key:
        return False

    if pos in ("N", "PRON", "PACK"):
        decl, var = integer(fields[0]), integer(fields[1])
        if pos == "PRON" and entry["decl"] == "1":
            if decl != 1 or var != integer(entry["var"]):
                return False
        elif not decn_compatible((integer(entry["decl"]), integer(entry["var"])), (decl, var)):
            return False
        if pos == "N":
            infl = fields[4] if len(fields) > 4 else "X"
            entry_gender = entry["gender"] or "X"
            if not (infl == entry_gender or infl == "X" or (infl == "C" and entry_gender in ("M", "F"))):
                return False
        return True

    if pos == "ADJ":
        decl, var = integer(fields[0]), integer(fields[1])
        if not decn_compatible((integer(entry["decl"]), integer(entry["var"])), (decl, var)):
            return False
        infl = fields[5] if len(fields) > 5 else "X"
        return infl == entry["kind"] or infl == "X" or entry["kind"] == "X"

    if pos in ("NUM", "V", "VPAR", "SUPINE"):
        decl, var = integer(fields[0]), integer(fields[1])
        return decn_compatible((integer(entry["decl"]), integer(entry["var"])), (decl, var))

    return True


CASE = {"NOM": "nominative", "VOC": "vocative", "GEN": "genitive", "LOC": "locative",
        "DAT": "dative", "ABL": "ablative", "ACC": "accusative"}
NUMBER = {"S": "singular", "P": "plural"}
GENDER = {"M": "masculine", "F": "feminine", "N": "neuter", "C": "common", "X": ""}
TENSE = {"PRES": "present", "IMPF": "imperfect", "FUT": "future", "PERF": "perfect",
         "PLUP": "pluperfect", "FUTP": "future perfect"}
VOICE = {"ACTIVE": "active", "PASSIVE": "passive"}
MOOD = {"IND": "indicative", "SUB": "subjunctive", "IMP": "imperative", "INF": "infinitive",
        "PPL": "participle", "GER": "gerund", "GERUNDIVE": "gerundive", "SUPINE": "supine"}
COMPARE = {"POS": "positive", "COMP": "comparative", "SUPER": "superlative"}


def describe(rule: dict) -> str:
    """A human-readable parse, built only from the inflection's own fields."""
    pos = rule["pos"]
    fields = rule["fields"]
    bits: list[str] = []
    if pos in ("N", "PRON", "PACK"):
        bits = [CASE.get(fields[2], ""), NUMBER.get(fields[3], ""), GENDER.get(fields[4], "")]
    elif pos == "ADJ":
        bits = [CASE.get(fields[2], ""), NUMBER.get(fields[3], ""), GENDER.get(fields[4], ""),
                COMPARE.get(fields[5], "") if len(fields) > 5 else ""]
    elif pos == "V":
        if len(fields) >= 7:
            person, number = fields[5], fields[6]
            bits = [TENSE.get(fields[2], ""), VOICE.get(fields[3], ""), MOOD.get(fields[4], "")]
            if MOOD.get(fields[4], "") not in ("infinitive", "gerund", "supine"):
                bits += [f"{person} {NUMBER.get(number, '')}".strip()]
    elif pos in ("VPAR", "SUPINE"):
        bits = [CASE.get(fields[2], ""), NUMBER.get(fields[3], ""), GENDER.get(fields[4], ""),
                TENSE.get(fields[5], "") if len(fields) > 5 else "",
                "participle" if pos == "VPAR" else "supine"]
    elif pos == "NUM":
        bits = [CASE.get(fields[2], ""), NUMBER.get(fields[3], ""), GENDER.get(fields[4], "")]
    return " ".join(bit for bit in bits if bit)


# ---------------------------------------------------------------- dictionary form ---

ORDINALS = {1: "1st", 2: "2nd", 3: "3rd", 4: "4th", 5: "5th"}

NOUN_ENDINGS = {
    "1 1": ("a", "ae"), "1 6": ("e", "es"), "1 7": ("es", "ae"), "1 8": ("as", "ae"),
    "2 1": ("us", "i"), "2 2": ("um", "i"), "2 3": ("", "i"), "2 5": ("us", ""),
    "2 6": ("os", "i"), "2 8": ("on", "i"), "2 9": ("us", "i"),
    "4 1": ("us", "us"), "4 2": ("u", "us"), "4 3": ("us", "u"),
}

DEPONENT_PRESENT = {1: ("or", "ari"), 2: ("eor", "eri"), 3: ("or", "i")}

PRONOUN_HEADWORDS = [
    ("qu", "REL", None, "qui, quae, quod"),
    ("qu", "INTERR", None, "quis, quid"),
    ("qu", "INDEF", "who/whatever", "qui, quae, quod"),
    ("qu", "INDEF", None, "quis, qua, quid"),
    ("qu", "ADJECT", "who?", "qui, quae, quod"),
    ("qu", "ADJECT", None, "qui, qua, quod"),
    ("aliqu", "INDEF", None, "aliquis, aliqua, aliquid"),
    ("aliqu", "ADJECT", None, "aliqui, aliqua, aliquod"),
    ("ego", "PERS", None, "ego"),
    ("tu", "PERS", None, "tu"),
    ("n", "PERS", None, "nos"),
    ("v", "PERS", None, "vos"),
    ("", "REFLEX", None, "sui"),
]


def noun_parts(stems, decl, var, gender):
    s1, s2 = stems[0], stems[1]
    if decl in (1, 2, 4):
        if decl == 2 and var == 4:
            return [f"{s1}{'um' if gender == 'N' else 'us'}", f"{s2}(i)"]
        if decl == 2 and var == 7:
            if s1.endswith("ys"):
                return [s1, s1[:-1] + "os"]
            if s1.endswith("eos"):
                return [s1, f"{s2}o/i"]
            if s1.endswith("o"):
                return [s1, f"{s2}us/o"]
            return [f"{s1}os", f"{s2}i"]
        endings = NOUN_ENDINGS.get(f"{decl} {var}")
        return [s1 + endings[0], s2 + endings[1]] if endings else []
    if decl == 3:
        return [s1, s2 + ("os/is" if var in (7, 9) else "is")]
    if decl == 5:
        return [s1 + "es", s2 + "ei"]
    if decl == 9:
        if var == 8:
            return [s1 + ".", "abb."]
        return [s1, "undeclined"] if var == 9 else []
    return None


def pronoun_parts(stems, decl, var):
    s1, s2 = stems[0], stems[1]
    if decl == 3:
        return [s1 + "ic", s1 + "aec",
                s1 + "oc" if var == 1 else (s1 + "uc" if var == 2 else None)]
    if decl == 4:
        if var == 1:
            return [s1 + "s", s2 + "a", s1 + "d"]
        return [s1 + "dem", s2 + "adem", s1 + "dem"] if var == 2 else []
    if decl == 6:
        return [s1 + "e", s1 + "a",
                s1 + "ud" if var == 1 else (s1 + "um" if var == 2 else None)]
    if decl == 9:
        if var == 8:
            return [s1 + ".", "abb."]
        return [s1, "undeclined"] if var == 9 else []
    return None


def positive_parts(s1, s2, which, var):
    key = f"{which} {var}"
    if key == "1 1":
        return [s1 + "us", s2 + "a", s2 + "um"]
    if key in ("1 2", "1 4"):
        return [s1, s2 + "a", s2 + "um"]
    if key == "1 3":
        return [s1 + "us", s2 + "a", s2 + "um (gen -ius)"]
    if key == "1 5":
        return [s1 + "us", s2 + "a", s2 + "ud"]
    if key == "2 1":
        return ["-", s1 + "e", "-"]
    if key == "2 2":
        return ["-", "a", "-"]
    if key == "2 3":
        return [s1 + "es", s1 + "es", s1 + "es"]
    if key == "2 6":
        return [s1 + "os", s1 + "os", "-"]
    if key == "2 7":
        return [s1 + "os", "-", "-"]
    if key == "2 8":
        return ["-", "-", s2 + "on"]
    if key == "3 1":
        return [s1, "(gen.)", s2 + "is"]
    if key == "3 2":
        return [s1 + "is", s2 + "is", s2 + "e"]
    if key == "3 3":
        return [s1, s2 + "is", s2 + "e"]
    if key == "3 6":
        return [s1, "(gen.)", s2 + "os"]
    if key == "9 8":
        return [s1 + ".", "abb."]
    if key == "9 9":
        return [s1, "undeclined"]
    return [] if which in (2, 3) else None


def adjective_parts(stems, decl, var, co):
    s1, s2, s3, s4 = stems
    if co == "COMP":
        return [s1 + "or", s1 + "or", s1 + "us"]
    if co == "SUPER":
        return [s1 + "mus", s1 + "ma", s1 + "mum"]
    if co == "POS":
        return positive_parts(s1, s2, decl, var)
    comp = f"{s3}or -or -us"
    sup = f"{s4}mus -a -um"
    key = f"{decl} {var}"
    if key == "1 1":
        return [s1 + "us", s2 + "a -um", comp, sup]
    if key == "1 2":
        return [s1, s2 + "a -um", comp, sup]
    if key == "3 1":
        return [s1, s2 + "is (gen.)", comp, sup]
    if key == "3 2":
        return [s1 + "is", s2 + "e", comp, sup]
    if key == "3 3":
        return [s1, s2 + "is -e", comp, sup]
    if decl == 9:
        return [s1, "undeclined", comp, sup]
    return [] if decl in (1, 3) else None


def present_part(s1, which, var, kind):
    if which == 9 and var == 8:
        return s1 + "."
    if which == 9 and var == 9:
        return s1
    if kind == "IMPERS":
        if which == 1:
            return s1 + "at"
        if which == 2:
            return s1 + "et"
        if which == 3:
            return s1 + "t" if (var == 2 or s1.endswith("i")) else s1 + "it"
        if which == 5:
            return s1 + "est" if var == 1 else None
        if which == 7:
            return s1 + "t" if var in (1, 2) else None
        return None
    if which == 2:
        return s1 + "eo"
    if which == 5:
        return s1 + "um"
    if which == 7 and var == 2:
        return s1 + "am"
    return s1 + "o"


def infinitive(s1, s2, which, var):
    if which == 1:
        return s2 + "are"
    if which == 2:
        return s2 + "ere"
    if which == 3:
        if var == 2:
            return s2 + "re"
        if var == 3:
            return s2 + "ieri" if s2 == "f" else s2 + "eri"
        if var == 4:
            return s2 + "ire"
        return s2 + "ere"
    if which == 5:
        if var == 1:
            return s2 + "esse"
        return s1 + "e" if var == 2 else None
    if which == 6:
        return s2 + "re" if var == 1 else (s2 + "le" if var == 2 else None)
    if which == 7:
        return s2 + "se" if var == 3 else None
    if which == 8:
        return s2 + ("are" if var == 1 else ("ire" if var == 4 else "ere"))
    if which == 9:
        if var == 8:
            return "abb."
        return "undeclined" if var == 9 else None
    return None


def perfect_parts(s3, s4, which, var, kind):
    if kind == "IMPERS":
        return [s3 + "it", s4 + "us est"]
    if kind == "SEMIDEP":
        return [None, s4 + "us sum"]
    if which == 5 and var == 1:
        return [s3 + "i", s4 + "urus"]
    if which == 8:
        return ["additional", "forms"]
    if which == 9:
        return []
    return [s3 + "i", s4 + "us"]


def verb_parts(stems, which, var, kind):
    s1, s2, s3, s4 = stems
    if kind == "DEP":
        present = DEPONENT_PRESENT.get(which)
        if not present:
            return None
        parts = [s1 + present[0],
                 s2 + ("iri" if (which == 3 and var == 4) else present[1]),
                 None, s4 + "us sum"]
    elif kind == "PERFDEF":
        parts = [s3 + "i", s3 + "isse", s4 + "us"]
    elif kind == "IMPERS" and s1 in ("", "zzz") and s2 in ("", "zzz"):
        parts = [s3 + "it", s3 + "isse", s4 + "us est"]
    else:
        parts = [present_part(s1, which, var, kind),
                 infinitive(s1, s2, which, var),
                 *perfect_parts(s3, s4, which, var, kind)]
    if which == 6 and var == 1:
        parts[2] = (parts[2] or "") + "(ii)"
    return parts


CARDINAL_ENDINGS = {1: ["us", "a", "um"], 2: ["o", "ae", "o"],
                    3: ["es", "es", "ia"], 4: ["i", "ae", "a"]}


def numeral_parts(stems, which, var, sort):
    s1, s2, s3, s4 = stems
    if sort == "X":
        rest = [s2 + "us -a -um", s3 + "i -ae -a"]
        if which == 2:
            return [s1, *rest, s4 + "ie (n)s"]
        if which != 1:
            return []
        if var == 1:
            return [s1 + "us -a -um", *rest, s4]
        if var == 2:
            return [s1 + "o -ae o", *rest, s4]
        if var == 3:
            return [s1 + "es -es -ia", *rest, s4]
        if var == 4:
            return [s1 + "i -ae -a", *rest, s4 + "ie (n)s"]
        return []
    if sort == "CARD":
        if which == 2:
            return [s1]
        if which != 1:
            return []
        return [s1 + ending for ending in CARDINAL_ENDINGS.get(var, [])]
    if sort == "ORD":
        return [s1 + "us", s1 + "a", s1 + "um"]
    if sort == "DIST":
        return [s1 + "i", s1 + "ae", s1 + "a"]
    return [s1]


def join_parts(parts) -> str:
    out = ""
    for index, part in enumerate(parts):
        if not part:
            continue
        text = "-" if part.startswith("zzz") else part
        out += text if index == 0 else f", {text}"
    return out


def headword(entry: dict) -> str:
    stems = entry["stems"]
    pos = entry["pos"]
    decl = integer(entry["decl"])
    var = integer(entry["var"])
    kind = entry["kind"] or ""
    s1 = stems[0]

    if pos == "PREP":
        return f"{s1}  PREP  {kind}".strip()
    if not any(stems[1:]):
        if pos == "N" and decl != 9:
            return s1
        if pos == "ADJ" and decl != 9 and kind not in ("COMP", "SUPER"):
            return s1
        if pos == "V" and (decl != 9 or var not in (8, 9)):
            return s1
        if pos in ("ADV", "CONJ", "INTERJ"):
            return s1
        if pos == "NUM":
            return s1

    if pos == "N":
        parts = noun_parts(stems, decl, var, entry["gender"])
    elif pos == "PRON":
        parts = pronoun_parts(stems, decl, var)
        if parts is None:
            for stem, pr_kind, prefix, form in PRONOUN_HEADWORDS:
                if stem == s1 and pr_kind == kind and (not prefix or entry["mean"].startswith(prefix)):
                    return form
            return ""
    elif pos == "ADJ":
        parts = adjective_parts(stems, decl, var, kind[-3:] if kind else "X")
    elif pos == "V":
        parts = verb_parts(stems, decl, var, kind)
    elif pos == "NUM":
        parts = numeral_parts(stems, decl, var, kind)
    elif pos == "ADV":
        parts = [s1, stems[1], stems[2]] if kind not in ("", "X") else [s1]
    else:
        parts = [s1]
    return join_parts(parts) if parts else ""


def sense_text(mean: str) -> str:
    """The published sense list, cut at a sense boundary, never mid-sense.

    Whitaker orders senses by his own judgement, not by frequency, so taking
    only the first would print `signum` as "battle standard" while the reader
    wants "sign". Keeping whole sense groups up to ~120 characters shows the
    entry as it stands instead of editorialising.
    """
    text = re.sub(r"\s+", " ", mean.lstrip("|").strip())
    if len(text) <= 120:
        return text
    cut = text.rfind(";", 0, 120)
    if cut < 40:
        cut = text.rfind(" ", 0, 120)
    return text[:cut].rstrip(" ;,") + " …"


# ------------------------------------------------------------------ analysis ---

class Analyser:
    def __init__(self) -> None:
        fetch()
        self.entries = parse_dictline(CACHE / "DICTLINE.GEN")
        add_sum(self.entries)
        self.rules = parse_inflects(CACHE / "INFLECTS.LAT")
        self.prefixes, raw_tackons = parse_addons(CACHE / "ADDONS.LAT")
        # Longest fragment first, so `cumque` is tried before `que`.
        self.tackons = sorted(raw_tackons, key=lambda item: -len(item[0]))
        self.by_stem: dict[str, list[tuple[int, int]]] = defaultdict(list)
        self.blank: list[tuple[int, int]] = []
        for index, entry in enumerate(self.entries):
            for slot in range(4):
                stem = entry["stems"][slot]
                if not stem:
                    if entry["pos"] == "V" and entry["decl"] == "5":
                        self.blank.append((index, slot + 1))
                    continue
                if stem == "zzz":
                    continue
                key = slot + 1
                if entry["pos"] == "ADJ" and slot == 0:
                    if entry["kind"] == "COMP":
                        key = 3
                    elif entry["kind"] == "SUPER":
                        key = 4
                self.by_stem[norm(stem)].append((index, key))
        self.by_length: dict[int, list[dict]] = defaultdict(list)
        for rule in self.rules:
            self.by_length[len(rule["ending"])].append(rule)
        self.rule_ids = {id(rule): index for index, rule in enumerate(self.rules)}
        self.cache: dict[str, list[dict]] = {}

    def direct(self, word: str) -> list[tuple[int, dict]]:
        text = norm(word)
        found: list[tuple[int, dict]] = []
        seen: set[tuple[int, int]] = set()
        for length in range(0, min(7, len(text)) + 1):
            stem = text[:len(text) - length] if length else text
            if len(stem) > 18:
                continue
            ending = text[len(text) - length:] if length else ""
            for rule in self.by_length.get(length, ()):
                if length and rule["ending"] != ending:
                    continue
                bucket = self.blank if stem == "" else self.by_stem.get(stem, ())
                for index, key in bucket:
                    mark = (index, self.rule_ids[id(rule)])
                    if mark in seen:
                        continue
                    if not compatible(rule, self.entries[index], key):
                        continue
                    seen.add(mark)
                    found.append((index, rule))
        return found

    @staticmethod
    def syncopes(word: str) -> list[tuple[str, str]]:
        """The rewrites Whitaker's `Syncope` routine tries, in its own order.

        Gildersleeve & Lodge 131: the perfect stem drops or contracts `v`, so
        `audisset` must be read as `audivisset` and `iit` as `ivit`. Each rule
        is a literal transcription of words_engine-tricks.adb.
        """
        text = word.lower()
        out: list[tuple[str, str]] = []
        for index in range(len(text) - 2, -1, -1):
            if text[index:index + 2] == "ii":
                out.append((text[:index + 1] + "v" + text[index + 1:], "ii -> ivi"))
                break
        for index in range(len(text) - 3, -1, -1):
            if text[index:index + 2] in ("as", "es", "is", "os"):
                out.append((text[:index + 1] + "vi" + text[index + 1:], "s -> vis"))
                break
        for index in range(len(text) - 3, 0, -1):
            if text[index:index + 2] in ("ar", "er", "or"):
                out.append((text[:index + 1] + "ve" + text[index + 1:], "r -> v.r"))
                break
        for index in range(len(text) - 4, 0, -1):
            if text[index:index + 3] == "ier":
                out.append((text[:index + 1] + "v" + text[index + 1:], "ier -> iver"))
                break
        return out

    def resolve(self, word: str) -> list[dict]:
        """Analyses, honest about how each one was reached.

        Direct matches come first. Then the enclitics the Vulgate actually
        attaches (`-que`, `-cum`, `-ne`, `-ve`), then Whitaker's syncope
        rewrites, then — last, because it is the weakest — prefix stripping.
        """
        if word in self.cache:
            return self.cache[word]
        out: list[dict] = []
        for index, rule in self.direct(word):
            out.append({"entry": index, "parse": describe(rule), "via": "direct"})
        if not out:
            for fragment, meaning in self.tackons:
                # `-cum` hangs off pronouns (mecum, tecum); `-dem` off a
                # one-letter stem (idem). Everything else needs a real word
                # in front, or `sine` would be read as `si` + `-ne`.
                floor = 2 if fragment in ("cum", "dem") else 3
                if len(word) - len(fragment) < floor or not word.endswith(fragment):
                    continue
                base = word[:-len(fragment)]
                analyses = self.direct(base)
                if analyses:
                    for index, rule in analyses:
                        out.append({
                            "entry": index,
                            "parse": describe(rule),
                            "via": f"-{fragment}",
                            "base": base,
                            "tackon": meaning[:80],
                        })
                    if out:
                        break
        if not out:
            for rewritten, label in self.syncopes(word):
                analyses = self.direct(rewritten)
                if analyses:
                    for index, rule in analyses:
                        out.append({
                            "entry": index,
                            "parse": describe(rule),
                            "via": "syncope",
                            "rewritten": rewritten,
                            "rule": label,
                        })
                    break
        if not out:
            for prefix in self.prefixes:
                if len(word) - len(prefix) < 3 or not word.startswith(prefix):
                    continue
                base = word[len(prefix):]
                analyses = self.direct(base) or [
                    found
                    for rewritten, _ in self.syncopes(base)
                    for found in self.direct(rewritten)
                ]
                if analyses:
                    for index, rule in analyses:
                        out.append({
                            "entry": index,
                            "parse": describe(rule),
                            "via": "prefix",
                            "prefix": prefix,
                            "base": base,
                        })
                    break
        self.cache[word] = out
        return out


FREQ_ORDER = {letter: index for index, letter in enumerate("ABCDEFINMXX")}
POS_ORDER = {"N": 0, "V": 1, "ADJ": 2, "ADV": 3, "PRON": 4, "PREP": 5,
             "NUM": 6, "CONJ": 7, "PACK": 8, "INTERJ": 9}


# --------------------------------------------------------------------- corpus ---

def vulgate() -> zipfile.ZipFile:
    if not VULGATE_CACHE.exists():
        urllib.request.urlretrieve(VULGATE_URL, VULGATE_CACHE)
    return zipfile.ZipFile(VULGATE_CACHE)


TOKEN = re.compile(r"[A-Za-zÀ-ÿÆæŒœ]+")


def vulgate_verses(codes: set[str] | None = None) -> list[dict]:
    verses = []
    with vulgate() as archive:
        for name in sorted(archive.namelist()):
            code = name.split("-")[-1].replace("latVUC.usfm", "")
            if codes and code not in codes:
                continue
            raw = archive.read(name).decode("utf-8", "replace")
            raw = re.sub(r"\\f .*?\\f\*", " ", raw, flags=re.S)
            raw = re.sub(r"\\x .*?\\x\*", " ", raw, flags=re.S)
            book = BOOKS.get(code, code)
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
                body = body.replace("[", " ").replace("]", " ")
                body = re.sub(r"\s+", " ", body).strip()
                if not body:
                    continue
                verses.append({
                    "book": book,
                    "chapter": chapter,
                    "verse": int(match.group(1)),
                    "text": body,
                    "tokens": [token for token in TOKEN.findall(body) if len(token) > 1],
                })
    return verses


SAMPLE_BOOKS = {"GEN": "Genesis", "PSA": "Psalms", "MAT": "Matthew",
                "JHN": "John", "ROM": "Romans"}


def measure(analyser: Analyser) -> dict:
    sample = vulgate_verses(set(SAMPLE_BOOKS))
    tokens = [token for verse in sample for token in verse["tokens"]]
    resolved = sum(1 for token in tokens if analyser.resolve(token))
    by_book: dict[str, list[int]] = defaultdict(lambda: [0, 0])
    for verse in sample:
        for token in verse["tokens"]:
            by_book[verse["book"]][1] += 1
            if analyser.resolve(token):
                by_book[verse["book"]][0] += 1
    whole = vulgate_verses()
    whole_tokens = [token for verse in whole for token in verse["tokens"]]
    whole_resolved = sum(1 for token in whole_tokens if analyser.resolve(token))
    distinct = {fold(token) for token in whole_tokens}
    forms_resolved = sum(1 for form in distinct if analyser.resolve(form))
    vocab = json.loads(LEXICON.read_text())["words"]
    vocab_forms = {fold(word["lemma"]) for word in vocab}
    vocab_resolved = sum(1 for form in vocab_forms if analyser.resolve(form))
    unresolved_caps = 0
    unresolved_low = 0
    misses: dict[str, int] = defaultdict(int)
    for token in whole_tokens:
        if analyser.resolve(token):
            continue
        if token[:1].isupper():
            unresolved_caps += 1
        else:
            unresolved_low += 1
            misses[token.lower()] += 1
    return {
        "sampleBooks": sorted(SAMPLE_BOOKS.values()),
        "sampleTokens": len(tokens),
        "sampleResolved": resolved,
        "sampleRate": round(resolved / len(tokens), 5),
        "byBook": {book: {"tokens": total, "resolved": ok, "rate": round(ok / total, 5)}
                   for book, (ok, total) in sorted(by_book.items())},
        "wholeTokens": len(whole_tokens),
        "wholeResolved": whole_resolved,
        "wholeRate": round(whole_resolved / len(whole_tokens), 5),
        "distinctForms": len(distinct),
        "distinctResolved": forms_resolved,
        "distinctRate": round(forms_resolved / len(distinct), 5),
        "appVocabulary": len(vocab_forms),
        "appVocabularyResolved": vocab_resolved,
        "appVocabularyRate": round(vocab_resolved / len(vocab_forms), 5),
        "unresolvedCapitalised": unresolved_caps,
        "unresolvedLowercase": unresolved_low,
        "topUnresolvedLowercase": sorted(misses.items(), key=lambda kv: -kv[1])[:25],
    }


# ----------------------------------------------------------------------- build ---

def intern(table: list[str], ids: dict[str, int], value: str) -> int:
    """Index into a table of repeated strings, so the JSON is not 5 MB of repeats."""
    index = ids.get(value)
    if index is None:
        index = len(table)
        ids[value] = index
        table.append(value)
    return index


def calibrate(payload: dict, tokens: list[str]) -> dict:
    """Order each form's readings by corpus evidence, not by scan order.

    Every token that resolves contributes 1/n to each of its n readings. A
    reading is ranked first by how often its **lemma** is the reading of some
    word in 609,000 words of Vulgate — which demotes a rare homograph like
    `aquor` under the noun `aqua` — and then by how often its **parse** is
    chosen across the corpus. Both counts are written into the file so the
    order can be audited and reproduced. Nothing here is editorial judgement.
    """
    parse_weights = [0.0] * len(payload["parses"])
    lemma_weights = [0.0] * len(payload["lemmas"])
    forms = payload["forms"]
    for token in tokens:
        rows = forms.get(fold(token))
        if not rows:
            continue
        share = 1 / len(rows)
        for row in rows:
            lemma_weights[row[0]] += share
            parse_weights[row[1]] += share
    freqs = [FREQ_ORDER.get(lemma.get("f", "X"), 9) for lemma in payload["lemmas"]]
    for rows in forms.values():
        rows.sort(key=lambda row: (freqs[row[0]], -round(lemma_weights[row[0]]), -round(parse_weights[row[1]])))
    payload["lemmaWeights"] = [round(weight) for weight in lemma_weights]
    payload["parseWeights"] = [round(weight) for weight in parse_weights]
    return payload


def build(analyser: Analyser) -> dict:
    vocab = json.loads(LEXICON.read_text())["words"]
    spells: set[str] = set()
    for word in vocab:
        for value in (word.get("lemma"), word.get("transliteration")):
            if value:
                spells.add(str(value))
        for occurrence in word.get("occurrences") or []:
            if occurrence.get("form"):
                spells.add(str(occurrence["form"]))
    verses = vulgate_verses()
    for verse in verses:
        spells.update(verse["tokens"])

    lemma_ids: dict[tuple, int] = {}
    lemmas: list[dict] = []
    forms: dict[str, list] = {}
    parses: list[str] = []
    parse_ids: dict[str, int] = {}
    vias: list[str] = []
    via_ids: dict[str, int] = {}
    unresolved = 0
    resolved = 0

    for spelling in sorted(spells):
        key = fold(spelling)
        if not key or key in forms:
            continue
        analyses = analyser.resolve(spelling)
        if not analyses:
            unresolved += 1
            continue
        resolved += 1
        ranked = []
        for analysis in analyses:
            entry = analyser.entries[analysis["entry"]]
            pos = entry["pos"]
            ranked.append((
                FREQ_ORDER.get(entry["freq"], 9),
                POS_ORDER.get(pos, 9),
                entry["stems"][0],
                analysis,
                entry,
            ))
        ranked.sort(key=lambda item: item[:3])
        seen_lemmas: set[tuple] = set()
        rows = []
        for _, _, _, analysis, entry in ranked:
            head = headword(entry)
            if not head:
                continue
            identity = (head, analysis["parse"], analysis["via"])
            if identity in seen_lemmas:
                continue
            seen_lemmas.add(identity)
            token = (head, entry["pos"], entry["decl"], entry["var"],
                     entry["kind"], sense_text(entry["mean"]))
            index = lemma_ids.get(token)
            if index is None:
                index = len(lemmas)
                lemma_ids[token] = index
                lemmas.append({
                    "h": head,
                    "p": entry["pos"],
                    "g": sense_text(entry["mean"]),
                    # Whitaker's own frequency flag, A (commonest) .. X
                    "f": entry["freq"],
                })
            rows.append([index, intern(parses, parse_ids, analysis["parse"]),
                         intern(vias, via_ids, analysis["via"])])
            if len(rows) >= 4:
                break
        if rows:
            forms[key] = rows

    return {
        "source": "Whitaker's Words, a Latin dictionary (WORDS 1.97F)",
        "licence": (
            "William Whitaker's LICENCE.txt: 'Permission is hereby freely given for any "
            "and all use of program and data,' and 'All parts of the WORDS system, source "
            "code and data files, are made freely available to anyone who wishes to use "
            "them, for whatever purpose.' The author asks to be told when the work is used."
        ),
        "attribution": "Morphology and glosses: William Whitaker's WORDS, a Latin dictionary.",
        "sourceUrl": f"https://github.com/mk270/whitakers-words/tree/{PIN}",
        "generatedBy": "scripts/build-latin-lemmas.py",
        "lemmas": lemmas,
        "parses": parses,
        "vias": vias,
        "forms": forms,
        "counts": {
            "formsAnalysed": resolved,
            "formsUnresolved": unresolved,
            "lemmas": len(lemmas),
        },
    }


def main() -> int:
    analyser = Analyser()
    stats = measure(analyser)
    print(json.dumps(stats, indent=2))
    if "--measure" in sys.argv:
        return 0
    payload = build(analyser)
    payload = calibrate(payload, [token for verse in vulgate_verses() for token in verse["tokens"]])
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    print(f"wrote {OUT} {OUT.stat().st_size} bytes")
    print(json.dumps(payload["counts"], indent=2))
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
