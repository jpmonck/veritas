#!/usr/bin/env python3
"""Build lib/language-courses/greek-syntax-more.ts from reader Greek. Not part of the app."""
import json
import re
from pathlib import Path

src = json.load(open("/tmp/greek-syntax-source.json"))

def verse_words(book, chapter, verse):
    data = src[book][str(chapter)]
    return next(v["words"] for v in data["verses"] if v["verse"] == verse)

def clean(form):
    form = form.strip()
    form = re.sub(r"^[\[]+", "", form)
    form = re.sub(r"[\.¶;;?\]\]]+$", "", form)
    return form

def phrase(book, chapter, verse, start, end):
    ws = verse_words(book, chapter, verse)[start : end + 1]
    text = " ".join(clean(w["form"]) for w in ws)
    strongs = {w["strongs"] for w in ws if w["strongs"]}
    return text, strongs

lessons = []

def add(slug, title, aim, practices, book, chapter, ref, verses, note_title, note, steps, checks):
    lessons.append(
        {
            "slug": slug,
            "title": title,
            "aim": aim,
            "practices": practices,
            "book": book,
            "chapter": chapter,
            "ref": ref,
            "verses": verses,
            "note_title": note_title,
            "note": note,
            "steps": steps,
            "checks": checks,
        }
    )

def line(verse, start, end, sound, gloss, note, strongs, chapter=None):
    return {
        "verse": verse,
        "chapter": chapter,
        "start": start,
        "end": end,
        "sound": sound,
        "gloss": gloss,
        "note": note,
        "strongs": strongs,
    }

def step(title, body, lines):
    return {"title": title, "body": body, "lines": lines}
add(
    "syn-say-nothing-to-anyone",
    "Say nothing to anyone",
    "Hear εἴπῃς as an aorist subjunctive of prohibition, not as the imperative.",
    ["μηδὲν εἴπῃς is subjunctive", "ὕπαγε, δεῖξον, and προσένεγκε are the imperatives"],
    "Mark",
    1,
    "Mark 1:44",
    [44],
    "The prohibition is a subjunctive",
    "λέγει is present in a past scene: he says to him. The English is past. ὅρα is an imperative, see to it. εἴπῃς is aorist subjunctive with μηδενί and μηδέν: say nothing to anyone. A prohibition in the aorist uses the subjunctive, not the imperative. εἴπῃς is not the main verb. The commands that follow are imperatives: ὕπαγε, δεῖξον, and προσένεγκε. Burton notes this aorist prohibition in a short clause. ἃ προσέταξεν sits inside the relative, so that verb is not one of the commands.",
    [
        step(
            "Say nothing",
            "Read the subjunctive as the thing he must not do. It is not an imperative, and it is not the main verb.",
            [
                line(
                    44,
                    3,
                    6,
                    "HO-ra may-de-NEE may-DEN AY-pays",
                    "See that you say nothing to anyone",
                    "εἴπῃς is aorist subjunctive. ὅρα is the imperative.",
                    "G2036",
                )
            ],
        ),
        step(
            "The commands that follow",
            "ἀλλά turns to what he must do. These three are imperatives.",
            [
                line(
                    44,
                    7,
                    14,
                    "all HU-pa-ge se-ow-TON DAYK-son toh hi-e-RAY kye pro-SEN-en-ke",
                    "but go, show yourself to the priest and offer",
                    "Imperatives. εἴπῃς is not one of them.",
                    "G5217",
                )
            ],
        ),
    ],
    [
        ("Why is εἴπῃς subjunctive rather than imperative?", "A prohibition in the aorist uses μή with the subjunctive. εἴπῃς is that subjunctive: say nothing."),
        ("Which verbs are the imperatives?", "ὅρα, ὕπαγε, δεῖξον, and προσένεγκε. εἴπῃς is not an imperative."),
        ("Where does προσέταξεν sit?", "Inside the relative ἅ. It is not one of the commands."),
    ],
)

add(
    "syn-so-that-he-could-no-longer",
    "So that he could no longer enter",
    "Hear ὥστε with the infinitive as the result, and αὐτὸν as the subject of that infinitive.",
    ["ὥστε δύνασθαι εἰσελθεῖν is result", "ἤρξατο is the main verb of he began"],
    "Mark",
    1,
    "Mark 1:45",
    [45],
    "Result, with the infinitive",
    "ἐξελθών is a participle: when he had gone out. ἤρξατο is the main verb: he began. κηρύσσειν and διαφημίζειν complete began. They are not the main verb. ὥστε with the infinitive states the result: so that he could no longer enter a town openly. δύνασθαι and εἰσελθεῖν sit inside that result. αὐτὸν is accusative because it is the subject of the infinitive. ἦν, he was outside, is the verb of the ἀλλά clause, a different finite verb.",
    [
        step(
            "He began to proclaim",
            "The participle sets the leaving. The finite verb is he began.",
            [
                line(
                    45,
                    0,
                    9,
                    "ho de e-xel-THOHN AYR-xa-to kay-ROOS-sayn pol-LA kye di-a-fay-MI-zayn ton LO-gon",
                    "But he went out and began to talk freely about it and to spread the news",
                    "ἤρξατο is the main verb. ἐξελθών is a participle.",
                    "G757",
                )
            ],
        ),
        step(
            "The result",
            "ὥστε does not start a new main clause with a finite verb. The infinitives name the result.",
            [
                line(
                    45,
                    10,
                    17,
                    "HOHS-te may-KE-ti ow-TON DU-nas-thai pha-ne-ROHS ays PO-lin ay-sel-THAYN",
                    "so that he could no longer openly enter a town",
                    "Infinitives of result. αὐτὸν is their subject.",
                    "G5620",
                )
            ],
        ),
    ],
    [
        ("What does ὥστε with δύνασθαι and εἰσελθεῖν express?", "The result: so that he could no longer enter a town openly."),
        ("Which word is the subject of δύνασθαι?", "αὐτόν, accusative, the subject of the infinitive."),
        ("Which verb is the main verb of he began?", "ἤρξατο. The infinitives after it, and the infinitives after ὥστε, are not that verb."),
    ],
)

add(
    "syn-where-he-was",
    "Where he was",
    "Keep the verbs inside ὅπου from becoming the main verbs.",
    ["ἦν sits inside the first ὅπου", "κατέκειτο sits inside the second ὅπου"],
    "Mark",
    2,
    "Mark 2:4",
    [4],
    "Where is not the main clause",
    "ἀπεστέγασαν is aorist: they unroofed the roof. ἦν sits inside ὅπου, where he was, so it is not that main verb. χαλῶσιν is present in a past scene: they let the bed down. The English is past. κατέκειτο sits inside the second ὅπου, where the paralytic was lying, so it is not the verb of the letting down. μὴ δυνάμενοι is a participle, and προσενέγκαι is the infinitive with it. Neither is the main verb.",
    [
        step(
            "Where he was",
            "The unroofing is the finite verb. The being is inside where.",
            [
                line(
                    4,
                    8,
                    12,
                    "a-pe-STE-ga-san tayn STE-gayn HO-poo ayn",
                    "they removed the roof where he was",
                    "ἦν is inside ὅπου. ἀπεστέγασαν is the main verb.",
                    "G3699",
                )
            ],
        ),
        step(
            "Where he was lying",
            "χαλῶσιν is present. The story is past. The lying stays inside the second where.",
            [
                line(
                    4,
                    15,
                    21,
                    "kha-LOH-sin ton KRA-bat-ton HO-poo ho pa-ra-lu-ti-KOS ka-TE-kay-to",
                    "they let down the bed on which the paralytic lay",
                    "κατέκειτο is inside ὅπου. χαλῶσιν is the narrative verb.",
                    "G5465",
                )
            ],
        ),
    ],
    [
        ("Which verb is inside the first ὅπου?", "ἦν, he was. ἀπεστέγασαν is the main verb of that clause."),
        ("Which verb is inside the second ὅπου?", "κατέκειτο, he was lying. χαλῶσιν is the verb of they let the bed down."),
        ("What tense is χαλῶσιν, and what is the English sense?", "Present. The English is past: they let the bed down."),
    ],
)

add(
    "syn-can-the-wedding-guests-fast",
    "Can the wedding guests fast",
    "Hear μή on the question as expecting the answer no, and keep ἐστιν inside the relative.",
    ["μὴ δύνανται expects no", "ἐστιν sits inside ἐν ᾧ"],
    "Mark",
    2,
    "Mark 2:19",
    [19],
    "A question that expects no",
    "εἶπεν is the narrative verb. μὴ δύνανται is the question, and μή marks it as expecting no. δύνανται is the verb of the question. νηστεύειν is the infinitive with can. It is not the main verb. ἐστιν sits inside the relative ἐν ᾧ, while the bridegroom is with them, so it is not the verb of the question. The next sentence drops the μή: ὅσον χρόνον ἔχουσιν, as long as they have him, οὐ δύνανται νηστεύειν. That one is a statement. ὅσον χρόνον is accusative, the length of time.",
    [
        step(
            "Can they fast?",
            "μή on a question looks for no. The relative’s verb stays inside the relative.",
            [
                line(
                    19,
                    5,
                    18,
                    "may DU-nan-tai hoy hwee-OY too noom-FOH-nos en hoh ho noom-FEE-os met ow-TOHN es-TIN nays-TEU-ayn",
                    "Can the wedding guests fast while the bridegroom is with them?",
                    "μή expects no. ἐστιν is inside ἐν ᾧ.",
                    "G1410",
                )
            ],
        ),
        step(
            "As long as they have him",
            "This sentence is not a μή question. It states the same limit.",
            [
                line(
                    19,
                    19,
                    28,
                    "HO-son KHRO-non E-khoo-sin ton noom-FEE-on met ow-TOHN oo DU-nan-tai nays-TEU-ayn",
                    "As long as they have the bridegroom with them, they cannot fast",
                    "A statement. ὅσον χρόνον is accusative of time.",
                    "G3745",
                )
            ],
        ),
    ],
    [
        ("What does μή do on μὴ δύνανται?", "It marks a question that expects the answer no."),
        ("Where does ἐστιν sit?", "Inside the relative ἐν ᾧ. It is not the verb of the question."),
        ("What is νηστεύειν?", "The infinitive with δύνανται. It is not the main verb."),
    ],
)

add(
    "syn-is-it-lawful-on-the-sabbath",
    "Is it lawful on the Sabbath",
    "Hear ἔξεστιν as the verb of the question, and the infinitives as what is lawful.",
    ["ἔξεστιν carries the question", "The infinitives are not the main verb"],
    "Mark",
    3,
    "Mark 3:4",
    [4],
    "Lawful, and then the infinitive",
    "λέγει is present in a past scene. ἔξεστιν is the verb of the question: is it lawful. ποιῆσαι, κακοποιῆσαι, σῶσαι, and ἀποκτεῖναι are infinitives. They name the deeds. They are not the main verb. τοῖς σάββασιν is dative, on the Sabbath. οἱ δὲ ἐσιώπων is a new clause. Its verb is imperfect: they were silent. The grave on δέ is an acute that softened because ἐσιώπων follows.",
    [
        step(
            "Is it lawful?",
            "The infinitives tell which deeds the question is about.",
            [
                line(
                    4,
                    3,
                    9,
                    "EX-es-tin toys SAB-ba-sin a-ga-THON poy-AY-sai ay ka-ko-poy-AY-sai",
                    "Is it lawful on the Sabbath to do good or to do harm",
                    "ἔξεστιν is the verb. The infinitives are not.",
                    "G1832",
                )
            ],
        ),
        step(
            "To save or to kill",
            "The same question continues. Then a new clause says they were silent.",
            [
                line(
                    4,
                    10,
                    16,
                    "psoo-KHAYN SOH-sai ay a-pok-TAY-nai hoy de e-si-OH-pohn",
                    "to save life or to kill? But they were silent",
                    "σῶσαι and ἀποκτεῖναι are infinitives. ἐσιώπων is imperfect.",
                    "G4982",
                )
            ],
        ),
    ],
    [
        ("Which word is the verb of the question?", "ἔξεστιν, is it lawful."),
        ("What are ποιῆσαι, σῶσαι, and ἀποκτεῖναι?", "Infinitives. They name the deeds. They are not the main verb."),
        ("What tense is ἐσιώπων?", "Imperfect: they were silent. It is the verb of the next clause."),
    ],
)

add(
    "syn-whenever-they-saw-him",
    "Whenever they saw him",
    "Keep ἐθεώρουν inside ὅταν, and hear the imperfects as what they would do.",
    ["ἐθεώρουν is inside ὅταν", "προσέπιπτον and ἔκραζον are the main verbs"],
    "Mark",
    3,
    "Mark 3:11",
    [11],
    "Whenever is not the main verb",
    "ὅταν αὐτὸν ἐθεώρουν means whenever they saw him. ἐθεώρουν is imperfect, and it sits inside ὅταν, so it is not the main verb. προσέπιπτον and ἔκραζον are the main verbs, also imperfect: they would fall down before him and cry out. The English is past. λέγοντες is a participle. In the cry, εἶ sits inside ὅτι, so it is not one of those main verbs.",
    [
        step(
            "Whenever they saw him",
            "The seeing is the circumstance. It does not carry the sentence.",
            [
                line(
                    11,
                    1,
                    7,
                    "ta PNEU-ma-ta ta a-KA-thar-ta HO-tan ow-TON e-the-OH-roon",
                    "the unclean spirits, whenever they saw him",
                    "ἐθεώρουν is inside ὅταν.",
                    "G3752",
                )
            ],
        ),
        step(
            "They fell down and cried out",
            "These imperfects are the main verbs. They tell what happened whenever the spirits saw him.",
            [
                line(
                    11,
                    8,
                    11,
                    "pro-SE-pip-ton ow-TOH kye E-kra-zon",
                    "they fell down before him and cried out",
                    "Main verbs. Imperfect, in a past scene.",
                    "G4363",
                )
            ],
        ),
    ],
    [
        ("Where does ἐθεώρουν sit?", "Inside ὅταν. It is not the main verb."),
        ("Which verbs are the main verbs?", "προσέπιπτον and ἔκραζον."),
        ("Where does εἶ in the cry sit?", "Inside ὅτι. It is not the main verb."),
    ],
)

add(
    "syn-whoever-blasphemes-the-spirit",
    "Whoever blasphemes the Spirit",
    "Keep βλασφημήσῃ inside ὃς ἄν, and hear οὐκ ἔχει as the main verb.",
    ["The subjunctive is inside the relative", "οὐκ ἔχει carries the sentence"],
    "Mark",
    3,
    "Mark 3:29",
    [29],
    "The relative does not take the sentence",
    "ὃς δ᾽ ἂν βλασφημήσῃ is whoever blasphemes. βλασφημήσῃ is aorist subjunctive inside the relative, so it is not the main verb. οὐκ ἔχει ἄφεσιν is the main clause: he never has forgiveness. ἔχει is present. The English will is the sense of εἰς τὸν αἰῶνα, into the age. ἐστιν is the verb of the ἀλλά clause: he is guilty. The grave on δ᾽ is a softened acute.",
    [
        step(
            "Whoever blasphemes",
            "The subjunctive draws the person. It does not assert the guilt.",
            [
                line(
                    29,
                    0,
                    8,
                    "hos d an blas-fay-MAY-say ays to PNEU-ma to HA-gi-on",
                    "but whoever blasphemes against the Holy Spirit",
                    "βλασφημήσῃ is inside ὃς ἄν.",
                    "G987",
                )
            ],
        ),
        step(
            "He does not have forgiveness",
            "This is the main clause. The present states a lasting fact.",
            [
                line(
                    29,
                    9,
                    14,
                    "ook E-khay A-fe-sin ays ton ai-OH-na",
                    "never has forgiveness",
                    "ἔχει is the main verb.",
                    "G2192",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb?", "ἔχει. He does not have forgiveness."),
        ("Where does βλασφημήσῃ sit?", "Inside ὃς ἄν. It is not the main verb."),
        ("What is the verb of but he is guilty?", "ἐστιν, in ἀλλ᾽ ἔνοχός ἐστιν."),
    ],
)

add(
    "syn-asleep-on-the-cushion",
    "Asleep on the cushion",
    "Hear ἦν καθεύδων as one idea, he was asleep, not as two main verbs.",
    ["καθεύδων is a participle with ἦν", "ἐγείρουσιν and λέγουσιν are a new clause"],
    "Mark",
    4,
    "Mark 4:38",
    [38],
    "Was, and the participle",
    "ἦν is the finite verb: he was. καθεύδων is a participle: sleeping. Together they say he was in the stern, asleep on the cushion. The participle is not a second main verb. Robertson notes this as a periphrastic imperfect. ἐγείρουσιν and λέγουσιν are present in a past scene: they woke him and said. Those are finite verbs of the next clause. ἀπολλύμεθα sits inside ὅτι, that we are perishing, so it is not the verb of they said.",
    [
        step(
            "He was asleep",
            "Read ἦν and the participle as one picture. The words between them tell where.",
            [
                line(
                    38,
                    0,
                    9,
                    "kye ow-TOS ayn en tay PRUM-nay e-PEE to pros-ke-FA-lai-on ka-THEU-dohn",
                    "And he was in the stern, asleep on the cushion",
                    "ἦν is the finite verb. καθεύδων is a participle.",
                    "G2518",
                )
            ],
        ),
        step(
            "They woke him",
            "A new clause. The verbs are present. The story is past.",
            [
                line(
                    38,
                    10,
                    15,
                    "kye e-GAY-roo-sin ow-TON kye LE-goo-sin ow-TOH",
                    "And they woke him and said to him",
                    "Finite verbs of the next clause, present in a past scene.",
                    "G1453",
                )
            ],
        ),
    ],
    [
        ("What is καθεύδων?", "A participle, sleeping. It is not a second main verb. ἦν is the finite verb."),
        ("Which verbs belong to they woke him and said?", "ἐγείρουσιν and λέγουσιν. They are present. The English is past."),
        ("Where does ἀπολλύμεθα sit?", "Inside ὅτι. It is not the verb of λέγουσιν."),
    ],
)

add(
    "syn-if-i-touch-even-his-garments",
    "If I touch even his garments",
    "Keep ἅψωμαι inside ἐάν, and hear σωθήσομαι as the verb of what she says.",
    ["The verb inside ἐάν is not the main verb of the saying", "ἔλεγεν is the narrative verb"],
    "Mark",
    5,
    "Mark 5:28",
    [28],
    "The if is not the promise",
    "ἔλεγεν is imperfect: she was saying. The English is she said. ὅτι introduces her words. Inside those words, ἅψωμαι sits inside ἐάν, if I touch, so it is not the verb of the promise. κἄν means even. σωθήσομαι is future, the main verb of what she says: I will be made well. τῶν ἱματίων is genitive with touch.",
    [
        step(
            "She was saying",
            "The narrative verb is imperfect. The ὅτι gives her words.",
            [
                line(
                    28,
                    0,
                    4,
                    "E-le-gen gar HO-ti e-AN HAP-soh-mai",
                    "For she said, If I touch",
                    "ἔλεγεν is the narrative verb. ἅψωμαι is inside ἐάν.",
                    "G3004",
                )
            ],
        ),
        step(
            "I will be made well",
            "This future is the main verb of her sentence. The touch stays in the if.",
            [
                line(
                    28,
                    5,
                    9,
                    "kan tohn hi-ma-TEE-ohn ow-TOO soh-THAY-so-mai",
                    "even his garments, I will be made well",
                    "σωθήσομαι is the verb of the saying. κἄν means even.",
                    "G4982",
                )
            ],
        ),
    ],
    [
        ("Which verb is the narrative verb?", "ἔλεγεν, imperfect, she was saying."),
        ("Where does ἅψωμαι sit?", "Inside ἐάν. It is not the main verb of what she says."),
        ("Which verb is the main verb of her promise?", "σωθήσομαι, I will be made well."),
    ],
)

add(
    "syn-not-dead-but-sleeping",
    "Not dead but sleeping",
    "Hear the aorist ἀπέθανεν beside the present καθεύδει, and keep the English sense.",
    ["ἀπέθανεν is aorist", "καθεύδει is present"],
    "Mark",
    5,
    "Mark 5:39",
    [39],
    "Two tenses, one contrast",
    "εἰσελθών is a participle: when he had entered. λέγει is present in a past scene: he says. The child is named, and then two verbs contrast. ἀπέθανεν is aorist: she did not die. καθεύδει is present: she is sleeping. The English is, the child is not dead but sleeping. ἀλλά joins the contrast. Neither verb sits inside ὅτι or ἵνα.",
    [
        step(
            "He says",
            "The participle sets the entering. The saying is present.",
            [
                line(
                    39,
                    1,
                    3,
                    "ay-sel-THOHN LE-gay ow-TOYS",
                    "when he had entered, he said to them",
                    "λέγει is present. εἰσελθών is a participle.",
                    "G3004",
                )
            ],
        ),
        step(
            "Not dead, but sleeping",
            "Name the Greek tenses. Keep the English sense.",
            [
                line(
                    39,
                    8,
                    13,
                    "to pai-DEE-on ook a-PE-tha-nen al-LA ka-THEU-day",
                    "The child is not dead but sleeping",
                    "ἀπέθανεν is aorist. καθεύδει is present.",
                    "G599",
                )
            ],
        ),
    ],
    [
        ("What tense is ἀπέθανεν?", "Aorist. The English sense is, she is not dead."),
        ("What tense is καθεύδει?", "Present: she is sleeping."),
        ("What is εἰσελθών?", "A participle, when he had entered. λέγει is the narrative verb."),
    ],
)
add(
    "syn-they-thought-it-was-a-ghost",
    "They thought it was a ghost",
    "Keep ἐστιν inside ὅτι, and name the Greek present beside the English past.",
    ["ἔδοξαν is the main verb", "ἐστιν sits inside ὅτι"],
    "Mark",
    6,
    "Mark 6:49",
    [49],
    "They thought that it is",
    "ἰδόντες is a participle: when they saw. περιπατοῦντα is a participle agreeing with αὐτόν, walking. ἔδοξαν is the main verb, aorist: they thought. ἐστιν sits inside ὅτι, so it is not the main verb. It is present: that it is a ghost. The English is, they thought it was a ghost. Keep that sense, and name the Greek present.",
    [
        step(
            "When they saw him walking",
            "The participles set the scene. They are not the main verb.",
            [
                line(
                    49,
                    2,
                    7,
                    "i-DON-tes ow-TON e-PEE tays tha-LAS-says pe-ri-pa-TOON-ta",
                    "when they saw him walking on the sea",
                    "Both words are participles.",
                    "G1492",
                )
            ],
        ),
        step(
            "They thought that it is a ghost",
            "The thinking is the finite verb. The being stays inside that.",
            [
                line(
                    49,
                    8,
                    11,
                    "E-dox-an HO-ti PHAN-tas-ma ES-tin",
                    "they thought it was a ghost",
                    "ἐστιν is present, inside ὅτι. ἔδοξαν is the main verb.",
                    "G1380",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb?", "ἔδοξαν, they thought."),
        ("Where does ἐστιν sit, and what tense is it?", "Inside ὅτι. It is present. The English is was."),
        ("What is ἰδόντες?", "A participle, when they saw. It is not the main verb."),
    ],
)

add(
    "syn-you-leave-the-commandment",
    "You leave the commandment",
    "Hear ἀφέντες as a participle, and κρατεῖτε as the imperative.",
    ["Leaving is a participle", "κρατεῖτε is the main verb"],
    "Mark",
    7,
    "Mark 7:8",
    [8],
    "The participle and the command",
    "ἀφέντες is an aorist participle: leaving the commandment of God. It is not a finite verb. κρατεῖτε is present imperative, the main verb: hold to the tradition of men. The English makes both finite, you leave and you hold. Keep that sense. The Greek puts the leaving in the participle and the holding in the imperative.",
    [
        step(
            "Leaving the commandment",
            "The participle tells what they do as they hold the tradition. It is not the finite verb.",
            [
                line(
                    8,
                    0,
                    4,
                    "a-FEN-tes tayn en-to-LAYN too the-OO",
                    "You leave the commandment of God",
                    "ἀφέντες is a participle.",
                    "G863",
                )
            ],
        ),
        step(
            "You hold the tradition",
            "This imperative is the main verb.",
            [
                line(
                    8,
                    5,
                    9,
                    "kra-TAY-te tayn pa-RA-do-sin tohn an-THROH-pohn",
                    "and hold to the tradition of men",
                    "κρατεῖτε is present imperative.",
                    "G2902",
                )
            ],
        ),
    ],
    [
        ("What is ἀφέντες?", "An aorist participle, leaving. It is not a finite verb."),
        ("Which word is the main verb?", "κρατεῖτε, hold."),
        ("How does the English say the line?", "You leave the commandment of God and hold to the tradition of men."),
    ],
)

add(
    "syn-even-the-dogs",
    "Even the dogs",
    "Hear this καί as even, and ἐσθίουσιν as the main verb.",
    ["καί here means even", "ἐσθίουσιν carries her answer"],
    "Mark",
    7,
    "Mark 7:28",
    [28],
    "And, or even",
    "ἀπεκρίθη is aorist: she answered. λέγει is present in a past scene: she says. The καί between those two verbs simply joins them. The next καί, before τὰ κυνάρια, means even: even the dogs. κύριε is vocative. ἐσθίουσιν is the main verb of her answer: they eat. ὑποκάτω takes the genitive τῆς τραπέζης, under the table. The grave on δέ in ἡ δέ is an acute that softened because ἀπεκρίθη follows.",
    [
        step(
            "She answered and says",
            "One καί joins the two narrative verbs. λέγει is present.",
            [
                line(
                    28,
                    0,
                    4,
                    "hay de a-pe-KRI-thay kye LE-gay",
                    "But she answered and said",
                    "ἀπεκρίθη is aorist. λέγει is present. This καί means and.",
                    "G611",
                )
            ],
        ),
        step(
            "Even the dogs eat",
            "This καί is not a new sentence. It means even.",
            [
                line(
                    28,
                    6,
                    13,
                    "KU-ri-e kye ta ku-NA-ri-a hu-po-KA-toh tays tra-PE-zays es-THEE-oo-sin",
                    "Yes, Lord; yet even the dogs under the table eat",
                    "This καί means even. ἐσθίουσιν is the main verb.",
                    "G2068",
                )
            ],
        ),
    ],
    [
        ("What does the καί before τὰ κυνάρια mean?", "Even. Even the dogs."),
        ("Which word is the main verb of her answer?", "ἐσθίουσιν, they eat."),
        ("What case follows ὑποκάτω?", "The genitive: τῆς τραπέζης, under the table."),
    ],
)

add(
    "syn-if-a-sign-will-be-given",
    "If a sign will be given",
    "Hear εἰ with the future, and no second clause, as a refusal.",
    ["There is no apodosis", "δοθήσεται is future passive"],
    "Mark",
    8,
    "Mark 8:12",
    [12],
    "A refusal shaped as if",
    "ἀναστενάξας is a participle: sighing. λέγει is present in a past scene. The question τί ζητεῖ has ζητεῖ as its verb. Then he says εἰ δοθήσεται τῇ γενεᾷ ταύτῃ σημεῖον. There is no second clause. δοθήσεται is future passive, and it sits inside εἰ. Burton notes this εἰ with the future as a strong refusal, in the shape of a Hebrew oath. The English is, no sign will be given to this generation. Keep that sense.",
    [
        step(
            "He says",
            "The sigh is a participle. The saying is the narrative verb.",
            [
                line(
                    12,
                    1,
                    5,
                    "a-na-ste-NAX-as toh PNEU-ma-ti ow-TOO LE-gay",
                    "he sighed deeply in his spirit and said",
                    "λέγει is the narrative verb. ἀναστενάξας is a participle.",
                    "G3004",
                )
            ],
        ),
        step(
            "If a sign will be given",
            "Do not wait for a then. The εἰ with the future is the refusal.",
            [
                line(
                    12,
                    15,
                    20,
                    "ay do-THAY-se-tai tay ge-ne-A TOW-tay say-MAY-on",
                    "no sign will be given to this generation",
                    "Future passive inside εἰ. No second clause.",
                    "G1325",
                )
            ],
        ),
    ],
    [
        ("What is missing after εἰ δοθήσεται?", "A second clause. The εἰ with the future is itself the refusal."),
        ("What tense is δοθήσεται?", "Future passive. The English is, no sign will be given."),
        ("Which word is the narrative verb?", "λέγει. ἀναστενάξας is a participle."),
    ],
)

add(
    "syn-if-anyone-would-come-after-me",
    "If anyone would come after me",
    "Keep θέλει inside εἰ, and hear the imperatives as the command.",
    ["The verb inside εἰ is not the command", "ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω are imperatives"],
    "Mark",
    8,
    "Mark 8:34",
    [34],
    "The if, then the command",
    "προσκαλεσάμενος is a participle: calling the crowd. εἶπεν is the narrative verb. εἴ τις θέλει is if anyone wants. θέλει sits inside εἰ, so it is not the main verb of the command. ἀκολουθεῖν is the infinitive with θέλει, to come after me. It is not the main verb. ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω are aorist imperatives: let him deny himself, take up his cross, and follow me. Those carry the command.",
    [
        step(
            "If anyone wants",
            "The wanting stays in the if. The infinitive completes it.",
            [
                line(
                    34,
                    10,
                    15,
                    "ay tis THE-lay o-PEE-soh moo a-ko-loo-THAYN",
                    "If anyone would come after me",
                    "θέλει is inside εἰ. ἀκολουθεῖν is an infinitive.",
                    "G2309",
                )
            ],
        ),
        step(
            "Let him deny himself",
            "The imperatives are the command. They do not sit inside the if.",
            [
                line(
                    34,
                    16,
                    25,
                    "a-par-nay-SAS-thoh he-ow-TON kye a-RA-toh ton stow-RON ow-TOO kye a-ko-loo-THAY-toh moi",
                    "let him deny himself and take up his cross and follow me",
                    "Three imperatives. These are the main verbs of the command.",
                    "G533",
                )
            ],
        ),
    ],
    [
        ("Where does θέλει sit?", "Inside εἰ. It is not the verb of the command."),
        ("What is ἀκολουθεῖν?", "The infinitive with θέλει. It is not an imperative."),
        ("Which words are the imperatives?", "ἀπαρνησάσθω, ἀράτω, and ἀκολουθείτω."),
    ],
)

add(
    "syn-what-does-it-profit",
    "What does it profit a man",
    "Hear ὠφελεῖ as the verb of the question, and the infinitives as the gaining and the losing.",
    ["ὠφελεῖ carries the question", "κερδῆσαι and ζημιωθῆναι are infinitives"],
    "Mark",
    8,
    "Mark 8:36",
    [36],
    "The question’s verb is profit",
    "τί γὰρ ὠφελεῖ is the question: for what does it profit. ὠφελεῖ is the main verb. ἄνθρωπον is accusative, a man. κερδῆσαι and ζημιωθῆναι are infinitives: to gain the whole world and to forfeit his life. They are not main verbs. γάρ is postpositive. It comes second, and it explains.",
    [
        step(
            "What does it profit",
            "The profit is the finite verb. The gaining is an infinitive.",
            [
                line(
                    36,
                    0,
                    7,
                    "tee gar o-fe-LAY AN-throh-pon ker-DAY-sai ton KOS-mon HO-lon",
                    "For what does it profit a man to gain the whole world",
                    "ὠφελεῖ is the main verb. κερδῆσαι is an infinitive.",
                    "G5623",
                )
            ],
        ),
        step(
            "And forfeit his life",
            "The second infinitive is joined by καί. It is still not a finite verb.",
            [
                line(
                    36,
                    8,
                    12,
                    "kye zay-mi-oh-THAY-nai tayn psoo-KHAYN ow-TOO",
                    "and forfeit his soul",
                    "ζημιωθῆναι is an infinitive.",
                    "G2210",
                )
            ],
        ),
    ],
    [
        ("Which word is the verb of the question?", "ὠφελεῖ, it profits."),
        ("What are κερδῆσαι and ζημιωθῆναι?", "Infinitives: to gain, and to forfeit. They are not main verbs."),
        ("Where does γάρ stand?", "Second. It is postpositive."),
    ],
)

add(
    "syn-they-will-not-taste-death",
    "They will not taste death",
    "Keep γεύσωνται inside the relative, and hear οὐ μή as a strong will not.",
    ["The strong negation sits inside οἵτινες", "εἰσίν is the verb inside the ὅτι"],
    "Mark",
    9,
    "Mark 9:1",
    [1],
    "Will not, inside the relative",
    "ἔλεγεν is the narrative verb, imperfect: he was saying. λέγω is I say, and ὅτι gives what he says. Inside that ὅτι, εἰσίν is the verb: there are some of those standing here. οἵτινες οὐ μὴ γεύσωνται is the relative. γεύσωνται is aorist subjunctive inside the relative, so it is not the main verb. οὐ μή with that subjunctive is a strong they will not. θανάτου is genitive with taste. ἴδωσιν sits inside ἕως ἄν, until they see, so it is not the main verb either. ἐληλυθυῖαν is a participle, having come, not a finite verb.",
    [
        step(
            "There are some",
            "This is the verb inside the ὅτι. The narrative verb is ἔλεγεν.",
            [
                line(
                    1,
                    1,
                    11,
                    "E-le-gen ow-TOYS a-MAYN LE-goh hu-MEEN HO-ti ay-SIN ti-nes HOH-de tohn he-stay-KO-tohn",
                    "And he said to them, Truly, I say to you, there are some standing here",
                    "εἰσίν is inside ὅτι. τῶν ἑστηκότων is a participle.",
                    "G1510",
                )
            ],
        ),
        step(
            "Who will not taste death",
            "The strong negation belongs to the relative. Taste takes the genitive.",
            [
                line(
                    1,
                    12,
                    16,
                    "HOY-ti-nes oo may GEU-sohn-tai tha-NA-too",
                    "who will not taste death",
                    "γεύσωνται is inside οἵτινες. οὐ μή with the aorist subjunctive.",
                    "G1089",
                )
            ],
        ),
    ],
    [
        ("Where does γεύσωνται sit?", "Inside the relative οἵτινες. It is not the main verb."),
        ("What does οὐ μή with the aorist subjunctive mean here?", "A strong they will not. The English is will not taste death."),
        ("Which verb is inside the ὅτι of I say?", "εἰσίν, there are. ἔλεγεν is the narrative verb."),
    ],
)

add(
    "syn-if-you-can",
    "If you can",
    "Hear the article τό turn εἰ δύνῃ into a thing he names, not into the main verb.",
    ["δύνῃ sits inside the quoted εἰ", "The next line has no finite verb"],
    "Mark",
    9,
    "Mark 9:23",
    [23],
    "The words if you can, as a noun",
    "εἶπεν is the narrative verb. τὸ εἰ δύνῃ puts the article on the words if you can. δύνῃ sits inside that εἰ, so it is not the main verb. The article makes the phrase a thing he picks up. πάντα δυνατὰ τῷ πιστεύοντι has no finite verb: all things are possible for the one who believes. τῷ πιστεύοντι is an articular participle, dative, for the one who believes. It is not a finite verb.",
    [
        step(
            "The if you can",
            "Read the article as making a noun of the quoted words.",
            [
                line(
                    23,
                    3,
                    7,
                    "AY-pen ow-TOH to ay DU-nay",
                    "he said to him, If you can",
                    "δύνῃ is inside εἰ. εἶπεν is the narrative verb.",
                    "G1410",
                )
            ],
        ),
        step(
            "All things are possible",
            "No finite verb is written. The participle names the person.",
            [
                line(
                    23,
                    8,
                    11,
                    "PAN-ta du-na-TA toh pis-TEU-on-ti",
                    "All things are possible for one who believes",
                    "No finite verb. τῷ πιστεύοντι is a participle.",
                    "G4100",
                )
            ],
        ),
    ],
    [
        ("What does the article τό do to εἰ δύνῃ?", "It makes the words if you can a thing he names."),
        ("Is δύνῃ the main verb?", "No. It sits inside εἰ. εἶπεν is the narrative verb."),
        ("What is τῷ πιστεύοντι?", "An articular participle, dative: for the one who believes. The line has no finite verb."),
    ],
)

add(
    "syn-let-the-children-come",
    "Let the children come",
    "Hear ἔρχεσθαι as what ἄφετε allows, not as a purpose clause.",
    ["ἄφετε with the infinitive means let", "The infinitive is not ἵνα and not the main verb"],
    "Mark",
    10,
    "Mark 10:14",
    [14],
    "Allow, and the infinitive",
    "ἰδών is a participle: when he saw. ἠγανάκτησεν is the narrative verb: he was indignant. ἄφετε is aorist imperative: let, allow. ἔρχεσθαι is the infinitive of what he allows: the children to come to him. It is not ἵνα, and it is not in order that. τὰ παιδία is accusative, the subject of the infinitive. μὴ κωλύετε is a separate prohibition, present imperative: do not hinder them. In the γάρ clause, ἐστίν is the verb, and τῶν τοιούτων is genitive: of such is the kingdom.",
    [
        step(
            "Let the children come",
            "The infinitive tells what to allow. It does not tell the purpose of the indignation.",
            [
                line(
                    14,
                    8,
                    13,
                    "A-fe-te ta pai-DEE-a ER-khes-thai pros me",
                    "Let the children come to me",
                    "Content of allow. τὰ παιδία is the subject of the infinitive.",
                    "G863",
                )
            ],
        ),
        step(
            "Do not hinder them",
            "A second command, this one a present prohibition.",
            [
                line(
                    14,
                    14,
                    16,
                    "may koh-LU-e-te ow-TA",
                    "do not hinder them",
                    "Present imperative with μή.",
                    "G2967",
                )
            ],
        ),
    ],
    [
        ("What does ἔρχεσθαι express after ἄφετε?", "What he allows: that the children come. Not a purpose, and not ἵνα."),
        ("What case is τὰ παιδία, and why?", "Accusative. It is the subject of the infinitive ἔρχεσθαι."),
        ("Which verb is the narrative verb before the command?", "ἠγανάκτησεν. ἰδών is a participle."),
    ],
)

add(
    "syn-with-man-it-is-impossible",
    "With man it is impossible",
    "Hear a line with no finite verb, and παρά with the dative as with.",
    ["No finite verb is written", "παρὰ ἀνθρώποις is dative"],
    "Mark",
    10,
    "Mark 10:27",
    [27],
    "With, and no written verb",
    "ἐμβλέψας is a participle: looking at them. λέγει is present in a past scene. παρὰ ἀνθρώποις ἀδύνατον has no finite verb: with man it is impossible. παρά with the dative means with. ἀλλ᾽ οὐ παρὰ θεῷ continues the same shape: but not with God. πάντα γὰρ δυνατὰ παρὰ τῷ θεῷ also writes no finite verb: for all things are possible with God. The English supplies is. The Greek lets the case and the adjective do that work.",
    [
        step(
            "With man",
            "Read the dative after παρά as with whom. Do not look for a written is.",
            [
                line(
                    27,
                    4,
                    11,
                    "LE-gay pa-RA an-THROH-pois a-DU-na-ton all oo pa-RA the-OH",
                    "he said, With man it is impossible, but not with God",
                    "No finite verb in the saying. παρά takes the dative.",
                    "G3844",
                )
            ],
        ),
        step(
            "All things are possible",
            "γάρ explains. Again the verb is not written.",
            [
                line(
                    27,
                    12,
                    17,
                    "PAN-ta gar du-na-TA pa-RA toh the-OH",
                    "For all things are possible with God",
                    "No finite verb. παρὰ τῷ θεῷ is dative.",
                    "G1415",
                )
            ],
        ),
    ],
    [
        ("What case follows παρά here?", "The dative: with man, with God."),
        ("Where is the verb is in the Greek?", "It is not written. The line is an adjective and the dative."),
        ("What is ἐμβλέψας?", "A participle. λέγει is the narrative verb, present in a past scene."),
    ],
)
add(
    "syn-not-to-be-served",
    "Not to be served, but to serve",
    "Hear the infinitives after ἦλθεν as the purpose of his coming.",
    ["ἦλθεν is the main verb", "διακονηθῆναι, διακονῆσαι, and δοῦναι are purpose"],
    "Mark",
    10,
    "Mark 10:45",
    [45],
    "He came, in order to",
    "ἦλθεν is the main verb: the Son of Man came. διακονηθῆναι, διακονῆσαι, and δοῦναι are infinitives of purpose: not to be served, but to serve, and to give his life. They are not main verbs, and this purpose is not written with ἵνα. οὐκ... ἀλλά makes the contrast. λύτρον stands with τὴν ψυχήν: his life as a ransom. ἀντὶ πολλῶν is in place of many. γάρ is postpositive.",
    [
        step(
            "He came not to be served",
            "The coming is the finite verb. The infinitives tell the purpose.",
            [
                line(
                    45,
                    2,
                    10,
                    "ho hwee-OS too an-THROH-poo ook AYL-then di-a-ko-nay-THAY-nai al-LA di-a-ko-NAY-sai",
                    "the Son of Man came not to be served but to serve",
                    "ἦλθεν is the main verb. The infinitives are purpose.",
                    "G2064",
                )
            ],
        ),
        step(
            "And to give his life",
            "A third infinitive of the same purpose. λύτρον names what the life is given as.",
            [
                line(
                    45,
                    11,
                    18,
                    "kye DOO-nai tayn psoo-KHAYN ow-TOO LU-tron an-TEE pol-LOHN",
                    "and to give his life as a ransom for many",
                    "δοῦναι is an infinitive of purpose. λύτρον is in apposition to the life.",
                    "G1325",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb?", "ἦλθεν, he came."),
        ("What do the infinitives express?", "Purpose: not to be served, but to serve and to give his life. Not ἵνα."),
        ("What does λύτρον do in the line?", "It stands with τὴν ψυχήν: his life as a ransom."),
    ],
)

add(
    "syn-rabbi-that-i-may-see",
    "Rabbi, that I may see",
    "Hear ἵνα ἀναβλέψω as the content of what he asks, not as in order that.",
    ["ἵνα after the request is content", "ἀναβλέψω is inside ἵνα"],
    "Mark",
    10,
    "Mark 10:51",
    [51],
    "What he asks, not the purpose",
    "ἀποκριθείς is a participle. εἶπεν is the narrative verb. In the question, θέλεις is the verb: what do you want. ποιήσω is aorist subjunctive, deliberative, what I should do. It is not a second statement, and it is not inside ἵνα. The answer is ραββουνι, ἵνα ἀναβλέψω. This ἵνα gives the content of the wish: that I may recover my sight. It does not mean he said Rabbi in order that. ἀναβλέψω sits inside ἵνα, so it is not the main verb.",
    [
        step(
            "What do you want me to do",
            "θέλεις is the verb of the question. The subjunctive asks what he should do.",
            [
                line(
                    51,
                    6,
                    9,
                    "tee soi THE-lays poy-AY-soh",
                    "What do you want me to do for you?",
                    "θέλεις is the verb. ποιήσω is deliberative subjunctive.",
                    "G2309",
                )
            ],
        ),
        step(
            "That I may see",
            "Read the ἵνα as the thing he asks. It is not the purpose of the address.",
            [
                line(
                    51,
                    15,
                    17,
                    "rhab-boo-NEE HEE-na a-na-BLEP-soh",
                    "Rabbi, let me recover my sight",
                    "Content of the wish. ἀναβλέψω is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("What does ἵνα ἀναβλέψω express?", "The content of the request: that he may see. Not in order that."),
        ("Which verb is inside ἵνα?", "ἀναβλέψω. It is not the main verb."),
        ("In the question, which word is the verb?", "θέλεις. ποιήσω is the deliberative subjunctive, what I should do."),
    ],
)

add(
    "syn-may-no-one-eat-fruit",
    "May no one eat fruit from you",
    "Hear φάγοι as an optative of wish, not as a future and not as ἵνα.",
    ["φάγοι is optative", "εἶπεν is the narrative verb"],
    "Mark",
    11,
    "Mark 11:14",
    [14],
    "A wish in the optative",
    "ἀποκριθείς is a participle. εἶπεν is the narrative verb: he said to it. The wish itself has no indicative and no ἵνα. φάγοι is aorist optative: may no one eat. μηδείς is the subject. καρπόν is the object. μηκέτι εἰς τὸν αἰῶνα is never again, into the age. Smyth describes the optative of wish in a short clause. ἤκουον is a different clause, imperfect: the disciples were hearing.",
    [
        step(
            "May no one eat",
            "The optative is the wish. It is not a purpose clause.",
            [
                line(
                    14,
                    4,
                    12,
                    "may-KE-ti ays ton ai-OH-na ek soo may-DAYS kar-PON FA-goi",
                    "May no one ever eat fruit from you again",
                    "φάγοι is aorist optative of wish.",
                    "G5315",
                )
            ],
        ),
        step(
            "The disciples heard",
            "This imperfect is the narrative clause after the wish.",
            [
                line(
                    14,
                    13,
                    17,
                    "kye AY-koo-on hoy ma-thay-TAI ow-TOO",
                    "And his disciples heard it",
                    "ἤκουον is imperfect. It is not part of the wish.",
                    "G191",
                )
            ],
        ),
    ],
    [
        ("What mood is φάγοι?", "Aorist optative, a wish: may no one eat."),
        ("Is this ἵνα?", "No. The wish is the optative itself. εἶπεν is the narrative verb."),
        ("What tense is ἤκουον?", "Imperfect: they were hearing."),
    ],
)

add(
    "syn-believe-that-you-received",
    "Believe that you have received",
    "Keep ἐλάβετε inside ὅτι, and name the Greek aorist beside the English have received.",
    ["πιστεύετε is the command", "ἐλάβετε is aorist inside ὅτι"],
    "Mark",
    11,
    "Mark 11:24",
    [24],
    "The aorist inside that",
    "λέγω is I tell you. προσεύχεσθε and αἰτεῖσθε sit inside ὅσα, whatever you ask in prayer, so they are not the main verb. πιστεύετε is present imperative, the command: believe. ἐλάβετε sits inside ὅτι. It is aorist: you received. The English is you have received. Keep that sense, and name the Greek aorist. ἔσται is future, it will be yours, the verb of the next clause.",
    [
        step(
            "Whatever you ask",
            "Those verbs stay inside the relative. They do not carry the command.",
            [
                line(
                    24,
                    4,
                    8,
                    "PAN-ta HO-sa pro-SEU-khes-the kye ai-TAYS-the",
                    "whatever you ask in prayer",
                    "προσεύχεσθε and αἰτεῖσθε are inside ὅσα.",
                    "G3745",
                )
            ],
        ),
        step(
            "Believe that you received",
            "The imperative is the command. The receiving is inside that.",
            [
                line(
                    24,
                    9,
                    14,
                    "pis-TEU-e-te HO-ti e-LA-be-te kye ES-tai hu-MEEN",
                    "believe that you have received it, and it will be yours",
                    "ἐλάβετε is aorist, inside ὅτι. πιστεύετε is the imperative.",
                    "G4100",
                )
            ],
        ),
    ],
    [
        ("Where does ἐλάβετε sit, and what tense is it?", "Inside ὅτι. Aorist. The English is have received."),
        ("Which word is the command?", "πιστεύετε, believe."),
        ("Where do προσεύχεσθε and αἰτεῖσθε sit?", "Inside ὅσα. They are not the main verb."),
    ],
)

add(
    "syn-the-things-that-are-caesars",
    "The things that are Caesar’s",
    "Hear the article with a genitive, and no noun written, as the things of.",
    ["τὰ Καίσαρος means the things of Caesar", "ἀπόδοτε is the imperative"],
    "Mark",
    12,
    "Mark 12:17",
    [17],
    "The article and the genitive",
    "εἶπεν is the narrative verb. ἀπόδοτε is aorist imperative, the main verb: render, pay back. τὰ Καίσαρος has the article and a genitive, and no noun between them: the things of Caesar. τὰ τοῦ θεοῦ is the same shape: the things of God. Καίσαρι and τῷ θεῷ are dative, the people to whom they are rendered. Thayer notes this article with the genitive as the things belonging to someone.",
    [
        step(
            "Render to Caesar",
            "The genitive after the article names whose things. The imperative is the verb.",
            [
                line(
                    17,
                    5,
                    8,
                    "ta KAI-sa-ros a-PO-do-te KAI-sa-ri",
                    "Render to Caesar the things that are Caesar’s",
                    "τὰ Καίσαρος is article plus genitive. ἀπόδοτε is the imperative.",
                    "G591",
                )
            ],
        ),
        step(
            "And to God",
            "The same shape, with the article τοῦ before the genitive θεοῦ.",
            [
                line(
                    17,
                    9,
                    14,
                    "kye ta too the-OO toh the-OH",
                    "and to God the things that are God’s",
                    "τὰ τοῦ θεοῦ, the things of God. τῷ θεῷ is dative.",
                    "G2316",
                )
            ],
        ),
    ],
    [
        ("What does τὰ Καίσαρος mean, with no noun written?", "The things of Caesar."),
        ("Which word is the main verb?", "ἀπόδοτε, render."),
        ("What case is Καίσαρι?", "Dative: to Caesar."),
    ],
)

add(
    "syn-not-one-stone",
    "Not one stone upon another",
    "Keep καταλυθῇ inside the relative, and hear οὐ μή with the subjunctive as will not.",
    ["ἀφεθῇ is the main verb of the prediction", "καταλυθῇ sits inside ὅς"],
    "Mark",
    13,
    "Mark 13:2",
    [2],
    "Two strong negations",
    "εἶπεν is the narrative verb. βλέπεις is the verb of the question: do you see. οὐ μὴ ἀφεθῇ is the prediction. ἀφεθῇ is aorist passive subjunctive with οὐ μή: there will not be left. That is the main verb of the prediction. ὃς οὐ μὴ καταλυθῇ is the relative: which will not be thrown down. καταλυθῇ sits inside ὅς, so it is not the main verb. The same οὐ μή makes it a strong will not.",
    [
        step(
            "There will not be left",
            "This subjunctive with οὐ μή is the prediction.",
            [
                line(
                    2,
                    10,
                    16,
                    "oo may a-fe-THAY HOH-de LI-thos e-PEE LI-thon",
                    "There will not be left here one stone upon another",
                    "ἀφεθῇ is the main verb of the prediction.",
                    "G863",
                )
            ],
        ),
        step(
            "That will not be thrown down",
            "The relative only describes the stone. Its verb stays inside the relative.",
            [
                line(
                    2,
                    17,
                    20,
                    "hos oo may ka-ta-lu-THAY",
                    "that will not be thrown down",
                    "καταλυθῇ is inside ὅς.",
                    "G2647",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb of there will not be left?", "ἀφεθῇ, with οὐ μή."),
        ("Where does καταλυθῇ sit?", "Inside the relative ὅς. It is not the main verb."),
        ("What is βλέπεις?", "The verb of the question, do you see. εἶπεν is the narrative verb."),
    ],
)

add(
    "syn-before-the-rooster-crows",
    "Before the rooster crows",
    "Hear φωνῆσαι as the infinitive after before, with the rooster as its subject.",
    ["πρὶν ἤ takes the infinitive", "ἀπαρνήσῃ is the verb of the warning, inside ὅτι"],
    "Mark",
    14,
    "Mark 14:30",
    [30],
    "Before, and the infinitive",
    "λέγει is present in a past scene: Jesus says. λέγω σοι ὅτι introduces the warning. ἀπαρνήσῃ is future, you will deny me, and it sits inside that ὅτι. It is the verb of the warning, not the narrative verb. φωνῆσαι is aorist infinitive after πρὶν ἤ, before. It is not the main verb. ἀλέκτορα is accusative, the subject of the infinitive: before the rooster crows twice.",
    [
        step(
            "Before the rooster crows",
            "The infinitive names the crowing. The rooster is its subject.",
            [
                line(
                    30,
                    14,
                    18,
                    "prin ay dis a-LEK-to-ra foh-NAY-sai",
                    "before the rooster crows twice",
                    "φωνῆσαι is infinitive. ἀλέκτορα is its subject.",
                    "G5455",
                )
            ],
        ),
        step(
            "You will deny me",
            "This future is the verb of the warning. It sits inside ὅτι.",
            [
                line(
                    30,
                    6,
                    8,
                    "LE-goh soi HO-ti",
                    "I tell you that",
                    "ὅτι introduces the warning. λέγει, earlier in the verse, is the narrative verb.",
                    "G3754",
                ),
                line(
                    30,
                    19,
                    21,
                    "tris me a-par-NAY-say",
                    "you will deny me three times",
                    "ἀπαρνήσῃ is future, inside ὅτι.",
                    "G533",
                ),
            ],
        ),
    ],
    [
        ("What is φωνῆσαι?", "An aorist infinitive after πρὶν ἤ, before. It is not the main verb."),
        ("What case is ἀλέκτορα, and why?", "Accusative. It is the subject of the infinitive."),
        ("Where does ἀπαρνήσῃ sit?", "Inside ὅτι. It is the future verb of the warning. λέγει is the narrative verb."),
    ],
)

add(
    "syn-this-man-was-the-son-of-god",
    "This man was the Son of God",
    "Hear υἱὸς θεοῦ as the predicate, with no article, and οὗτος ὁ ἄνθρωπος as the subject.",
    ["The noun with the article is the subject", "ἦν is the verb of the saying"],
    "Mark",
    15,
    "Mark 15:39",
    [39],
    "Which noun is the subject",
    "ἰδών and παρεστηκώς are participles: when the centurion who stood facing him saw. ἐξέπνευσεν sits inside ὅτι, that he breathed his last, so it is not the main verb. εἶπεν is the narrative verb of he said. In the saying, οὗτος ὁ ἄνθρωπος has the article: this man is the subject. υἱὸς θεοῦ has no article: it is the predicate, the Son of God. ἦν is the verb. Machen uses this pattern: the articular noun is the subject, and the anarthrous noun is the predicate. The English adds the.",
    [
        step(
            "He saw that he breathed his last",
            "The seeing is a participle. The breathing stays inside that.",
            [
                line(
                    39,
                    0,
                    11,
                    "i-DOHN de ho ken-tu-REE-ohn ho pa-re-stay-KOHS ex e-nan-TEE-as ow-TOO HO-ti HOO-tohs ex-EP-neu-sen",
                    "when the centurion, who stood facing him, saw that in this way he breathed his last",
                    "ἐξέπνευσεν is inside ὅτι. The two -ων words are participles.",
                    "G1606",
                )
            ],
        ),
        step(
            "This man was God’s Son",
            "The article marks the subject. The predicate has none.",
            [
                line(
                    39,
                    13,
                    19,
                    "a-lay-THOHS HOO-tos ho AN-throh-pos hwee-OS the-OO ayn",
                    "Truly this man was the Son of God",
                    "οὗτος ὁ ἄνθρωπος is the subject. υἱὸς θεοῦ is the predicate. ἦν is the verb.",
                    "G1510",
                )
            ],
        ),
    ],
    [
        ("Which phrase is the subject of ἦν?", "οὗτος ὁ ἄνθρωπος, this man. It has the article."),
        ("Why does υἱὸς θεοῦ have no article?", "It is the predicate: the Son of God."),
        ("Where does ἐξέπνευσεν sit?", "Inside ὅτι. It is not the verb of the saying."),
    ],
)

add(
    "syn-he-has-risen-he-is-not-here",
    "He has risen; he is not here",
    "Hear ἠγέρθη as aorist and ἔστιν as present, and keep ἔθηκαν inside ὅπου.",
    ["The rising is aorist", "The verb inside ὅπου is not the main verb"],
    "Mark",
    16,
    "Mark 16:6",
    [6],
    "Rose, and is not here",
    "λέγει is present in a past scene. μὴ ἐκθαμβεῖσθε is a present prohibition: do not be alarmed. ζητεῖτε is the verb of you seek. τὸν ἐσταυρωμένον is a participle, the crucified one. ἠγέρθη is aorist passive: he was raised. The English is he has risen. ἔστιν is present: he is not here. ἔθηκαν sits inside ὅπου, where they laid him, so it is not the verb of he is not here.",
    [
        step(
            "He has risen",
            "Name the aorist. The not-here is a different tense.",
            [
                line(
                    6,
                    12,
                    15,
                    "ay-GER-thay ook ES-tin HOH-de",
                    "He has risen; he is not here",
                    "ἠγέρθη is aorist. ἔστιν is present.",
                    "G1453",
                )
            ],
        ),
        step(
            "Where they laid him",
            "The laying stays inside where.",
            [
                line(
                    6,
                    16,
                    21,
                    "I-de ho TO-pos HO-poo E-thay-kan ow-TON",
                    "See the place where they laid him",
                    "ἔθηκαν is inside ὅπου.",
                    "G5087",
                )
            ],
        ),
    ],
    [
        ("What tense is ἠγέρθη?", "Aorist passive. The English is he has risen."),
        ("What tense is ἔστιν?", "Present: he is not here."),
        ("Where does ἔθηκαν sit?", "Inside ὅπου. It is not the main verb of he is not here."),
    ],
)

add(
    "syn-for-they-were-afraid",
    "For they were afraid",
    "Hear γάρ as postpositive, and stop the sentence at the fear.",
    ["ἔφυγον is the verb of they fled", "ἐφοβοῦντο γάρ is the reason, and it can end the line"],
    "Mark",
    16,
    "Mark 16:8",
    [8],
    "The reason comes second",
    "ἐξελθοῦσαι is a participle: when they had gone out. ἔφυγον is the main verb: they fled. εἶχεν γάρ is a reason: trembling and astonishment had seized them. γάρ stands second. εἶπαν is the verb of they said nothing to anyone. ἐφοβοῦντο γάρ is the last clause: for they were afraid. ἐφοβοῦντο is imperfect, the verb of that reason. The lesson stops at γάρ. It does not take up the bracketed words that follow in the reader.",
    [
        step(
            "They fled",
            "The participle sets the going out. The flight is the finite verb. A γάρ clause then gives a reason.",
            [
                line(
                    8,
                    0,
                    5,
                    "kye e-xel-THOO-sai E-phu-gon a-PO too mnay-MAY-oo",
                    "And they went out and fled from the tomb",
                    "ἔφυγον is the main verb. ἐξελθοῦσαι is a participle.",
                    "G5343",
                ),
                line(
                    8,
                    6,
                    11,
                    "AY-khen gar ow-TAS TRO-mos kye EK-sta-sis",
                    "for trembling and astonishment had seized them",
                    "εἶχεν is the verb of this reason. γάρ is second.",
                    "G2192",
                ),
            ],
        ),
        step(
            "For they were afraid",
            "The line can end on the reason. γάρ still stands second.",
            [
                line(
                    8,
                    16,
                    17,
                    "e-fo-BOON-to gar",
                    "for they were afraid",
                    "ἐφοβοῦντο is imperfect, the verb of this last clause.",
                    "G5399",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb of they fled?", "ἔφυγον. ἐξελθοῦσαι is a participle."),
        ("What does ἐφοβοῦντο γάρ do?", "It gives the reason, for they were afraid. γάρ stands second, and the clause can end the verse."),
        ("What tense is ἐφοβοῦντο?", "Imperfect: they were afraid."),
    ],
)
add(
    "syn-if-we-say-we-have-fellowship",
    "If we say we have fellowship",
    "Keep the verbs inside ἐάν from becoming the main verbs.",
    ["εἴπωμεν, ἔχομεν, and περιπατῶμεν sit inside the first ἐάν", "ψευδόμεθα and ποιοῦμεν are the main verbs"],
    "1 John",
    1,
    "1 John 1:6–7",
    [6, 7],
    "The if is not the lie",
    "In verse 6, εἴπωμεν, ἔχομεν, and περιπατῶμεν all sit inside ἐάν: if we say that we have fellowship and walk in darkness. They are not the main verbs. ψευδόμεθα and ποιοῦμεν are the main verbs: we lie and do not practice the truth. ἔχομεν also sits inside ὅτι, the content of we say. In verse 7, περιπατῶμεν sits inside ἐάν, and ἐστιν sits inside ὡς. ἔχομεν and καθαρίζει are the main verbs of that apodosis: we have fellowship, and the blood cleanses.",
    [
        step(
            "If we say",
            "Everything up to the walking is the if. The lie is the main clause.",
            [
                line(
                    6,
                    0,
                    17,
                    "e-AN AY-poh-men HO-ti koy-noh-NEE-an E-kho-men met ow-TOO kye en toh SKO-tay pe-ri-pa-TOH-men pseu-DO-me-tha kye oo poy-OO-men tayn a-LAY-thay-an",
                    "If we say we have fellowship with him while we walk in darkness, we lie and do not practice the truth",
                    "The verbs before ψευδόμεθα sit inside ἐάν. ψευδόμεθα and ποιοῦμεν are the main verbs.",
                    "G5574",
                )
            ],
        ),
        step(
            "But if we walk in the light",
            "Again the walking is inside the if. The having and the cleansing are the main verbs.",
            [
                line(
                    7,
                    0,
                    13,
                    "e-AN de en toh foh-TEE pe-ri-pa-TOH-men hohs ow-TOS es-TIN en toh foh-TEE koy-noh-NEE-an E-kho-men",
                    "But if we walk in the light, as he is in the light, we have fellowship",
                    "περιπατῶμεν is inside ἐάν. ἐστιν is inside ὡς. ἔχομεν is a main verb.",
                    "G4043",
                )
            ],
        ),
    ],
    [
        ("In verse 6, which verbs are the main verbs?", "ψευδόμεθα and ποιοῦμεν. The verbs inside ἐάν are not."),
        ("Where does the first ἔχομεν sit?", "Inside ὅτι, and that ὅτι is inside ἐάν. It is not the main verb."),
        ("In verse 7, where does περιπατῶμεν sit?", "Inside ἐάν. ἔχομεν and καθαρίζει are the main verbs of the apodosis."),
    ],
)

add(
    "syn-whoever-says-he-is-in-the-light",
    "Whoever says he is in the light",
    "Hear ὁ λέγων and μισῶν as the subject, and ἐστίν as the verb.",
    ["Two participles make the subject", "εἶναι is an infinitive, not a main verb"],
    "1 John",
    2,
    "1 John 2:9",
    [9],
    "The one who says, and hates",
    "ὁ λέγων is an articular participle: the one who says. εἶναι is the infinitive with says, to be in the light. It is not a finite verb. μισῶν is a second participle with the same article: and hates his brother. Together they are the subject. ἐστίν is the main verb: he is in the darkness until now. The participles are not that verb.",
    [
        step(
            "The one who says and hates",
            "Read both participles as the person. The being-in-the-light is an infinitive.",
            [
                line(
                    9,
                    0,
                    10,
                    "ho LE-gohn en toh foh-TEE AY-nai kye ton a-del-FON ow-TOO mi-SOHN",
                    "Whoever says he is in the light and hates his brother",
                    "ὁ λέγων and μισῶν are participles, the subject. εἶναι is an infinitive.",
                    "G3004",
                )
            ],
        ),
        step(
            "Is in the darkness",
            "This is the finite verb.",
            [
                line(
                    9,
                    11,
                    16,
                    "en tay sko-TEE-a es-TIN HE-ohs AR-ti",
                    "is still in darkness",
                    "ἐστίν is the main verb.",
                    "G1510",
                )
            ],
        ),
    ],
    [
        ("What is the subject of ἐστίν?", "ὁ λέγων ... καὶ ... μισῶν, the one who says and hates."),
        ("What is εἶναι?", "An infinitive with λέγων. It is not the main verb."),
        ("Which word is the main verb?", "ἐστίν."),
    ],
)

add(
    "syn-i-am-writing-because",
    "I am writing because",
    "Hear ὅτι as because, and keep the perfect ἀφέωνται inside it.",
    ["γράφω is the main verb", "ἀφέωνται is perfect inside ὅτι"],
    "1 John",
    2,
    "1 John 2:12",
    [12],
    "Because, inside that",
    "γράφω is present: I am writing. It is the main verb. τεκνία is vocative. ὅτι here means because, not a purpose. ἀφέωνται sits inside that ὅτι. It is perfect passive: your sins have been forgiven. The English is are forgiven. Keep that sense, and name the Greek perfect. The verb inside ὅτι is not the main verb.",
    [
        step(
            "I am writing",
            "The writing is the spine of the sentence.",
            [
                line(
                    12,
                    0,
                    2,
                    "GRA-phoh hu-MEEN tek-NEE-a",
                    "I am writing to you, little children",
                    "γράφω is present, the main verb.",
                    "G1125",
                )
            ],
        ),
        step(
            "Because your sins have been forgiven",
            "The forgiveness is the reason. Its verb stays inside because.",
            [
                line(
                    12,
                    3,
                    7,
                    "HO-ti a-FE-ohn-tai hu-MEEN hai ha-mar-TEE-ai",
                    "because your sins are forgiven",
                    "ἀφέωνται is perfect, inside ὅτι.",
                    "G863",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb?", "γράφω, I am writing."),
        ("What does this ὅτι mean?", "Because. It gives the reason, not a purpose."),
        ("What tense is ἀφέωνται, and where does it sit?", "Perfect. Inside ὅτι. The English is are forgiven."),
    ],
)

add(
    "syn-no-need-that-anyone-teach",
    "No need that anyone should teach you",
    "Hear this ἵνα as the content of the need, not as in order that.",
    ["χρείαν ἔχετε ἵνα is content", "διδάσκῃ sits inside ἵνα"],
    "1 John",
    2,
    "1 John 2:27",
    [27],
    "No need that, not in order that",
    "μένει is the verb of the first clause: the anointing abides in you. ὃ ἐλάβετε is a relative, which you received, so ἐλάβετε is not that verb. οὐ χρείαν ἔχετε is you have no need. The ἵνα gives the content of the need: that anyone should teach you. It does not mean they have no need in order that someone teach. διδάσκῃ sits inside ἵνα. Later, διδάσκει is indicative, the anointing teaches, a different finite verb. μένετε at the end is imperative: abide.",
    [
        step(
            "The anointing abides",
            "The abiding is the finite verb. The receiving is inside the relative.",
            [
                line(
                    27,
                    2,
                    10,
                    "to KHREES-ma ho e-LA-be-te ap ow-TOO ME-nay en hu-MEEN",
                    "the anointing that you received from him abides in you",
                    "μένει is the verb. ἐλάβετε is inside ὅ.",
                    "G3306",
                )
            ],
        ),
        step(
            "You have no need that",
            "Read the ἵνα as what they do not need. It is not purpose.",
            [
                line(
                    27,
                    12,
                    18,
                    "oo KHRAY-an E-khe-te HEE-na tis di-DAS-kay hu-MAS",
                    "you have no need that anyone should teach you",
                    "Content of the need. διδάσκῃ is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("What does ἵνα τις διδάσκῃ express?", "The content of the need: that anyone should teach you. Not in order that."),
        ("Which verb is inside ἵνα?", "διδάσκῃ. ἔχετε is the verb of you have no need."),
        ("Where does ἐλάβετε sit?", "Inside the relative ὅ. μένει is the verb of the anointing abides."),
    ],
)

add(
    "syn-in-order-to-destroy",
    "In order to destroy the works",
    "Hear this ἵνα as purpose: he appeared in order that he might destroy.",
    ["ἐφανερώθη is the main verb of the appearance", "λύσῃ sits inside purpose ἵνα"],
    "1 John",
    3,
    "1 John 3:8",
    [8],
    "In order that he might destroy",
    "The first clause has ἐστίν as its verb: the one who makes a practice of sinning is of the devil. ὁ ποιῶν is a participle, the subject. ἁμαρτάνει sits inside ὅτι, because the devil sins, so it is not that verb. The next clause is εἰς τοῦτο ἐφανερώθη, for this the Son of God appeared. ἐφανερώθη is the main verb. ἵνα λύσῃ means in order that he might destroy. This ἵνα is purpose. λύσῃ sits inside it.",
    [
        step(
            "For this he appeared",
            "εἰς τοῦτο points ahead to the purpose. The appearing is the finite verb.",
            [
                line(
                    8,
                    14,
                    20,
                    "ays TOO-to e-fa-ne-ROH-thay ho hwee-OS too the-OO",
                    "The reason the Son of God appeared",
                    "ἐφανερώθη is the main verb.",
                    "G5319",
                )
            ],
        ),
        step(
            "In order that he might destroy",
            "This ἵνα means in order that. It does not merely rename the appearing.",
            [
                line(
                    8,
                    21,
                    26,
                    "HEE-na LU-say ta ER-ga too di-A-bo-loo",
                    "was to destroy the works of the devil",
                    "Purpose. λύσῃ is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("Does this ἵνα mean in order that?", "Yes. He appeared in order that he might destroy the works of the devil."),
        ("Which verb is the main verb of the appearance?", "ἐφανερώθη. λύσῃ is inside ἵνα."),
        ("Where does ἁμαρτάνει sit?", "Inside ὅτι, in the earlier clause. It is not the main verb."),
    ],
)

add(
    "syn-he-cannot-keep-sinning",
    "He cannot keep on sinning",
    "Hear ἁμαρτάνειν as the infinitive that completes cannot, not as a purpose.",
    ["δύναται is the verb", "The infinitive is not ἵνα"],
    "1 John",
    3,
    "1 John 3:9",
    [9],
    "Cannot, and the infinitive",
    "πᾶς ὁ γεγεννημένος is the subject: everyone who has been born. γεγεννημένος is a participle. ποιεῖ is the main verb of the first clause: he does not practice sin. μένει sits inside the first ὅτι, because his seed abides, so it is not that verb. οὐ δύναται ἁμαρτάνειν is he cannot keep on sinning. ἁμαρτάνειν is a present infinitive completing can. It is not a purpose clause and not ἵνα. γεγέννηται sits inside the second ὅτι. It is perfect: he has been born.",
    [
        step(
            "He does not practice sin",
            "The participle is the subject. The doing is the finite verb.",
            [
                line(
                    9,
                    0,
                    8,
                    "pas ho ge-gen-nay-ME-nos ek too the-OO ha-mar-TEE-an oo poy-AY",
                    "No one born of God makes a practice of sinning",
                    "ποιεῖ is the main verb. ὁ γεγεννημένος is a participle.",
                    "G4160",
                )
            ],
        ),
        step(
            "He cannot keep on sinning",
            "The infinitive completes cannot. The present infinitive matches keep on.",
            [
                line(
                    9,
                    16,
                    18,
                    "oo DU-na-tai ha-mar-TA-nayn",
                    "and he cannot keep on sinning",
                    "ἁμαρτάνειν is a complementary infinitive, not purpose.",
                    "G1410",
                )
            ],
        ),
    ],
    [
        ("What is ἁμαρτάνειν?", "A present infinitive with δύναται: to keep on sinning. Not purpose, and not ἵνα."),
        ("Which word is the verb of he cannot?", "δύναται."),
        ("Where does μένει sit?", "Inside ὅτι. ποιεῖ is the verb of the first clause."),
    ],
)

add(
    "syn-god-is-love",
    "God is love",
    "Hear ὁ θεός as the subject and ἀγάπη, with no article, as the predicate.",
    ["The articular noun is the subject", "ἐστίν sits inside ὅτι"],
    "1 John",
    4,
    "1 John 4:8",
    [8],
    "God is the subject",
    "ὁ μὴ ἀγαπῶν is an articular participle, the subject: the one who does not love. ἔγνω is the main verb, aorist: he did not know God. The English is does not know. Keep that sense, and name the Greek aorist. ὅτι means because. Inside it, ὁ θεός has the article, so it is the subject. ἀγάπη has no article, so it is the predicate: love. ἐστίν sits inside ὅτι, so it is not the main verb of the sentence. Machen marks the subject by the article.",
    [
        step(
            "The one who does not love",
            "The participle is the subject. The knowing is aorist.",
            [
                line(
                    8,
                    0,
                    6,
                    "ho may a-ga-POHN ook EG-noh ton the-ON",
                    "Anyone who does not love does not know God",
                    "ἔγνω is aorist, the main verb. ὁ μὴ ἀγαπῶν is a participle.",
                    "G1097",
                )
            ],
        ),
        step(
            "Because God is love",
            "The noun with the article is God. Love is the predicate.",
            [
                line(
                    8,
                    7,
                    11,
                    "HO-ti ho the-OS a-GA-pay es-TIN",
                    "because God is love",
                    "ὁ θεός is the subject. ἀγάπη is the predicate. ἐστίν is inside ὅτι.",
                    "G2316",
                )
            ],
        ),
    ],
    [
        ("Which noun is the subject of ἐστίν?", "ὁ θεός. It has the article. ἀγάπη is the predicate."),
        ("Where does ἐστίν sit?", "Inside ὅτι. The main verb of the sentence is ἔγνω."),
        ("What tense is ἔγνω?", "Aorist. The English is does not know."),
    ],
)

add(
    "syn-this-is-the-love-of-god",
    "This is the love of God",
    "Hear this ἵνα as what the love is, not as in order that.",
    ["ἐστίν is the main verb", "τηρῶμεν sits inside a content ἵνα"],
    "1 John",
    5,
    "1 John 5:3",
    [3],
    "The love is that we keep",
    "αὕτη ἐστίν is the main verb: this is the love of God. γάρ is postpositive. The ἵνα tells what this love is: that we keep his commandments. It does not mean the love exists in order that we keep them. τηρῶμεν sits inside ἵνα, so it is not the main verb. The next clause has its own verb, εἰσίν: his commandments are not burdensome.",
    [
        step(
            "This is the love",
            "The being is the finite verb. The genitive tells whose love, or the love God commands.",
            [
                line(
                    3,
                    0,
                    6,
                    "HOW-tay gar es-TIN hay a-GA-pay too the-OO",
                    "For this is the love of God",
                    "ἐστίν is the main verb.",
                    "G26",
                )
            ],
        ),
        step(
            "That we keep his commandments",
            "Read the ἵνα as the content of this. It is not purpose.",
            [
                line(
                    3,
                    7,
                    11,
                    "HEE-na tas en-to-LAS ow-TOO tay-ROH-men",
                    "that we keep his commandments",
                    "Content. τηρῶμεν is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("Does this ἵνα mean in order that?", "No. It tells what the love of God is: that we keep his commandments."),
        ("Which verb is the main verb?", "ἐστίν. τηρῶμεν is inside ἵνα."),
        ("What is the verb of his commandments are not burdensome?", "εἰσίν, in the next clause."),
    ],
)

add(
    "syn-if-we-ask-according-to-his-will",
    "If we ask according to his will",
    "Keep αἰτώμεθα inside ἐάν and ἀκούει inside ὅτι, and hear ἐστίν as the main verb.",
    ["The verb inside ἐάν is not the main verb", "The verb inside ὅτι is not the main verb"],
    "1 John",
    5,
    "1 John 5:14",
    [14],
    "Confidence that, if",
    "αὕτη ἐστίν is the main verb: this is the confidence. ἔχομεν sits inside the relative ἥν, which we have, so it is not the main verb. ὅτι gives the content of the confidence. Inside that ὅτι, αἰτώμεθα sits inside ἐάν, if we ask, so it is not the verb of the confidence. ἀκούει is the verb inside the ὅτι: he hears us. It is not the main verb of the sentence.",
    [
        step(
            "This is the confidence",
            "The being is the spine. The having stays in the relative.",
            [
                line(
                    14,
                    1,
                    8,
                    "HOW-tay es-TIN hay par-ray-SEE-a hayn E-kho-men pros ow-TON",
                    "this is the confidence that we have toward him",
                    "ἐστίν is the main verb. ἔχομεν is inside ἥν.",
                    "G1510",
                )
            ],
        ),
        step(
            "That if we ask, he hears",
            "Two layers. The if is inside the that. Neither verb is the main verb.",
            [
                line(
                    14,
                    9,
                    18,
                    "HO-ti e-AN ti ai-TOH-me-tha ka-TA to THE-lay-ma ow-TOO a-KOO-ay hay-MOHN",
                    "that if we ask anything according to his will he hears us",
                    "αἰτώμεθα is inside ἐάν. ἀκούει is inside ὅτι.",
                    "G191",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb of the sentence?", "ἐστίν, this is the confidence."),
        ("Where does αἰτώμεθα sit?", "Inside ἐάν, and that ἐάν is inside ὅτι."),
        ("Where does ἀκούει sit?", "Inside ὅτι. It is the verb of he hears, not the main verb of this is."),
    ],
)

add(
    "syn-so-that-we-may-know-the-true-one",
    "So that we may know him who is true",
    "Hear this ἵνα as purpose, and keep ἥκει and δέδωκεν inside ὅτι.",
    ["οἴδαμεν is the main verb", "ἵνα γινώσκωμεν means in order that we may know"],
    "1 John",
    5,
    "1 John 5:20",
    [20],
    "He gave understanding in order that",
    "οἴδαμεν is the main verb: we know. ἥκει and δέδωκεν sit inside ὅτι, that the Son has come and has given us understanding. They are not the main verb. ἥκει is present: he has come, he is here. δέδωκεν is perfect: he has given. The ἵνα is purpose: he gave understanding in order that we may know him who is true. γινώσκωμεν sits inside that ἵνα. It does not complete a verb of asking or commanding. ἐσμέν is the verb of the next clause: and we are in him.",
    [
        step(
            "We know that the Son has come",
            "The knowing is the main verb. The coming and the giving stay inside that.",
            [
                line(
                    20,
                    0,
                    11,
                    "OY-da-men de HO-ti ho hwee-OS too the-OO HAY-kay kye DE-doh-ken hay-MEEN di-A-noy-an",
                    "And we know that the Son of God has come and has given us understanding",
                    "οἴδαμεν is the main verb. ἥκει and δέδωκεν are inside ὅτι.",
                    "G1492",
                )
            ],
        ),
        step(
            "In order that we may know",
            "This ἵνα is the purpose of the giving.",
            [
                line(
                    20,
                    12,
                    15,
                    "HEE-na gi-NOHS-koh-men ton a-lay-thi-NON",
                    "so that we may know him who is true",
                    "Purpose. γινώσκωμεν is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("Does this ἵνα mean in order that?", "Yes. He gave understanding in order that we may know him who is true."),
        ("Which verb is the main verb?", "οἴδαμεν. γινώσκωμεν is inside ἵνα."),
        ("Where do ἥκει and δέδωκεν sit?", "Inside ὅτι. They are not the main verb."),
    ],
)

add(
    "syn-because-i-have-you-in-my-heart",
    "Because I have you in my heart",
    "Hear τὸ ἔχειν as an articular infinitive, with με as its accusative subject.",
    ["ἐστιν is the main verb", "ἔχειν is not a finite verb"],
    "Philippians",
    1,
    "Philippians 1:7",
    [7],
    "The article on the infinitive",
    "ἐστιν is the main verb: it is right. φρονεῖν is an infinitive, to think this, the thing that is right for me. It is not the main verb. διά with τὸ ἔχειν gives the reason: because of my holding you in my heart. The article makes the infinitive a noun. με is accusative, the subject of ἔχειν. ὑμᾶς is the object. ὄντας at the end of the verse is a participle, you being sharers, not a finite verb.",
    [
        step(
            "It is right for me to think this",
            "The being-right is the finite verb. The thinking is an infinitive.",
            [
                line(
                    7,
                    0,
                    5,
                    "ka-THOHS es-TIN DI-kai-on e-MOI TOO-to fro-NAYN",
                    "It is right for me to feel this way",
                    "ἐστιν is the main verb. φρονεῖν is an infinitive.",
                    "G1510",
                )
            ],
        ),
        step(
            "Because of my holding you",
            "The article and the accusative subject show an infinitive used as a noun.",
            [
                line(
                    7,
                    9,
                    16,
                    "di-A to E-khayn me en tay kar-DEE-a hu-MAS",
                    "because I hold you in my heart",
                    "τὸ ἔχειν is an articular infinitive. με is its subject.",
                    "G2192",
                )
            ],
        ),
    ],
    [
        ("Which verb is the main verb?", "ἐστιν, it is right."),
        ("What is τὸ ἔχειν, and what is με?", "An articular infinitive, the holding. με is its accusative subject."),
        ("What is φρονεῖν?", "An infinitive, to think this. It is not the main verb."),
    ],
)

add(
    "syn-to-live-is-christ",
    "To live is Christ",
    "Hear a sentence with no finite verb, and the articular infinitives as the subjects.",
    ["τὸ ζῆν and τὸ ἀποθανεῖν are subjects", "Χριστός and κέρδος are predicates"],
    "Philippians",
    1,
    "Philippians 1:21",
    [21],
    "No finite verb",
    "There is no finite verb. ἐμοί is dative: for me. τὸ ζῆν is an articular infinitive, the subject: to live. Χριστός is the predicate. τὸ ἀποθανεῖν is the second subject: to die. κέρδος is its predicate: gain. The article makes each infinitive a noun. Abbott-Smith treats the articular infinitive as a noun of action. γάρ is postpositive.",
    [
        step(
            "To live is Christ",
            "Read the infinitive with the article as the subject. Christ is what it is.",
            [
                line(
                    21,
                    0,
                    4,
                    "e-MOI gar to ZAYN khris-TOS",
                    "For to me to live is Christ",
                    "No finite verb. τὸ ζῆν is the subject.",
                    "G2198",
                )
            ],
        ),
        step(
            "To die is gain",
            "The same shape, with a second articular infinitive.",
            [
                line(
                    21,
                    5,
                    8,
                    "kye to a-po-tha-NAYN KER-dos",
                    "and to die is gain",
                    "τὸ ἀποθανεῖν is the subject. κέρδος is the predicate.",
                    "G599",
                )
            ],
        ),
    ],
    [
        ("What is the finite verb of Philippians 1:21?", "None is written."),
        ("What is τὸ ζῆν?", "An articular infinitive, the subject: to live. Χριστός is the predicate."),
        ("What case is ἐμοί?", "Dative: for me."),
    ],
)

add(
    "syn-so-that-i-may-hear-of-you",
    "So that I may hear of you",
    "Hear ἵνα ἀκούω as purpose, and keep στήκετε inside ὅτι.",
    ["πολιτεύεσθε is the command", "The purpose verb is ἀκούω, not στήκετε"],
    "Philippians",
    1,
    "Philippians 1:27",
    [27],
    "In order that I may hear",
    "πολιτεύεσθε is present imperative, the main verb: let your manner of life be worthy. ἵνα ἀκούω means in order that I may hear. This ἵνα is purpose. ἀκούω is the purpose verb. ἐλθών, ἰδών, and ἀπών are participles inside the ἵνα: whether coming and seeing or being absent. They are not main verbs. στήκετε sits inside ὅτι, the content of what he hopes to hear: that you are standing firm. It is not the purpose verb.",
    [
        step(
            "Live worthy of the gospel",
            "The imperative is the command.",
            [
                line(
                    27,
                    0,
                    6,
                    "MO-non ax-EE-ohs too eu-an-ge-LEE-oo too khris-TOO po-li-TEU-es-the",
                    "Only let your manner of life be worthy of the gospel of Christ",
                    "πολιτεύεσθε is the main verb.",
                    "G4176",
                )
            ],
        ),
        step(
            "So that I may hear",
            "The purpose is the hearing. The standing is what he would hear.",
            [
                line(
                    27,
                    7,
                    15,
                    "HEE-na AY-te el-THOHN kye i-DOHN hu-MAS AY-te a-POHN a-KOO-oh",
                    "so that whether I come and see you or am absent, I may hear",
                    "Purpose. ἀκούω is the verb inside ἵνα. The -ων words are participles.",
                    "G2443",
                ),
                line(
                    27,
                    19,
                    23,
                    "HO-ti STAY-ke-te en he-NEE PNEU-ma-ti",
                    "that you are standing firm in one spirit",
                    "στήκετε is inside ὅτι, the content of the hearing.",
                    "G3754",
                ),
            ],
        ),
    ],
    [
        ("Does this ἵνα mean in order that?", "Yes. Live worthily in order that I may hear of you."),
        ("Which verb is the purpose verb?", "ἀκούω. στήκετε is inside ὅτι, not the purpose."),
        ("Which word is the main verb of the command?", "πολιτεύεσθε. ἐλθών, ἰδών, and ἀπών are participles."),
    ],
)

add(
    "syn-it-has-been-granted-to-you",
    "It has been granted to you",
    "Hear the gift named by articular infinitives, not by ἵνα.",
    ["ἐχαρίσθη sits inside ὅτι", "τὸ πιστεύειν and τὸ πάσχειν are not finite verbs"],
    "Philippians",
    1,
    "Philippians 1:29",
    [29],
    "The grant, named by infinitives",
    "The verse opens with ὅτι, for, because. ἐχαρίσθη is the finite verb inside that ὅτι: it has been granted to you. It is aorist passive. The English is it has been granted. The two articular infinitives name what was granted: τὸ πιστεύειν, the believing, and τὸ πάσχειν, the suffering. They are not main verbs, and the verse does not use ἵνα to say it. ὑμῖν is dative, to you.",
    [
        step(
            "For it was granted to you",
            "The granting is inside because. It is the finite verb of this verse.",
            [
                line(
                    29,
                    0,
                    2,
                    "HO-ti hu-MEEN e-kha-RIS-thay",
                    "For it has been granted to you",
                    "ἐχαρίσθη is aorist passive, inside ὅτι.",
                    "G5483",
                )
            ],
        ),
        step(
            "To believe and to suffer",
            "The article makes each infinitive the thing that was granted.",
            [
                line(
                    29,
                    6,
                    17,
                    "oo MO-non to ays ow-TON pis-TEU-ayn al-LA kye to hu-PER ow-TOO PAS-khayn",
                    "not only to believe in him but also to suffer for his sake",
                    "Articular infinitives. Not ἵνα, and not finite verbs.",
                    "G4100",
                )
            ],
        ),
    ],
    [
        ("Where does ἐχαρίσθη sit?", "Inside ὅτι. It is the finite verb of this because-clause."),
        ("What names the thing granted?", "The articular infinitives τὸ πιστεύειν and τὸ πάσχειν. Not ἵνα."),
        ("What tense is ἐχαρίσθη?", "Aorist passive. The English is it has been granted."),
    ],
)

add(
    "syn-that-you-may-be-blameless",
    "That you may be blameless",
    "Hear ἵνα γένησθε as purpose after the command to do all things.",
    ["ποιεῖτε is the main verb", "γένησθε sits inside purpose ἵνα"],
    "Philippians",
    2,
    "Philippians 2:14–15",
    [14, 15],
    "Do this, in order that",
    "ποιεῖτε is present imperative, the main verb: do all things. χωρὶς with the genitive means without. ἵνα γένησθε means in order that you may become blameless. This ἵνα is purpose. γένησθε sits inside it, so it is not the main verb. φαίνεσθε sits inside the relative ἐν οἷς, among whom you shine, so it is not the main verb either.",
    [
        step(
            "Do all things",
            "The imperative is the command. The without-phrase is not a verb.",
            [
                line(
                    14,
                    0,
                    5,
                    "PAN-ta poy-AY-te kho-RIS gon-goos-MOHN kye di-a-lo-gis-MOHN",
                    "Do all things without grumbling or disputing",
                    "ποιεῖτε is the main verb.",
                    "G4160",
                    2,
                )
            ],
        ),
        step(
            "In order that you may be",
            "The ἵνα tells the purpose of the doing.",
            [
                line(
                    15,
                    0,
                    6,
                    "HEE-na GE-nays-the A-memp-toi kye a-KE-rai-oi",
                    "that you may be blameless and innocent",
                    "Purpose. γένησθε is inside ἵνα.",
                    "G2443",
                    2,
                )
            ],
        ),
    ],
    [
        ("Does this ἵνα mean in order that?", "Yes. Do all things in order that you may be blameless."),
        ("Which verb is the main verb?", "ποιεῖτε. γένησθε is inside ἵνα."),
        ("Where does φαίνεσθε sit?", "Inside the relative ἐν οἷς. It is not the main verb."),
    ],
)

add(
    "syn-lest-i-have-sorrow",
    "Lest I should have sorrow upon sorrow",
    "Hear ἵνα μή as negative purpose, lest, and σχῶ as the verb inside it.",
    ["ἠλέησεν is the main verb of the mercy", "σχῶ sits inside ἵνα μή"],
    "Philippians",
    2,
    "Philippians 2:27",
    [27],
    "In order that I might not",
    "ἠσθένησεν is the verb of the first clause: he was ill. ἠλέησεν is the main verb of the mercy: but God had mercy on him, and on me. ἵνα μὴ σχῶ means in order that I might not have, lest I should have sorrow upon sorrow. This ἵνα is purpose. σχῶ is aorist subjunctive inside ἵνα, so it is not the main verb.",
    [
        step(
            "God had mercy",
            "The mercy is the finite verb of this clause.",
            [
                line(
                    27,
                    5,
                    16,
                    "all ho the-OS ay-LE-ay-sen ow-TON ook ow-TON de MO-non al-LA kye e-ME",
                    "But God had mercy on him, and not only on him but on me also",
                    "ἠλέησεν is the main verb.",
                    "G1653",
                )
            ],
        ),
        step(
            "Lest I should have sorrow",
            "The ἵνα μή is the purpose of the mercy, the thing it was meant to prevent.",
            [
                line(
                    27,
                    17,
                    22,
                    "HEE-na may LU-payn e-PEE LU-payn skhoh",
                    "lest I should have sorrow upon sorrow",
                    "Negative purpose. σχῶ is inside ἵνα.",
                    "G2443",
                )
            ],
        ),
    ],
    [
        ("Does ἵνα μὴ σχῶ mean in order that?", "Yes, negative purpose: lest I should have sorrow upon sorrow."),
        ("Which verb is the main verb of the mercy?", "ἠλέησεν. σχῶ is inside ἵνα."),
        ("What mood is σχῶ?", "Aorist subjunctive, inside ἵνα μή."),
    ],
)

add(
    "syn-these-i-have-counted-loss",
    "These I have counted loss",
    "Keep ἦν inside the relative, and hear ἥγημαι as the main verb.",
    ["ἅτινα ἦν is not the main clause", "ταῦτα ἥγημαι picks the relative up"],
    "Philippians",
    3,
    "Philippians 3:7",
    [7],
    "Whatever things, these",
    "ἅτινα ἦν μοι κέρδη is a relative clause: whatever things were gains to me. ἦν sits inside the relative, so it is not the main verb. μοι is dative, to me. ταῦτα picks those things up. ἥγημαι is the main verb, perfect: I have counted them loss. The English is I counted. Keep that sense, and name the Greek perfect. ζημίαν is the predicate of the counting.",
    [
        step(
            "Whatever things were gains",
            "The were stays inside the relative.",
            [
                line(
                    7,
                    1,
                    4,
                    "HA-ti-na ayn moi KER-day",
                    "whatever gain I had",
                    "ἦν is inside ἅτινα.",
                    "G3748",
                )
            ],
        ),
        step(
            "These I have counted loss",
            "ταῦτα resumes the relative. The perfect is the main verb.",
            [
                line(
                    7,
                    5,
                    10,
                    "TOW-ta HAY-gay-mai di-A ton khris-TON zay-MEE-an",
                    "I counted as loss for the sake of Christ",
                    "ἥγημαι is perfect, the main verb.",
                    "G2233",
                )
            ],
        ),
    ],
    [
        ("Where does ἦν sit?", "Inside the relative ἅτινα. It is not the main verb."),
        ("What does ταῦτα do?", "It picks up the relative: these things."),
        ("What tense is ἥγημαι?", "Perfect. The English is I counted. It is the main verb."),
    ],
)

add(
    "syn-not-that-i-have-already",
    "Not that I have already obtained",
    "Hear οὐχ ὅτι as not that, and διώκω as the main verb.",
    ["ἔλαβον and τετελείωμαι sit inside οὐχ ὅτι", "καταλάβω sits inside εἰ"],
    "Philippians",
    3,
    "Philippians 3:12",
    [12],
    "Not that, but I press on",
    "οὐχ ὅτι means not that. ἔλαβον and τετελείωμαι sit inside it, so they are not the claim of the sentence. τετελείωμαι is perfect: I have been made perfect. διώκω is the main verb: but I press on. καταλάβω is aorist subjunctive inside εἰ καί, if I may also lay hold. It is not the main verb. κατελήμφθην sits inside the relative ἐφ᾽ ᾧ, because of which I was laid hold of. It is not the main verb.",
    [
        step(
            "Not that I already obtained",
            "The not-that withdraws the claim. Those verbs stay inside it.",
            [
                line(
                    12,
                    0,
                    6,
                    "ookh HO-ti AY-day E-la-bon ay AY-day te-te-LAY-oh-mai",
                    "Not that I have already obtained this or am already perfect",
                    "Both verbs sit inside οὐχ ὅτι.",
                    "G3754",
                )
            ],
        ),
        step(
            "I press on",
            "This present is the claim. The laying-hold stays inside if, and inside the relative.",
            [
                line(
                    12,
                    7,
                    15,
                    "dee-OH-koh de ay kye ka-ta-LA-boh eph hoh kye ka-te-LAYMPH-thayn",
                    "but I press on to make it my own, because I was made his own",
                    "διώκω is the main verb. καταλάβω is inside εἰ. κατελήμφθην is inside ᾧ.",
                    "G1377",
                )
            ],
        ),
    ],
    [
        ("What does οὐχ ὅτι do to ἔλαβον?", "It makes it not that I obtained. ἔλαβον is not the main verb."),
        ("Which verb is the main verb?", "διώκω, I press on."),
        ("Where do καταλάβω and κατελήμφθην sit?", "καταλάβω is inside εἰ. κατελήμφθην is inside the relative ἐφ᾽ ᾧ."),
    ],
)

add(
    "syn-so-stand-firm",
    "So stand firm in the Lord",
    "Hear ὥστε with an imperative as a command, and στήκετε as the main verb.",
    ["This ὥστε does not take an infinitive", "στήκετε is the main verb"],
    "Philippians",
    4,
    "Philippians 4:1",
    [1],
    "Therefore, stand",
    "ὥστε here introduces a command, not an infinitive of result. στήκετε is present imperative, the main verb: stand firm. There is no other finite verb. ἀδελφοί, ἀγαπητοί, and ἐπιπόθητοι are vocatives. χαρὰ καὶ στέφανός names them further, my joy and crown, with no verb of its own. οὕτως means thus, in this way.",
    [
        step(
            "Therefore, my brothers",
            "ὥστε turns the appeal into the next command. The names are vocative.",
            [
                line(
                    1,
                    0,
                    9,
                    "HOHS-te a-del-FOI moo a-ga-pay-TOI kye e-pi-PO-thay-toi kha-RA kye STE-fa-nos moo",
                    "Therefore, my brothers, whom I love and long for, my joy and crown",
                    "ὥστε with a command, not with an infinitive. The nouns are vocative.",
                    "G5620",
                )
            ],
        ),
        step(
            "Stand firm",
            "This imperative is the main verb. Nothing else in the verse is finite.",
            [
                line(
                    1,
                    10,
                    13,
                    "HOO-tohs STAY-ke-te en ku-REE-oh",
                    "stand firm thus in the Lord",
                    "στήκετε is the main verb.",
                    "G4739",
                )
            ],
        ),
    ],
    [
        ("What mood is στήκετε?", "Present imperative. It is the main verb."),
        ("How is this ὥστε different from a result infinitive?", "It introduces a command. There is no infinitive."),
        ("Is there another finite verb in the verse?", "No."),
    ],
)

add(
    "syn-think-about-these-things",
    "Think about these things",
    "Keep ἐστίν inside the first ὅσα, and hear λογίζεσθε as the main verb.",
    ["The later ὅσα clauses do not write a new verb", "ταῦτα λογίζεσθε is the command"],
    "Philippians",
    4,
    "Philippians 4:8",
    [8],
    "Whatever is true, these things",
    "Only the first ὅσα writes ἐστίν: whatever is true. That verb sits inside ὅσα, so it is not the main verb. The later ὅσα clauses, honorable, just, pure, lovely, commendable, do not write a new verb. εἴ τις ἀρετή and εἴ τις ἔπαινος are if there is any virtue, if any praise, again with the verb unwritten. ταῦτα gathers all of them. λογίζεσθε is present imperative, the main verb: think about these things.",
    [
        step(
            "Whatever is true",
            "The is belongs to the first whatever. The other whatever-lines borrow it.",
            [
                line(
                    8,
                    3,
                    15,
                    "HO-sa es-TIN a-lay-THAY HO-sa sem-NA HO-sa DI-kai-a HO-sa hag-NA HO-sa pros-phi-LAY HO-sa EU-phay-ma",
                    "whatever is true, whatever is honorable, whatever is just, whatever is pure, whatever is lovely, whatever is commendable",
                    "ἐστίν is inside the first ὅσα. The later clauses do not write it again.",
                    "G3745",
                )
            ],
        ),
        step(
            "Think about these things",
            "ταῦτα points back to every ὅσα and every εἰ. The imperative is the command.",
            [
                line(
                    8,
                    16,
                    24,
                    "ay tis a-re-TAY kye ay tis E-pai-nos TOW-ta lo-GI-zes-the",
                    "if there is any excellence, if there is anything worthy of praise, think about these things",
                    "λογίζεσθε is the main verb. The εἰ clauses write no finite verb.",
                    "G3049",
                )
            ],
        ),
    ],
    [
        ("Where does ἐστίν sit?", "Inside the first ὅσα. It is not the main verb."),
        ("Why do the later ὅσα clauses have no verb?", "They continue the first ὅσα ἐστίν. The verb is not written again."),
        ("Which word is the main verb?", "λογίζεσθε, think. ταῦτα gathers the list."),
    ],
)

add(
    "syn-not-that-i-seek-the-gift",
    "Not that I seek the gift",
    "Hear the first ἐπιζητῶ inside οὐχ ὅτι, and the second as the claim.",
    ["οὐχ ὅτι means not that", "The ἀλλά clause is the assertion"],
    "Philippians",
    4,
    "Philippians 4:17",
    [17],
    "Not that, but I seek",
    "οὐχ ὅτι ἐπιζητῶ τὸ δόμα means not that I seek the gift. That ἐπιζητῶ sits inside οὐχ ὅτι, so it is not the claim. ἀλλ᾽ ἐπιζητῶ is the claim: but I seek the fruit. The second ἐπιζητῶ is the main verb. τὸν πλεονάζοντα is a participle, increasing, not a finite verb. εἰς λόγον ὑμῶν is to your account.",
    [
        step(
            "Not that I seek the gift",
            "The not-that takes the seeking off the table.",
            [
                line(
                    17,
                    0,
                    4,
                    "ookh HO-ti e-pi-zay-TOH to DO-ma",
                    "Not that I seek the gift",
                    "This ἐπιζητῶ is inside οὐχ ὅτι.",
                    "G3754",
                )
            ],
        ),
        step(
            "But I seek the fruit",
            "The same verb, now the real claim. The increasing is a participle.",
            [
                line(
                    17,
                    5,
                    13,
                    "all e-pi-zay-TOH ton kar-PON ton ple-o-NA-zon-ta ays LO-gon hu-MOHN",
                    "but I seek the fruit that increases to your credit",
                    "This ἐπιζητῶ is the main verb. πλεονάζοντα is a participle.",
                    "G1934",
                )
            ],
        ),
    ],
    [
        ("What does the first ἐπιζητῶ express?", "Not that I seek the gift. It sits inside οὐχ ὅτι."),
        ("Which ἐπιζητῶ is the main verb?", "The second, after ἀλλά: I seek the fruit."),
        ("What is τὸν πλεονάζοντα?", "A participle, the fruit that increases. It is not a finite verb."),
    ],
)
covered = {("Mark", 1, v) for v in [1, *range(2, 19), 21, 22, *range(32, 35), *range(38, 43)]}
covered |= {("Mark", 2, v) for v in [*range(10, 13), 16, 17, 23, 24, 27, 28]}
covered |= {("Mark", 3, v) for v in [1, 2, *range(13, 16), *range(24, 27), *range(33, 36)]}
covered |= {("Mark", 4, v) for v in [11, 12, 39, 40, 41]}
covered |= {("Mark", 5, v) for v in [*range(22, 25), *range(30, 35)]}
covered |= {("Mark", 6, v) for v in [*range(7, 13), *range(34, 37)]}
covered |= {("Mark", 7, v) for v in [14, 15, 16]}
covered |= {("Mark", 8, v) for v in [29, 30, 31]}
covered |= {("Mark", 9, v) for v in [5, 6, 7]}
covered |= {("Mark", 10, v) for v in [17]}
covered |= {("Mark", 11, v) for v in [15, 16, 31]}
covered |= {("Mark", 12, v) for v in [30, 31]}
covered |= {("Mark", 13, v) for v in [13]}
covered |= {("Mark", 14, v) for v in [35, 36, 37, 38]}
covered |= {("Mark", 15, v) for v in [34]}
covered |= {("Mark", 16, v) for v in [1, 2]}
covered |= {("1 John", 1, v) for v in [*range(1, 6), *range(8, 11)]}
covered |= {("1 John", 2, v) for v in [*range(1, 6), *range(15, 20)]}
covered |= {("1 John", 3, v) for v in [1, 11, 14, 23]}
covered |= {("1 John", 4, v) for v in [9, 10]}
covered |= {("1 John", 5, v) for v in [13]}
covered |= {("Philippians", 1, v) for v in [*range(1, 7), 9, 10]}
covered |= {("Philippians", 2, v) for v in range(5, 14)}
covered |= {("Philippians", 3, v) for v in range(8, 12)}
covered |= {("Philippians", 4, v) for v in [*range(4, 8), *range(11, 14)]}

SHORTER = ("παρηγγελμ", "συντόμως", "ἄφθαρτον", "ἀφθαρτον")


def js(value):
    return json.dumps(value, ensure_ascii=False)


errors = []
slugs = set()
for lesson in lessons:
    if lesson["slug"] in slugs:
        errors.append(f"dup slug {lesson['slug']}")
    slugs.add(lesson["slug"])
    for verse in lesson["verses"]:
        if (lesson["book"], lesson["chapter"], verse) in covered:
            errors.append(f"covered {lesson['ref']} v{verse}")
        if lesson["book"] == "Mark" and lesson["chapter"] == 7 and verse == 16:
            errors.append("mark 7:16")
        if lesson["book"] == "Mark" and lesson["chapter"] == 16 and verse > 8:
            errors.append(f"after 16:8 {lesson['slug']}")
    if len(lesson["checks"]) < 2 or len(lesson["checks"]) > 3:
        errors.append(f"checks {lesson['slug']}")
    for st in lesson["steps"]:
        for ln in st["lines"]:
            chapter = ln["chapter"] or lesson["chapter"]
            text, strongs = phrase(lesson["book"], chapter, ln["verse"], ln["start"], ln["end"])
            ln["text"] = text
            if ln["strongs"] not in strongs:
                errors.append(f"strongs {lesson['slug']} {ln['strongs']} not in {text}")
            if any(bad in text for bad in SHORTER):
                errors.append(f"shorter ending quoted in {lesson['slug']}")
            if lesson["book"] == "Mark" and chapter == 16 and ln["verse"] == 8 and ln["end"] > 17:
                errors.append("quoted past gar")

if errors:
    print("ERRORS")
    for err in errors:
        print(err)
    raise SystemExit(1)

out = []
out.append("import type { CourseLesson } from './types'")
out.append("")
out.append("function read(book: string, chapter: number): string {")
out.append("  return `/word/read?book=${encodeURIComponent(book)}&chapter=${chapter}&translation=ESV`")
out.append("}")
out.append("")
out.append("export const greekSyntaxMoreLessons: CourseLesson[] = [")
for lesson in lessons:
    out.append("  {")
    out.append(f"    slug: {js(lesson['slug'])},")
    out.append(f"    title: {js(lesson['title'])},")
    out.append(f"    aim: {js(lesson['aim'])},")
    out.append(f"    practices: {js(lesson['practices'])},")
    out.append(
        f"    passage: {{ reference: {js(lesson['ref'])}, href: read({js(lesson['book'])}, {lesson['chapter']}) }},"
    )
    out.append("    status: 'ready',")
    out.append("    stageId: 'syntax',")
    out.append("    notes: [")
    out.append("      {")
    out.append(f"        title: {js(lesson['note_title'])},")
    out.append(f"        body: {js(lesson['note'])},")
    out.append("      },")
    out.append("    ],")
    out.append("    steps: [")
    for st in lesson["steps"]:
        out.append("      {")
        out.append(f"        title: {js(st['title'])},")
        out.append(f"        body: {js(st['body'])},")
        out.append("        lines: [")
        for ln in st["lines"]:
            out.append("          {")
            out.append(f"            form: {js(ln['text'])},")
            out.append(f"            sound: {js(ln['sound'])},")
            out.append(f"            gloss: {js(ln['gloss'])},")
            out.append(f"            note: {js(ln['note'])},")
            out.append(f"            href: {js('/lexicon/' + ln['strongs'])},")
            out.append("          },")
        out.append("        ],")
        out.append("      },")
    out.append("    ],")
    out.append("    checks: [")
    for prompt, answer in lesson["checks"]:
        out.append(f"      {{ prompt: {js(prompt)}, answer: {js(answer)} }},")
    out.append("    ],")
    out.append("  },")
out.append("]")
out.append("")

dest = Path("/Users/jp/veritas/lib/language-courses/greek-syntax-more.ts")
dest.write_text("\n".join(out), encoding="utf-8")
print(f"lessons {len(lessons)} bytes {dest.stat().st_size}")
print("slugs", len(slugs))
