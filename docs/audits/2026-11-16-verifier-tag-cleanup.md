# Verifier tag cleanup — `[verifier: …]` removal (2026-11-16)

Before writing, the original `word_studies` array of 90 rows and the exact
before/after prose of all 94 tagged fields were snapshotted to `docs/audits/2026-11-16-verifier-tag-cleanup.json`.
That file is the rollback record: restore `word_studies_before` and the row is
byte-identical to its pre-cleanup state.

**Nothing was salvaged into annotations, because nothing was missing.** Every tag is
already recorded as a structured annotation on the same field of the same stored report:
88 verbatim, and 6 that are two adjacent
annotations on that field joined with `"; "` inside one tag. The script checks this per tag
and refuses to write when a note has no annotation behind it.

Every tag sat at the end of its field behind a space; the cut removes the tag and that
space only, so the sentence before it is untouched.

| reference | field | tag (inner note) | already recorded as |
| --- | --- | --- | --- |
| Romans 7:25 | `wordStudies[1].contextualMeaning` | [verifier: διά is parsed PREP, not genitive] | verbatim |
| Hebrews 10:15 | `wordStudies[3].contextualMeaning` | [verifier: μετὰ is parsed PREP, not accusative] | verbatim |
| John 6:8 | `wordStudies[0].significance` | [verifier: λέγει is parsed V-PAI-3S (tense present, voice active, mood indicative), not aorist] | verbatim |
| Revelation 3:13 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSN (case nominative); T-DPF (case dative), not participle] | verbatim |
| Revelation 3:13 | `wordStudies[4].contextualMeaning` | [verifier: τί is parsed I-ASN, not accusative] | verbatim |
| Matthew 15:3 | `wordStudies[3].contextualMeaning` | [verifier: διὰ is parsed PREP; PREP, not accusative] | verbatim |
| Hebrews 12:29 | `wordStudies[4].contextualMeaning` | [verifier: μέ is parsed P-1GP, not genitive] | verbatim |
| Philippians 1:22 | `wordStudies[0].contextualMeaning` | [verifier: σάρξ is parsed N-DSF (case dative), not present] | verbatim |
| 1 Corinthians 9:6 | `wordStudies[3].significance` | [verifier: μή is parsed PRT-N (case nominative), not infinitive] | verbatim |
| Romans 4:16 | `wordStudies[0].contextualMeaning` | [verifier: διά is parsed PREP, not accusative] | verbatim |
| 1 John 2:15 | `wordStudies[2].significance` | [verifier: ἀγάπη is parsed N-NSF (case nominative), not genitive] | verbatim |
| 2 Thessalonians 3:16 | `wordStudies[4].contextualMeaning` | [verifier: μετά is parsed PREP, not genitive] | verbatim |
| 1 Peter 1:20 | `wordStudies[3].contextualMeaning` | [verifier: ἐσχάτου is parsed A-GSM (case genitive), not present] | verbatim |
| Hebrews 3:4 | `wordStudies[6].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-APN (case accusative), not participle] | verbatim |
| Matthew 14:3 | `wordStudies[4].contextualMeaning` | [verifier: διά is parsed PREP, not accusative] | verbatim |
| Acts 15:13 | `wordStudies[2].contextualMeaning` | [verifier: τὸ is parsed T-ASN (case accusative), not infinitive] | verbatim |
| John 12:30 | `wordStudies[3].contextualMeaning` | [verifier: δι᾽ is parsed PREP; PREP, not accusative] | verbatim |
| 1 Corinthians 7:29 | `wordStudies[0].significance` | [verifier: καιρός is parsed N-NSM (case nominative), not present] | verbatim |
| 1 Peter 4:2 | `wordStudies[0].contextualMeaning` | [verifier: εἰς is parsed PREP, not infinitive] | verbatim |
| John 4:26 | `wordStudies[5].significance` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSM (case nominative), not participle] | verbatim |
| John 4:26 | `wordStudies[5].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSM (case nominative), not participle] | verbatim |
| Luke 12:53 | `wordStudies[1].significance` | [verifier: ἐπί is parsed PREP; PREP; PREP; PREP; PREP; PREP, not accusative] | verbatim |
| Luke 12:53 | `wordStudies[1].contextualMeaning` | [verifier: ἐπί is parsed PREP; PREP; PREP; PREP; PREP; PREP, not accusative] | verbatim |
| 1 Corinthians 10:12 | `wordStudies[1].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| Acts 5:12 | `wordStudies[0].contextualMeaning` | [verifier: διά is parsed PREP, not genitive] | verbatim |
| Luke 21:19 | `wordStudies[0].contextualMeaning` | [verifier: ἐν is parsed PREP, not dative] | verbatim |
| Hebrews 7:9 | `wordStudies[1].contextualMeaning` | [verifier: διά is parsed PREP, not genitive] | verbatim |
| Acts 10:35 | `wordStudies[4].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| 2 Corinthians 10:17 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| Matthew 11:15 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| Romans 5:9 | `wordStudies[5].contextualMeaning` | [verifier: ἐν is parsed PREP, not dative] | verbatim |
| Matthew 25:17 | `wordStudies[2].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-APN (case accusative), not participle] | verbatim |
| 2 Corinthians 3:15 | `wordStudies[4].contextualMeaning` | [verifier: ἄν is parsed PRT, not subjunctive] | verbatim |
| Revelation 12:10 | `wordStudies[0].significance` | [verifier: σωτηρία is parsed N-NSF (case nominative), not genitive] | verbatim |
| Matthew 12:17 | `wordStudies[3].contextualMeaning` | [verifier: διὰ is parsed PREP, not genitive] | verbatim |
| Philippians 1:5 | `wordStudies[0].contextualMeaning` | [verifier: ἐπί is parsed PREP, not dative] | verbatim |
| 1 Corinthians 15:21 | `wordStudies[2].significance` | [verifier: διά is parsed PREP; PREP, not genitive] | verbatim |
| Matthew 11:22 | `wordStudies[8].contextualMeaning` | [verifier: ἐν is parsed PREP, not dative] | verbatim |
| Acts 9:9 | `wordStudies[3].significance` | [verifier: μή is parsed PRT-N (case nominative), not participle] | verbatim |
| Romans 10:19 | `wordStudies[1].significance` | [verifier: μή is parsed PRT-N (case nominative), not indicative] | verbatim |
| 1 Peter 3:13 | `wordStudies[4].contextualMeaning` | [verifier: ἐάν is parsed COND, not subjunctive] | verbatim |
| Galatians 5:18 | `wordStudies[0].contextualMeaning` | [verifier: εἰ is parsed COND, not indicative] | verbatim |
| Romans 9:33 | `wordStudies[9].contextualMeaning` | [verifier: πᾶς is parsed A-NSM (case nominative), not participle] | verbatim |
| Revelation 3:6 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSN (case nominative); T-DPF (case dative), not participle] | verbatim |
| Romans 12:21 | `wordStudies[4].contextualMeaning` | [verifier: ἐν is parsed PREP, not dative] | verbatim |
| Matthew 27:25 | `wordStudies[3].significance` | [verifier: ἐπί is parsed PREP; PREP, not accusative] | verbatim |
| John 12:45 | `wordStudies[2].contextualMeaning` | [verifier: ἐγώ is parsed P-1AS, not accusative] | verbatim |
| Mark 2:27 | `wordStudies[1].contextualMeaning` | [verifier: διά is parsed PREP; PREP, not accusative] | verbatim |
| Luke 18:16 | `wordStudies[3].significance` | [verifier: τοιούτων is parsed D-GPN, not genitive] | verbatim |
| Mark 4:14 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-ASM (case accusative), not present; ὁ is parsed T-NSM (case nominative); T-ASM (case accusative), not participle] | concatenation |
| 1 Corinthians 14:11 | `wordStudies[2].significance` | [verifier: μή is parsed PRT-N (case nominative), not subjunctive] | verbatim |
| 2 Corinthians 3:17 | `wordStudies[1].contextualMeaning` | [verifier: πνεῦμα is parsed N-NSN (case nominative); N-NSN (case nominative), not genitive] | verbatim |
| John 10:28 | `wordStudies[1].significance` | [verifier: ζωή is parsed N-ASF (case accusative), not present] | verbatim |
| John 15:23 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-ASM (case accusative), not participle] | verbatim |
| Luke 19:31 | `wordStudies[0].significance` | [verifier: ἐάν is parsed COND, not present; ἐάν is parsed COND, not subjunctive] | concatenation |
| Revelation 2:29 | `wordStudies[4].contextualMeaning` | [verifier: τί is parsed I-ASN, not accusative] | verbatim |
| 2 Timothy 4:9 | `wordStudies[3].contextualMeaning` | [verifier: μέ is parsed P-1AS, not accusative] | verbatim |
| John 6:47 | `wordStudies[2].significance` | [verifier: ζωή is parsed N-ASF (case accusative), not present] | verbatim |
| Romans 6:7 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-GSF (case genitive), not participle] | verbatim |
| Luke 20:43 | `wordStudies[1].contextualMeaning` | [verifier: ἄν is parsed PRT, not aorist; ἄν is parsed PRT, not subjunctive] | concatenation |
| 1 Thessalonians 5:19 | `wordStudies[1].significance` | [verifier: μή is parsed PRT-N (case nominative), not present] | verbatim |
| 1 Corinthians 13:10 | `wordStudies[1].significance` | [verifier: δέ is parsed CONJ, not present] | verbatim |
| 1 Corinthians 13:10 | `wordStudies[7].contextualMeaning` | [verifier: ἐκ is parsed PREP, not present] | verbatim |
| Luke 13:11 | `wordStudies[0].contextualMeaning` | [verifier: πνεῦμα is parsed N-ASN (case accusative), not genitive] | verbatim |
| 2 Corinthians 10:9 | `wordStudies[4].contextualMeaning` | [verifier: ἄν is parsed PRT, not infinitive] | verbatim |
| Romans 9:5 | `wordStudies[4].significance` | [verifier: θεός is parsed N-NSM-T (case nominative), not participle] | verbatim |
| Luke 11:23 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSM (case nominative), not participle] | verbatim |
| 1 Corinthians 1:12 | `wordStudies[3].contextualMeaning` | [verifier: εἰμί is parsed V-PAI-1S (tense present, voice active, mood indicative), not genitive] | verbatim |
| 1 Thessalonians 3:12 | `wordStudies[0].contextualMeaning` | [verifier: κύριος is parsed N-NSM-T (case nominative), not optative] | verbatim |
| Galatians 5:12 | `wordStudies[3].contextualMeaning` | [verifier: ὁ is parsed T-NPM (case nominative), not participle] | verbatim |
| John 14:11 | `wordStudies[5].contextualMeaning` | [verifier: διά is parsed PREP, not accusative] | verbatim |
| Luke 9:26 | `wordStudies[4].contextualMeaning` | [verifier: ἄν is parsed PRT, not subjunctive] | verbatim |
| Acts 2:35 | `wordStudies[1].contextualMeaning` | [verifier: ἄν is parsed PRT, not aorist; ἄν is parsed PRT, not subjunctive] | concatenation |
| Galatians 5:23 | `wordStudies[2].significance` | [verifier: κατά is parsed PREP, not genitive] | verbatim |
| Luke 21:18 | `wordStudies[7].contextualMeaning` | [verifier: μή is parsed PRT-N (case nominative), not aorist; μή is parsed PRT-N (case nominative), not subjunctive] | concatenation |
| Matthew 6:31 | `wordStudies[0].contextualMeaning` | [verifier: μή is parsed PRT-N (case nominative), not aorist; μή is parsed PRT-N (case nominative), not subjunctive] | concatenation |
| James 2:11 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| John 16:11 | `wordStudies[4].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-GSM (case genitive), not present] | verbatim |
| Luke 24:15 | `wordStudies[0].contextualMeaning` | [verifier: ἐγένετο is parsed V-2ADI-3S (tense aorist, voice middle, mood indicative), not infinitive] | verbatim |
| Luke 11:40 | `wordStudies[2].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-ASN (case accusative); T-ASN (case accusative), not participle] | verbatim |
| Hebrews 11:18 | `wordStudies[0].contextualMeaning` | [verifier: πρός is parsed PREP, not accusative] | verbatim |
| Matthew 7:10 | `wordStudies[2].contextualMeaning` | [verifier: ἐάν is parsed COND, not subjunctive] | verbatim |
| Matthew 2:5 | `wordStudies[4].contextualMeaning` | [verifier: διά is parsed PREP, not genitive] | verbatim |
| Revelation 3:22 | `wordStudies[0].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative); T-NSN (case nominative); T-DPF (case dative), not participle] | verbatim |
| John 9:26 | `wordStudies[4].contextualMeaning` | [verifier: τί is parsed I-ASN, not accusative] | verbatim |
| Galatians 1:4 | `wordStudies[3].contextualMeaning` | [verifier: αἰών is parsed N-GSM (case genitive), not present] | verbatim |
| Mark 5:28 | `wordStudies[2].contextualMeaning` | [verifier: ἐάν is parsed COND; CONJ + G1437=COND, not subjunctive] | verbatim |
| 2 Corinthians 5:21 | `wordStudies[5].contextualMeaning` | [verifier: ἐν is parsed PREP, not dative] | verbatim |
| Revelation 1:9 | `wordStudies[1].significance` | [verifier: θλῖψις is parsed N-DSF (case dative), not present] | verbatim |
| 1 Timothy 5:3 | `wordStudies[3].contextualMeaning` | [verifier: ὁ is parsed T-APF (case accusative), not participle] | verbatim |
| Luke 9:8 | `wordStudies[0].contextualMeaning` | [verifier: ὑπό is parsed PREP, not genitive] | verbatim |
| Romans 8:33 | `wordStudies[5].contextualMeaning` | [verifier: ὁ is parsed T-NSM (case nominative), not participle] | verbatim |
| Luke 19:41 | `wordStudies[3].contextualMeaning` | [verifier: ἐπί is parsed PREP, not accusative] | verbatim |
| Luke 10:5 | `wordStudies[3].contextualMeaning` | [verifier: ἄν is parsed PRT, not subjunctive] | verbatim |
