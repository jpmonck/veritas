# Angelology, demonology and exorcism: what to read, what to add, what to refuse

**Prepared 2026-11-24 for the Veritas library.** The library facts below were measured against the live `historical_texts` table (Supabase project `quxkresmbyfgfzaemadj`). The source facts were measured with real HTTP requests on the same day. No work was imported; the reasons are recorded in §7.

## The short answer

- **The *Summa Theologica* is already in the library, structurally complete, in the public-domain Dominican Fathers translation.** The angel treatise is **Part I, QQ. 50–64**; the government of the world by angels and the assault of demons is **Part I, QQ. 106–114**; the superstition/divination block is **Part II-II, QQ. 90–96**; and the only direct treatment of exorcism is **Part III, Q. 71, AA. 2–4**. Exact titles are in §3.
- **Augustine's *City of God* is already there** (Marcus Dods), and Books 8–11 and 21–22 are the classical Latin treatment of demons, magic, angels and eternal punishment. Exact chapters are in §3.
- The library's real gaps are not "more Summa". They are the **pre-Summa synthesis of the angelic hierarchy** (Pseudo-Dionysius), the **Western exorcism narrative tradition** (Gregory the Great's *Dialogues*), the **monastic discernment tradition** (Cassian), and the **second- and third-century apologists' demonology** (Athenagoras, Lactantius).
- **The modern official rite cannot be added.** The 1999 *De Exorcismis et Supplicationibus Quibusdam* and its English translation are in copyright. The 1614 *Rituale Romanum* is public-domain Latin, but it is not an English text and the available copy is a page scan, not a lossless transcription.
- **The early-modern witchcraft corpus is a different category.** Weyer, Scot, Glanvill, Delrio, Bodin, Mather and the *Malleus Maleficarum* are historically important primary sources, but they are not doctrinal authorities and several have no public-domain English text. The grimoires (*Ars Goetia*, the *Lesser Key*) and modern "deliverance ministry" manuals should be **excluded**, not shelved as tradition.

---

## 1. What the library already has

The catalogue holds **65 works by 32 authors in 9,488 rows**. The full list is in Appendix A. The works that actually bear on angelology, demonology and exorcism are these:

| Work | Rows | What it contributes |
| --- | ---: | --- |
| Thomas Aquinas, *Summa Theologica* | 3,738 | The systematic treatise: angelic nature, knowledge, will, hierarchy, guardianship, the fall, the demons, temptation, superstition, divination, and baptismal exorcism. |
| Augustine, *City of God* | 683 | Demons as "aerial" mediators, magic and theurgy, angelic ministry, miracles, the fall of the angels, and the eternal punishment of demons. |
| Origen, *Against Celsus* | 623 | The earliest sustained Christian answer to pagan demonology, including exorcism by the name of the God of Abraham, Isaac and Jacob (IV.33) and the demonology of Book VIII. |
| Origen, *On First Principles* | 28 | I.8 "On the Angels"; II.9 on the movements of rational creatures; III.2 "On the Opposing Powers"; III.4 "On Human Temptations". |
| Tertullian, *Apology* | 50 | Chapters XXII–XXIII are a compact demonology; chapters XXXII and XXXVII mention exorcism in passing. |
| Athanasius, *Life of Antony* | 94 | The founding monastic text of demonic warfare: the demons' assaults, discernment, and Antony's victories. |
| Irenaeus, *Against Heresies* | 173 | Angels as creatures, the world not made by angels (II.2, II.6), and the rule of faith against the Gnostic aeons. |
| John Calvin, *Institutes* | 84 | I.14 treats angels and devils; II.8 condemns "unlawful exorcisms"; IV.15, IV.17 and IV.19 discuss the old baptismal exorcism and the order of exorcists. |
| Bede, *Ecclesiastical History* | 140 | Exorcism and healing narratives, notably III.11 (the possessed healed at relics). |
| Justin Martyr, *First Apology*, *Second Apology*, *Dialogue* | 68 + 15 + 142 | The demons' role in pagan worship, and Christian power over them (2 *Apol.* 6; *Dial.* 30, 76, 85). |
| Gregory the Great, *Pastoral Rule* | 66 | Pastoral handling of temptation and the devil, not a demonology in its own right. |
| Martin Luther, *Table Talk* | 40 | Anecdotal demonology and temptation; useful as reception history, not as system. |

### 1.1 The *Summa* is the core, and it is complete

The stored Summa is the **Fathers of the English Dominican Province** translation, 3,738 rows, in five books whose `book_number` values map to the five parts:

| `book_number` | Part | Questions stored |
| ---: | --- | --- |
| 1 | Prima Pars (Part I) | 0–119 |
| 2 | Prima Secundae (Part I-II) | 0–114 |
| 3 | Secunda Secundae (Part II-II) | 0–189 |
| 4 | Tertia Pars (Part III) | 0–90 |
| 5 | Supplementum (Supplement) | 0–101 |

In the library's URLs the **question number is the chapter segment**, so "Part I, Q. 50" is `book 1, chapter 50`, and the articles are `section_number` 1–5. The question-0 row carries the treatise heading and the question's own introduction.

This matters because the user's instinct was right: **the *Summa* already contains a full angelology and demonology**, and it is the most useful single resource in the library for this topic. What it does not contain is the *Celestial Hierarchy* of Pseudo-Dionysius on which its QQ. 106–108 constantly depend, and it contains only a short sacramental treatment of exorcism (III, Q. 71), not the liturgical rites.

### 1.2 *City of God* is the other classical core

The stored text is Dods's translation, 683 rows, one row per chapter plus a chapter-0 argument for each book. Books 8–11 are the angel/demon books; Books 21–22 are the punishment of demons and the resurrection. The exact chapters are in §3.

### 1.3 What is *not* there, despite being obvious candidates

**Superseded in part on 2026-11-25.** When this note was written, none of the following were present. Five were imported the same evening (22 rows in `6dbf967`, 555 rows in `47e084a`), so the list below is now the *remaining* gap only:

| Imported 2026-11-25 | Rows | Translation |
| --- | ---: | --- |
| Pseudo-Dionysius, *The Heavenly Hierarchy* | 15 | John Parker, 1897 |
| Pseudo-Dionysius, *The Ecclesiastical Hierarchy* | 7 | John Parker, 1897 |
| John Cassian, *The Institutes* | 280 | Edgar C. S. Gibson (NPNF2-11) |
| John Cassian, *The Conferences* | 27 | Edgar C. S. Gibson (NPNF2-11) |
| Lactantius, *The Divine Institutes* | 186 | William Fletcher (ANF07) |
| Athenagoras, *A Plea for the Christians* | 38 | B. P. Pratten (ANF02) |
| Cyril of Jerusalem, *The Catechetical Lectures* | 24 | Edwin Hamilton Gifford (NPNF2-07) |

Two of these carry content the note did not anticipate. Lactantius mentions exorcism or possession in **43 of 186 rows**, Cyril in 12 of 24, and Cassian's *Institutes* in 29 of 280 — substantial exorcism material, though all of it doctrinal and anecdotal rather than the ordered witness narratives that Gregory's *Dialogues* supplies. Cassian's *Conferences* XII and XXII are stored honestly as "Not translated": NPNF2-11 prints the titles and omits the bodies.

**Also imported 2026-11-25** (`ac07242`, 128 rows): the *Apostolic Constitutions* (38 rows, Whiston's translation as Donaldson revised it, ANF07), Sulpitius Severus' *Life of St. Martin* (28 rows) and his *Dialogues* (62 rows), the last two in Alexander Roberts' NPNF2-11 translation. Two corrections to this note's table in section 5: the Life **does** print `Preface to Desiderius.` and `Chapter I.`–`XXVII.`, and the Constitutions' English is not Donaldson's own but Whiston's revised by him — see `docs/audits/2026-11-25-constitutions-severus-dialogues.md` for the line-quoted evidence. Independently re-verified 2026-11-25: ANF07 line 36371 reads `[Edited, with Notes, by James Donaldson, D.D.]` and 36582–36585 `It is his translation which we have republished, with considerable alterations.`; NPNF2-11 lines 58–70 give `Rev. Alexander Roberts, D.D.` for Severus while line 14092 gives `Rev. Edgar C. S. Gibson, M.A.` for Cassian in the *same* volume.

**Early-modern corpus, imported 2026-11-25** (`07a590b`, 96 rows): King James VI's *Daemonologie* (21 rows, the 1597 Waldegrave printing), Cotton Mather's *Wonders of the Invisible World* (17 rows, the 1693 London edition as reprinted 1862, with each Salem trial narrative its own row) and the *Malleus Maleficarum* in Summers' 1928 translation (58 rows, question-level: 18 questions, 2, and 36). The Malleus blurb frames it as "a document of its period … not as doctrine or devotion". Deferred on measured OCR failure: Scot's *Discoverie* (71.0% coverage, 0 of 16 book headings readable), Glanvill's *Saducismus* (69.4%, 45 of 96 chapters) and Perkins' *Damned Art* (61.4%). Deferred on copyright: Weyer (Shea 1998), Delrio, Bodin, Remy, Suárez, Bellarmine, Lombard, Bonaventure, Scotus, Albert, Aquinas *De Malo* — Latin is public domain, the usable English is not. See `docs/audits/2026-11-25-early-modern-demonology.md`.

**Gregory the Great's *Dialogues* is imported** (`a261a8f`, 151 rows). The 2026-11-25 deferral measured three scans of the 1608 lineage (the 1911 Gardner reprint at 86.4%, its second copy, and the 1608 folio at 55.6%) and was right about all three, but never tested H. J. Coleridge's **1874 Burns & Oates** reprint of the same P. W. translation, which is reset roman type: 557,253 bytes, **91.06% dictionary coverage**, 245 of 272 chapter heading lines parsing to a numeral, and `PETER`/`GREGORY` speaker labels present. The import stores the canonical **12 / 38 / 38 / 60** chapters plus the three printed book Introductions, on a line-claim standard rather than diff 0 (there is no clean transcription to count characters against): 9,218 non-blank slice lines, **all claimed exactly once**, with a transformation ledger recording every repair. 87,153 stored words against the 87,838 reference — the 0.78% gap is hyphen-merge counting, not lost text. Excluded and named: the **in-copyright 1959 Zimmerman** translation (the most legible upload on the Archive), Uhlfelder 1967 and de Vogüé 1978–80. Evidence: `docs/research/2026-11-25-gregory-dialogues-sourcing.md` and `docs/audits/2026-11-25-gregory-dialogues.md`.

Still missing: 1 Enoch, Jubilees and the *Testaments of the Twelve Patriarchs*; the *Rituale Romanum* and the modern official rites (copyright); and Scot, Glanvill and Perkins (OCR), Weyer and the Latin scholastics (copyright). No substantial correctly-licensed text for this subject now remains unobtained — the residue is copyright and scan quality, not effort.

---

## 2. The four categories, defined honestly

The user's difficulty is real: "angelology and demonology" names four different kinds of text, and they carry different authority. A library that shelves them together without saying which is which teaches the reader to confuse them.

### (a) Patristic and medieval theological treatments — the mainstream core

These are the works received across East and West, cited by councils, scholastics and modern dogmatic theology. They are academically uncontroversial as historical theology. **Highest priority.** Examples: Augustine, *City of God*; Pseudo-Dionysius, *Celestial Hierarchy*; Gregory the Great, *Dialogues* IV; John Cassian, *Conferences*; John of Damascus, *De Fide Orthodoxa* II; Aquinas, *Summa* I.50–64, 106–114; Peter Lombard, *Sentences* II.6–11; Bonaventure; Suárez, *De Angelis*.

### (b) Liturgical and canonical texts on exorcism — authoritative, but largely unavailable in public-domain English

The *Rituale Romanum* (1614), the pre-1972 Roman rite, the Orthodox *Euchologion*, the baptismal exorcisms, and the *Apostolic Tradition* attributed to Hippolytus. These are the church's actual practice, not speculation. But the modern official books are copyrighted, and the older English translations are either modern or available only as page scans. The honest position is: **this is the library's weakest area, and the cause is copyright and text quality, not a judgement that the material is unimportant.**

### (c) Early-modern demonology and witchcraft treatises — primary sources, not doctrine

Weyer, Scot, Glanvill, Delrio, Bodin, Remigius, the Mathers and the *Malleus Maleficarum*. They are taught in university courses as primary sources for the witch trials and early-modern print culture. They are **not** authorities in the sense of (a), and some are morally repellent. The *Malleus* in particular is misogynistic, was condemned by the Cologne theological faculty in 1490, and should be recommended only with a caveat and only as a document of its period.

### (d) Occult, grimoire and modern "deliverance" material — exclude

The *Lesser Key of Solomon*, the *Ars Goetia*, the *Pseudomonarchia Daemonum* read as a magical manual, angel-card decks, neo-pagan angelology, and modern charismatic deliverance manuals. These are either not accepted as authentic by any major tradition, not academically credible as theological sources, or in copyright. At most they are **objects of study**, never texts of the tradition. Shelving them beside Gregory or Aquinas would repeat the confusion the user is trying to escape.

---

## 3. The reading guide: exact questions and chapters

### 3.1 The *Summa Theologica* (already in the library)

The library's `book_number` → part mapping is in §1.1. All titles below were read from the stored rows, not from memory.

**Part I (Prima Pars), the treatise on the angels, QQ. 50–64:**

| Q. | Title | Read it for |
| ---: | --- | --- |
| 50 | OF THE SUBSTANCE OF THE ANGELS ABSOLUTELY CONSIDERED | Are angels incorporeal? Do they differ in species? Are they incorruptible? |
| 51 | OF THE ANGELS IN COMPARISON WITH BODIES | Do angels assume bodies? |
| 52 | OF THE ANGELS IN RELATION TO PLACE | Is an angel in a place? Can several be in one place? |
| 53 | OF THE LOCAL MOVEMENT OF THE ANGELS | How angels move. |
| 54–58 | OF THE KNOWLEDGE OF THE ANGELS; THE MEDIUM OF ANGELIC KNOWLEDGE; THE ANGEL'S KNOWLEDGE OF IMMATERIAL THINGS; OF MATERIAL THINGS; OF THE MODE OF ANGELIC KNOWLEDGE | The whole epistemology of angels. |
| 59–60 | THE WILL OF THE ANGELS; OF THE LOVE OR DILECTION OF THE ANGELS | Angelic freedom and love. |
| 61 | OF THE PRODUCTION OF THE ANGELS IN THE ORDER OF NATURAL BEING | Creation of angels. |
| 62 | OF THE PERFECTION OF THE ANGELS IN THE ORDER OF GRACE AND OF GLORY | Grace, merit, beatitude. |
| 63 | THE MALICE OF THE ANGELS WITH REGARD TO SIN | The fall; whether only pride and envy; whether the highest angel fell first. |
| 64 | THE PUNISHMENT OF THE DEMONS | Darkened intellect, obstinate will, sorrow, and the air as their place. |

**Part I, the government of creatures and the assault of demons, QQ. 106–114:**

| Q. | Title | Read it for |
| ---: | --- | --- |
| 106 | HOW ONE CREATURE MOVES ANOTHER | Whether one angel enlightens another; whether an angel moves the will. |
| 107 | THE SPEECH OF THE ANGELS | Angelic communication. |
| 108 | OF THE ANGELIC DEGREES OF HIERARCHIES AND ORDERS | The nine choirs; this is the question that depends on Pseudo-Dionysius. |
| 109 | THE ORDERING OF THE BAD ANGELS | Whether demons have orders and precedence; whether they are enlightened. |
| 110 | HOW ANGELS ACT ON BODIES | Angelic causality in the physical world. |
| 111 | THE ACTION OF THE ANGELS ON MAN | How angels touch the intellect and will. |
| 112 | THE MISSION OF THE ANGELS | Whether angels are sent. |
| 113 | OF THE GUARDIANSHIP OF THE GOOD ANGELS | Guardian angels, one per person, and the order of guardianship. |
| 114 | OF THE ASSAULTS OF THE DEMONS | Whether men are assailed; whether temptation is proper to the devil; whether all sins are from the devil; whether demons can work real miracles; whether a demon overcome is hindered. |

Also **Part I, Q. 115, A. 5**: "Whether heavenly bodies can act on the demons?" — the astrological edge of the question.

**Part I-II, Q. 80:** "Of the cause of sin" — the devil as a cause of sinning, and whether he can induce sin by internal instigation.

**Part II-II, the superstition block, QQ. 90–96:**

| Q. | Title | Read it for |
| ---: | --- | --- |
| 90 | OF THE TAKING OF GOD'S NAME BY WAY OF ADJURATION | **A. 2: "Whether it is lawful to adjure the demons?"** This is the closest the *Summa* comes to a theology of commanding demons. |
| 92 | OF SUPERSTITION | The vice opposed to religion. |
| 93 | OF SUPERSTITION CONSISTING IN UNDUE WORSHIP OF THE TRUE GOD | Excess and defect in worship. |
| 94 | OF IDOLATRY | Idolatry as demon-worship. |
| 95 | OF SUPERSTITION IN DIVINATIONS | **A. 4: "Whether divination practiced by invoking the demons is unlawful?"**; also astrology, dreams, auguries, lots. |
| 96 | OF SUPERSTITION IN OBSERVANCES | **A. 1: "Whether it be unlawful to practice the observances of the magic art?"**; charms, fortune-telling, divine words worn at the neck. |

Also **Part II-II, Q. 165, A. 1** (whether it was fitting for man to be tempted by the devil), and **Q. 172, AA. 5–6** (whether prophecy can come from demons, and whether demons ever foretell the truth).

**Part III, Q. 71 — the exorcism question:**

| Article | Title |
| ---: | --- |
| 1 | Whether catechism should precede Baptism? |
| **2** | **Whether exorcism should precede Baptism?** |
| **3** | **Whether what is done in the exorcism effects anything, or is a mere sign?** |
| **4** | **Whether it belongs to a priest to catechize and exorcize the person to be baptized?** |

This is the *Summa*'s only sustained treatment of exorcism as such. It is about **baptismal** exorcism, not the solemn rite of exorcism of a possessed person. That distinction is important and is exactly the sort of thing the user needs to be told.

**The Supplement:** there is **no Supplement question devoted to demons as such**. The user's memory of "Supplement questions on demons" is probably of **Q. 97–99** (the punishment, will and intellect of the damned) or of the three demon-adjacent articles that do exist:

- **Suppl. Q. 89, A. 4** — whether the demons will carry out the sentence of the Judge on the damned.
- **Suppl. Q. 99, A. 2** — whether by God's mercy all punishment of the damned, both men and demons, comes to an end.
- **Suppl. Q. 101, A. 3** — whether souls in purgatory are punished by demons.

### 3.2 Augustine, *City of God* (already in the library)

| Book and chapters | Subject |
| --- | --- |
| **VIII.14–22** | The Platonists' demons: Apuleius, aerial bodies, the deceit of the demons, magic, and why demons must not be worshipped. |
| **VIII.23–27** | Holy angels, the honour due to them, and the martyrs. |
| **IX.1–23** | Demons as supposed mediators; their passions; whether their intercession can help; the difference between the knowledge of the holy angels and of the demons (IX.22). |
| **X.7–15** | The love of the holy angels, miracles through their ministry, theurgy, Porphyry, and the ministry by which they fulfil providence. |
| **X.21–22** | The power delegated to demons, and **"Whence the saints derive power against demons and true purification of heart"** — the closest thing in Augustine to an exorcism theology. |
| **XI.9–15** | The creation of the angels, the fall of the devil, and "the devil sinneth from the beginning". |
| **XI.29** | The knowledge by which the holy angels know God. |
| **XI.32–34** | Whether angels were created before the world; the two dissimilar communities of angels. |
| **XXI.6, 10, 23** | Marvels, the fire that burns demons, and the eternity of demonic punishment. |
| **XXII.1, 8–10** | The creation of angels and men, and miracles wrought through the martyrs. |

### 3.3 The other existing works, by exact locus

| Work | Locus | Subject |
| --- | --- | --- |
| Origen, *On First Principles* | I.8 | On the angels |
| | II.9 | The world and the movements of rational creatures, good and bad |
| | III.2 | On the opposing powers |
| | III.4 | On human temptations |
| Origen, *Against Celsus* | IV.33 | Exorcism by the name of the God of Abraham, Isaac and Jacob |
| | VIII (whole book) | Demons, magic, and the Christian answer |
| Tertullian, *Apology* | XXII–XXIII | The demons: their nature, activity and fear of the name of Christ |
| | XXXII, XXXVII | Exorcism mentioned in the argument about prayer and the empire |
| Justin, *Second Apology* | 6 | The names of God and Christ, and power over demons |
| Justin, *Dialogue* | 30, 76, 85 | Demons, idolatry, and Christ's authority over them |
| Athanasius, *Life of Antony* | whole work (94 sections) | The demonic contests are the spine of the Life; read it entire rather than by excerpt |
| Bede | III.11 | The possessed healed at the relics of Oswald |
| Calvin, *Institutes* | I.14 | Angels and devils |
| | II.8 | "Unlawful exorcisms" in the exposition of the second commandment |
| | IV.15, IV.17 | The old baptismal exorcism, and Calvin's rejection of it |
| | IV.19 | The order of exorcists in the sevenfold ministry |

---

## 4. The five additions, in priority order

The ranking is by **value to the stated need**, then by **whether a public-domain, textually usable edition exists**. "Importable" means the existing CCEL/Gutenberg pipeline could plausibly tile it losslessly; it is an assessment, not a test result.

### 1. Pseudo-Dionysius, *The Celestial Hierarchy* and *The Ecclesiastical Hierarchy*

- **Why first.** This is the one foundational text the *Summa* itself keeps citing that the library does not have. *Summa* I, Q. 108's nine choirs are Dionysius's; the whole medieval angelology is unreadable without him. The *Ecclesiastical Hierarchy* adds the liturgical theology of the sacraments and the ranks of the church, which is the bridge to category (b).
- **Public-domain edition.** John Parker, *The Works of Dionysius the Areopagite*, London: James Parker & Co. The CCEL download `dionysius/works` is **verified** (HTTP 200; 664,383 bytes) and its own title page names Parker and the 1897/1899 printings. It is public domain.
- **The trap.** CCEL also hosts a standalone `dionysius/celestial` (HTTP 200; 105,847 bytes; 15 `CHAPTER` headings). It is **not** Parker's text: the opening sentence reads "That every divine illumination, while going forth with love in various ways…" where Parker reads "…whilst going forth lovingly…". It states **no translator**, carries modern editorial captions ("A cherub, after an image ca. 400 A.D."), and gives no print basis. Given the Athanasius/C.S.M.V. incident, a "public domain" label on an unattributed CCEL text is **not evidence**. Do not import it.
- **Tiling.** The Parker volume is regular: `CAPUT I`–`XV` for the Celestial Hierarchy and `CAPUT I`–`VII` for the Ecclesiastical Hierarchy, inside a Part II title page. A two-work extractor could slice at `THE HEAVENLY HIERARCHY` and `THE ECCLESIASTICAL HIERARCHY`, require 15 and 7 consecutive chapters, and end at the Appendix. Plausible, but not attempted.
- **Structure and size.** Two works, era `early-church` (6th c.), one book each, 15 and 7 chapter rows, section 0. About **22 units**.

### 2. Gregory the Great, *Dialogues* (especially Book IV)

- **Why.** This is the Latin West's treasury of exorcism and demonic narrative, and Book IV is a sustained treatment of the soul after death, purgatory and the demons' activity. If the user's priority is **exorcism** rather than angelology, this is the single most important missing work. It is also the work that formed the medieval imagination more than any treatise.
- **Public-domain edition.** The 1608 English translation by "P.W.", edited by **Edmund G. Gardner** (London: Philip Lee Warner, 1911). Verified on Internet Archive: `dialoguesofsaint00greg` (685,407-byte OCR text; the editor's introduction identifies "P.W." and the 1608 date; the title page is 1911). Public domain.
- **Tiling.** The printed edition has four books and numbered chapters (the OCR contains ~180 `CHAPTER` tokens, including the contents list). **But the OCR is noisy** — headings appear as "Chapter Ctoo", running heads intrude, and the text is a page scan. The importer does not support Internet Archive OCR (`selectImportableWorks` disables that source kind), and the lossless gates would fail on this file. **Not importable today.** It needs a clean transcription or a Gutenberg/CCEL text that does not currently exist.
- **Structure and size.** Four books, one chapter row per printed chapter, about **190 units**; era `early-church` (6th c.).

### 3. John Cassian, *The Institutes* and *The Conferences*

- **Why.** Cassian is the systematic patristic teacher of **discernment of spirits**: how demonic suggestion differs from memory, habit and natural impulse, and how the monk fights it. The *Conferences* (especially the conferences on inconstancy and on the two kinds of spirits) are the source of the later Western discernment tradition. The *Summa*'s Q. 114 is a scholastic distillation of this material.
- **Public-domain edition.** NPNF second series, vol. 11, *Sulpitius Severus, Vincent of Lerins, John Cassian*, translated by **Edgar C. S. Gibson** (Edinburgh: T. & T. Clark). CCEL `schaff/npnf211` verified (HTTP 200; 3,470,230 bytes). The volume prints "The Twelve Books of John Cassian on the Institutes of the Coenobia" and the Conferences, with `Book I.` and `Chapter I.` headings.
- **Tiling.** The volume contains three authors' works; each needs its own slice. The Institutes and Conferences have printed book/chapter headings and are a plausible extractor target. Not attempted.
- **Structure and size.** Two works (or one work in two parts), era `early-church` (5th c.), 12 books + 24 conferences, roughly **300 units**.

### 4. Lactantius, *The Divine Institutes*

- **Why.** The fullest Latin apologetic demonology before Augustine: the origin and nature of demons, their pretence of divinity, the folly of pagan worship, and Christ's victory over them. Book II is the demonological core; Book IV is the argument from Christ's power.
- **Public-domain edition.** Ante-Nicene Fathers, vol. 7, translated by **William Fletcher, D.D.** CCEL `schaff/anf07` verified (HTTP 200; 3,986,919 bytes; the volume's own bracket says "translated by the rev. william fletcher, d.d."). Public domain.
- **Tiling.** The volume also contains Venantius, Asterius, Victorinus, Dionysius, the *Apostolic Teaching* and the *Apostolic Constitutions*. The Institutes print `Book I.`–`Book VII.` and `Chap. I.--` headings (14 `Book` headings in the volume, including the Epitome). A slice from "The Divine Institutes." to "The Epitome" is plausible. Not attempted.
- **Structure and size.** Seven books, one chapter row per printed chapter, about **130 units**; era `early-church` (4th c.).

### 5. Athenagoras, *A Plea for the Christians*

- **Why.** The clearest second-century demonology: the demons are fallen angels, they sow sins and superstitions, they are not gods, they will be punished more severely than men, and they falsely promise health. **Chapters XXIV–XXVII** are the demonological core, with the groundwork in X–XXIII. It is short, and it is the best single patristic answer to the question "where does the Christian demonology come from?"
- **Public-domain edition.** Ante-Nicene Fathers, vol. 2, translated by **B. P. Pratten**. CCEL `schaff/anf02` verified (HTTP 200; 3,768,675 bytes; the volume's own bracket says "Translated by the Rev. B. P. Pratten."). Public domain.
- **Tiling.** The volume contains Hermas, Tatian, Athenagoras, Theophilus and Clement of Alexandria; the Athenagoras section has an index and then the *Plea* and *On the Resurrection*. The *Plea* chapters are `Chapter I.--`–`Chapter XXXVII`; the *Resurrection* follows. A slice is plausible. Not attempted.
- **Structure and size.** Two works (or one work with two treatises), era `early-church` (2nd c.), about **62 units**.

### The single best addition

**Pseudo-Dionysius, the *Celestial Hierarchy* with the *Ecclesiastical Hierarchy*.** It is the missing doctrinal foundation, it is the text the *Summa* itself presupposes, and it is the only high-value candidate with a verified, clean, public-domain edition in the existing pipeline's source family. If the user's priority is **exorcism specifically**, the single best addition is **Gregory the Great's *Dialogues*** instead — but that one is scan-only today, so it is a recommendation, not an import.

---

## 5. Candidate table

Status meanings: **CCEL-OK** = work page and plain-text download fetched on 2026-11-24, translator stated, PD; **IA-OK** = Internet Archive identifier verified, PD, but OCR only; **NO-PD** = no public-domain English text found; **NO-ENGLISH** = public-domain text exists only in Latin/French/Greek.

| Work | Author / date | PD edition and translator | Source (verified) | Tiling | Era / levels | ≈ units | Verdict |
| --- | --- | --- | --- | --- | --- | ---: | --- |
| *Celestial Hierarchy*; *Ecclesiastical Hierarchy* | Pseudo-Dionysius, 6th c. | John Parker, *Works*, 1897/1899 | CCEL `dionysius/works` (200; 664,383 B) | CAPUT I–XV / I–VII; plausible | early-church; 1 book each | 22 | **Top pick** |
| *Dialogues* | Gregory the Great, 6th c. | "P.W." (1608), ed. E. G. Gardner, 1911 | IA `dialoguesofsaint00greg` (685,407 B OCR) | 4 books; 81 body chapter headings, 79 with OCR-corrupt number tokens; no clean speaker label | early-church; 4 books | ~150–190 | **Top pick for exorcism; scan-only, deferred 2026-11-25** |
| *Institutes*; *Conferences* | John Cassian, 5th c. | Edgar C. S. Gibson (NPNF2-11) | CCEL `schaff/npnf211` (200; 3,470,230 B) | Book/Chapter headings; plausible | early-church; 12 books + 24 conferences | ~300 | Strong |
| *Divine Institutes* | Lactantius, 4th c. | William Fletcher (ANF07) | CCEL `schaff/anf07` (200; 3,986,919 B) | Book I–VII, Chap. headings; plausible | early-church; 7 books | ~130 | Strong |
| *Plea for the Christians* | Athenagoras, 2nd c. | B. P. Pratten (ANF02) | CCEL `schaff/anf02` (200; 3,768,675 B) | Chapter I–XXXVII; plausible | early-church; 1 book | ~62 | Strong |
| *Catechetical Lectures* | Cyril of Jerusalem, 4th c. | Edwin Hamilton Gifford (NPNF2-07) | CCEL `schaff/npnf207` (200; 3,388,014 B) | Procatechesis + Lectures I–XXIII; plausible | early-church; 1 book | ~24 | Next tier |
| *Life of St Martin*; *Dialogues* | Sulpicius Severus, 5th c. | Alexander Roberts (NPNF2-11) | CCEL `schaff/npnf211` (200; 3,470,230 B) | Preface + 27 chapters; 3 Dialogues restarting at Chapter I | early-church; 1 + 3 books | 28 + 62 | **Imported 2026-11-25** |
| *Apostolic Constitutions* | 4th-c. compilation | Whiston, rev. James Donaldson (ANF07) | CCEL `schaff/anf07` (200) | 8 books x printed `Sec.` divisions | early-church; 8 books | 38 | **Imported 2026-11-25** |
| *1 Enoch* | R. H. Charles, 1912 | Charles, Oxford Clarendon | IA `bookofenochor1en00char` (metadata verified) | 108 chapters; OCR | early-church (Jewish background) | ~108 | Background |
| *Jubilees* | R. H. Charles, 1902/1917 | Charles | IA `cu31924060029984`; `bookofjubileesor01char` | 50 chapters; OCR | early-church (Jewish background) | ~50 | Background |
| *Testaments of the Twelve Patriarchs* | R. H. Charles, 1908/1917 | Charles, SPCK | IA `cu31924060181264` (metadata verified) | 12 testaments; OCR | early-church (Jewish background) | ~12 | Background |
| *Malleus Maleficarum* | Kramer & Sprenger, 1487 | Montague Summers, 1928 | IA `b3136245x` (1928, J. Rodker; OCR 1,685,413 B) | Part I–III, Question headings; OCR | medieval; 3 parts | ~100 | **With caveat** |
| *Discoverie of Witchcraft* | Reginald Scot, 1584 | 1886 reprint, ed. Brinsley Nicholson | IA `discoverieofwitc00scot` (2,087,014 B OCR) | Books; chapters not consistently OCR'd | modern; 16 books | ~100 | With caveat |
| *Wonders of the Invisible World* | Cotton Mather, 1693 | 1862 reprint | IA `gb1loToSsb-ecC` (475,612 B OCR) | Structure not clean | modern; ~20 chapters | ~20 | With caveat |
| *Saducismus Triumphatus* | Joseph Glanvill, 1681 | 1689 edition | IA `b30322406_0002`; `per_witchcraft-in-europe-and-america_glanvill-joseph_1688_381` | Chapters; OCR | modern; ~40 chapters | ~40 | With caveat |
| *Cases of Conscience* | Increase Mather, 1693 | 1693 edition | IA `bim_early-english-books-1641-1700_cases-of-conscience-conc_mather-increase_1693` | Not clean | modern; ~10 chapters | ~10 | With caveat |
| *Rituale Romanum* | 1614 | Latin; no PD English of the 1614 | IA `ritual-romano-antiguo-rituale-romanum-1614` (Latin) | Rubrical, not chaptered | early-church/modern; rites | — | **Gap; not importable** |
| *Service Book of the Orthodox Church* | Isabel Hapgood, 1906/1922 | Hapgood | IA `servicebookofhol0000isab_n5f1` | Liturgical anthology; OCR | modern; rites | — | Gap; not importable |
| *De Praestigiis Daemonum* | Johann Weyer, 1563 | Latin; English 1991 is copyrighted | — | — | modern | — | **NO-PD English** |
| *Disquisitiones Magicae* | Martin Delrio, 1599 | Latin; no PD English | — | — | modern | — | **NO-PD English** |
| *De la Démonomanie* | Jean Bodin, 1580 | French; no PD English | — | — | modern | — | **NO-PD English** |
| *Daemonolatreiae* | Nicolas Remy, 1595 | Latin; no PD English | — | — | modern | — | **NO-PD English** |
| *De Angelis* | Francisco Suárez, 1620 | Latin only | — | — | modern | — | **NO-ENGLISH** |
| *De Controversiis* | Robert Bellarmine, 1586–93 | Latin only | — | — | modern | — | **NO-ENGLISH** |
| *Sentences* II.6–11 | Peter Lombard, 12th c. | Latin (Migne); no PD English | — | — | medieval | — | **NO-ENGLISH** |
| *Quaestiones Disputatae de Malo* | Thomas Aquinas, 13th c. | Latin; English translations 1990s | — | — | medieval | — | **NO-PD English** |
| *Breviloquium* | Bonaventure, 13th c. | No verified PD English | — | — | medieval | — | **NO-PD English** |
| *Ordinatio* II.6–11 | Duns Scotus, 14th c. | Latin only | — | — | medieval | — | **NO-ENGLISH** |
| *Summa de Creaturis* | Albert the Great, 13th c. | Latin only | — | — | medieval | — | **NO-ENGLISH** |
| *Heaven and Hell* | Emanuel Swedenborg, 1758 | PD English (1875 etc.) | Not verified in this pass | — | modern | — | **Heterodox; optional** |

**Notes on the table.**

- The CCEL work pages and plain-text downloads were fetched with `curl` on 2026-11-24. The byte counts are the actual downloads. `schaff/npnf205` and `schaff/npnf208` returned HTTP 200 as work pages but their text was not downloaded; they are therefore not listed as verified text sources.
- The archive.org identifiers were verified through the metadata API and, for the four works marked with byte counts, by fetching `<id>_djvu.txt`. The OCR is machine-generated and **not** a lossless transcription.
- No Project Gutenberg identifier is asserted anywhere in this note. The main Gutenberg host returned HTTP 503 during the survey; the Gutendex search API returned no response at all (`000`, connection timeout) for eight candidate queries; and a single PGLAF guess (44731) was fetched and proved to be an unrelated children's book. Guessing identifiers is exactly how a wrong work enters a catalogue, so none is recorded.

---

## 6. What must not be added

### 6.1 Copyright traps

| Item | Why not |
| --- | --- |
| 1999 *De Exorcismis et Supplicationibus Quibusdam* (Latin) and its English translation | In copyright. The current Roman rite is the one thing an exorcism collection most wants and cannot have. |
| 1952 *Collectio Rituum*; Philip T. Weller, *The Roman Ritual* (1946–50) | Modern ecclesiastical publications; treat as in copyright unless a documented public-domain determination is made. The 1952 volume's US status is not safe to assume. |
| 1934 Gregory Dix, *The Treatise on the Apostolic Tradition*; 1934 Burton Scott Easton, *The Apostolic Tradition of Hippolytus* | US copyright runs to 2029/2030 for 1934 publications. The material is reflected in *Apostolic Constitutions* VIII, which is public domain. |
| Modern translations of Weyer, Delrio, Bodin, Remy, Suárez, Bellarmine, Lombard, Bonaventure, Scotus, Albert, and Aquinas's *De Malo* | The Latin is public domain; the English is not. Do not import a modern translation because the underlying author is old. |
| Modern "deliverance ministry" manuals | In copyright, and not academically credible as historical sources. |
| Catechism of the Catholic Church and modern papal documents | In copyright; quote, do not import. |

### 6.2 Category errors

| Item | Why not |
| --- | --- |
| *Ars Goetia*, *Lesser Key of Solomon*, *Pseudomonarchia Daemonum* as a magical manual | These are occult grimoires, not texts of the Christian tradition. They may be studied as objects of early-modern print culture; they must not be shelved as theology. If included at all, label them "primary sources for the study of magic", not "demonology". |
| Angel cards, neo-pagan angelology, channelled "angel messages" | Not accepted by any major tradition; not academically credible; usually in copyright. |
| *Malleus Maleficarum* as devotional or pastoral reading | It is a primary source of real historical importance and is taught in universities, but it is misogynistic, its procedural advice is repugnant, and it was condemned by the Cologne theological faculty in 1490. Include only with an explicit caveat and only in the "early-modern witchcraft" category. |
| Swedenborg's *Heaven and Hell* / *Arcana Coelestia* as mainstream angelology | Public domain and historically influential, but heterodox and not "commonly accepted". Optional as modern reception history, not as the core. |

### 6.3 The 1252 *Formula Excommunicationis*

The user mentions a 1252 formula. I could not verify a public-domain English edition of it in this pass. It should be recorded as **unverified and not recommended** until a clean edition is found. The same caution applies to the pre-1972 Roman rite: the Latin *Rituale* is public domain, but the English translations are not, and the scans are not lossless.

---

## 7. The honest limits of the library

An exorcism-themed reading list built from public-domain patristic and medieval sources will be:

- **Strong on the doctrine of angels and demons.** The *Summa*, *City of God*, Origen, Tertullian, Athenagoras, Lactantius and Cassian give a coherent, historically mainstream account.
- **Strong on historical exorcism narrative.** Antony, Martin, Benedict and Bede supply the stories; Gregory's *Dialogues* would supply the fullest medieval treasury if a clean text is obtained.
- **Weak on the modern official liturgy.** The current Roman rite and its English translation are copyrighted. The 1614 Latin *Rituale* is public domain but not an English text, and the available copy is a scan. The Orthodox *Euchologion* is available in Hapgood's 1906/1922 English, but it is a liturgical anthology with complex rubrics and OCR only.
- **Weak on the Latin and French scholastic and early-modern corpus.** Suárez, Bellarmine, Delrio, Bodin, Remy, Lombard, Bonaventure, Scotus, Albert and *De Malo* are public domain in their original languages but have no public-domain English translations. A reader who wants them must read Latin or French, or use a modern copyrighted translation off-platform.

This is not a failure of curation. It is the shape of the public-domain record. The library should say so on the page rather than imply that its exorcism shelf is complete.

---

## Appendix A: the full 65-work library

Measured 2026-11-24: 65 works, 32 authors, 9,488 rows.

| Era | Author | Work | Century | Rows |
| --- | --- | --- | ---: | ---: |
| early-church | Athanasius | Four Discourses Against the Arians | 4 | 31 |
| early-church | Athanasius | Life of Antony | 4 | 94 |
| early-church | Athanasius | On the Incarnation | 4 | 57 |
| early-church | Augustine of Hippo | City of God | 4 | 683 |
| early-church | Augustine of Hippo | Confessions | 4 | 288 |
| early-church | Augustine of Hippo | Enchiridion | 4 | 34 |
| early-church | Augustine of Hippo | Homilies on the First Epistle of John | 4 | 11 |
| early-church | Augustine of Hippo | On Christian Doctrine | 4 | 154 |
| early-church | Augustine of Hippo | On the Trinity | 4 | 237 |
| early-church | Augustine of Hippo | Soliloquies | 4 | 2 |
| early-church | Augustine of Hippo | Tractates on the Gospel of John | 4 | 124 |
| early-church | Barnabas | The Epistle of Barnabas | 1 | 21 |
| early-church | Basil the Great | On the Holy Spirit | 4 | 31 |
| early-church | Bede | Bede's Ecclesiastical History of England | 8 | 140 |
| early-church | Boethius | The Consolation of Philosophy | 6 | 5 |
| early-church | Boethius | The Trinity is One God Not Three Gods | 6 | 7 |
| early-church | Clement of Rome | The First Epistle of Clement to the Corinthians | 1 | 59 |
| early-church | Cyprian of Carthage | The Epistles of Cyprian | 3 | 82 |
| early-church | Cyprian of Carthage | The Treatises of Cyprian | 3 | 12 |
| early-church | Gregory the Great | Pastoral Rule | 6 | 66 |
| early-church | Irenaeus of Lyons | Against Heresies | 2 | 173 |
| early-church | John Chrysostom | Homilies on Hebrews | 4 | 35 |
| early-church | John Chrysostom | Homilies on John | 4 | 88 |
| early-church | Justin Martyr | Dialogue with Trypho | 2 | 142 |
| early-church | Justin Martyr | The First Apology | 2 | 68 |
| early-church | Justin Martyr | The Second Apology | 2 | 15 |
| early-church | Mathetes | The Epistle of Mathetes to Diognetus | 2 | 12 |
| early-church | Origen | Against Celsus | 3 | 623 |
| early-church | Origen | On First Principles | 3 | 28 |
| early-church | Tertullian | Apology | 2 | 50 |
| medieval | Anonymous | The Cloud of Unknowing | 14 | 75 |
| medieval | Anonymous | Theologia Germanica | 14 | 54 |
| medieval | Anselm of Canterbury | Cur Deus Homo | 11 | 48 |
| medieval | Anselm of Canterbury | Monologium | 11 | 80 |
| medieval | Anselm of Canterbury | Proslogion | 11 | 27 |
| medieval | Bernard of Clairvaux | On Loving God | 12 | 16 |
| medieval | Julian of Norwich | Revelations of Divine Love | 14 | 86 |
| medieval | Richard Rolle | The Fire of Love | 14 | 42 |
| medieval | Richard Rolle | The Mending of Life | 14 | 12 |
| medieval | Thomas à Kempis | The Imitation of Christ | 15 | 115 |
| medieval | Thomas Aquinas | Summa Contra Gentiles | 13 | 88 |
| medieval | Thomas Aquinas | Summa Theologica | 13 | 3,738 |
| reformation | John Calvin | Commentary on Genesis | 16 | 51 |
| reformation | John Calvin | Commentary on Romans | 16 | 34 |
| reformation | John Calvin | Commentary on the Book of Psalms | 16 | 155 |
| reformation | John Calvin | Commentary on the Gospel According to John | 16 | 22 |
| reformation | John Calvin | Institutes of the Christian Religion | 16 | 84 |
| reformation | Martin Luther | Commentary on Galatians | 16 | 7 |
| reformation | Martin Luther | Table Talk | 16 | 40 |
| modern | Blaise Pascal | Pensées | 17 | 937 |
| modern | Jeremy Taylor | Holy Living | 17 | 27 |
| modern | John Bunyan | Grace Abounding | 17 | 16 |
| modern | John Bunyan | The Pilgrim's Progress | 17 | 16 |
| modern | John Henry Newman | An Essay in Aid of a Grammar of Assent | 19 | 10 |
| modern | John Henry Newman | An Essay on the Development of Christian Doctrine | 19 | 13 |
| modern | John Henry Newman | Apologia pro Vita Sua | 19 | 9 |
| modern | John Henry Newman | Parochial and Plain Sermons, Vol. VII | 19 | 18 |
| modern | John Henry Newman | Parochial and Plain Sermons, Vol. VIII | 19 | 18 |
| modern | John Henry Newman | The Idea of a University | 19 | 20 |
| modern | John Owen | The Death of Death in the Death of Christ | 17 | 32 |
| modern | John Wesley | Sermons on Several Occasions | 18 | 141 |
| modern | Jonathan Edwards | Freedom of the Will | 18 | 32 |
| modern | Jonathan Edwards | Religious Affections | 18 | 27 |
| modern | Jonathan Edwards | Sinners in the Hands of an Angry God | 18 | 2 |
| modern | William Law | A Serious Call to a Devout and Holy Life | 18 | 24 |

---

## Appendix B: method and verification log

### Database queries

All against `historical_texts` in project `quxkresmbyfgfzaemadj`, read-only:

- Group by `author`, `work_title` — 65 works, 32 authors, 9,488 rows.
- Group by `book_number` for the Summa — five books, row counts 700 / 734 / 1,106 / 640 / 558.
- `split_part(full_text, E'\n', 1)` for `section_number = 0` — the printed question and article titles quoted in §3.
- `full_text ILIKE '%exorcis%'` — located *Summa* III.71.2–4; *City of God* X.22; Origen, *Against Celsus* IV.33; Calvin, *Institutes* II.8, IV.15, IV.17, IV.19; Bede III.11; and the Tertullian/Justin loci.
- Titles containing `demon` or `devil` — located *Summa* I.63–64, I.109, I.114, I.115.5, I-II.80, II-II.5.2, II-II.25.11, II-II.90.2, II-II.95.4, II-II.165.1, II-II.172.5–6, III.8.7, III.49.2, Suppl.89.4, Suppl.99.2, Suppl.101.3.

### HTTP verification (2026-11-24)

| URL | Result |
| --- | --- |
| `https://www.ccel.org/ccel/schaff/npnf211` | 200 |
| `https://www.ccel.org/ccel/s/schaff/npnf211/cache/npnf211.txt` | 200, 3,470,230 B; `The Twelve Books of John Cassian`, `Book I.`, `Chapter I.`; `Rev. Edgar C. S. Gibson, M.A.`; `Sulpitius Severus` |
| `https://www.ccel.org/ccel/schaff/anf07` | 200 |
| `https://www.ccel.org/ccel/s/schaff/anf07/cache/anf07.txt` | 200, 3,986,919 B; `The Divine Institutes.`, `Book VII.`, `Chap. I.--`; `[translated by the rev. william fletcher, d.d.]`; `THE TEACHING OF THE TWELVE APOSTLES.` |
| `https://www.ccel.org/ccel/schaff/anf02` | 200 |
| `https://www.ccel.org/ccel/s/schaff/anf02/cache/anf02.txt` | 200, 3,768,675 B; `ATHENAGORAS.`; `[Translated by the Rev. B. P. Pratten.]` |
| `https://www.ccel.org/ccel/schaff/npnf207` | 200 |
| `https://www.ccel.org/ccel/s/schaff/npnf207/cache/npnf207.txt` | 200, 3,388,014 B; `Catechetical Lectures`; `Lecture I.`–`Lecture XXIII.`; `Edwin Hamilton Gifford, D.D.` |
| `https://www.ccel.org/ccel/schaff/npnf205` | 200 (text not downloaded) |
| `https://www.ccel.org/ccel/schaff/npnf208` | 200 (text not downloaded) |
| `https://www.ccel.org/ccel/dionysius/celestial` | 200; 105,847 B text; 15 `CHAPTER` headings; **no translator, no print basis, modern captions** |
| `https://www.ccel.org/ccel/dionysius/works` | 200; 664,383 B text; title page `REV. JOHN PARKER, M.A.`; `James Parker and Co, … 1899`; `THE HEAVENLY HIERARCHY`, `THE ECCLESIASTICAL HIERARCHY`; 40 `CAPUT` and 131 `SECTION` headings across the corpus |
| `https://www.ccel.org/ccel/charles/otpseudepig/otpseudepig` | 200, but `otpseudepig.txt` is 76,335 B of `Image of page i`–`Image of page …`: **images only, no text** |
| `https://www.gutenberg.org/ebooks/search/?query=malleus` | 503 (maintenance) |
| `https://gutendex.com/books/?search=<query>` (eight candidate queries) | No HTTP response at all (`000`, zero bytes, connection timed out at 60 s on the retry). The Gutendex metadata API was unreachable from this machine on 2026-11-24, so **no Project Gutenberg identifier could be verified by search**. |
| `https://gutenberg.pglaf.org/4/4/7/3/44731/44731-0.txt` | 200, but the file is *Our Little Egyptian Cousin*, not Scot or Malleus — a guessed identifier, rejected |

### Internet Archive verification

| Identifier | Metadata / text |
| --- | --- |
| `dialoguesofsaint00greg` | 1911, "The dialogues of Saint Gregory…"; OCR 685,407 B; editor's introduction identifies "P.W." and 1608; `EDMUND G. GARDNER` |
| `b3136245x` | 1928, `[London]: J. Rodker`, `eng`/`lat`; `Rev. Montague Summers`; OCR 1,685,413 B; `PART ONE`, `Question I.`… |
| `discoverieofwitc00scot` | 1886 reprint of the 1584 first edition; `BRINSLEY NICHOLSON, M.D.`; OCR 2,087,014 B |
| `gb1loToSsb-ecC` | 1862, *The Wonders of the Invisible World*; OCR 475,612 B; structure not clean |
| `b30322406_0002` | 1689, *Saducismus Triumphatus* |
| `per_witchcraft-in-europe-and-america_glanvill-joseph_1688_381` | 1688, *Saducismus Triumphatus* |
| `bim_early-english-books-1641-1700_cases-of-conscience-conc_mather-increase_1693` | 1693, Increase Mather, *Cases of Conscience* |
| `bookofenochor1en00char` | 1912, Charles, *The Book of Enoch*, Oxford Clarendon |
| `cu31924060029984` | 1902, Charles, *The Book of Jubilees* |
| `bookofjubileesor01char` | 1917, Charles, *The Book of Jubilees* |
| `cu31924060181264` | 1917, Charles, *The Testaments of the Twelve Patriarchs*, SPCK |
| `ritual-romano-antiguo-rituale-romanum-1614` | 1614, Latin |
| `servicebookofhol0000isab_n5f1` | 1922 printing of Hapgood, *Service Book of the Holy Orthodox-Catholic Apostolic Church*, Association Press |

### Import status

**Nothing was imported.** No row, migration, catalogue entry or test was changed. `npx tsc --noEmit` and `npx vitest run` were therefore not run; there is no diff to type-check or test. The reasons are in §7 and §4: the only clean CCEL text with a verified translator is the Parker Dionysius volume, and importing it would require a new two-work extractor plus sitemap-count updates, which is not a "trivially safe" change. The standalone CCEL *Celestial Hierarchy* is not safe to use at all, because its translation is unattributed and differs from Parker.

If a future pass does import Dionysius, the exact next steps are: add `SectionExtractorId` values for the two hierarchies; implement a `chapteredSlice`-style extractor in `scripts/lib/ccel/sections.ts` with start anchors `THE HEAVENLY HIERARCHY,` / `THE ECCLESIASTICAL HIERARCHY`, 15 and 7 `CAPUT` headings, end anchor the Appendix; add two `WorkSeed`s in `catalog.ts` with `identityFromSlice`; re-run `list_migrations`/import dry-run; then update the historical-texts counts in `tests/seo/sitemap.test.ts` and `tests/library/library-seo.test.ts` to the measured new totals. Do not import the standalone `dionysius/celestial` text.

---

*Compiled 2026-11-24. All scriptural and patristic titles are quoted from the stored rows or from the fetched editions; nothing is reconstructed from memory alone.*
