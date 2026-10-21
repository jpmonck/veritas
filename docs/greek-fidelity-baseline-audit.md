# Greek fidelity baseline audit

Audit of the 153 Greek quoted forms that `scripts/fidelity-baseline.json` used to
allow to fail `npm run check:fidelity`. Every entry was checked against the raw
STEPBible TAGNT word lines, not against `greek_occurrences` and not against the
allowance itself. Source files:

- `data/stepbible/TAGNT Mat-Jhn - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt`
- `data/stepbible/TAGNT Act-Rev - Translators Amalgamated Greek NT - STEPBible.org CC-BY.txt`

## Why the allowance existed

TAGNT numbers `#<position>` across an **amalgamated** text. A word that only
TR/Byz reads still occupies a position. The corpus used by the gate keeps one
token per position (`loadGreekCorpus`), so its `words` stream is a union of
editions. A course that quotes the Nestle-Aland text therefore looks
non-contiguous whenever a TR/Byz/other-edition plus sits inside the quotation.
That is the entire structural reason for 150 of the 153 entries.

The TAGNT editions column (`NA28+NA27+Tyn+SBL+WH+Treg+TR+Byz`) and variants
column (`ἐπὶ (o=epi) … in: NA28+NA27+Tyn+WH`) let the audit rebuild the Nestle
stream. `VerseText.nestleWords` now carries it, and `auditLines` matches a Greek
quotation against both the amalgamated stream and the Nestle stream. A quotation
that is contiguous in Nestle passes; a word genuinely dropped from Nestle is
still missing from the Nestle stream and still fails.

## Per-class counts

| class | meaning | count |
|---|---|---:|
| a | Legitimate discontinuity: quotation is the Nestle-Aland reading; the amalgamated union interposes edition-only token(s) | 150 |
| b | Edition difference: the course quotes a non-Nestle edition whose own reading differs | 0 |
| c | Genuine dropped word | 1 |
| d | Wrong form/reference (form is not in the cited verse) | 2 |
| — | Insufficient evidence | 0 |

Class (b) is zero because every one of the 150 surviving quotations is
contiguous in the reconstructed Nestle-Aland stream. None of them depends on a
non-Nestle reading. Class (a) is therefore the *evidence-backed* version of what
the baseline asserted without proof.

## Defects found and fixed

### 1. `sin-no-more` — genuine dropped word (class c)

Quoted form was `γυναῖκα μοιχείᾳ κατειλημμένην` (John 8:1–11).

Raw TAGNT John 8:3:

```
Jhn.8.3#10=KO  γυναῖκα          NA28+NA27+Tyn+SBL+WH+TR+Byz
Jhn.8.3#11=K(o) ἐν              TR+Byz      variant: ἐπὶ (o=epi) in: NA28+NA27+Tyn+WH
Jhn.8.3#12=KO  μοιχείᾳ          NA28+NA27+Tyn+SBL+WH+TR+Byz
Jhn.8.3#13=K(o) κατειλημμένην   NA28+NA27+Tyn+WH+TR
```

Every edition reads a preposition: Nestle-Aland `ἐπί`, TR/Byz `ἐν`. The course
quoted neither. Fixed to the Nestle reading `γυναῖκα ἐπὶ μοιχείᾳ
κατειλημμένην`; the sound line gained `e-PEE`.

### 2. `sentence` — wrong form (class d)

Quoted form was `ὁ θεός` under John 1:1. Raw TAGNT John 1:1 has `τὸν θεόν`
(accusative, #11–12) and anarthrous `θεός` (nominative predicate, #14); the
articular nominative `ὁ θεός` does not occur. The line was a paradigm table, not
a quotation. Fixed to `θεός` (the verse form), with the gloss/note and step body
corrected to say why the article is absent (`θεὸς ἦν ὁ λόγος`).

### 3. `words` — wrong form (class d)

Quoted form was `ὁ δέ` under John 1. TAGNT `δέ` in John 1 follows `ὅσοι` (1:12),
`Στραφείς` and `οἱ` (1:38), and `ἦν` (1:44); `ὁ δέ` never occurs. Fixed to
`οἱ δέ`, the John 1:38 reading, with sound/gloss and the lesson check updated.
The teaching point (δέ is postpositive) is unchanged.

## Mutation testing

Deleting every interior word from the 153 formerly-baselined forms (1,180
mutants) and re-running the audit: 1,179 were reported non-contiguous or outside.
The single "miss" is `Ἀμὴν ἀμὴν λέγω ὑμῖν …` → `Ἀμὴν λέγω ὑμῖν …`: deleting one
of two adjacent identical words leaves the other one, and the remaining string
is a verbatim contiguous run (`John 16:23#11` onward). No string matcher can
distinguish that from a deliberate quotation of the second `ἀμήν`; it is not an
edition-model regression.

The gate's own injection tests sample live quotations: greek 25/25 detected,
greek through the Nestle stream 25/25 (this path is now a permanent test, and
the gate fails if fewer than 20 Nestle-only lines can be sampled), hebrew 25/25,
aramaic 25/25, latin 200/200 (0 missed).

## Baseline

- Before: 153 entries.
- After: 0 entries. `scripts/fidelity-baseline.json` is empty by design.
- `npm run check:fidelity`: greek 3767 forms, 3704 contiguous, 0 non-contiguous,
  11 outside, 52 unresolved. Hebrew, Aramaic and Latin remain at 0
  non-contiguous.

The 52 unresolved Greek forms are all LXX Jonah (24 citations). TAGNT is NT-only,
so that is expected and is enforced separately by the gate's Jonah citation
count; it is not part of this allowance.

## Full table

`a` = Nestle-contiguous with the named edition-only token(s) interposed by the
amalgamated union. References are the lesson passage, exactly as the gate reads
it.

| # | slug | reference | quoted form | class | evidence |
|---:|---|---|---|---|---|
| 1 | a-little-while | John 16:16–19 | Ἔγνω ὁ Ἰησοῦς ὅτι ἤθελον αὐτὸν ἐρωτᾶν καὶ εἶπεν αὐτοῖς | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 2 | a-new-tomb | John 19:38–42 | ἔλαβον οὖν τὸ σῶμα τοῦ Ἰησοῦ καὶ ἔδησαν αὐτὸ ὀθονίοις μετὰ τῶν ἀρωμάτων καθὼς ἔθος ἐστὶν τοῖς Ἰουδαίοις ἐνταφιάζειν | a | NA28-contiguous; the amalgamated union interposes: ἐν[Byz] |
| 3 | a-new-tomb | John 19:38–42 | ἦλθεν δὲ καὶ Νικόδημος ὁ ἐλθὼν πρὸς αὐτὸν νυκτὸς τὸ πρῶτον φέρων μίγμα σμύρνης καὶ ἀλόης ὡς λίτρας ἑκατόν | a | NA28-contiguous; the amalgamated union interposes: τὸν[TR,Byz] |
| 4 | a-new-tomb | John 19:38–42 | Μετὰ δὲ ταῦτα ἠρώτησεν τὸν Πιλᾶτον Ἰωσὴφ ὁ ἀπὸ Ἁριμαθαίας ὢν μαθητὴς τοῦ Ἰησοῦ κεκρυμμένος δὲ διὰ τὸν φόβον τῶν Ἰουδαίων | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 5 | across-the-brook | John 18:1–3 | ἤιδει δὲ καὶ Ἰούδας ὁ παραδιδοὺς αὐτὸν τὸν τόπον ὅτι πολλάκις συνήχθη Ἰησοῦς ἐκεῖ μετὰ τῶν μαθητῶν αὐτοῦ | a | NA28-contiguous; the amalgamated union interposes: ὁ[Tyn,TR,Byz] |
| 6 | across-the-brook | John 18:1–3 | Ταῦτα εἰπὼν Ἰησοῦς ἐξῆλθεν σὺν τοῖς μαθηταῖς αὐτοῦ πέραν τοῦ χειμάρρου τοῦ Κεδρὼν | a | NA28-contiguous; the amalgamated union interposes: ὁ[Tyn,TR,Byz] |
| 7 | acts-7-51 | Acts 7:51–60 | καρδίαις καὶ τοῖς ὠσίν | a | NA28-contiguous; the amalgamated union interposes: ὑμῶν[Tyn] |
| 8 | before-abraham | John 8:48–59 | ἐάν τις τὸν ἐμὸν λόγον τηρήσῃ | a | NA28-contiguous; the amalgamated union interposes: τὸν[TR,Byz] |
| 9 | before-it-takes-place | John 13:18–20 | ὁ τρώγων μου τὸν ἄρτον | a | NA28-contiguous; the amalgamated union interposes: μετ᾽[TR,Byz] |
| 10 | before-the-world | John 17:1–5 | εἶπεν πάτερ ἐλήλυθεν ἡ ὥρα δόξασόν σου τὸν υἱόν ἵνα ὁ υἱὸς δοξάσῃ σέ | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] σου[TR,Byz] |
| 11 | behold-your-king | John 19:12–16 | Ὁ οὖν Πιλᾶτος ἀκούσας τῶν λόγων τούτων ἤγαγεν ἔξω τὸν Ἰησοῦν καὶ ἐκάθισεν ἐπὶ βήματος εἰς τόπον λεγόμενον Λιθόστρωτον Ἑβραϊστὶ δὲ Γαββαθα | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR,Byz] |
| 12 | believe-the-works | John 10:31–42 | Ἐβάστασαν πάλιν λίθους οἱ Ἰουδαῖοι | a | NA28-contiguous; the amalgamated union interposes: οὖν[SBL,Treg,TR,Byz] |
| 13 | born-from-above | John 3:1–3 | οὗτος ἦλθεν πρὸς αὐτὸν νυκτὸς | a | NA28-contiguous; the amalgamated union interposes: τὸν[TR] |
| 14 | can-a-demon-open | John 10:19–21 | Σχίσμα πάλιν ἐγένετο | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 15 | come-and-have-breakfast | John 21:9–14 | Ἔρχεται Ἰησοῦς καὶ λαμβάνει τὸν ἄρτον καὶ δίδωσιν αὐτοῖς καὶ τὸ ὀψάριον ὁμοίως | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] ὁ[Tyn,SBL,TR,Byz] |
| 16 | come-and-have-breakfast | John 21:9–14 | τοῦτο ἤδη τρίτον ἐφανερώθη Ἰησοῦς τοῖς μαθηταῖς ἐγερθεὶς ἐκ νεκρῶν | a | NA28-contiguous; the amalgamated union interposes: ὁ[Tyn,SBL,TR,Byz] αὐτοῦ[TR,Byz] |
| 17 | come-and-see | John 1:35–39 | ὥρα ἦν ὡς δεκάτη | a | NA28-contiguous; the amalgamated union interposes: δέ[TR] |
| 18 | crown-of-thorns | John 19:1–5 | Καὶ ἐξῆλθεν πάλιν ἔξω ὁ Πιλᾶτος καὶ λέγει αὐτοῖς ἴδε ἄγω ὑμῖν αὐτὸν ἔξω ἵνα γνῶτε ὅτι οὐδεμίαν αἰτίαν εὑρίσκω ἐν αὐτῷ | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 19 | die-in-your-sins | John 8:21–30 | καθὼς ἐδίδαξέν με ὁ πατὴρ ταῦτα λαλῶ | a | NA28-contiguous; the amalgamated union interposes: μου[Tyn,TR,Byz] |
| 20 | do-not-be-afraid | John 6:16–21 | καὶ ἐμβάντες εἰς πλοῖον ἤρχοντο πέραν | a | NA28-contiguous; the amalgamated union interposes: τὸ[TR,Byz] |
| 21 | do-not-cling | John 20:17–18 | λέγει αὐτῇ Ἰησοῦς μή μου ἅπτου οὔπω γὰρ ἀναβέβηκα πρὸς τὸν πατέρα | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 22 | do-you-believe | John 9:35–41 | εὑρὼν αὐτὸν εἶπεν σὺ πιστεύεις εἰς τὸν υἱὸν τοῦ ἀνθρώπου | a | NA28-contiguous; the amalgamated union interposes: αὐτῷ[Treg,TR,Byz] |
| 23 | ex-carrying-the-marks | Galatians 6:17 | τὰ στίγματα τοῦ Ἰησοῦ ἐν τῷ σώματί μου βαστάζω | a | NA28-contiguous; the amalgamated union interposes: κυρίου[TR,Byz] |
| 24 | ex-has-been-born | Galatians 4:23 | ὁ δὲ ἐκ τῆς ἐλευθέρας δι᾽ ἐπαγγελίας | a | NA28-contiguous; the amalgamated union interposes: τῆς[TR,Byz] |
| 25 | ex-if-i-were-pleasing | Galatians 1:10 | εἰ ἔτι ἀνθρώποις ἤρεσκον | a | NA28-contiguous; the amalgamated union interposes: γὰρ[TR,Byz] |
| 26 | ex-in-order-that-not | Galatians 6:12 | ἵνα τῷ σταυρῷ τοῦ Χριστοῦ μὴ διώκωνται | a | NA28-contiguous; the amalgamated union interposes: Ἰησοῦ[WH] |
| 27 | ex-may-it-not-be | Galatians 6:14 | δι᾽ οὗ ἐμοὶ κόσμος ἐσταύρωται κἀγὼ κόσμῳ | a | NA28-contiguous; the amalgamated union interposes: τῷ[TR,Byz] |
| 28 | ex-you-were-severed | Galatians 5:4 | κατηργήθητε ἀπὸ Χριστοῦ | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR,Byz] |
| 29 | fear-not | John 12:12–16 | ὅτε ἐδοξάσθη Ἰησοῦς | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 30 | fill-the-jars | John 2:6–11 | ταύτην ἐποίησεν ἀρχὴν τῶν σημείων | a | NA28-contiguous; the amalgamated union interposes: τὴν[TR,Byz] |
| 31 | five-barley-loaves | John 6:1–15 | ἀνῆλθεν δὲ εἰς τὸ ὄρος Ἰησοῦς | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 32 | five-barley-loaves | John 6:1–15 | ἔστιν παιδάριον ὧδε | a | NA28-contiguous; the amalgamated union interposes: ἓν[TR,Byz] |
| 33 | follow-me | John 1:43–46 | Ἰησοῦν υἱὸν τοῦ Ἰωσὴφ | a | NA28-contiguous; the amalgamated union interposes: τὸν[Treg,TR,Byz] |
| 34 | four-days | John 11:17–20 | ἐληλύθεισαν πρὸς τὴν Μάρθαν καὶ Μαριὰμ | a | NA28-contiguous; the amalgamated union interposes: περὶ[TR,Byz] |
| 35 | four-days | John 11:17–20 | ὡς ἤκουσεν ὅτι Ἰησοῦς ἔρχεται ὑπήντησεν αὐτῷ | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 36 | god-loved-the-world | John 3:16–18 | οὐ γὰρ ἀπέστειλεν ὁ θεὸς τὸν υἱὸν εἰς τὸν κόσμον ἵνα κρίνῃ τὸν κόσμον | a | NA28-contiguous; the amalgamated union interposes: αὐτοῦ[Treg,TR,Byz] |
| 37 | god-loved-the-world | John 3:16–18 | ὥστε τὸν υἱὸν τὸν μονογενῆ ἔδωκεν | a | NA28-contiguous; the amalgamated union interposes: αὐτοῦ[Treg,TR,Byz] |
| 38 | he-did-not-entrust | John 2:23–25 | αὐτὸς δὲ Ἰησοῦς οὐκ ἐπίστευεν αὐτὸν αὐτοῖς | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 39 | he-had-done-this-sign | John 12:17–19 | ὁ κόσμος ὀπίσω αὐτοῦ ἀπῆλθεν | a | NA28-contiguous; the amalgamated union interposes: ὅλος[NIV,05] |
| 40 | he-is-a-prophet | John 9:13–17 | ἦν δὲ σάββατον ἐν ᾗ ἡμέρᾳ τὸν πηλὸν ἐποίησεν ὁ Ἰησοῦς | a | NA28-contiguous; the amalgamated union interposes: ὅτε[TR,Byz] |
| 41 | he-is-a-prophet | John 9:13–17 | οὐκ ἔστιν οὗτος παρὰ θεοῦ ὁ ἄνθρωπος ὅτι τὸ σάββατον οὐ τηρεῖ | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR,Byz] |
| 42 | he-is-of-age | John 9:18–23 | αὐτὸν ἐρωτήσατε ἡλικίαν ἔχει αὐτὸς περὶ ἑαυτοῦ λαλήσει | a | NA28-contiguous; the amalgamated union interposes: αὐτὸς[TR,Byz] |
| 43 | he-will-convict | John 16:8–11 | περὶ δικαιοσύνης δέ ὅτι πρὸς τὸν πατέρα ὑπάγω καὶ οὐκέτι θεωρεῖτέ με | a | NA28-contiguous; the amalgamated union interposes: μου[TR,Byz] |
| 44 | he-will-guide-you | John 16:12–15 | οὐ γὰρ λαλήσει ἀφ᾽ ἑαυτοῦ ἀλλ᾽ ὅσα ἀκούσει λαλήσει καὶ τὰ ἐρχόμενα ἀναγγελεῖ ὑμῖν | a | NA28-contiguous; the amalgamated union interposes: ἂν[TR,Byz] |
| 45 | i-am-going-fishing | John 21:1–6 | ἐξῆλθον καὶ ἐνέβησαν εἰς τὸ πλοῖον καὶ ἐν ἐκείνῃ τῇ νυκτὶ ἐπίασαν οὐδέν | a | NA28-contiguous; the amalgamated union interposes: εὐθύς[TR,Byz] |
| 46 | i-am-going-fishing | John 21:1–6 | πρωΐας δὲ ἤδη γενομένης ἔστη Ἰησοῦς εἰς τὸν αἰγιαλόν οὐ μέντοι ᾔδεισαν οἱ μαθηταὶ ὅτι Ἰησοῦς ἐστιν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 47 | i-am-he | John 18:4–9 | ἀπεκρίθη Ἰησοῦς εἶπον ὑμῖν ὅτι ἐγώ εἰμι εἰ οὖν ἐμὲ ζητεῖτε ἄφετε τούτους ὑπάγειν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 48 | i-am-he | John 18:4–9 | λέγει αὐτοῖς ἐγώ εἰμι | a | NA28-contiguous; the amalgamated union interposes: ὁ[Tyn,TR,Byz] Ἰησοῦς[Tyn,TR,Byz] |
| 49 | i-am-he | John 18:4–9 | ὡς οὖν εἶπεν αὐτοῖς ἐγώ εἰμι ἀπῆλθον εἰς τὰ ὀπίσω καὶ ἔπεσαν χαμαί | a | NA28-contiguous; the amalgamated union interposes: ὅτι[TR,Byz] |
| 50 | i-am-the-man | John 9:8–12 | ὕπαγε εἰς τὸν Σιλωὰμ καὶ νίψαι | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR,Byz] κολυμβήθραν[TR,Byz] |
| 51 | i-am-the-way | John 14:5–7 | καὶ τὸν πατέρα μου γνώσεσθε | a | NA28-contiguous; the amalgamated union interposes: ἂν[Tyn,SBL,WH,Treg,TR,Byz] |
| 52 | i-baptize | John 1:24–28 | μέσος ὑμῶν ἕστηκεν | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 53 | i-chose-you | John 15:13–17 | ὑμεῖς φίλοι μού ἐστε ἐὰν ποιῆτε ἃ ἐγὼ ἐντέλλομαι ὑμῖν | a | NA28-contiguous; the amalgamated union interposes: ὅσα[TR,Byz] |
| 54 | i-have-overcome | John 16:29–33 | ἀπεκρίθη αὐτοῖς Ἰησοῦς ἄρτι πιστεύετε; | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 55 | i-have-overcome | John 16:29–33 | ἰδοὺ ἔρχεται ὥρα καὶ ἐλήλυθεν ἵνα σκορπισθῆτε ἕκαστος εἰς τὰ ἴδια κἀμὲ μόνον ἀφῆτε | a | NA28-contiguous; the amalgamated union interposes: νῦν[TR,Byz] |
| 56 | i-have-overcome | John 16:29–33 | Λέγουσιν οἱ μαθηταὶ αὐτοῦ ἴδε νῦν ἐν παρρησίᾳ λαλεῖς καὶ παροιμίαν οὐδεμίαν λέγεις | a | NA28-contiguous; the amalgamated union interposes: αὐτῷ[TR,Byz] |
| 57 | if-anyone-wills | John 7:14–24 | ἀνέβη Ἰησοῦς εἰς τὸ ἱερὸν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 58 | if-he-were-not | John 9:30–34 | οἴδαμεν ὅτι ἁμαρτωλῶν ὁ θεὸς οὐκ ἀκούει | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 59 | if-i-do-not-go | John 16:5–7 | ἐὰν γὰρ μὴ ἀπέλθω ὁ παράκλητος οὐκ ἐλεύσεται πρὸς ὑμᾶς | a | NA28-contiguous; the amalgamated union interposes: ἐγὼ[Byz] |
| 60 | if-it-is-my-will | John 21:20–23 | Ἐπιστραφεὶς ὁ Πέτρος βλέπει τὸν μαθητὴν ὃν ἠγάπα ὁ Ἰησοῦς ἀκολουθοῦντα ὃς καὶ ἀνέπεσεν ἐν τῷ δείπνῳ ἐπὶ τὸ στῆθος αὐτοῦ καὶ εἶπεν κύριε τίς ἐστιν ὁ παραδιδούς σε; | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 61 | it-is-finished | John 19:28–30 | σκεῦος ἔκειτο ὄξους μεστόν | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 62 | it-is-finished | John 19:28–30 | σπόγγον οὖν μεστὸν τοῦ ὄξους ὑσσώπῳ περιθέντες προσήνεγκαν αὐτοῦ τῷ στόματι | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] |
| 63 | keep-them-in-your-name | John 17:9–12 | ὅτε ἤμην μετ᾽ αὐτῶν ἐγὼ ἐτήρουν αὐτοὺς ἐν τῷ ὀνόματί σου ᾧ δέδωκάς μοι | a | NA28-contiguous; the amalgamated union interposes: ἐν[TR,Byz] τῷ[TR,Byz] κόσμῳ[TR,Byz] |
| 64 | keep-them-in-your-name | John 17:9–12 | Πάτερ ἅγιε τήρησον αὐτοὺς ἐν τῷ ὀνόματί σου ᾧ δέδωκάς μοι ἵνα ὦσιν ἓν καθὼς ἡμεῖς | a | NA28-contiguous; the amalgamated union interposes: καὶ[Tyn,Treg] |
| 65 | let-us-not-tear | John 19:23–27 | Ἰησοῦς οὖν ἰδὼν τὴν μητέρα καὶ τὸν μαθητὴν παρεστῶτα ὃν ἠγάπα λέγει τῇ μητρί γύναι ἴδε ὁ υἱός σου | a | NA28-contiguous; the amalgamated union interposes: αὐτοῦ[TR,Byz] |
| 66 | luke-a-decree-went-out | Luke 2:1–3 | αὕτη ἀπογραφὴ πρώτη ἐγένετο | a | NA28-contiguous; the amalgamated union interposes: ἡ[TR,Byz] |
| 67 | luke-anna-the-prophetess | Luke 2:36–40 | ἣ οὐκ ἀφίστατο τοῦ ἱεροῦ | a | NA28-contiguous; the amalgamated union interposes: ἀπὸ[TR,Byz] |
| 68 | luke-his-name-is-john | Luke 1:59–63 | Ἰωάννης ἐστὶν ὄνομα αὐτοῦ | a | NA28-contiguous; the amalgamated union interposes: τὸ[Tyn,TR,Byz] |
| 69 | luke-laid-in-a-manger | Luke 2:6–7 | ἀνέκλινεν αὐτὸν ἐν φάτνῃ | a | NA28-contiguous; the amalgamated union interposes: τῇ[TR,Byz] |
| 70 | luke-more-6-27 | Luke 6:27–31 | Παντὶ αἰτοῦντί σε | a | NA28-contiguous; the amalgamated union interposes: δὲ[Treg,TR,Byz] τῷ[Treg,TR,Byz] |
| 71 | luke-more-7-44 | Luke 7:44–47 | ὕδωρ μοι ἐπὶ πόδας οὐκ ἔδωκας | a | NA28-contiguous; the amalgamated union interposes: τοὺς[Tyn,TR,Byz] μου[TR,Byz] |
| 72 | luke-more3-12-4 | Luke 12:4–7 | μὴ φοβεῖσθε | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 73 | luke-more4-17-1 | Luke 17:1–4 | ἐὰν ἁμάρτῃ | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 74 | luke-the-lord-has-done | Luke 1:24–25 | ὅτι οὕτως μοι πεποίηκεν κύριος | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 75 | luke-they-did-not-know | Luke 2:41–45 | μὴ εὑρόντες ὑπέστρεψαν | a | NA28-contiguous; the amalgamated union interposes: αὐτόν[TR,Byz] |
| 76 | luke-they-did-not-know | Luke 2:41–45 | οὐκ ἔγνωσαν οἱ γονεῖς αὐτοῦ | a | NA28-contiguous; the amalgamated union interposes: Ἰωσὴφ[TR,Byz] καὶ[TR,Byz] ἡ[TR,Byz] μήτηρ[TR,Byz] |
| 77 | luke3-fifteenth-year | Luke 3:1–2 | ἐπὶ Ἰωάννην τὸν Ζαχαρίου υἱὸν | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR] |
| 78 | luke3-herod-locks-up-john | Luke 3:18–20 | ἐν φυλακῇ | a | NA28-contiguous; the amalgamated union interposes: τῇ[TR,Byz] |
| 79 | my-kingdom | John 18:33–36 | ἀπεκρίθη Ἰησοῦς ἀπὸ σεαυτοῦ σὺ τοῦτο λέγεις ἢ ἄλλοι εἶπόν σοι περὶ ἐμοῦ; | a | NA28-contiguous; the amalgamated union interposes: αὐτῷ[TR,Byz] ὁ[TR,Byz] |
| 80 | my-kingdom | John 18:33–36 | Ἀπεκρίθη Ἰησοῦς ἡ βασιλεία ἡ ἐμὴ οὐκ ἔστιν ἐκ τοῦ κόσμου τούτου | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 81 | my-lord-and-my-god | John 20:26–29 | ἀπεκρίθη Θωμᾶς καὶ εἶπεν αὐτῷ ὁ κύριός μου καὶ ὁ θεός μου | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 82 | my-lord-and-my-god | John 20:26–29 | λέγει αὐτῷ ὁ Ἰησοῦς ὅτι ἑώρακάς με πεπίστευκας μακάριοι οἱ μὴ ἰδόντες καὶ πιστεύσαντες | a | NA28-contiguous; the amalgamated union interposes: Θωμᾷ[TR] |
| 83 | my-time-has-not-come | John 7:1–9 | ὁ ἐμὸς καιρὸς οὔπω πεπλήρωται | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 84 | no-authority | John 19:6–11 | ἀπεκρίθησαν αὐτῷ οἱ Ἰουδαῖοι ἡμεῖς νόμον ἔχομεν καὶ κατὰ τὸν νόμον ὀφείλει ἀποθανεῖν ὅτι υἱὸν θεοῦ ἑαυτὸν ἐποίησεν | a | NA28-contiguous; the amalgamated union interposes: ἡμῶν[TR,Byz] |
| 85 | no-honor-at-home | John 4:43–45 | αὐτὸς γὰρ Ἰησοῦς ἐμαρτύρησεν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 86 | no-longer-openly | John 11:54–57 | δεδώκεισαν δὲ οἱ ἀρχιερεῖς καὶ οἱ Φαρισαῖοι ἐντολὰς | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] |
| 87 | not-a-bone | John 19:35–37 | ἐγένετο γὰρ ταῦτα ἵνα ἡ γραφὴ πληρωθῇ ὀστοῦν οὐ συντριβήσεται αὐτοῦ | a | NA28-contiguous; the amalgamated union interposes: ἀπ᾽[Byz] |
| 88 | peace-i-leave | John 14:22–31 | ὅτι ὁ πατὴρ μείζων μού ἐστιν | a | NA28-contiguous; the amalgamated union interposes: μου[Tyn,TR,Byz] |
| 89 | peter-at-the-door | John 18:15–18 | ἐξῆλθεν οὖν ὁ μαθητὴς ὁ ἄλλος ὁ γνωστὸς τοῦ ἀρχιερέως καὶ εἶπεν τῇ θυρωρῷ καὶ εἰσήγαγεν τὸν Πέτρον | a | NA28-contiguous; the amalgamated union interposes: ἦν[TR,Byz] |
| 90 | peter-at-the-door | John 18:15–18 | Ἠκολούθει δὲ τῷ Ἰησοῦ Σίμων Πέτρος καὶ ἄλλος μαθητής | a | NA28-contiguous; the amalgamated union interposes: ὁ[Treg,TR,Byz] |
| 91 | peter-denied-again | John 18:25–27 | ἠρνήσατο ἐκεῖνος καὶ εἶπεν οὐκ εἰμί | a | NA28-contiguous; the amalgamated union interposes: οὖν[Byz] |
| 92 | peter-denied-again | John 18:25–27 | πάλιν οὖν ἠρνήσατο Πέτρος καὶ εὐθέως ἀλέκτωρ ἐφώνησεν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 93 | rabboni | John 20:11–16 | λέγει αὐτῇ Ἰησοῦς γύναι τί κλαίεις; τίνα ζητεῖς; | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 94 | rabboni | John 20:11–16 | λέγει αὐτῇ Ἰησοῦς Μαριάμ στραφεῖσα ἐκείνη λέγει αὐτῷ Ἑβραϊστί ραββουνι ὃ λέγεται διδάσκαλε | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 95 | rabboni | John 20:11–16 | ταῦτα εἰποῦσα ἐστράφη εἰς τὰ ὀπίσω καὶ θεωρεῖ τὸν Ἰησοῦν ἑστῶτα καὶ οὐκ ᾔδει ὅτι Ἰησοῦς ἐστιν | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 96 | receive-the-spirit | John 20:19–23 | καὶ τοῦτο εἰπὼν ἔδειξεν τὰς χεῖρας καὶ τὴν πλευρὰν αὐτοῖς ἐχάρησαν οὖν οἱ μαθηταὶ ἰδόντες τὸν κύριον | a | NA28-contiguous; the amalgamated union interposes: καὶ[WH,Treg] αὐτοῦ[TR,Byz] |
| 97 | receive-the-spirit | John 20:19–23 | Οὔσης οὖν ὀψίας τῇ ἡμέρᾳ ἐκείνῃ τῇ μιᾷ σαββάτων καὶ τῶν θυρῶν κεκλεισμένων ὅπου ἦσαν οἱ μαθηταὶ διὰ τὸν φόβον τῶν Ἰουδαίων | a | NA28-contiguous; the amalgamated union interposes: τῶν[TR,Byz] συνηγμένοι[TR,Byz] |
| 98 | sanctify-them | John 17:17–19 | ἁγίασον αὐτοὺς ἐν τῇ ἀληθείᾳ ὁ λόγος ὁ σὸς ἀλήθειά ἐστιν | a | NA28-contiguous; the amalgamated union interposes: σου[TR,Byz] |
| 99 | sentence | John 1:1 | ὁ θεός | d | The form does not occur in John 1:1. TAGNT John 1:1 has τὸν θεόν (accusative, #11-12) and anarthrous θεός (nominative predicate, #14); there is no ὁ θεός. The line was a paradigm, not a quotation. Fixed to θεός (the verse form), gloss/note updated. |
| 100 | sin-no-more | John 8:1–11 | γυναῖκα μοιχείᾳ κατειλημμένην | c | Genuine dropped word. TAGNT John 8:3#11 is ἐν (TR+Byz) with the NA28/NA27/Tyn/WH variant ἐπί; every edition has a preposition. The quote dropped it. Restored ἐπί (Nestle reading): γυναῖκα ἐπὶ μοιχείᾳ κατειλημμένην; sound updated with e-PEE. |
| 101 | so-they-would-not-be-defiled | John 18:28–32 | εἶπον αὐτῷ οἱ Ἰουδαῖοι ἡμῖν οὐκ ἔξεστιν ἀποκτεῖναι οὐδένα | a | NA28-contiguous; the amalgamated union interposes: οὖν[Tyn,TR,Byz] |
| 102 | so-they-would-not-be-defiled | John 18:28–32 | ἵνα μὴ μιανθῶσιν ἀλλὰ φάγωσιν τὸ πάσχα | a | NA28-contiguous; the amalgamated union interposes: ἵνα[TR,Byz] |
| 103 | sons-of-light | John 12:34–36 | ταῦτα ἐλάλησεν Ἰησοῦς | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 104 | sorrow-to-joy | John 16:20–24 | Ἀμὴν ἀμὴν λέγω ὑμῖν ἄν τι αἰτήσητε τὸν πατέρα ἐν τῷ ὀνόματί μου δώσει ὑμῖν | a | NA28-contiguous; the amalgamated union interposes: ὅτι[TR,Byz] |
| 105 | sorrow-to-joy | John 16:20–24 | ὁ δὲ κόσμος χαρήσεται ὑμεῖς λυπηθήσεσθε ἀλλ᾽ ἡ λύπη ὑμῶν εἰς χαρὰν γενήσεται | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 106 | syn-believe-that-you-received | Mark 11:24 | πάντα ὅσα προσεύχεσθε καὶ αἰτεῖσθε | a | NA28-contiguous; the amalgamated union interposes: ἄν[TR,Byz] |
| 107 | syn-even-the-dogs | Mark 7:28 | κύριε καὶ τὰ κυνάρια ὑποκάτω τῆς τραπέζης ἐσθίουσιν | a | NA28-contiguous; the amalgamated union interposes: γὰρ[TR,Byz] |
| 108 | syn-for-they-were-afraid | Mark 16:8 | καὶ ἐξελθοῦσαι ἔφυγον ἀπὸ τοῦ μνημείου | a | NA28-contiguous; the amalgamated union interposes: ταχὺ[TR] |
| 109 | syn-he-did-not-consider | Philippians 2:5–8 | τοῦτο φρονεῖτε ἐν ὑμῖν ὃ καὶ ἐν Χριστῷ Ἰησοῦ | a | NA28-contiguous; the amalgamated union interposes: γὰρ[TR,Byz] |
| 110 | syn-send-them-away | Mark 6:34–36 | ἀπόλυσον αὐτούς, ἵνα ἀπελθόντες εἰς τοὺς κύκλῳ ἀγροὺς καὶ κώμας ἀγοράσωσιν ἑαυτοῖς τί φάγωσιν | a | NA28-contiguous; the amalgamated union interposes: ἄρτους[TR,Byz] γὰρ[TR,Byz] |
| 111 | syn-so-that-they-may-see | Mark 4:11–12 | Ὑμῖν τὸ μυστήριον δέδοται τῆς βασιλείας τοῦ θεοῦ | a | NA28-contiguous; the amalgamated union interposes: γνῶναι[TR,Byz] |
| 112 | syn-so-that-you-may-know | Mark 2:10–12 | Σοὶ λέγω, ἔγειρε ἆρον τὸν κράβαττόν σου καὶ ὕπαγε εἰς τὸν οἶκόν σου | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] |
| 113 | syn-that-i-may-gain-christ | Philippians 3:8–9 | καὶ ἡγοῦμαι σκύβαλα ἵνα Χριστὸν κερδήσω | a | NA28-contiguous; the amalgamated union interposes: εἶναι[TR,Byz] |
| 114 | syn-that-you-may-know | 1 John 5:13 | Ταῦτα ἔγραψα ὑμῖν ἵνα εἰδῆτε ὅτι ζωὴν ἔχετε αἰώνιον | a | NA28-contiguous; the amalgamated union interposes: τοῖς[TR,Byz] πιστεύουσιν[TR,Byz] εἰς[TR,Byz] τὸ[TR,Byz] ὄνομα[TR,Byz] τοῦ[TR,Byz] υἱοῦ[TR,Byz] τοῦ[TR,Byz] θεοῦ[TR,Byz] |
| 115 | syn-the-one-who-baptizes | Mark 1:4–6 | καὶ ἦν ὁ Ἰωάννης ἐνδεδυμένος τρίχας καμήλου | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 116 | syn-the-spirit-drives-him-out | Mark 1:12–13 | καὶ ἦν ἐν τῇ ἐρήμῳ τεσσεράκοντα ἡμέρας πειραζόμενος ὑπὸ τοῦ Σατανᾶ | a | NA28-contiguous; the amalgamated union interposes: ἐκεῖ[TR,Byz] |
| 117 | syn-they-left-the-nets | Mark 1:16–18 | εἶδεν Σίμωνα καὶ Ἀνδρέαν τὸν ἀδελφὸν Σίμωνος ἀμφιβάλλοντας ἐν τῇ θαλάσσῃ | a | NA28-contiguous; the amalgamated union interposes: αὐτοῦ[TR,Byz] τοῦ[Byz] ἀμφίβληστρον[TR,Byz] |
| 118 | syn-they-left-the-nets | Mark 1:16–18 | καὶ εὐθὺς ἀφέντες τὰ δίκτυα ἠκολούθησαν αὐτῷ | a | NA28-contiguous; the amalgamated union interposes: αὐτῶν[TR,Byz] |
| 119 | syn-this-man-was-the-son-of-god | Mark 15:39 | ἰδὼν δὲ ὁ κεντυρίων ὁ παρεστηκὼς ἐξ ἐναντίας αὐτοῦ ὅτι οὕτως ἐξέπνευσεν | a | NA28-contiguous; the amalgamated union interposes: κράξας[Treg,TR,Byz] |
| 120 | syn-we-know-that-we-have-passed | 1 John 3:14 | ὁ μὴ ἀγαπῶν μένει ἐν τῷ θανάτῳ | a | NA28-contiguous; the amalgamated union interposes: τὸν[TR,Byz] ἀδελφόν[TR,Byz] |
| 121 | syn-what-does-it-profit | Mark 8:36 | τί γὰρ ὠφελεῖ ἄνθρωπον κερδῆσαι τὸν κόσμον ὅλον | a | NA28-contiguous; the amalgamated union interposes: τὸν[Tyn,Treg] ἐὰν[Treg,TR,Byz] |
| 122 | syn-what-is-not-lawful | Mark 2:23–24 | Ἴδε τί ποιοῦσιν τοῖς σάββασιν ὃ οὐκ ἔξεστιν | a | NA28-contiguous; the amalgamated union interposes: ἐν[TR,Byz] |
| 123 | syn-whoever-does-the-will | Mark 3:33–35 | ὃς γὰρ ἂν ποιήσῃ τὸ θέλημα τοῦ θεοῦ, οὗτος ἀδελφός μου καὶ ἀδελφὴ καὶ μήτηρ ἐστίν | a | NA28-contiguous; the amalgamated union interposes: μου[TR,Byz] |
| 124 | syn-with-man-it-is-impossible | Mark 10:27 | λέγει παρὰ ἀνθρώποις ἀδύνατον ἀλλ᾽ οὐ παρὰ θεῷ | a | NA28-contiguous; the amalgamated union interposes: τῷ[TR] |
| 125 | syn-with-man-it-is-impossible | Mark 10:27 | πάντα γὰρ δυνατὰ παρὰ τῷ θεῷ | a | NA28-contiguous; the amalgamated union interposes: ἐστιν[TR,Byz] |
| 126 | syn-you-leave-the-commandment | Mark 7:8 | Ἀφέντες τὴν ἐντολὴν τοῦ θεοῦ | a | NA28-contiguous; the amalgamated union interposes: γὰρ[TR,Byz] |
| 127 | that-they-may-be-one | John 17:20–23 | ἵνα καὶ αὐτοὶ ἐν ἡμῖν ὦσιν ἵνα ὁ κόσμος πιστεύῃ ὅτι σύ με ἀπέστειλας | a | NA28-contiguous; the amalgamated union interposes: ἓν[Tyn,TR,Byz] |
| 128 | that-they-may-be-one | John 17:20–23 | ἵνα ὦσιν τετελειωμένοι εἰς ἕν ἵνα γινώσκῃ ὁ κόσμος ὅτι σύ με ἀπέστειλας καὶ ἠγάπησας αὐτοὺς καθὼς ἐμὲ ἠγάπησας | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] |
| 129 | the-bread-from-heaven | John 6:41–51 | πᾶς ὁ ἀκούσας παρὰ τοῦ πατρὸς καὶ μαθὼν ἔρχεται πρὸς ἐμέ | a | NA28-contiguous; the amalgamated union interposes: οὖν[TR,Byz] |
| 130 | the-cup-he-gave | John 18:10–14 | βάλε τὴν μάχαιραν εἰς τὴν θήκην | a | NA28-contiguous; the amalgamated union interposes: σου[TR,Byz] |
| 131 | the-cup-he-gave | John 18:10–14 | καὶ ἤγαγον πρὸς Ἅνναν πρῶτον ἦν γὰρ πενθερὸς τοῦ Καϊάφα ὃς ἦν ἀρχιερεὺς τοῦ ἐνιαυτοῦ ἐκείνου | a | NA28-contiguous; the amalgamated union interposes: αὐτὸν[TR,Byz] |
| 132 | the-hour-is-coming | John 16:1–4 | καὶ ταῦτα ποιήσουσιν ὅτι οὐκ ἔγνωσαν τὸν πατέρα οὐδὲ ἐμέ | a | NA28-contiguous; the amalgamated union interposes: ὑμῖν[TR] |
| 133 | the-lamb | John 1:29–31 | ἦλθον ἐγὼ ἐν ὕδατι βαπτίζων | a | NA28-contiguous; the amalgamated union interposes: τῷ[TR,Byz] |
| 134 | the-serpent-lifted | John 3:9–15 | ἵνα πᾶς ὁ πιστεύων ἐν αὐτῷ ἔχῃ ζωὴν αἰώνιον | a | NA28-contiguous; the amalgamated union interposes: μὴ[TR,Byz] ἀπόληται[TR,Byz] ἀλλ᾽[TR,Byz] |
| 135 | the-truth-will-free-you | John 8:31–36 | ὁ υἱὸς μένει εἰς τὸν αἰῶνα | a | NA28-contiguous; the amalgamated union interposes: δὲ[NIV,KJV,P66,05] |
| 136 | the-work-of-god | John 6:22–29 | ἄλλα ἦλθεν πλοιάρια ἐκ Τιβεριάδος | a | NA28-contiguous; the amalgamated union interposes: δὲ[TR,Byz] |
| 137 | the-works-bear-witness | John 5:30–38 | αὐτὰ τὰ ἔργα ἃ ποιῶ μαρτυρεῖ περὶ ἐμοῦ | a | NA28-contiguous; the amalgamated union interposes: ἐγὼ[TR,Byz] |
| 138 | these-are-written | John 20:30–31 | ταῦτα δὲ γέγραπται ἵνα πιστεύσητε ὅτι Ἰησοῦς ἐστιν ὁ χριστὸς ὁ υἱὸς τοῦ θεοῦ | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR] |
| 139 | those-who-have-heard | John 18:19–24 | ἀπεκρίθη αὐτῷ Ἰησοῦς εἰ κακῶς ἐλάλησα μαρτύρησον περὶ τοῦ κακοῦ εἰ δὲ καλῶς τί με δέρεις; | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 140 | those-who-have-heard | John 18:19–24 | ἐγὼ πάντοτε ἐδίδαξα ἐν συναγωγῇ καὶ ἐν τῷ ἱερῷ ὅπου πάντες οἱ Ἰουδαῖοι συνέρχονται καὶ ἐν κρυπτῷ ἐλάλησα οὐδέν | a | NA28-contiguous; the amalgamated union interposes: τῇ[TR] |
| 141 | to-whom-shall-we-go | John 6:60–71 | ἡμεῖς πεπιστεύκαμεν καὶ ἐγνώκαμεν ὅτι σὺ εἶ ὁ ἅγιος τοῦ θεοῦ | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] χριστὸς[TR,Byz] |
| 142 | unless-i-see | John 20:24–25 | Θωμᾶς δὲ εἷς ἐκ τῶν δώδεκα ὁ λεγόμενος Δίδυμος οὐκ ἦν μετ᾽ αὐτῶν ὅτε ἦλθεν Ἰησοῦς | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] |
| 143 | wb-james-be-patient | James 5:7 | Μακροθυμήσατε οὖν ἀδελφοί ἕως τῆς παρουσίας τοῦ κυρίου ἰδοὺ ὁ γεωργὸς ἐκδέχεται τὸν τίμιον καρπὸν τῆς γῆς μακροθυμῶν ἐπ᾽ αὐτῷ ἕως λάβῃ πρόϊμον καὶ ὄψιμον | a | NA28-contiguous; the amalgamated union interposes: ἂν[TR] ὑετὸν[TR,Byz] |
| 144 | wb-james-blessed-man | James 1:12 | μακάριος ἀνὴρ ὃς ὑπομένει πειρασμόν ὅτι δόκιμος γενόμενος λήμψεται τὸν στέφανον τῆς ζωῆς ὃν ἐπηγγείλατο τοῖς ἀγαπῶσιν αὐτόν.¶ | a | NA28-contiguous; the amalgamated union interposes: ὁ[TR,Byz] κύριος[TR,Byz] |
| 145 | wb-james-god-chose | James 2:5 | οὐχ ὁ θεὸς ἐξελέξατο τοὺς πτωχοὺς τῷ κόσμῳ πλουσίους ἐν πίστει καὶ κληρονόμους τῆς βασιλείας ἧς ἐπηγγείλατο τοῖς ἀγαπῶσιν αὐτόν; | a | NA28-contiguous; the amalgamated union interposes: τούτου[TR] |
| 146 | wb-james-let-no-one-say | James 1:13 | Μηδεὶς πειραζόμενος λεγέτω ὅτι ἀπὸ θεοῦ πειράζομαι | a | NA28-contiguous; the amalgamated union interposes: τοῦ[TR] |
| 147 | wb-james-wisdom-above | James 3:17 | Ἡ δὲ ἄνωθεν σοφία πρῶτον μὲν ἁγνή ἐστιν ἔπειτα εἰρηνική ἐπιεικής εὐπειθής μεστὴ ἐλέους καὶ καρπῶν ἀγαθῶν ἀδιάκριτος ἀνυπόκριτος | a | NA28-contiguous; the amalgamated union interposes: καὶ[TR,Byz] |
| 148 | what-is-truth | John 18:37–40 | ἀπεκρίθη ὁ Ἰησοῦς σὺ λέγεις ὅτι βασιλεύς εἰμι ἐγὼ εἰς τοῦτο γεγέννημαι καὶ εἰς τοῦτο ἐλήλυθα εἰς τὸν κόσμον | a | NA28-contiguous; the amalgamated union interposes: ἐγώ[TR,Byz] |
| 149 | what-is-truth | John 18:37–40 | ἐκραύγασαν οὖν πάλιν λέγοντες μὴ τοῦτον ἀλλὰ τὸν Βαραββᾶν ἦν δὲ ὁ Βαραββᾶς λῃστής | a | NA28-contiguous; the amalgamated union interposes: πάντες[Treg,TR,Byz] |
| 150 | words | John 1 | ὁ δέ | d | The collocation does not occur in John 1: TAGNT δέ follows ὅσοι (1:12), Στραφείς and οἱ (1:38), ἦν (1:44); never ὁ. The line was a lexicon-style grammar example. Changed to οἱ δέ, the John 1:38 reading (contiguous, NA28), gloss and check answer updated. |
| 151 | you-also-bear-witness | John 15:22–27 | Ὅταν ἔλθῃ ὁ παράκλητος ὃν ἐγὼ πέμψω ὑμῖν | a | NA28-contiguous; the amalgamated union interposes: δὲ[Treg,TR,Byz] |
| 152 | you-shall-be-called | John 1:40–42 | ὅ ἐστιν μεθερμηνευόμενον χριστός | a | NA28-contiguous; the amalgamated union interposes: ὅ[TR] |
| 153 | your-son-lives | John 4:46–54 | ἠρώτα ἵνα καταβῇ καὶ ἰάσηται αὐτοῦ τὸν υἱόν | a | NA28-contiguous; the amalgamated union interposes: αὐτὸν[TR,Byz] |
