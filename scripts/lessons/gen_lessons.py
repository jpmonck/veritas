#!/usr/bin/env python3
"""Generate the four Veritas language-course lesson modules.

All prose is drafted and reviewed by deepseek-chat. Forms come only from the
reader text cached below. The API key is read from .env.local and never printed.
"""
import json
import os
import re
import sys
import time
import unicodedata
import urllib.request
import urllib.error

ROOT = "/Users/jp/veritas"
CACHE = "/tmp/veritas_cache"
STATE = "/tmp/veritas_state"
os.makedirs(CACHE, exist_ok=True)
os.makedirs(STATE, exist_ok=True)

CALLS = {"n": 0}
RESIDUE = {}


# ---------------------------------------------------------------- key / API
def load_key():
    key = None
    with open(os.path.join(ROOT, ".env.local"), "r", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if line.startswith("DEEPSEEK_API_KEY="):
                key = line.split("=", 1)[1].strip().strip('"').strip("'")
    if not key:
        raise SystemExit("DEEPSEEK_API_KEY missing from .env.local")
    return key


KEY = None


def ds(messages, max_tokens=8000, temperature=0.3):
    global KEY
    if KEY is None:
        KEY = load_key()
    payload = {
        "model": "deepseek-chat",
        "messages": messages,
        "temperature": temperature,
        "max_tokens": max_tokens,
        "response_format": {"type": "json_object"},
    }
    body = json.dumps(payload).encode("utf-8")
    last = None
    for attempt in range(4):
        CALLS["n"] += 1
        req = urllib.request.Request(
            "https://api.deepseek.com/chat/completions",
            data=body,
            headers={
                "Content-Type": "application/json",
                "Authorization": "Bearer " + KEY,
            },
        )
        try:
            with urllib.request.urlopen(req, timeout=240) as resp:
                data = json.loads(resp.read().decode("utf-8"))
            return data["choices"][0]["message"]["content"]
        except urllib.error.HTTPError as exc:
            last = "HTTP %s" % exc.code
            if exc.code in (429, 500, 502, 503, 504):
                time.sleep(5 * (attempt + 1))
                continue
            raise SystemExit("DeepSeek failed: %s" % last)
        except Exception as exc:  # network
            last = type(exc).__name__
            time.sleep(5 * (attempt + 1))
    raise SystemExit("DeepSeek failed: %s" % last)


def parse_json(text):
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```[a-z]*\s*", "", text)
        text = re.sub(r"\s*```$", "", text)
    return json.loads(text)


# ---------------------------------------------------------------- text tools
CANT = re.compile(r"[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C6]")
HEB_VOWEL = re.compile(r"[\u05B0-\u05BC\u05C1\u05C2\u05C7]")


def clean_heb(form):
    form = form.replace("/", "")
    form = form.replace("\u05be", " ")
    form = CANT.sub("", form)
    return re.sub(r"\s+", " ", form).strip()


def pointed(form):
    return bool(HEB_VOWEL.search(form))


def clean_gloss(gloss):
    g = gloss or ""
    g = g.split(" 1)")[0].split(" 1a)")[0]
    g = re.sub(r"\s*\([^)]*\)\s*$", "", g)
    g = g.split(" Variants:")[0]
    g = re.sub(r"\s+", " ", g).strip(" ,;.")
    return g


def norm_greek(s):
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("ς", "σ").lower()
    return re.sub(r"[^α-ω]", "", s)


def norm_heb(s):
    s = unicodedata.normalize("NFC", s)
    s = CANT.sub("", s)
    s = s.replace("\u05be", "")
    return re.sub(r"\s+", "", s)


def norm_latin(s):
    s = s.replace("æ", "ae").replace("Æ", "AE").replace("œ", "oe").replace("Œ", "OE")
    s = s.lower()
    return re.sub(r"[^a-z]", "", s)


def ts(s):
    if s is None:
        s = ""
    s = str(s).replace("\\", "\\\\").replace("'", "\\'")
    s = s.replace("\n", " ").replace("\r", " ")
    return "'" + s + "'"


def get_json(url):
    with urllib.request.urlopen(url, timeout=180) as r:
        return json.loads(r.read().decode("utf-8"))


def post_json(url, data):
    req = urllib.request.Request(
        url,
        data=json.dumps(data).encode("utf-8"),
        headers={"Content-Type": "application/json"},
    )
    with urllib.request.urlopen(req, timeout=180) as r:
        return json.loads(r.read().decode("utf-8"))


# ---------------------------------------------------------------- data
def load_greek():
    path = os.path.join(CACHE, "greek2.json")
    if os.path.exists(path):
        return json.load(open(path))
    src = os.path.join(
        ROOT,
        "data/stepbible/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt",
    )
    verses = {}
    pat = re.compile(r"^Luk\.(8|9|10)\.(\d+)#\d+=NKO\t([^\t]+)\t([^\t]*)\t([^\t]*)")
    with open(src, encoding="utf-8") as fh:
        for line in fh:
            m = pat.match(line)
            if not m:
                continue
            ch, v, form, gloss, sg = int(m.group(1)), int(m.group(2)), m.group(3), m.group(4), m.group(5)
            form = form.split(" (")[0].strip()
            form = form.replace("¶", "").replace("[", "").replace("]", "").strip(" ,.;·")
            if not form:
                continue
            strong = ""
            morph = ""
            for token in sg.split():
                if "=" in token:
                    a, b = token.split("=", 1)
                    if a.startswith(("G", "H")):
                        strong = a
                        morph = b
                        break
            verses.setdefault((ch, v), []).append(
                {"form": form, "gloss": clean_gloss(gloss), "strongs": strong, "morph": morph}
            )
    out = {}
    for (ch, v), words in verses.items():
        out.setdefault(str(ch), {})[str(v)] = {
            "text": " ".join(w["form"] for w in words),
            "words": words,
        }
    json.dump(out, open(path, "w"), ensure_ascii=False)
    return out


def load_latin():
    path = os.path.join(CACHE, "latin2.json")
    if os.path.exists(path):
        return json.load(open(path))
    out = {}
    for ch in (8, 9, 10):
        data = post_json(
            "http://localhost:3000/api/bible/verse",
            {"reference": "Luke %d" % ch, "version": "VUL"},
        )
        verses = {}
        for item in data.get("verses", []):
            text = re.sub(r"\s+", " ", item["text"]).strip()
            verses[str(item["verse"])] = {"text": text, "words": []}
        out[str(ch)] = verses
    json.dump(out, open(path, "w"), ensure_ascii=False)
    return out


def load_hebrew():
    path = os.path.join(CACHE, "hebrew2.json")
    if os.path.exists(path):
        return json.load(open(path))
    out = {}
    for ch in (12, 13, 14, 15):
        data = get_json(
            "http://localhost:3000/api/bible/chapter-lexicon?book=Genesis&chapter=%d" % ch
        )
        verses = {}
        for item in data["chapter"]["verses"]:
            words = []
            for w in item["words"]:
                form = clean_heb(w["form"])
                if not form:
                    continue
                words.append(
                    {
                        "form": form,
                        "gloss": clean_gloss(w.get("gloss", "")),
                        "strongs": w.get("strongsNumber", ""),
                        "pointed": pointed(form),
                    }
                )
            verses[str(item["verse"])] = {
                "text": " ".join(w["form"] for w in words),
                "words": words,
            }
        out[str(ch)] = verses
    json.dump(out, open(path, "w"), ensure_ascii=False)
    return out


def dan_english(ch, v):
    if ch == 3 and v >= 31:
        return 4, v - 30
    if ch == 4:
        return 4, v + 3
    if ch == 6 and v == 1:
        return 5, 31
    if ch == 6:
        return 6, v - 1
    return ch, v


def load_aramaic():
    path = os.path.join(CACHE, "aramaic.json")
    if os.path.exists(path):
        return json.load(open(path))
    out = {}
    for book, chapters in (("Daniel", range(2, 8)), ("Ezra", range(4, 8))):
        for ch in chapters:
            data = get_json(
                "http://localhost:3000/api/bible/chapter-lexicon?book=%s&chapter=%d" % (book, ch)
            )
            for item in data["chapter"]["verses"]:
                if item.get("language") != "aramaic":
                    continue
                words = []
                for w in item["words"]:
                    form = clean_heb(w["form"])
                    if not form:
                        continue
                    words.append(
                        {
                            "form": form,
                            "gloss": clean_gloss(w.get("gloss", "")),
                            "strongs": w.get("strongsNumber", ""),
                            "pointed": pointed(form),
                        }
                    )
                if book == "Daniel":
                    rch, rv = dan_english(ch, item["verse"])
                else:
                    rch, rv = ch, item["verse"]
                key = "%s.%d.%d" % (book, rch, rv)
                out[key] = {
                    "book": book,
                    "data_ch": ch,
                    "data_v": item["verse"],
                    "ref_ch": rch,
                    "ref_v": rv,
                    "text": " ".join(w["form"] for w in words),
                    "words": words,
                }
    json.dump(out, open(path, "w"), ensure_ascii=False)
    return out


def used_aramaic_refs():
    src = open(os.path.join(ROOT, "lib/language-courses/aramaic-corpus.ts"), encoding="utf-8").read()
    used = set()
    for m in re.finditer(r"(Daniel|Ezra)\s+(\d+):(\d+)(?:[–-](\d+))?", src):
        b, ch, a, z = m.group(1), int(m.group(2)), int(m.group(3)), m.group(4)
        z = int(z) if z else a
        for v in range(a, z + 1):
            used.add((b, ch, v))
    return used


def used_exegesis_refs():
    used = set()
    for name in ("aramaic-exegesis.ts", "aramaic-exegesis-more.ts"):
        src = open(os.path.join(ROOT, "lib/language-courses", name), encoding="utf-8").read()
        for m in re.finditer(r"reference:\s*['\"]([^'\"]+)['\"]", src):
            for mm in re.finditer(r"(Daniel|Ezra)\s+(\d+):(\d+)(?:[–-](\d+))?", m.group(1)):
                b, ch, a, z = mm.group(1), int(mm.group(2)), int(mm.group(3)), mm.group(4)
                z = int(z) if z else a
                for v in range(a, z + 1):
                    used.add((b, ch, v))
    return used


# ---------------------------------------------------------------- plans
GREEK_RANGES = [
    (8, 1, 3), (8, 4, 8), (8, 9, 10), (8, 11, 15), (8, 16, 21), (8, 22, 25),
    (8, 26, 29), (8, 30, 33), (8, 34, 39), (8, 40, 45), (8, 46, 48), (8, 49, 56),
    (9, 1, 2), (9, 3, 5), (9, 6, 9), (9, 10, 11), (9, 12, 17), (9, 18, 22),
    (9, 23, 27), (9, 28, 36), (9, 37, 42), (9, 43, 45), (9, 46, 50),
    (9, 51, 56), (9, 57, 62),
    (10, 1, 2), (10, 3, 7), (10, 8, 12), (10, 13, 16), (10, 17, 20),
    (10, 21, 24), (10, 25, 28), (10, 29, 37), (10, 38, 42),
]

HEBREW_RANGES = [
    (12, 1, 2), (12, 3, 3), (12, 4, 4), (12, 5, 5), (12, 6, 7), (12, 8, 9),
    (12, 10, 11), (12, 12, 13), (12, 14, 16), (12, 17, 18), (12, 19, 20),
    (13, 1, 4), (13, 5, 7), (13, 8, 9), (13, 10, 11), (13, 12, 13), (13, 14, 18),
    (14, 1, 3), (14, 4, 6), (14, 7, 9), (14, 10, 12), (14, 13, 16),
    (14, 17, 20), (14, 21, 24),
    (15, 1, 3), (15, 4, 6), (15, 7, 8), (15, 9, 11), (15, 12, 16), (15, 17, 21),
]

# English references only; the reader's chapter numbers are the course's.
ARAMAIC_PLANS = [
    ("Daniel", 2, 4, "the court formula חֱיִי לְעָלְמִין, live forever; the verb at the end of the greeting"),
    ("Daniel", 2, 11, "existential אִיתַי and the adjective יַקִּירָה, difficult or weighty"),
    ("Daniel", 2, 13, "the decree went out; the Hithpeel participle מִתְקַטְּלִין, being killed"),
    ("Daniel", 2, 22, "the Peal active participle גָּלֵא, who reveals, with determined abstract plurals"),
    ("Daniel", 2, 24, "the Haphel infinitive לְהוֹבָדָה, to destroy; the causative stem"),
    ("Daniel", 2, 36, "a verbless clause דְּנָה חֶלְמָא and the imperfect נֵאמַר, we will say"),
    ("Daniel", 2, 43, "Hithpaal מִתְעָרְבִין, mixing themselves, and the negated periphrastic future"),
    ("Daniel", 2, 45, "the Ithpeel perfect אִתְגְּזֶרֶת, was cut out"),
    ("Daniel", 3, 8, "the idiom אֲכַלוּ קַרְצֵיהוֹן, literally ate their pieces, meaning accused"),
    ("Daniel", 3, 21, "the Peil perfect כְּפִתוּ, they were bound; the loanword סַרְבָּלֵיהוֹן"),
    ("Daniel", 4, 10, "the periphrastic חָזֵה הֲוֵית, I was seeing, a participle with הֲוָא"),
    ("Daniel", 4, 19, "the Ithpolel אֶשְׁתּוֹמַם, I was astonished"),
    ("Daniel", 6, 11, "the paired Peal participles בָּעֵא וּמִתְחַנֵּן, praying and supplicating"),
    ("Daniel", 6, 27, "the Shaphel participle מְשֵׁיזִב beside the Haphel מַצִּל"),
    ("Ezra", 4, 8, "the Peal perfect כְּתַבוּ, they wrote, and the determined אִגְּרָה, letter"),
    ("Ezra", 4, 12, "the passive participle יְדִיעַ with the imperative לֶהֱוֵא, let it be known"),
    ("Ezra", 4, 18, "the passive participle מְפָרַשׁ with the Peal perfect קֱרִי, it was read plainly"),
    ("Ezra", 5, 2, "the narrative chain קָמוּ and וְשָׁרִיו לְמִבְנֵא, they arose and began to build"),
    ("Ezra", 5, 17, "the Ithpeel imperfect יִתְבַּקַּר, let search be made"),
    ("Ezra", 6, 2, "the Ithpeel perfect וְהִשְׁתְּכַח, and there was found"),
    ("Ezra", 6, 15, "the Shaphel וְשֵׁיצִיא, and it was finished; the shaphel is not a hithpaal"),
    ("Ezra", 7, 13, "the Hithpaal participle מִתְנַדַּב, everyone who is willing"),
    ("Ezra", 7, 17, "the adverb אָסְפַּרְנָא with the imperfect תִקְנֵא, you shall diligently buy"),
    ("Ezra", 7, 22, "the weights and measures in the decree, כַּכְּרִין and כֹּרִין"),
]


def build_plans():
    greek = []
    for ch, a, z in GREEK_RANGES:
        greek.append(
            {
                "lang": "greek",
                "slug": "luke-more2-%d-%d" % (ch, a),
                "book": "Luke",
                "ch": ch,
                "a": a,
                "z": z,
                "reference": "Luke %d:%d–%d" % (ch, a, z),
                "href": "/word/read?book=Luke&chapter=%d" % ch,
            }
        )
    latin = []
    for item in greek:
        latin.append(
            {
                **item,
                "lang": "latin",
                "slug": "luke-more2-%d-%d" % (item["ch"], item["a"]),
                "href": "/word/read?book=Luke&chapter=%d&translation=VUL" % item["ch"],
            }
        )
    hebrew = []
    for ch, a, z in HEBREW_RANGES:
        hebrew.append(
            {
                "lang": "hebrew",
                "slug": "gen-more-%d-%d" % (ch, a),
                "book": "Genesis",
                "ch": ch,
                "a": a,
                "z": z,
                "reference": "Genesis %d:%d" % (ch, a)
                if a == z
                else "Genesis %d:%d–%d" % (ch, a, z),
                "href": "/word/read?book=Genesis&chapter=%d" % ch,
                "hint": "Genesis 12 is also a Workbench text: read the line, do not answer a Workbench question here."
                if ch == 12
                else "",
            }
        )
    used = used_exegesis_refs()
    aramaic = []
    for book, ch, v, hint in ARAMAIC_PLANS:
        if (book, ch, v) in used:
            continue
        aramaic.append(
            {
                "lang": "aramaic",
                "slug": "exe-more2-%s-%d-%d" % (book.lower(), ch, v),
                "book": book,
                "ch": ch,
                "a": v,
                "z": v,
                "reference": "%s %d:%d" % (book, ch, v),
                "href": "/word/read?book=%s&chapter=%d&translation=ESV" % (book, ch),
                "hint": hint,
                "stageId": "exegesis",
            }
        )
    return {"greek": greek, "latin": latin, "hebrew": hebrew, "aramaic": aramaic}


# ---------------------------------------------------------------- prompts
COMMON = """You are drafting lessons for a public-domain-style Bible language course.
Return JSON only, of the form {"lessons":[{...}]}.
Each lesson object has: slug (string), title (string, sentence case), aim (string),
practices (array of 2 short strings), notes (array of exactly 1 object with title and body),
steps (array of 2 or 3 objects with title, body, and lines), checks (array of 2 or 3 objects with prompt and answer).
Each line object has form, sound, gloss, and optional note and href.

Hard rules:
- Use only forms that appear in the supplied verse text, copied exactly. Never invent a word or a verse.
- One new grammatical point per lesson. Teach that point in the note and in one step.
- Name a construction only when you are sure of it. When in doubt, describe the form and its gloss instead of giving it a label.
- Do not put a verse number or reference in the title.
- Do not claim a vowel that the pointed text does not show. Check the pointing before naming tsere, hiriq, qamats, or holem.
- Prefer a short phrase from the verse over a single isolated word when the phrase makes the point clear.
- Prose is short and plain. No long quotations. Never quote a full ESV verse.
- checks ask about the lesson's point; answers are one sentence.
- Name one public-domain grammar in a short clause at most once per lesson, only from the allowed list.
- Do not mention forbidden grammars.
- No markdown, no headings, no emoji.
"""

GREEK_RULES = """Greek specifics:
- Erasmian sound: beta is b, eta is ay, omicron is o, upsilon is like French u (write u or ü consistently), chi is kh, theta is th, phi is f. Rough breathing is h. ὁ is ho; καί is kye. αυ is ow, ευ is eh-oo, ου is oo, ηυ is AYOO.
- A grave is a softened acute: do not stress it as a separate sound.
- Sound is hyphenated syllables with the stressed syllable in CAPITALS, e.g. e-pe-KHAY-ray-san.
- A verb inside ὅτι, ἵνα, ἐάν, a relative pronoun, or ὅπου is not the main verb. Name the main verb outside it.
- ἵνα means purpose only when it means "in order that". Do not call every ἵνα purpose.
- href may be a G number only when that number is in the supplied word data. Otherwise omit href.
- Allowed grammars: Machen, Robertson, Burton, Smyth, Thayer, Abbott-Smith.
- Forbidden: Mounce, Wallace, BDAG, Weingreen, Joüon–Muraoka, Waltke–O'Connor, Rosenthal, Alger Johns, Wheelock.
"""

LATIN_RULES = """Latin specifics (Clementine, ecclesiastical):
- soft c before e/i is ch (cena = CHEH-nah), never ts or k. cc before e/i is t-ch (ecce = EHT-cheh). gn is ny. g before e/i is j.
- Do not write tsee for ci or chee for a hard c before a/o/u.
- sc before e/i is sh. ti before a vowel is ts only when unstressed and not after s, t, or x; a stressed i keeps t.
- æ and œ are eh. cui is kwee. Christus is KREE-stoos. z is dz.
- Do not skip enim or autem; give them a gloss.
- Sound is hyphenated syllables with the stressed syllable in CAPITALS.
- Latin is a bridge, never the original of Luke. Say so where it matters, but do not repeat it mechanically.
- Omit href unless a verified L-number is supplied. None is supplied here, so omit href.
- Allowed grammars: Allen and Greenough, Bennett, Lewis and Short.
- Forbidden: Mounce, Wallace, BDAG, Weingreen, Joüon–Muraoka, Waltke–O'Connor, Rosenthal, Alger Johns, Wheelock.
"""

HEBREW_RULES = """Hebrew specifics:
- qamats and patah are a; qamats qatan is o; tsere and segol are e; hireq is i; hireq-yod is ee; holem is o; shureq is oo.
- vocal shewa is short e; silent shewa is omitted; hateph is a, e, or o.
- dagesh changes bet, kaf, and pe only; do not double a dagesh forte.
- chet is kh; ayin is often silent; sin is s; shin is sh; final kaf is kh.
- יְהוָה is read a-do-nai.
- Sound is lowercase hyphenated syllables, no capital stress.
- Glosses follow the ESV.
- Skip unpointed words and omitted short words; do not build a line on them.
- Text is right to left; write forms as pointed Hebrew.
- href may be an H number only when that number is in the supplied word data.
- Allowed grammars: Gesenius–Kautzsch–Cowley, BDB, Davidson, Harper.
- Forbidden: Mounce, Wallace, BDAG, Weingreen, Joüon–Muraoka, Waltke–O'Connor, Rosenthal, Alger Johns, Wheelock.
- Genesis 12 is also a Workbench text: read the line as Reader text, but do not answer a Workbench question in a Reader note.
"""

ARAMAIC_RULES = """Aramaic specifics:
- Use the reader's English chapter numbers. Daniel 4:1–3 is Hebrew 3:31–33; the rest of English Daniel 4 is Hebrew chapter 4 with a three-verse offset; English Daniel 5:31 is Hebrew 6:1. The supplied reference is already English.
- qamats and patah are a; qamats qatan is o; tsere and segol are e; hireq is i; hireq-yod is ee; holem is o; shureq is oo.
- vocal shewa is short e; silent shewa is omitted; hateph is a, e, or o.
- dagesh changes bet, kaf, and pe only; do not double a dagesh forte.
- chet is kh; ayin is often silent; sin is s; shin is sh; final kaf is kh.
- Sound is lowercase hyphenated syllables, no capital stress.
- Keep these facts: תְּלָתָה and תְּלָתָא are three; שֵׁת is six; the passive of find is הִשְׁתְּכַח; the shaphel is not a hithpaal; Daniel 6:10 בָּרֵךְ is a participle with tsere, while Daniel 2:19 בָּרִךְ is finite with hiriq; Daniel 3:24 רְמֵינָא is "we threw"; גְּמִיר is complete; Jeremiah 10:11 uses Aramaic אֵלֶּה.
- Do not call the participle מְבָרַךְ in Daniel 2:20 a tsere form; its vowel is qamats. The tsere belongs to בָּרֵךְ in Daniel 6:10.
- One point per lesson: what the Aramaic adds to the English. Vary the point; do not repeat the determined-state lesson from Corpus and do not repeat a point already made at Exegesis.
- href may be an H number only when that number is in the supplied word data. No A-number links.
- Allowed grammars: Kautzsch, Marti.
- Forbidden: Rosenthal, Alger Johns, Mounce, Wallace, BDAG, Weingreen, Joüon–Muraoka, Waltke–O'Connor, Wheelock.
"""

LANG_RULES = {
    "greek": GREEK_RULES,
    "latin": LATIN_RULES,
    "hebrew": HEBREW_RULES,
    "aramaic": ARAMAIC_RULES,
}


def verse_payload(plan, data):
    lang = plan["lang"]
    verses = []
    if lang == "greek":
        for ch, v in [(plan["ch"], x) for x in range(plan["a"], plan["z"] + 1)]:
            item = data[str(ch)].get(str(v))
            if not item:
                continue
            words = [
                "%s | %s | %s | %s" % (w["form"], w["gloss"], w["strongs"], w["morph"])
                for w in item["words"]
            ]
            verses.append({"ref": "Luke %d:%d" % (ch, v), "text": item["text"], "words": words})
    elif lang == "latin":
        for v in range(plan["a"], plan["z"] + 1):
            item = data[str(plan["ch"])].get(str(v))
            if item:
                verses.append({"ref": "Luke %d:%d" % (plan["ch"], v), "text": item["text"]})
    elif lang == "hebrew":
        for v in range(plan["a"], plan["z"] + 1):
            item = data[str(plan["ch"])].get(str(v))
            if not item:
                continue
            words = [
                "%s | %s | %s%s" % (w["form"], w["gloss"], w["strongs"], "" if w["pointed"] else " | UNPOINTED, skip")
                for w in item["words"]
            ]
            verses.append({"ref": "Genesis %d:%d" % (plan["ch"], v), "text": item["text"], "words": words})
    else:
        for key, item in ARA.items():
            if item["book"] != plan["book"]:
                continue
            if item["ref_ch"] != plan["ch"] or not (plan["a"] <= item["ref_v"] <= plan["z"]):
                continue
            words = [
                "%s | %s | %s%s" % (w["form"], w["gloss"], w["strongs"], "" if w["pointed"] else " | UNPOINTED, skip")
                for w in item["words"]
            ]
            verses.append(
                {
                    "ref": "%s %d:%d" % (plan["book"], item["ref_ch"], item["ref_v"]),
                    "text": item["text"],
                    "words": words,
                }
            )
        verses.sort(key=lambda x: int(x["ref"].split(":")[1]))
    return verses


def draft_batch(items):
    lang = items[0]["lang"]
    payload = []
    for plan in items:
        payload.append(
            {
                "slug": plan["slug"],
                "reference": plan["reference"],
                "href": plan["href"],
                "verses": verse_payload(plan, DATA[lang]),
                "hint": plan.get("hint", ""),
            }
        )
    user = (
        "Draft %d lessons in verse order. Return exactly one lesson for each plan slug.\n"
        "Set each lesson slug to the plan slug. Do not add a passage field; the caller adds it.\n"
        "For every line, form must be an exact substring of one supplied verse (or of the "
        "supplied range, in order). Sound must follow the course system. Gloss must fit the context.\n"
        "href must be omitted unless the exact G or H number appears in the supplied words.\n"
        "Plans:\n%s" % (len(items), json.dumps(payload, ensure_ascii=False))
    )
    out = ds(
        [
            {"role": "system", "content": COMMON + "\n" + LANG_RULES[lang]},
            {"role": "user", "content": user},
        ]
    )
    return parse_json(out).get("lessons", [])


def passage_index(plan, lang):
    verses = verse_payload(plan, DATA[lang])
    full = " ".join(v["text"] for v in verses)
    if lang == "greek":
        hay = norm_greek(full)
    elif lang in ("hebrew", "aramaic"):
        hay = norm_heb(full)
    else:
        hay = norm_latin(full)
    strongs = set()
    words = []
    for v in verses:
        for w in v.get("words", []):
            if "|" in w:
                bits = [b.strip() for b in w.split("|")]
                if len(bits) > 2 and bits[2][:1] in ("G", "H"):
                    num = re.sub(r"[^0-9]", "", bits[2])
                    strongs.add(num)
                    words.append((bits[0], bits[2][:1] + num))
    return hay, strongs, words


def hebrew_sound_issues(form, sound):
    out = []
    s = sound.lower()
    w = unicodedata.normalize("NFC", form)
    hireq_yod = False
    if "\u05B4" in w:
        tail = w.split("\u05B4", 1)[1]
        hireq_yod = "\u05D9" in tail
    if "\u05B4" in w and not hireq_yod and "ee" in s:
        out.append("hireq without yod is i, not ee")
    if ("\u05D5\u05BC" in w) and "oo" not in s and "u" not in s:
        out.append("shureq is oo")
    return out


def latin_sound_issues(form, sound):
    out = []
    w = form.lower()
    s = sound.lower()
    if re.search(r"(?<!s)cc[ei]", w) and "tch" not in s and "t-ch" not in s:
        out.append("cc before e/i must be t-ch")
    elif re.search(r"(?<!s)c[ei]", w) and "ch" not in s:
        out.append("c before e/i must be ch")
    if "gn" in w and "ny" not in s and "n-y" not in s:
        out.append("gn must be ny")
    if re.search(r"sc[ei]", w) and "sh" not in s:
        out.append("sc before e/i must be sh")
    if re.search(r"g[ei](?!n)", w) and "j" not in s and "y" not in s:
        out.append("g before e/i must be j")
    return out


def greek_sound_issues(form, sound):
    out = []
    w = unicodedata.normalize("NFC", form)
    s = sound.lower()
    if "β" in w and "v" in s:
        out.append("beta is b, not v")
    if "χ" in w and "kh" not in s:
        out.append("chi must be kh")
    if "θ" in w and "th" not in s:
        out.append("theta must be th")
    if "φ" in w and "f" not in s and "ph" not in s:
        out.append("phi must be f")
    return out



def sound_parts(sound):
    return len([p for p in re.split(r"[-\s]+", sound.strip()) if p])


def syllable_count(form):
    total = 0
    for word in form.split():
        s = norm_greek(word)
        total += len(re.findall(r"[αεηιουω]+", s))
    return total



def validate_lessons(items, lessons, lang):
    by_slug = {x.get("slug"): x for x in lessons if isinstance(x, dict)}
    problems = []
    for plan in items:
        lesson = by_slug.get(plan["slug"])
        if not lesson:
            problems.append("missing lesson %s" % plan["slug"])
            continue
        hay, strongs, words = passage_index(plan, lang)
        if not lesson.get("title") or not lesson.get("aim"):
            problems.append("%s: missing title or aim" % plan["slug"])
        notes = lesson.get("notes") or []
        if len(notes) != 1 or not notes[0].get("body"):
            problems.append("%s: need exactly one note" % plan["slug"])
        steps = lesson.get("steps") or []
        if not (2 <= len(steps) <= 3):
            problems.append("%s: need 2-3 steps" % plan["slug"])
        checks = lesson.get("checks") or []
        if not (2 <= len(checks) <= 3):
            problems.append("%s: need 2-3 checks" % plan["slug"])
        for si, step in enumerate(steps):
            for li, line in enumerate(step.get("lines") or []):
                form = (line.get("form") or "").strip()
                if not form:
                    problems.append("%s: empty form steps.%d.lines.%d" % (plan["slug"], si, li))
                    continue
                if lang == "greek":
                    ok = norm_greek(form) and norm_greek(form) in hay
                elif lang in ("hebrew", "aramaic"):
                    ok = norm_heb(form) and norm_heb(form) in hay
                else:
                    ok = norm_latin(form) and norm_latin(form) in hay
                if not ok:
                    problems.append(
                        "%s: form not in passage: %s (steps.%d.lines.%d)"
                        % (plan["slug"], form, si, li)
                    )
                if not line.get("sound") or re.search(r"[\u0590-\u05FF\u0370-\u03FF]", line.get("sound", "")):
                    problems.append("%s: bad sound steps.%d.lines.%d" % (plan["slug"], si, li))
                elif lang == "greek":
                    for msg in greek_sound_issues(form, line.get("sound", "")):
                        problems.append("%s: %s: %s (steps.%d.lines.%d)" % (plan["slug"], msg, form, si, li))
                elif lang == "latin":
                    for msg in latin_sound_issues(form, line.get("sound", "")):
                        problems.append("%s: %s: %s (steps.%d.lines.%d)" % (plan["slug"], msg, form, si, li))
                elif lang in ("hebrew", "aramaic"):
                    for msg in hebrew_sound_issues(form, line.get("sound", "")):
                        problems.append("%s: %s: %s (steps.%d.lines.%d)" % (plan["slug"], msg, form, si, li))
                if not line.get("gloss"):
                    problems.append("%s: missing gloss steps.%d.lines.%d" % (plan["slug"], si, li))
                href = line.get("href")
                if href:
                    num = re.sub(r"[^0-9]", "", str(href))
                    if not re.match(r"^/lexicon/[GH]\d+", str(href)):
                        problems.append("%s: odd href %s" % (plan["slug"], href))
                    elif num not in strongs:
                        problems.append("%s: href number not in passage: %s" % (plan["slug"], href))
        sounds = {}
        for st in (lesson.get("steps") or []):
            for l in (st.get("lines") or []):
                snd = (l.get("sound") or "").strip().lower()
                frm = l.get("form") or ""
                if not snd:
                    continue
                nf = norm_heb(frm) if lang in ("hebrew", "aramaic") else (norm_latin(frm) if lang == "latin" else norm_greek(frm))
                if snd in sounds and sounds[snd] != nf:
                    problems.append("%s: same sound used for different forms: %s" % (plan["slug"], snd))
                else:
                    sounds[snd] = nf
        if lang == "latin":
            low = " ".join(v["text"].lower() for v in verse_payload(plan, DATA[lang]))
            shown = " ".join(
                ((l.get("form") or "") + " " + (l.get("gloss") or "")).lower()
                for st in (lesson.get("steps") or [])
                for l in (st.get("lines") or [])
            )
            for particle in ("autem", "enim"):
                if re.search(r"\b" + particle + r"\b", low) and particle not in shown:
                    problems.append("%s: %s appears in the passage but is skipped" % (plan["slug"], particle))
    return problems


def repair_batch(items, lessons, problems):
    lang = items[0]["lang"]
    payload = []
    for plan in items:
        payload.append(
            {
                "slug": plan["slug"],
                "reference": plan["reference"],
                "verses": verse_payload(plan, DATA[lang]),
            }
        )
    user = (
        "These drafted lessons failed validation. Fix only the listed problems. Keep all other text.\n"
        "For an invalid form, replace it with an exact substring of the supplied verse that makes the same point.\n"
        "For an invalid href, remove it or use an exact number from the supplied words.\n"
        "For a bad sound, respell the same form in the course system.\n"
        "Latin gn is ny (stagnum = STAH-nyoom); Latin c before e/i is ch, never ts. "
        "If autem or enim appears in the passage, one line must include that word.\n"
        "Problems:\n%s\n\nVerses:\n%s\n\nLessons:\n%s"
        % (
            "\n".join(problems),
            json.dumps(payload, ensure_ascii=False),
            json.dumps(lessons, ensure_ascii=False),
        )
    )
    out = ds(
        [
            {"role": "system", "content": COMMON + "\n" + LANG_RULES[lang]},
            {"role": "user", "content": user},
        ]
    )
    return parse_json(out).get("lessons", lessons)


def review_batch(items, lessons):
    lang = items[0]["lang"]
    payload = []
    for plan in items:
        payload.append(
            {
                "slug": plan["slug"],
                "reference": plan["reference"],
                "verses": verse_payload(plan, DATA[lang]),
            }
        )
    user = (
        "Review these lessons only for: (1) a wrong main verb, (2) a wrong sound under the course system, "
        "(3) an invented or missing word, (4) a wrong case, gender, or number claim.\n"
        "Check every sound against its own form, syllable by syllable; never reuse the sound of another form. "
        "A one-syllable form needs a one-syllable sound. Check every vowel name against the pointing.\n"
        "Do not restyle prose, do not add material, and do not comment on anything else.\n"
        "Return {\"issues\":[{\"slug\":..., \"path\":\"steps.0.lines.1.sound\", \"problem\":..., \"replacement\":...}]}.\n"
        "path uses dots and indexes. replacement is the corrected string for that field only. "
        "If there are no issues, return {\"issues\":[]}.\n\nVerses:\n%s\n\nLessons:\n%s"
        % (json.dumps(payload, ensure_ascii=False), json.dumps(lessons, ensure_ascii=False))
    )
    out = ds(
        [
            {"role": "system", "content": COMMON + "\n" + LANG_RULES[lang]},
            {"role": "user", "content": user},
        ],
        temperature=0.1,
    )
    return parse_json(out).get("issues", [])


def set_path(obj, path, value):
    cur = obj
    parts = path.split(".")
    for p in parts[:-1]:
        if p.isdigit():
            cur = cur[int(p)]
        else:
            cur = cur[p]
    last = parts[-1]
    if last.isdigit():
        cur[int(last)] = value
    else:
        cur[last] = value


def get_path(obj, path):
    cur = obj
    for p in path.split("."):
        cur = cur[int(p)] if p.isdigit() else cur[p]
    return cur


def apply_issues(lesson, issues):
    applied = 0
    for issue in issues:
        path = issue.get("path") or ""
        rep = issue.get("replacement")
        if rep is None or not path:
            continue
        try:
            old = get_path(lesson, path)
        except Exception:
            continue
        if path.endswith(".form"):
            lang = None
            if re.search(r"[\u0370-\u03FF]", str(old) + str(rep)):
                lang = "greek"
            if not str(rep).strip():
                continue
        set_path(lesson, path, rep)
        applied += 1
    return applied


# ---------------------------------------------------------------- assembly
def clean_lesson(plan, lesson):
    lang = plan["lang"]
    hay, strongs, words = passage_index(plan, lang)
    out = {
        "slug": plan["slug"],
        "title": str(lesson.get("title", "")).strip(),
        "aim": str(lesson.get("aim", "")).strip(),
        "practices": [str(x).strip() for x in (lesson.get("practices") or [])][:2],
    }
    while len(out["practices"]) < 2:
        out["practices"].append("Say the line aloud")
    out["passage"] = {"reference": plan["reference"], "href": plan["href"]}
    out["status"] = "ready"
    if lang == "aramaic":
        out["stageId"] = plan.get("stageId", "exegesis")
    notes = lesson.get("notes") or []
    out["notes"] = [
        {
            "title": str(notes[0].get("title", "The point")).strip() if notes else "The point",
            "body": str(notes[0].get("body", "")).strip() if notes else "",
        }
    ]
    steps = []
    used_sounds = set()
    heard = {}
    for step in (lesson.get("steps") or [])[:3]:
        lines = []
        for line in (step.get("lines") or [])[:3]:
            form = str(line.get("form", "")).strip()
            sound = str(line.get("sound", "")).strip()
            if not form or not sound:
                continue
            if re.search(r"[\u0590-\u05FF\u0370-\u03FF]", sound):
                continue
            if lang == "greek":
                ok = norm_greek(form) in hay
            elif lang in ("hebrew", "aramaic"):
                ok = norm_heb(form) in hay
            else:
                ok = norm_latin(form) in hay
            if not ok:
                continue
            nform = norm_heb(form) if lang in ("hebrew", "aramaic") else (norm_latin(form) if lang == "latin" else norm_greek(form))
            if nform in used_sounds:
                continue
            used_sounds.add(nform)
            skey = sound.lower()
            if skey in heard and heard[skey] != nform:
                continue
            heard[skey] = nform
            item = {
                "form": form,
                "sound": sound,
                "gloss": str(line.get("gloss", "")).strip(),
            }
            if line.get("note"):
                item["note"] = str(line["note"]).strip()
            href = line.get("href")
            if href and lang != "latin":
                num = re.sub(r"[^0-9]", "", str(href))
                if num in strongs and re.match(r"^/lexicon/[GH]\d+", str(href)):
                    item["href"] = str(href).strip()
            if "href" not in item and lang != "latin" and " " not in form:
                nf = norm_heb(form) if lang in ("hebrew", "aramaic") else norm_greek(form)
                for wform, strong in words:
                    wf = norm_heb(wform) if lang in ("hebrew", "aramaic") else norm_greek(wform)
                    if wf == nf:
                        item["href"] = "/lexicon/" + strong
                        break
            lines.append(item)
        if lines:
            steps.append(
                {
                    "title": str(step.get("title", "")).strip(),
                    "body": str(step.get("body", "")).strip(),
                    "lines": lines,
                }
            )
    out["steps"] = steps
    checks = []
    for check in (lesson.get("checks") or [])[:3]:
        checks.append(
            {"prompt": str(check.get("prompt", "")).strip(), "answer": str(check.get("answer", "")).strip()}
        )
    out["checks"] = checks
    return out


def emit_ts(lessons, export_name):
    lines = ["import type { CourseLesson } from './types'", "", "export const %s: CourseLesson[] = [" % export_name]
    for lesson in lessons:
        lines.append("  {")
        lines.append("    slug: %s," % ts(lesson["slug"]))
        lines.append("    title: %s," % ts(lesson["title"]))
        lines.append("    aim: %s," % ts(lesson["aim"]))
        lines.append("    practices: [%s]," % ", ".join(ts(x) for x in lesson["practices"]))
        lines.append(
            "    passage: { reference: %s, href: %s },"
            % (ts(lesson["passage"]["reference"]), ts(lesson["passage"]["href"]))
        )
        lines.append("    status: 'ready',")
        if lesson.get("stageId"):
            lines.append("    stageId: %s," % ts(lesson["stageId"]))
        lines.append("    notes: [")
        for note in lesson["notes"]:
            lines.append("      { title: %s, body: %s }," % (ts(note["title"]), ts(note["body"])))
        lines.append("    ],")
        lines.append("    steps: [")
        for step in lesson["steps"]:
            lines.append("      {")
            lines.append("        title: %s," % ts(step["title"]))
            lines.append("        body: %s," % ts(step["body"]))
            lines.append("        lines: [")
            for line in step["lines"]:
                bits = [
                    "form: %s" % ts(line["form"]),
                    "sound: %s" % ts(line["sound"]),
                    "gloss: %s" % ts(line["gloss"]),
                ]
                if line.get("note"):
                    bits.append("note: %s" % ts(line["note"]))
                if line.get("href"):
                    bits.append("href: %s" % ts(line["href"]))
                lines.append("          { %s }," % ", ".join(bits))
            lines.append("        ],")
            lines.append("      },")
        lines.append("    ],")
        lines.append("    checks: [")
        for check in lesson["checks"]:
            lines.append(
                "      { prompt: %s, answer: %s }," % (ts(check["prompt"]), ts(check["answer"]))
            )
        lines.append("    ],")
        lines.append("  },")
    lines.append("]")
    return "\n".join(lines) + "\n"


# ---------------------------------------------------------------- main
DATA = {}
ARA = {}


def run_lang(lang, items):
    global DATA
    if lang not in DATA:
        DATA[lang] = {
            "greek": load_greek,
            "latin": load_latin,
            "hebrew": load_hebrew,
            "aramaic": load_aramaic,
        }[lang]()
    out_path = os.path.join(STATE, "lessons_%s2.json" % lang)
    done = json.load(open(out_path)) if os.path.exists(out_path) else []
    start = len(done)
    if start >= len(items):
        print("%s: already drafted %d" % (lang, len(done)))
        return done
    index = start
    limit = int(os.environ.get("LIMIT", "0"))
    while index < len(items) and (not limit or index < start + limit):
        size = 4
        batch = items[index : index + size]
        print("%s: draft %d-%d of %d" % (lang, index + 1, index + len(batch), len(items)), flush=True)
        lessons = draft_batch(batch)
        problems = validate_lessons(batch, lessons, lang)
        for _ in range(2):
            if not problems:
                break
            print("  repair %d problems" % len(problems), flush=True)
            lessons = repair_batch(batch, lessons, problems)
            problems = validate_lessons(batch, lessons, lang)
        if problems:
            print("  residual: %s" % "; ".join(problems[:4]), flush=True)
        print("  review", flush=True)
        try:
            issues = review_batch(batch, lessons)
        except SystemExit:
            raise
        except Exception as exc:
            issues = []
            print("  review skipped: %s" % type(exc).__name__, flush=True)
        by_slug = {x.get("slug"): x for x in lessons if isinstance(x, dict)}
        applied = 0
        for issue in issues:
            lesson = by_slug.get(issue.get("slug"))
            if lesson:
                applied += apply_issues(lesson, [issue])
        if applied:
            print("  applied %d review fixes" % applied, flush=True)
        problems = validate_lessons(batch, lessons, lang)
        if problems:
            print("  repair after review: %d problems" % len(problems), flush=True)
            lessons = repair_batch(batch, lessons, problems)
            problems = validate_lessons(batch, lessons, lang)
        if problems:
            print("  residual after review: %s" % "; ".join(problems[:4]), flush=True)
            RESIDUE.setdefault(lang, []).extend(problems)
        for pos, plan in enumerate(batch):
            lesson = by_slug.get(plan["slug"])
            if not lesson and len(lessons) == len(batch):
                lesson = lessons[pos]
            if not lesson:
                raise SystemExit("missing lesson after repair: %s" % plan["slug"])
            done.append(clean_lesson(plan, lesson))
        json.dump(done, open(out_path, "w"), ensure_ascii=False, indent=1)
        index += len(batch)
    return done


def write_modules():
    specs = {
        "greek": ("greek-luke-more2.ts", "greekLukeMore2Lessons", "luke-more2"),
        "latin": ("latin-luke-more2.ts", "latinLukeMore2Lessons", "luke-more2"),
        "hebrew": ("hebrew-genesis-more.ts", "hebrewGenesisMoreLessons", "gen-more"),
        "aramaic": ("aramaic-exegesis-more2.ts", "aramaicExegesisMore2Lessons", "exe-more2"),
    }
    for lang, (fname, export_name, prefix) in specs.items():
        lessons = json.load(open(os.path.join(STATE, "lessons_%s2.json" % lang)))
        seen = set()
        for lesson in lessons:
            slug = lesson["slug"]
            if slug in seen:
                slug = re.sub(r"^" + re.escape(prefix), prefix + "-2", slug)
                lesson["slug"] = slug
            seen.add(slug)
        open(os.path.join(ROOT, "lib/language-courses", fname), "w", encoding="utf-8").write(
            emit_ts(lessons, export_name)
        )
        print("wrote %s (%d)" % (fname, len(lessons)))


def wire():
    edits = [
        (
            "greek.ts",
            "import { greekLukeMoreLessons } from './greek-luke-more'\n",
            "import { greekLukeMoreLessons } from './greek-luke-more'\nimport { greekLukeMore2Lessons } from './greek-luke-more2'\n",
        ),
        (
            "greek.ts",
            "    ...greekLukeMoreLessons,\n",
            "    ...greekLukeMoreLessons,\n    ...greekLukeMore2Lessons,\n",
        ),
        (
            "latin.ts",
            "import { latinLukeMoreLessons } from './latin-luke-more'\n",
            "import { latinLukeMoreLessons } from './latin-luke-more'\nimport { latinLukeMore2Lessons } from './latin-luke-more2'\n",
        ),
        (
            "latin.ts",
            "    ...latinLukeMoreLessons,\n",
            "    ...latinLukeMoreLessons,\n    ...latinLukeMore2Lessons,\n",
        ),
        (
            "hebrew.ts",
            "import { hebrewBabelLessons } from './hebrew-babel'\n",
            "import { hebrewBabelLessons } from './hebrew-babel'\nimport { hebrewGenesisMoreLessons } from './hebrew-genesis-more'\n",
        ),
        (
            "hebrew.ts",
            "    ...hebrewBabelLessons,\n",
            "    ...hebrewBabelLessons,\n    ...hebrewGenesisMoreLessons,\n",
        ),
        (
            "aramaic.ts",
            "import { aramaicExegesisMoreLessons } from './aramaic-exegesis-more'\n",
            "import { aramaicExegesisMoreLessons } from './aramaic-exegesis-more'\nimport { aramaicExegesisMore2Lessons } from './aramaic-exegesis-more2'\n",
        ),
        (
            "aramaic.ts",
            "    ...aramaicExegesisMoreLessons,\n",
            "    ...aramaicExegesisMoreLessons,\n    ...aramaicExegesisMore2Lessons,\n",
        ),
    ]
    for fname, old, new in edits:
        path = os.path.join(ROOT, "lib/language-courses", fname)
        src = open(path, encoding="utf-8").read()
        if new in src:
            continue
        if src.count(old) != 1:
            raise SystemExit("wire anchor not unique in %s: %r" % (fname, old))
        open(path, "w", encoding="utf-8").write(src.replace(old, new))
        print("wired", fname)


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "all"
    plans = build_plans()
    ARA = load_aramaic()
    if cmd in ("all", "greek"):
        run_lang("greek", plans["greek"])
    if cmd in ("all", "latin"):
        run_lang("latin", plans["latin"])
    if cmd in ("all", "hebrew"):
        run_lang("hebrew", plans["hebrew"])
    if cmd in ("all", "aramaic"):
        run_lang("aramaic", plans["aramaic"])
    if cmd in ("all", "write"):
        write_modules()
    if cmd in ("all", "wire"):
        wire()
    if RESIDUE:
        json.dump(RESIDUE, open(os.path.join(STATE, "residue2.json"), "w"), ensure_ascii=False, indent=1)
        print("residue written:", sum(len(v) for v in RESIDUE.values()), "problems")
    print("DeepSeek calls this run:", CALLS["n"])
