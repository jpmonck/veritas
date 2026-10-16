#!/usr/bin/env python3
"""Build the Clementine Vulgate word index from the public-domain eBible text.

Source: https://ebible.org/Scriptures/latVUC_usfm.zip
License: public domain (eBible latVUC, Clementine Vulgate).
Footnotes are stripped. The biblical wording alone is indexed.
Latin has no Strong's numbers. Curated lemmas below are Veritas ids (L0001…)
and point at the Greek or Hebrew Strong's number they usually translate.
"""

from __future__ import annotations

import json
import re
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path
from urllib.request import urlretrieve

ZIP_URL = "https://ebible.org/Scriptures/latVUC_usfm.zip"
ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "lib" / "data" / "latin-clementine.json"
CACHE = Path("/tmp/latVUC_usfm.zip")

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

# lemma, phonetic, part of speech, linked Strong's, definition, inflected forms as they normalize
CURATED = [
    ("verbum", "WER-bum", "noun", ["G3056", "H1697"],
     "Word. In John 1:1 the Clementine text reads Verbum for λόγος. Erasmus later preferred sermo in that verse; the Clementine keeps Verbum. In the Old Testament the same Latin word often renders דָּבָר.",
     ["verbum", "verbi", "verbo", "verbis"]),
    ("caro", "KA-ro", "noun", ["G4561"],
     "Flesh. John 1:14, Verbum caro factum est, renders σάρξ. The Latin is concrete flesh, not an appearance.",
     ["caro", "carnis", "carni", "carnem", "carne", "carnes", "carnium"]),
    ("gratia", "GRAH-tee-a", "noun", ["G5485"],
     "Grace, favor. The usual Clementine rendering of χάρις. It is not the usual rendering of חֶסֶד, which is more often misericordia.",
     ["gratia", "gratiae", "gratiam", "gratias"]),
    ("misericordia", "mi-se-ri-KOR-dee-a", "noun", ["H2617", "G1656"],
     "Mercy, steadfast love. This is the Clementine word that most often carries חֶסֶד (hesed), and also ἔλεος.",
     ["misericordia", "misericordiae", "misericordiam", "misericordias"]),
    ("fides", "FEE-des", "noun", ["G4102"],
     "Faith, trust. Romans 1:17, ex fide in fidem, renders πίστις. The debates about justification turn on this noun and on justifico.",
     ["fides", "fidei", "fidem", "fide"]),
    ("justitia", "yoos-TEE-tee-a", "noun", ["G1343"],
     "Justice, righteousness. Romans 1:17, Justitia enim Dei, renders δικαιοσύνη. Latin theology heard both justice and righteousness in this one word.",
     ["justitia", "justitiae", "justitiam"]),
    ("justifico", "yoos-tee-FEE-ko", "verb", ["G1344"],
     "To justify, to declare or make righteous. The Clementine spelling of the δικαίοω family. Reformation arguments turned on whether this is a verdict or a making-righteous.",
     ["justifico", "justificat", "justificare", "justificatus", "justificati", "justificatur"]),
    ("poenitentia", "peh-ni-TEN-tee-a", "noun", ["G3341"],
     "Penance, repentance. Matthew 3:2, Poenitentiam agite, renders μετανοεῖτε. The Latin says to do penance. Later reformers insisted the Greek says to change one's mind.",
     ["poenitentia", "poenitentiae", "poenitentiam", "poenitentias"]),
    ("ecclesia", "e-KLE-see-a", "noun", ["G1577"],
     "Church, assembly. Renders ἐκκλησία. Ephesians 5:32 pairs it with sacramentum.",
     ["ecclesia", "ecclesiae", "ecclesiam", "ecclesiis"]),
    ("sacramentum", "sa-kra-MEN-tum", "noun", ["G3466"],
     "Sacrament, oath, mystery. Ephesians 5:32, Sacramentum hoc magnum est, renders μυστήριον. A Western reading turned a mystery into a sacrament.",
     ["sacramentum", "sacramenti", "sacramento", "sacramenta"]),
    ("substantia", "sub-STAN-tee-a", "noun", ["G5287"],
     "Substance, subsistence. Hebrews 1:3, figura substantiae ejus, and Hebrews 11:1, fides sperandarum substantia rerum, both render ὑπόστασις. Later Latin debate also used substantia for οὐσία, which is a further step beyond these verses.",
     ["substantia", "substantiae", "substantiam"]),
    ("propitiatio", "pro-pi-tee-AH-tee-o", "noun", ["G2435", "G2434"],
     "Propitiation. Romans 3:25, propitiationem, renders ἱλαστήριον.",
     ["propitiatio", "propitiationis", "propitiationem", "propitiatorium"]),
    ("testamentum", "tes-ta-MEN-tum", "noun", ["G1242"],
     "Testament, covenant. The Clementine New Testament renders διαθήκη as testamentum, which is why the two parts of the Christian Bible are called testaments.",
     ["testamentum", "testamenti", "testamento", "testamenta"]),
    ("foedus", "FEH-dus", "noun", ["H1285"],
     "Covenant, treaty. A common Clementine rendering of בְּרִית in the Old Testament, beside pactum. It is not the same Latin word as testamentum.",
     ["foedus", "foederis", "foedere", "foedera"]),
    ("spiritus", "SPEE-ri-tus", "noun", ["G4151", "H7307"],
     "Spirit, breath, wind. Renders πνεῦμα and רוּחַ. The one Latin word covers the personal Spirit and the breath of God.",
     ["spiritus", "spiritum", "spiritu", "spiritui"]),
    ("anima", "A-ni-ma", "noun", ["G5590", "H5315"],
     "Soul, life, person. Renders ψυχή and נֶפֶשׁ. Latin anima is narrower in later theology than the Hebrew word it translates.",
     ["anima", "animae", "animam", "animas", "animabus"]),
    ("lex", "leks", "noun", ["H8451", "G3551"],
     "Law. Renders תּוֹרָה and νόμος. John 1:17 sets lex per Moysen opposite gratia et veritas.",
     ["lex", "legis", "legi", "legem", "lege", "leges"]),
    ("veritas", "WEH-ri-tas", "noun", ["G225", "H571"],
     "Truth, faithfulness. Renders ἀλήθεια and אֱמֶת. John 1:14 joins it to gratia.",
     ["veritas", "veritatis", "veritatem", "veritate"]),
    ("dominus", "DO-mi-nus", "noun", ["G2962", "H3068"],
     "Lord. The Clementine renders the divine name יהוה as Dominus, following κύριος. The Latin text does not transliterate the Name.",
     ["dominus", "domini", "domino", "dominum", "domine"]),
    ("deus", "DE-us", "noun", ["G2316", "H430"],
     "God. Renders θεός and אֱלֹהִים.",
     ["deus", "dei", "deo", "deum", "dee"]),
    ("christus", "KRIS-tus", "noun", ["G5547"],
     "Anointed, Christ. Renders Χριστός. John 1:41 explains Messias as Christus.",
     ["christus", "christi", "christo", "christum"]),
    ("evangelium", "e-van-GE-lee-um", "noun", ["G2098"],
     "Gospel, good news. Renders εὐαγγέλιον.",
     ["evangelium", "evangelii", "evangelio"]),
    ("peccatum", "pe-KA-tum", "noun", ["G266"],
     "Sin. Renders ἁμαρτία. John 1:29, peccatum mundi.",
     ["peccatum", "peccati", "peccato", "peccata", "peccatorum"]),
    ("salus", "SA-lus", "noun", ["G4991"],
     "Salvation, health, deliverance. Renders σωτηρία.",
     ["salus", "salutis", "salutem"]),
    ("baptizo", "bap-TEE-zo", "verb", ["G907"],
     "I baptize. The Clementine keeps the Greek verb. John 1:33, baptizare in aqua and in Spiritu Sancto.",
     ["baptizo", "baptizat", "baptizare", "baptizans", "baptizatus", "baptizavi"]),
    ("episcopus", "e-PIS-ko-pus", "noun", ["G1985"],
     "Overseer, bishop. Philippians 1:1, episcopis, renders ἐπισκόποις. The Latin already sounds like the later church office.",
     ["episcopus", "episcopi", "episcopo", "episcopum", "episcopos", "episcopis"]),
    ("senior", "se-nee-OR", "noun", ["G4245"],
     "Elder. The Clementine often renders πρεσβύτερος as senior, not as presbyter. That choice shaped how the office was heard in Latin.",
     ["senior", "senioris", "seniorem", "seniores", "seniorum", "senioribus"]),
    ("diaconus", "dee-A-ko-nus", "noun", ["G1249"],
     "Servant, deacon. Philippians 1:1, diaconibus, renders διακόνοις.",
     ["diaconus", "diaconi", "diacono", "diaconos", "diaconibus"]),
    ("caritas", "KA-ri-tas", "noun", ["G26"],
     "Charity, love. One Clementine rendering of ἀγάπη. The Latin split agape between caritas and dilectio, and almost never used amor for it.",
     ["caritas", "caritatis", "caritatem", "caritate"]),
    ("dilectio", "di-LEK-tee-o", "noun", ["G26"],
     "Love, esteem. The other common Clementine rendering of ἀγάπη, beside caritas.",
     ["dilectio", "dilectionis", "dilectionem"]),
    ("pater", "PA-ter", "noun", ["G3962"],
     "Father. Renders πατήρ. John 1:14, a Patre.",
     ["pater", "patris", "patri", "patrem", "patre", "patres"]),
    ("filius", "FEE-lee-us", "noun", ["G5207"],
     "Son. Renders υἱός. John 1:18, unigenitus Filius.",
     ["filius", "filii", "filio", "filium", "filios"]),
    ("sanctus", "SANK-tus", "adjective", ["G40"],
     "Holy. Renders ἅγιος. Philippians 1:1, omnibus sanctis.",
     ["sanctus", "sancta", "sanctum", "sancti", "sancto", "sanctos", "sanctis"]),
    ("gloria", "GLO-ree-a", "noun", ["G1391"],
     "Glory. Renders δόξα. John 1:14, vidimus gloriam ejus.",
     ["gloria", "gloriae", "gloriam"]),
    ("pax", "paks", "noun", ["G1515", "H7965"],
     "Peace. Renders εἰρήνη and שָׁלוֹם.",
     ["pax", "pacis", "paci", "pacem", "pace"]),
    ("angelus", "AN-ge-lus", "noun", ["G32"],
     "Messenger, angel. Renders ἄγγελος.",
     ["angelus", "angeli", "angelo", "angelum", "angelos"]),
    ("homo", "HO-mo", "noun", ["G444"],
     "Human being, man. Renders ἄνθρωπος. John 1:6, Fuit homo missus a Deo.",
     ["homo", "hominis", "homini", "hominem", "homine", "homines", "hominum"]),
    ("crux", "kruks", "noun", ["G4716"],
     "Cross. Renders σταυρός.",
     ["crux", "crucis", "cruci", "crucem", "cruce"]),
    ("sermo", "SER-mo", "noun", ["G3056"],
     "Speech, word. Another Clementine rendering of λόγος, used in some passages where John 1:1 instead uses Verbum. The choice between sermo and verbum was still being fought in the sixteenth century.",
     ["sermo", "sermonis", "sermonem", "sermones"]),
    ("pactum", "PAK-tum", "noun", ["H1285"],
     "Pact, covenant. Another Clementine rendering of בְּרִית, beside foedus.",
     ["pactum", "pacti", "pacto", "pacta"]),
]


PRIORITY = {
    "John 1:1", "John 1:14", "John 1:17", "John 1:18", "John 1:29",
    "Matthew 3:2", "Romans 1:17", "Romans 3:25", "Ephesians 5:32",
    "Hebrews 1:3", "Hebrews 11:1", "Philippians 1:1", "Genesis 1:1", "Genesis 15:18",
}


def normalize(value: str) -> str:
    text = value.lower().replace("æ", "ae").replace("œ", "oe").replace("j", "i")
    text = unicodedata.normalize("NFD", text)
    return "".join(ch for ch in text if unicodedata.category(ch) != "Mn")


def main() -> None:
    if not CACHE.exists():
        import subprocess
        subprocess.check_call(["/usr/bin/curl", "-fsSL", "-A", "VeritasLatin/1.0", "-o", str(CACHE), ZIP_URL])
    curated_keys = {normalize(form) for item in CURATED for form in item[5]}
    occurrences: dict[str, list[dict[str, str]]] = defaultdict(list)
    counts: dict[str, int] = defaultdict(int)
    display: dict[str, str] = {}
    footnote = re.compile(r"\\f .*?\\f\*", re.S)
    markup = re.compile(r"\\[a-z0-9]+\*? ?")
    words = re.compile(r"[A-Za-zÀ-ÿÆæŒœ]+")

    with zipfile.ZipFile(CACHE) as archive:
        files = sorted(name for name in archive.namelist() if name.endswith(".usfm"))
        for name in files:
            raw = archive.read(name).decode("utf-8", "replace")
            id_match = re.search(r"\\id\s+([A-Z0-9]+)", raw)
            code = id_match.group(1) if id_match else ""
            book = BOOKS.get(code, code)
            raw = footnote.sub(" ", raw)
            chapter = 0
            for line in raw.splitlines():
                chapter_match = re.match(r"\\c\s+(\d+)", line)
                if chapter_match:
                    chapter = int(chapter_match.group(1))
                    continue
                verse_match = re.match(r"\\v\s+(\d+)\s*(.*)", line)
                if not verse_match or not chapter:
                    continue
                verse = int(verse_match.group(1))
                body = markup.sub(" ", verse_match.group(2))
                body = body.replace("[", " ").replace("]", " ")
                body = re.sub(r"\s+", " ", body).strip()
                if not body:
                    continue
                passage = f"{book} {chapter}:{verse}"
                for token in words.findall(body):
                    key = normalize(token)
                    if len(key) < 2:
                        continue
                    counts[key] += 1
                    display.setdefault(key, token.lower())
                    sample = {"passage": passage, "form": token, "context": body[:220]}
                    bucket = occurrences[key]
                    if key in curated_keys:
                        already = any(item["passage"] == passage for item in bucket)
                        if not already and (passage in PRIORITY or len(bucket) < 4):
                            bucket.append(sample)
                    elif not bucket:
                        bucket.append({"passage": passage, "form": token})

    claimed: set[str] = set()
    records = []
    missing = []
    for index, (lemma, phonetic, pos, links, definition, forms) in enumerate(CURATED, start=1):
        keys = []
        for form in forms:
            key = normalize(form)
            if counts.get(key, 0) > 0 and key not in claimed:
                keys.append(key)
        if not keys:
            missing.append(lemma)
            continue
        for key in keys:
            claimed.add(key)
        frequency = sum(counts[key] for key in keys)
        samples = []
        for key in keys:
            samples.extend(occurrences[key])
        samples.sort(key=lambda item: (item["passage"] not in PRIORITY, item["passage"]))
        samples = samples[:8]
        form_list = ", ".join(display.get(key, key) for key in keys[:12])
        records.append({
            "id": f"L{index:04d}",
            "lemma": lemma,
            "transliteration": normalize(lemma),
            "phonetic": phonetic,
            "definition": f"{definition} Forms in this edition: {form_list}.",
            "partOfSpeech": pos,
            "frequency": frequency,
            "cognates": links,
            "curated": True,
            "occurrences": samples,
        })

    running = 10000
    for key, frequency in sorted(counts.items(), key=lambda item: (-item[1], item[0])):
        if key in claimed:
            continue
        running += 1
        sample = occurrences[key][:1]
        records.append({
            "id": f"L{running}",
            "lemma": display.get(key, key),
            "transliteration": key,
            "frequency": frequency,
            "occurrences": [{"passage": item["passage"], "form": item["form"]} for item in sample],
        })

    payload = {
        "edition": "Clementine Vulgate (public domain, eBible latVUC)",
        "note": "Latin words have no Strong’s numbers. L-numbers are Veritas lemma ids. Psalm numbers follow the Clementine, which uses the Greek numbering.",
        "words": records,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(payload, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    curated = sum(1 for record in records if record.get("curated"))
    print(f"wrote {OUT} words={len(records)} curated={curated} missing={missing} bytes={OUT.stat().st_size}")


if __name__ == "__main__":
    main()
