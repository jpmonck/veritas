#!/usr/bin/env python3
"""Build greek-research.ts from the reader’s stored John forms."""
import json
from pathlib import Path

forms = json.loads(Path("/tmp/john-forms.json").read_text())
lemmas = {
    "G1510": "εἰμί",
    "G1096": "γίνομαι",
}
assert [hex(ord(c)) for c in lemmas["G1510"]] == ["0x3b5", "0x1f30", "0x3bc", "0x3af"]
assert [hex(ord(c)) for c in lemmas["G1096"]] == ["0x3b3", "0x3af", "0x3bd", "0x3bf", "0x3bc", "0x3b1", "0x3b9"]

def clean(form: str) -> str:
    return form.replace("¶", "").rstrip(".;·;,")

def phrase(ref: str) -> str:
    chapter, verse, span = ref.split(":")
    words = [clean(w) for w in forms[f"{chapter}:{verse}"]]
    if "-" in span:
        start, end = span.split("-")
        return " ".join(words[int(start):int(end)])
    return words[int(span)]

def fill(text: str) -> str:
    out = []
    i = 0
    while True:
        start = text.find("«", i)
        if start < 0:
            out.append(text[i:])
            break
        out.append(text[i:start])
        end = text.find("»", start)
        token = text[start + 1:end]
        if token.startswith("L"):
            out.append(lemmas["G" + token[1:]])
        else:
            out.append(phrase(token))
        i = end + 1
    return "".join(out)

def sq(text: str) -> str:
    text = fill(text)
    if "'" in text or "\n" in text:
        raise SystemExit("unsafe string: " + text[:80])
    return "'" + text + "'"

def line(form, sound, gloss, note=None, href=None):
    parts = [
        f"form: {sq(form)}",
        f"sound: {sq(sound)}",
        f"gloss: {sq(gloss)}",
    ]
    if note:
        parts.append(f"note: {sq(note)}")
    if href:
        parts.append(f"href: {sq(href)}")
    inner = ", ".join(parts)
    return "          { " + inner + " },"

def step(title, body, lines):
    body_text = fill(body)
    rendered = "\n".join(line(*item) for item in lines)
    return (
        "      {\n"
        f"        title: {sq(title)},\n"
        f"        body: {sq(body)},\n"
        "        lines: [\n"
        f"{rendered}\n"
        "        ],\n"
        "      },"
    )

def check(prompt, answer):
    return f"      {{ prompt: {sq(prompt)}, answer: {sq(answer)} }},"

def lesson(slug, title, aim, practices, reference, chapter, note_title, note, steps, checks):
    practices_text = ", ".join(sq(p) for p in practices)
    steps_text = "\n".join(step(*item) for item in steps)
    checks_text = "\n".join(check(*item) for item in checks)
    return f"""  research({{
    slug: {sq(slug)},
    title: {sq(title)},
    aim: {sq(aim)},
    practices: [{practices_text}],
    reference: {sq(reference)},
    chapter: {chapter},
    noteTitle: {sq(note_title)},
    note: {sq(note)},
    steps: [
{steps_text}
    ],
    checks: [
{checks_text}
    ],
  }}),"""

lessons = []

lessons.append(lesson(
    "research-word-was",
    "The Word was",
    "Hold John 1:1 as evidence: «L1510» names a state, and «L1096» is not in the line.",
    ["«1:1:2» is the verb of each clause", "The headword of «1:1:2» is «L1510», not a separate word"],
    "John 1:1",
    1,
    "A state, three times",
    "The question of this stage is one difference in one author: in the Gospel of John, what is the difference between «L1510» and «L1096»? Each lesson holds one line. The last lesson states the answer from these lines only. In this line the verb is «1:1:2», three times. It names what the Word was. No form of «L1096» is here. Machen parses «1:1:2» as the imperfect of «L1510»: he was. «1:1:2» is not its own headword. The lexicon entry is «L1510», G1510.",
    [
        (
            "He was in the beginning",
            "The first clause is one state. «1:1:2» is the verb. Nothing in the clause says the Word came to be.",
            [("«1:1:0-5»", "en ar-KHAY AYN ho LO-gos", "In the beginning was the Word", "«1:1:2» is the verb. The iota under the eta is silent.", "/lexicon/G1510")],
        ),
        (
            "He was with God, and he was God",
            "The next two clauses use the same verb. Each one names a state. The grave on «1:1:13» is an acute that softened because «1:1:14» follows.",
            [
                ("«1:1:5-12»", "kye ho LO-gos AYN pros ton the-ON", "and the Word was with God", "«1:1:8» is the verb of this clause.", "/lexicon/G1510"),
                ("«1:1:12-17»", "kye the-OS AYN ho LO-gos", "and the Word was God", "«1:1:14» is the verb. The grave on «1:1:13» softened because this verb follows.", "/lexicon/G1510"),
            ],
        ),
    ],
    [
        ("What is the question of this stage?", "In the Gospel of John, what is the difference between «L1510» and «L1096»?"),
        ("What does «1:1:2» name in John 1:1?", "A state. The Word was. The line has no form of «L1096»."),
        ("Which lexicon entry covers «1:1:2»?", "«L1510», G1510. «1:1:2» is not its own headword."),
    ],
))

lessons.append(lesson(
    "research-life-was",
    "Life was in him",
    "Hold John 1:4 as evidence that «1:4:3» names a state that was already there.",
    ["«1:4:3» is the verb of both clauses", "The grave on «1:4:2» softened because the verb follows"],
    "John 1:4",
    1,
    "What was, not what came to be",
    "Both clauses use «1:4:3». Life was in him, and that life was the light. The line does not say life came to be. Burton takes the imperfect as a state that was going on in past time. The grave on «1:4:2» is an acute that softened because «1:4:3» follows. The stress stays on that syllable.",
    [
        (
            "Life was in him",
            "«1:4:3» is the verb. The clause names where life was. It does not name a start.",
            [("«1:4:0-4»", "en ow-TOH zo-AY AYN", "in him was life", "The grave on «1:4:2» softened because «1:4:3» follows.", "/lexicon/G1510")],
        ),
        (
            "The life was the light",
            "The second «1:4:7» is the same verb. It names what the life was. «1:4:6» has the same grave, softened because the verb follows.",
            [("«1:4:4-12»", "kye hay zo-AY AYN to FOHS tohn an-THROH-pohn", "and the life was the light of men", "«1:4:7» is the verb of this clause.", "/lexicon/G1510")],
        ),
    ],
    [
        ("What does «1:4:3» name in John 1:4?", "A state. Life was in him, and the life was the light."),
        ("Does the line use «L1096»?", "No. Both clauses use «1:4:3», from «L1510»."),
        ("Why is the accent on «1:4:2» a grave?", "It is an acute that softened because «1:4:3» follows."),
    ],
))

lessons.append(lesson(
    "research-not-that-light",
    "He was not the light",
    "Hold John 1:8 as evidence that «1:8:1» can deny a state.",
    ["«1:8:1» is the verb of the first clause", "«1:8:7» sits inside «1:8:6»"],
    "John 1:8",
    1,
    "A state denied",
    "«1:8:0-2» denies a state: that man was not the light. «1:8:1» is the verb of that clause. «1:8:7» sits inside «1:8:6», so it is not the main verb. Abbott-Smith glosses «L1510» as to be. The line uses that verb to say what he was not.",
    [
        (
            "He was not the light",
            "«1:8:1» is the verb. «1:8:2» is that man. The clause names a state and then denies it.",
            [("«1:8:0-5»", "ook AYN e-KAY-nos to FOHS", "he was not the light", "«1:8:1» is the verb. The headword is «L1510».", "/lexicon/G1510")],
        ),
        (
            "The purpose is not the main verb",
            "«1:8:6» opens the purpose. «1:8:7» sits inside it. A verb inside «1:8:6» is not the main verb of the sentence.",
            [("«1:8:5-11»", "al HI-na mar-tu-RAY-say pe-REE too foh-TOS", "but in order that he might bear witness about the light", "«1:8:7» is inside «1:8:6». Upsilon is the French u.")],
        ),
    ],
    [
        ("What does «1:8:1» say about that man?", "He was not the light. The verb names a state, and «1:8:0» denies it."),
        ("Is «1:8:7» the main verb?", "No. It sits inside «1:8:6»."),
        ("Which verb of being is «1:8:1» from?", "«L1510», G1510."),
    ],
))

lessons.append(lesson(
    "research-i-am-the-light",
    "I am the light",
    "Hold John 8:12 as evidence that present «8:12:8» names what he is.",
    ["«8:12:8» is the verb of the saying", "«8:12:3» is the narrative verb"],
    "John 8:12",
    8,
    "A present state",
    "«8:12:3» is the narrative verb: Jesus spoke. «8:12:6» is a participle. In the saying, «8:12:8» is the verb. It names what he is, the light of the world. It does not sit inside ὅτι. The reader prints «8:12:8» with no accent, while «8:12:7» keeps an acute. Smyth notes that «L1510» can stand without an accent of its own when the word before it carries the accent. The headword is still «L1510», G1510.",
    [
        (
            "Jesus spoke",
            "«8:12:3» is the narrative verb of the verse. «8:12:6» introduces the saying. Neither one is the evidence. The evidence is the verb inside the saying.",
            [("«8:12:3-7»", "e-LA-lay-sen ho ee-ay-SOOS LE-gohn", "Jesus spoke, saying", "«8:12:3» is the narrative verb. «8:12:6» is a participle.")],
        ),
        (
            "I am the light of the world",
            "«8:12:8» names a state: what he is. The line does not say he became the light. «8:12:8» has no accent in the reader.",
            [("«8:12:7-13»", "e-GOH AY-mee to FOHS too KOS-moo", "I am the light of the world", "«8:12:8» is unaccented. The headword is «L1510».", "/lexicon/G1510")],
        ),
    ],
    [
        ("What does «8:12:8» name?", "A state. He is the light of the world."),
        ("What is the narrative verb of the verse?", "«8:12:3». «8:12:6» is a participle. «8:12:8» is the verb of the saying."),
        ("Why does the lexicon still list «8:12:8» under «L1510»?", "«8:12:8» is a form of «L1510». The reader prints this form with no accent. G1510 is the entry."),
    ],
))

lessons.append(lesson(
    "research-all-things",
    "All things came to be",
    "Hold John 1:3 as evidence that «1:3:3» names a coming to be.",
    ["«1:3:3» is the verb of the first two clauses", "«1:3:11» sits inside the relative «1:3:10»"],
    "John 1:3",
    1,
    "A coming to be",
    "«1:3:3» is the verb, twice. All things came to be through him, and not even one thing came to be without him. Thayer takes «L1096» as to come into existence. «1:3:11» is the same verb in a finished form, and it sits inside the relative «1:3:10», so it is not the main verb. The headword of both forms is «L1096», G1096.",
    [
        (
            "All things came to be through him",
            "«1:3:3» is the verb of the clause. The line uses «L1096», not «L1510».",
            [("«1:3:0-4»", "PAN-ta di ow-TOO e-GE-ne-to", "all things came to be through him", "«1:3:3» is the verb. The headword is «L1096».", "/lexicon/G1096")],
        ),
        (
            "Not even one thing, apart from the relative",
            "The second «1:3:7» is the same verb. «1:3:11» sits inside «1:3:10». A verb inside a relative is not the main verb.",
            [
                ("«1:3:4-10»", "kye kho-REES ow-TOO e-GE-ne-to oo-DE HEN", "and without him not even one thing came to be", "«1:3:7» is the verb of this clause.", "/lexicon/G1096"),
                ("«1:3:10-12»", "ho GE-go-nen", "that which has come to be", "«1:3:11» is inside the relative «1:3:10».", "/lexicon/G1096"),
            ],
        ),
    ],
    [
        ("What does «1:3:3» name in John 1:3?", "A coming to be. All things came to be through him."),
        ("Is «1:3:11» the main verb?", "No. It sits inside the relative «1:3:10»."),
        ("What headword covers «1:3:3» and «1:3:11»?", "«L1096», G1096."),
    ],
))

lessons.append(lesson(
    "research-a-man-came",
    "A man came to be",
    "Hold John 1:6 as evidence that «1:6:0» names a man coming on the scene.",
    ["«1:6:0» is the main verb", "«1:6:2» is a participle"],
    "John 1:6",
    1,
    "A person came",
    "«1:6:0» is the main verb. A man came to be, sent from God, and his name was John. Robertson takes «1:6:0», said of a person, as he came or appeared. «1:6:2» is a participle, sent. It describes the man. It is not a second main verb. The verb is «L1096», not «L1510».",
    [
        (
            "A man came to be",
            "«1:6:0» is the main verb. The clause does not use «1:1:2».",
            [("«1:6:0-5»", "e-GE-ne-to AN-throh-pos a-pe-stal-ME-nos pa-RA the-OO", "a man came to be, sent from God", "«1:6:0» is the main verb. «1:6:2» is a participle.", "/lexicon/G1096")],
        ),
        (
            "His name",
            "The rest of the line names him. It does not add a second finite verb.",
            [("«1:6:5-8»", "O-no-ma ow-TOH ee-oh-AN-nays", "his name, John", "No second finite verb. «1:6:0» remains the main verb.")],
        ),
    ],
    [
        ("What is the main verb of John 1:6?", "«1:6:0». A man came to be."),
        ("What is «1:6:2»?", "A participle, sent. It is not the main verb."),
        ("Which headword is «1:6:0»?", "«L1096», not «L1510»."),
    ],
))

lessons.append(lesson(
    "research-became-flesh",
    "The Word became flesh",
    "Hold John 1:14 as evidence that «1:14:4» names a change.",
    ["«1:14:4» is the verb of the clause", "The grave on «1:14:3» softened because the verb follows"],
    "John 1:14",
    1,
    "A change into flesh",
    "«1:14:4» is the verb of this clause. The Word became flesh. That is a change, not the state named by «1:1:2». Smyth treats the verb of becoming as come into being, or become. The grave on «1:14:3» is an acute that softened because «1:14:4» follows. Later finite verbs in the verse are not this piece of evidence.",
    [
        (
            "The Word became flesh",
            "«1:14:4» is the verb. «1:14:3» is what he became. The headword is «L1096».",
            [("«1:14:0-5»", "kye ho LO-gos SARX e-GE-ne-to", "and the Word became flesh", "The grave on «1:14:3» softened because «1:14:4» follows.", "/lexicon/G1096")],
        ),
        (
            "This clause only",
            "The verse goes on. Those later verbs are not the evidence in this lesson. The evidence is the change named by «1:14:4».",
            [("«1:14:3-5»", "SARX e-GE-ne-to", "became flesh", "«1:14:4» is the verb of the clause.", "/lexicon/G1096")],
        ),
    ],
    [
        ("What change does «1:14:4» name?", "The Word became flesh."),
        ("Why is the accent on «1:14:3» a grave?", "It is an acute that softened because «1:14:4» follows."),
        ("Is «1:14:4» a form of «L1510»?", "No. It is «L1096», G1096."),
    ],
))

lessons.append(lesson(
    "research-water-becomes",
    "Water will become a spring",
    "Hold John 4:14 as evidence that «4:14:23» names a change still ahead.",
    ["«4:14:23» is the verb of the «4:14:17» clause", "«4:14:3» and «4:14:21» sit inside relatives"],
    "John 4:14",
    4,
    "A future change",
    "«4:14:23» is the verb of the clause after «4:14:17». The water he will give will become a spring of water in him. Burton takes the future as an act still ahead. «4:14:3» sits inside the relative «4:14:0». «4:14:9» sits inside «4:14:7», and «4:14:21» sits inside «4:14:20». Those verbs are not the verb of the becoming. «4:14:13» is the verb of the clause before «4:14:17». The evidence is «4:14:23».",
    [
        (
            "The relatives are not the verb",
            "«4:14:3» is inside «4:14:0». A verb inside a relative is not the main verb of its sentence.",
            [("«4:14:0-4»", "hos d an PEE-ay", "whoever drinks", "«4:14:3» is inside the relative «4:14:0».")],
        ),
        (
            "The water will become a spring",
            "«4:14:23» is the verb after «4:14:17». «4:14:21» sits inside «4:14:20», so the giving is not this verb. The grave on «4:14:26» is an acute that softened because «4:14:27» follows.",
            [("«4:14:17-28»", "al-LA to HU-dohr ho DOH-soh ow-TOH ge-NAY-se-tai en ow-TOH pay-GAY HU-da-tos", "but the water I will give him will become in him a spring of water", "«4:14:23» is the verb. «4:14:21» is inside «4:14:20». Upsilon is the French u.", "/lexicon/G1096")],
        ),
    ],
    [
        ("What will the water become?", "A spring of water in him. The verb is «4:14:23»."),
        ("Is «4:14:21» the verb of that becoming?", "No. It sits inside the relative «4:14:20»."),
        ("Is «4:14:3» the main verb?", "No. It sits inside the relative «4:14:0»."),
    ],
))

lessons.append(lesson(
    "research-do-not-become",
    "Do not become unbelieving",
    "Hold John 20:27 as evidence that «20:27:27» names a change someone is told to make.",
    ["«20:27:27» is the imperative of the change", "«20:27:1» is the narrative verb"],
    "John 20:27",
    20,
    "An imperative of becoming",
    "«20:27:1» is the narrative verb, present in a past scene: he says to Thomas. In the saying, «20:27:27» is an imperative of «L1096». Do not become unbelieving, but believing. Abbott-Smith takes «L1096» as to become. The grave on «20:27:26» is an acute that softened because «20:27:27» follows. The other imperatives in the verse are not this piece of evidence. «20:27:27» does not sit inside ὅτι.",
    [
        (
            "He says to Thomas",
            "«20:27:1» is the narrative verb. «20:27:3» is the one addressed. The iota under the omega is silent.",
            [("«20:27:1-4»", "LE-gay toh tho-MA", "he says to Thomas", "«20:27:1» is the narrative verb.")],
        ),
        (
            "Do not become unbelieving",
            "«20:27:27» names the change. The upsilon is the French u. The grave on «20:27:26» softened because the verb follows. The grave on «20:27:29» softened because «20:27:30» follows.",
            [("«20:27:26-31»", "may GI-nu A-pis-tos al-LA pis-TOS", "do not become unbelieving, but believing", "«20:27:27» is an imperative of «L1096».", "/lexicon/G1096")],
        ),
    ],
    [
        ("What change does «20:27:27» name?", "Do not become unbelieving, but believing."),
        ("What is the narrative verb?", "«20:27:1». «20:27:27» is an imperative in the saying."),
        ("Which headword is «20:27:27»?", "«L1096», G1096."),
    ],
))

lessons.append(lesson(
    "research-in-the-world",
    "He was, and the world came to be",
    "Hold John 1:10 as evidence of the two verbs standing in one line.",
    ["«1:10:3» is the verb of the first clause", "«1:10:9» is the verb of the second clause"],
    "John 1:10",
    1,
    "The two verbs side by side",
    "The first clause has «1:10:3»: he was in the world. The clause names no new subject. The second clause has «1:10:9»: the world came to be through him. Robertson keeps «L1096», come to pass or become, distinct from «L1510», the verb of being. «1:10:15» is the verb of the third clause, and it is not this evidence.",
    [
        (
            "He was in the world",
            "«1:10:3» names a state. The clause does not say he came to be in the world.",
            [("«1:10:0-4»", "en toh KOS-moh AYN", "he was in the world", "«1:10:3» is the verb. The headword is «L1510».", "/lexicon/G1510")],
        ),
        (
            "The world came to be through him",
            "«1:10:9» names a coming to be. The two verbs stand in one line, and they do not do the same work.",
            [("«1:10:4-10»", "kye ho KOS-mos di ow-TOO e-GE-ne-to", "and the world came to be through him", "«1:10:9» is the verb. The headword is «L1096».", "/lexicon/G1096")],
        ),
    ],
    [
        ("In John 1:10, what does «1:10:3» name?", "A state. He was in the world."),
        ("What does «1:10:9» name?", "A coming to be. The world came to be through him."),
        ("Is «1:10:15» part of this evidence?", "No. It is the verb of the third clause."),
    ],
))

lessons.append(lesson(
    "research-before-me",
    "He has come to be, because he was",
    "Hold the end of John 1:15 as evidence of «1:15:17» standing next to «1:15:21».",
    ["«1:15:17» is the verb of its clause", "«1:15:21» sits inside «1:15:18»"],
    "John 1:15",
    1,
    "A coming, and a prior state",
    "«1:15:1» and «1:15:5» are the narrative verbs. «1:15:6» is a participle. In the speech, «1:15:7-11» is a separate clause, this was the one, and «1:15:10» sits inside the relative «1:15:9». The pair that stands together is «1:15:17» and «1:15:21». «1:15:17» is the verb of its clause: the one coming after me has come to be before me. «1:15:21» sits inside «1:15:18», so it is not the main verb. It names the prior state: he was before me. Burton takes the perfect as a completed coming to be, and the imperfect as a past state.",
    [
        (
            "He has come to be before me",
            "«1:15:14» is a participle with the article, the one coming. «1:15:17» is the verb. A second accent sits on «1:15:15» and on «1:15:19» because «1:15:16» and «1:15:20» follow.",
            [("«1:15:11-18»", "ho o-PEE-soh moo er-KHO-me-nos em-pros-THEN moo GE-go-nen", "the one coming after me has come to be before me", "«1:15:17» is the verb of this clause.", "/lexicon/G1096")],
        ),
        (
            "Because he was before me",
            "«1:15:21» is inside «1:15:18». A verb inside «1:15:18» is not the main verb. It still names the state: he was.",
            [("«1:15:18-22»", "HO-tee PROH-tos moo AYN", "because he was before me", "«1:15:21» is inside «1:15:18». The headword is «L1510».", "/lexicon/G1510")],
        ),
    ],
    [
        ("Which verb is inside «1:15:18»?", "«1:15:21». It is not the main verb. It names the state: he was before me."),
        ("What is the verb of the coming-before clause?", "«1:15:17». The one coming after me has come to be before me."),
        ("Where does «1:15:10» sit?", "Inside the relative «1:15:9». «1:15:8» is the verb of that separate clause."),
    ],
))

lessons.append(lesson(
    "research-the-wedding",
    "A wedding came to be",
    "Hold John 2:1 as evidence of an event that came to be and a person who was there.",
    ["«2:1:6» is the verb of the wedding", "«2:1:12» is the verb of the next clause"],
    "John 2:1",
    2,
    "An event, and a presence",
    "«2:1:6» is the verb of the first clause. A wedding came to be in Cana of Galilee. Thayer also uses «L1096» when an event comes to pass. «2:1:12» is the verb of the next clause. The mother of Jesus was there. One line holds a coming to be and a state. The grave on «2:1:8» is an acute that softened because «2:1:9» follows.",
    [
        (
            "A wedding came to be",
            "«2:1:6» is the verb. The clause does not use «L1510».",
            [("«2:1:5-11»", "GA-mos e-GE-ne-to en ka-NA tays ga-li-LAI-as", "a wedding came to be in Cana of Galilee", "The grave on «2:1:8» softened because «2:1:9» follows.", "/lexicon/G1096")],
        ),
        (
            "His mother was there",
            "«2:1:12» is the verb of this clause. It names a state: she was there. It does not say she came to be there.",
            [("«2:1:11-18»", "kye AYN hay MAY-tayr too ee-ay-SOO e-KAY", "and the mother of Jesus was there", "«2:1:12» is the verb. The headword is «L1510».", "/lexicon/G1510")],
        ),
    ],
    [
        ("What does «2:1:6» name?", "A coming to be. A wedding came to be in Cana of Galilee."),
        ("What does «2:1:12» name?", "A state. The mother of Jesus was there."),
        ("Do the two verbs stand in one line?", "Yes. «2:1:6» is the event. «2:1:12» is the presence."),
    ],
))

lessons.append(lesson(
    "research-became-well",
    "He became well",
    "Hold John 5:9 as evidence of a man who became well and a day that was the Sabbath.",
    ["«5:9:2» is the verb of the change", "«5:9:13» is the verb of the day"],
    "John 5:9",
    5,
    "A change, and a day",
    "«5:9:2» is the verb of the first clause. The man became well at once. «5:9:7» and «5:9:12» are later finite verbs, and they are not this evidence. «5:9:13» is the verb of the «5:9:14» clause. It was the Sabbath. The grave on «5:9:3» is an acute that softened because «5:9:4» follows. The grave on «5:9:14» softened because «5:9:15» follows.",
    [
        (
            "The man became well",
            "«5:9:2» names the change. «5:9:5» is the one who became well. «5:9:3» is what he became.",
            [("«5:9:1-6»", "eu-THE-ohs e-GE-ne-to hu-gee-AYS ho AN-throh-pos", "at once the man became well", "The grave on «5:9:3» softened because «5:9:4» follows. Upsilon is the French u.", "/lexicon/G1096")],
        ),
        (
            "It was the Sabbath",
            "«5:9:13» names the state of the day. The clause does not say the Sabbath came to be.",
            [("«5:9:13-20»", "AYN de SAB-ba-ton en e-KAY-nay tay hay-ME-ra", "and it was the Sabbath on that day", "«5:9:13» is the verb. The iota under «5:9:18» and «5:9:19» is silent.", "/lexicon/G1510")],
        ),
    ],
    [
        ("What change does «5:9:2» name?", "The man became well."),
        ("What does «5:9:13» name?", "A state. It was the Sabbath."),
        ("Are «5:9:7» and «5:9:12» this evidence?", "No. They are later finite verbs in the verse."),
    ],
))

lessons.append(lesson(
    "research-the-dedication",
    "The Dedication came to be",
    "Hold John 10:22 as evidence of a feast that came to be and a season that was.",
    ["«10:22:0» is the first verb", "«10:22:8» is the second verb"],
    "John 10:22",
    10,
    "A feast, and a season",
    "No conjunction stands between the two clauses. «10:22:0» is the first verb. The Dedication came to be then in Jerusalem. «10:22:8» is the second verb. It was winter. The grave on «10:22:7» is an acute that softened because «10:22:8» follows. Gamma before kappa in «10:22:3» sounds as ng.",
    [
        (
            "The Dedication came to be",
            "«10:22:0» names the coming to be of the feast. «10:22:3» is the Dedication.",
            [("«10:22:0-7»", "e-GE-ne-to TO-te ta eng-KAI-nee-a en toys hee-ro-so-LU-mois", "the Dedication came to be then in Jerusalem", "«10:22:0» is the verb. Gamma before kappa is ng.", "/lexicon/G1096")],
        ),
        (
            "It was winter",
            "«10:22:8» names the season as a state. The grave on «10:22:7» softened because this verb follows.",
            [("«10:22:7-9»", "khay-MOHN AYN", "it was winter", "«10:22:8» is the verb. The headword is «L1510».", "/lexicon/G1510")],
        ),
    ],
    [
        ("What does «10:22:0» name?", "A coming to be. The Dedication came to be in Jerusalem."),
        ("What does «10:22:8» name?", "A state. It was winter."),
        ("Why is the accent on «10:22:7» a grave?", "It is an acute that softened because «10:22:8» follows."),
    ],
))

lessons.append(lesson(
    "research-before-abraham",
    "Before Abraham came to be, I am",
    "Hold John 8:58 as evidence of «8:58:9» standing next to «8:58:11».",
    ["«8:58:9» is an infinitive, not a main verb", "«8:58:11» is the verb of «8:58:10-12»"],
    "John 8:58",
    8,
    "A coming to be, and I am",
    "«8:58:0» is the narrative verb. «8:58:5» is the verb of I say to you. «8:58:9» is an infinitive after «8:58:7», so it is not a main verb. It names Abraham coming to be. «8:58:11» is the verb of «8:58:10-12». It does not sit inside ὅτι. It names a state: I am. Machen parses «L1510» as I am, and «8:58:9» as the infinitive of «L1096», to come to be. The grave on «8:58:7» softened because «8:58:8» follows. The grave on «8:58:8» softened because «8:58:9» follows. The grave on «8:58:10» softened because «8:58:11» follows.",
    [
        (
            "Before Abraham came to be",
            "«8:58:9» is the infinitive. It is not the main verb. The headword is «L1096».",
            [("«8:58:7-10»", "prin a-bra-AM ge-NES-thai", "before Abraham came to be", "«8:58:9» is an infinitive. The grave on «8:58:7» and on «8:58:8» softened because the next word follows.", "/lexicon/G1096")],
        ),
        (
            "I am",
            "«8:58:11» is the verb. The reader prints the accent on this form. The grave on «8:58:10» softened because «8:58:11» follows.",
            [("«8:58:10-12»", "e-GOH ay-MEE", "I am", "«8:58:11» is the verb. The headword is «L1510».", "/lexicon/G1510")],
        ),
    ],
    [
        ("Is «8:58:9» the main verb?", "No. It is an infinitive after «8:58:7». It names Abraham coming to be."),
        ("What does «8:58:11» name?", "A state. I am."),
        ("Why is the accent on «8:58:10» a grave?", "It is an acute that softened because «8:58:11» follows."),
    ],
))

answer_note = (
    "In these lines, «1:1:2», «8:12:8», and «8:58:11» name a state: the Word was, life was in him, that man was not the light, Jesus is the light, the mother of Jesus was there, it was the Sabbath, it was winter, and he says I am. "
    "«1:3:3», «1:15:17», «4:14:23», «8:58:9», and «20:27:27» name a coming or a change: all things came to be, a man came to be, the Word became flesh, water will become a spring, a man became well, a wedding and the Dedication came to be, and Thomas is told not to become unbelieving. "
    "Where both verbs stand in one line, the form of «L1096» is the coming or the change, and the form of «L1510» is the state."
)

lessons.append(lesson(
    "research-the-difference",
    "What the lines show",
    "State the difference between «L1510» and «L1096» from the lines in this set.",
    ["«L1510» names the state in these lines", "«L1096» names the coming or the change in these lines"],
    "John 8:58",
    8,
    "The answer from these lines",
    answer_note,
    [
        (
            "The state",
            "The forms of «L1510» in this set name what was or is. «1:1:2» is the Word. «8:12:8» is the light. «8:58:11» is I am.",
            [
                ("«1:1:0-5»", "en ar-KHAY AYN ho LO-gos", "the Word was", "A state. The headword is «L1510».", "/lexicon/G1510"),
                ("«8:12:7-13»", "e-GOH AY-mee to FOHS too KOS-moo", "I am the light", "A state. «8:12:8» has no accent in the reader.", "/lexicon/G1510"),
                ("«8:58:10-12»", "e-GOH ay-MEE", "I am", "A state. The headword is «L1510».", "/lexicon/G1510"),
            ],
        ),
        (
            "The coming or the change",
            "The forms of «L1096» in this set name a coming or a change. «1:3:3» is all things. «8:58:9» is Abraham coming to be. «20:27:27» is the command not to become unbelieving.",
            [
                ("«1:3:0-4»", "PAN-ta di ow-TOO e-GE-ne-to", "all things came to be", "A coming to be. The headword is «L1096».", "/lexicon/G1096"),
                ("«8:58:7-10»", "prin a-bra-AM ge-NES-thai", "before Abraham came to be", "An infinitive of coming to be.", "/lexicon/G1096"),
                ("«20:27:26-31»", "may GI-nu A-pis-tos al-LA pis-TOS", "do not become unbelieving", "An imperative of becoming.", "/lexicon/G1096"),
            ],
        ),
    ],
    [
        ("In these lines, what do «1:1:2», «8:12:8», and «8:58:11» name?", "A state: what was or is."),
        ("In these lines, what do «1:3:3», «1:15:17», «4:14:23», «8:58:9», and «20:27:27» name?", "A coming or a change."),
        ("Where both verbs stand in one line, which form is the state?", "The form of «L1510». The form of «L1096» is the coming or the change."),
    ],
))

header = """import type { CourseLesson, LessonCheck, LessonStep } from './types'

function read(chapter: number): string {
  return `/word/read?book=${encodeURIComponent('John')}&chapter=${chapter}&translation=ESV`
}

function research(spec: {
  slug: string
  title: string
  aim: string
  practices: string[]
  reference: string
  chapter: number
  noteTitle: string
  note: string
  steps: LessonStep[]
  checks: LessonCheck[]
}): CourseLesson {
  return {
    slug: spec.slug,
    title: spec.title,
    aim: spec.aim,
    practices: spec.practices,
    passage: { reference: spec.reference, href: read(spec.chapter) },
    status: 'ready',
    stageId: 'research',
    notes: [{ title: spec.noteTitle, body: spec.note }],
    steps: spec.steps,
    checks: spec.checks,
  }
}

export const greekResearchLessons: CourseLesson[] = [
"""

footer = """
]
"""

path = Path("/Users/jp/veritas/lib/language-courses/greek-research.ts")
path.write_text(header + "\n".join(lessons) + footer)
print("bytes", path.stat().st_size, "lessons", len(lessons))
