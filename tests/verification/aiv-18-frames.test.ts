/**
 * `aiv-18`: the frame classes the 2026-11-21 badge-honesty pass could close
 * without widening a token match.
 *
 * Each rule is a marker set or a structural test, and each one can only
 * *withhold* a claim. None is consulted by `verify.ts`, so no rule here can
 * turn a wrong written form into `supported`; the negative invariants in
 * `aiv-16-frames.test.ts` (ἀγαπάω ≠ ἀγάπῃ, λέγω ≠ λόγος, τελώνης ≠ τελώνιον,
 * τίθειται ≠ τέθειται, Ephesians 3:20's ἐκ) still run against the verifier.
 *
 * The classes:
 *
 *   - a `cf. <chapter>:<verse>,` marker in front of the word scopes it to the
 *     cited verse (1 Corinthians 11:31);
 *   - an etymology sentence that names a compound/hapax headword and then
 *     "combines"/"intensifying"/"intensive prefix" a component (Acts 5:29,
 *     1 Timothy 1:14, Romans 1:12 and 8:37, Acts 13:19);
 *   - a grammatical label ("comparative use of", "infinitive construct of",
 *     "Hiphil of") (Judges 8:2, Psalms 89:9, Numbers 17:7);
 *   - an explicit concept/theme label with an English gloss between the marker
 *     and the parenthetical form (1 Corinthians 7:5, Ephesians 4:10,
 *     John 1:22, John 5:39);
 *   - a status label ("status as a resident alien (גֵּר)") and a pun
 *     ("a pun on the name Onesimus (Ὀνήσιμος)") (Genesis 23:20,
 *     Philemon 1:11);
 *   - a term label written after the word ("κοινός … was a technical term")
 *     (Acts 10:15);
 *   - a standard-formula label ("salutation", "greeting", "conventional")
 *     (Colossians 1:2, Ephesians 1:2);
 *   - the neighbouring-verse scope already accepted, now reaching the second
 *     word of a list and "in later prophets" (Hebrews 10:20, Ezekiel 34:29).
 */
import { describe, expect, it } from 'vitest'

import { extractAivClaims } from '@/lib/verification/extract'
import type { Claim, Language } from '@/lib/verification/types'

function extract(insight: string, reference: string, language: Language, verseForms: string[]) {
  return extractAivClaims(
    { translation: '', insights: [insight], wordStudies: [] },
    { reference, language, verseForms, promptLexicalLimit: 8 },
  )
}

function formsOf(claims: Claim[]): string[] {
  return claims.map((claim) => (claim as Extract<Claim, { kind: 'lexical' }>).form ?? '')
}

function lexicalOf(
  insight: string,
  reference: string,
  verseForms: string[],
  language: Language = 'greek',
): string[] {
  return formsOf(extract(insight, reference, language, verseForms).claims.filter((claim) => claim.kind === 'lexical'))
}

describe('aiv-18 — a cf. citation scopes the word to the cited verse', () => {
  it('withholds the two cited forms in 1 Corinthians 11:31', () => {
    expect(
      lexicalOf(
        "Paul is calling for self-examination (cf. 11:28, δοκιμαζέτω) within the context of the Lord's Supper.",
        '1 Corinthians 11:31',
        ['διεκρίνομεν'],
      ),
    ).toEqual([])
    expect(
      lexicalOf(
        'The passive ἐκρινόμεθα likely refers to the disciplinary judgment of God (cf. 11:32, παιδευόμεθα), not merely human judgment.',
        '1 Corinthians 11:31',
        ['διεκρίνομεν'],
      ),
    ).toEqual(['ἐκρινόμεθα'])
  })

  it('keeps a word when "cf." is in another clause or has no verse', () => {
    expect(
      lexicalOf('The word δοκιμαζέτω appears here. The parallel is in 11:28.', '1 Corinthians 11:31', ['διεκρίνομεν']),
    ).toEqual(['δοκιμαζέτω'])
    expect(
      lexicalOf('The word is δοκιμαζέτω (cf. the same verb elsewhere).', '1 Corinthians 11:31', ['διεκρίνομεν']),
    ).toEqual(['δοκιμαζέτω'])
  })
})

describe('aiv-18 — etymology components in a compound/hapax sentence', () => {
  it('withholds the components of πειθαρχεῖν', () => {
    expect(
      lexicalOf(
        'The verb πειθαρχεῖν (peitharchein) combines persuasion (πείθω) with rule/authority (ἄρχω), conveying reasoned submission.',
        'Acts 5:29',
        ['πειθαρχεῖν'],
      ),
    ).toEqual(['πειθαρχεῖν'])
  })

  it('withholds both components of ὑπερεπλεόνασεν', () => {
    expect(
      lexicalOf(
        'The verb ὑπερεπλεόνασεν (hyperepleonasen) is a hapax legomenon in the NT, intensifying πλεονάζω with ὑπέρ to convey superabundant grace.',
        '1 Timothy 1:14',
        ['ὑπερεπλεόνασεν'],
      ),
    ).toEqual(['ὑπερεπλεόνασεν'])
  })

  it('withholds a three-part component list', () => {
    expect(
      lexicalOf(
        "The compound verb κατεκληρονόμησεν (from κατακληροδοτέω) combines 'down' (κατά) with 'lot' (κλῆρος) and 'give' (δίδωμι), highlighting the allotment.",
        'Acts 13:19',
        ['κατεκληρονόμησεν'],
      ),
    ).toEqual(['κατεκληρονόμησεν'])
  })

  it('does not treat a plain "combines" as a component marker', () => {
    expect(
      lexicalOf(
        'The passage combines δικαιοσύνη and εἰρήνη as two fruits of the Spirit.',
        'Romans 14:17',
        ['δικαιοσύνη', 'εἰρήνη'],
      ),
    ).toEqual(['δικαιοσύνη', 'εἰρήνη'])
  })

  it('does not suppress a word merely because a compound is named', () => {
    expect(
      lexicalOf(
        'The compound verb καταλύω is used with δικαιοσύνη in this sentence.',
        'Matthew 5:17',
        ['καταλῦσαι', 'δικαιοσύνη'],
      ),
    ).toContain('δικαιοσύνη')
  })

  it('keeps the hapax headword while withholding its prefix (Matthew 26:74)', () => {
    const forms = lexicalOf(
      'The verb καταθεματίζω (katathematizō) is a hapax legomenon; its intensive prefix κατά strengthens the cursing.',
      'Matthew 26:74',
      ['καταναθεματίζειν'],
    )
    expect(forms).toContain('καταθεματίζω')
    expect(forms).not.toContain('κατά')
  })
})

describe('aiv-18 — grammatical labels', () => {
  it('withholds a comparative preposition named as such', () => {
    expect(
      lexicalOf(
        "The Hebrew word order places 'good' in the emphatic position, and the comparative use of מִן ('than') creates an aphorism.",
        'Judges 8:2',
        ['מִדְּבַשׁ'],
        'hebrew',
      ),
    ).not.toContain('מִן')
  })

  it('withholds an infinitive construct named as such', () => {
    expect(
      lexicalOf(
        "The phrase 'when its waves rise' uses the infinitive construct of נָשָׂא (to lift up).",
        'Psalms 89:9',
        ['בְּשׂוּם'],
        'hebrew',
      ),
    ).not.toContain('נָשָׂא')
  })

  it('withholds a binyan label', () => {
    expect(
      lexicalOf(
        "The verb וַיַּנַּח (Hiphil of נוּחַ) means 'caused to rest/set down'.",
        'Numbers 17:7',
        ['וַיַּנַּח'],
        'hebrew',
      ),
    ).not.toContain('נוּחַ')
  })

  it('keeps a bare "use of" without the grammatical category', () => {
    expect(
      lexicalOf('The use of מִן in this clause marks separation.', 'Judges 8:2', ['מִדְּבַשׁ'], 'hebrew'),
    ).toContain('מִן')
  })
})

describe('aiv-18 — concept and theme labels with a gloss', () => {
  it('withholds an "ideal of <gloss> (<form>)" label', () => {
    expect(
      lexicalOf(
        'The phrase reflects the Hellenistic civic ideal of concord (συμφωνία) and mutual agreement.',
        '1 Corinthians 7:5',
        ['συμφώνου'],
      ),
    ).toEqual([])
  })

  it('withholds a "theme of <gloss> (<form>)" label', () => {
    expect(
      lexicalOf(
        "The purpose clause points to the cosmic scope of Christ's work, echoing the theme of divine fullness (πλήρωμα) in Ephesians.",
        'Ephesians 4:10',
        ['πληρώσῃ'],
      ),
    ).toEqual([])
    expect(
      lexicalOf(
        'The question anticipates the Johannine theme of testimony (μαρτυρία) that runs through the Gospel.',
        'John 1:22',
        ['λέγεις'],
      ),
    ).toEqual([])
  })

  it('keeps a bare apposition that names the verse’s word', () => {
    expect(
      lexicalOf(
        'In the Greco-Roman world, the household (οἶκος) was the fundamental social and economic unit.',
        '1 Timothy 5:8',
        ['οἴκου'],
      ),
    ).toContain('οἶκος')
  })
})

describe('aiv-18 — standard-formula labels', () => {
  it('withholds the Greek salutation in Colossians 1:2', () => {
    expect(
      lexicalOf(
        "The greeting 'grace and peace' fuses the Greek epistolary salutation (χαίρειν) with the Hebrew shalom blessing.",
        'Colossians 1:2',
        ['χάρις'],
      ),
    ).toEqual([])
  })

  it('withholds the conventional greeting in Ephesians 1:2', () => {
    expect(
      lexicalOf(
        "Paul transforms the conventional χαίρειν ('greetings') into χάρις ('grace'), a wordplay.",
        'Ephesians 1:2',
        ['χάρις'],
      ),
    ).toEqual(['χάρις'])
  })
})

describe('aiv-18 — neighbouring-verse scope reaches a list and later books', () => {
  it('withholds the second word of a previous-verse list', () => {
    expect(
      lexicalOf(
        "The verse uses a relative clause (ἣν) connecting to the previous verse's 'confidence' (παρρησίαν) and 'entering' (εἴσοδον).",
        'Hebrews 10:20',
        ['ὁδόν'],
      ),
    ).toEqual(['ἣν'])
  })

  it('withholds a word attributed to later prophets', () => {
    expect(
      lexicalOf(
        "The 'plantation' may also allude to the messianic 'Branch' (צֶמַח) imagery in later prophets.",
        'Ezekiel 34:29',
        ['מַטָּע'],
        'hebrew',
      ),
    ).not.toContain('צֶמַח')
  })

  it('withholds a word attributed to the earlier narrative', () => {
    expect(
      lexicalOf(
        'The single voice (φωνὴ μία) contrasts with the earlier confusion (σύγχυσις) in the theater.',
        'Acts 19:34',
        ['φωνὴ', 'μία'],
      ),
    ).not.toContain('σύγχυσις')
  })
})

describe('aiv-18 — a pun names an idea, a status names a condition', () => {
  it('withholds the name that carries the pun', () => {
    expect(
      lexicalOf(
        "The wordplay between ἄχρηστος and εὔχρηστος is almost certainly a pun on the name Onesimus (Ὀνήσιμος), which means 'useful'.",
        'Philemon 1:11',
        ['ἄχρηστον', 'εὔχρηστον'],
      ),
    ).not.toContain('Ὀνήσιμος')
  })

  it('keeps the words the verse actually spells', () => {
    expect(
      lexicalOf(
        "The wordplay between ἄχρηστος and εὔχρηστος is almost certainly a pun on the name Onesimus (Ὀνήσιμος), which means 'useful'.",
        'Philemon 1:11',
        ['ἄχρηστον', 'εὔχρηστον'],
      ),
    ).toEqual(['ἄχρηστος', 'εὔχρηστος'])
  })

  it('withholds a status label', () => {
    expect(
      lexicalOf(
        "Abraham's purchase underscores his status as a resident alien (גֵּר) who nonetheless secures a permanent family tomb.",
        'Genesis 23:20',
        ['הַשָּׂדֶה'],
        'hebrew',
      ),
    ).not.toContain('גֵּר')
  })

  it('does not treat a bare "status" as a frame', () => {
    expect(
      lexicalOf('The status of the field (הַשָּׂדֶה) changes here.', 'Genesis 23:20', ['הַשָּׂדֶה'], 'hebrew'),
    ).toContain('הַשָּׂדֶה')
  })

  it('withholds an explicit "was a technical term" label', () => {
    expect(
      lexicalOf(
        "The term κοινός ('common') was a technical term for what was profane, and the verb κοινόω applies it to the vision.",
        'Acts 10:15',
        ['κοινόω'],
      ),
    ).toEqual(['κοινόω'])
  })
})
