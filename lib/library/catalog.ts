import { ERA_ORDER, type Era } from '@/lib/library/eras'
import { slugify } from '@/lib/library/paths'

/**
 * Presentation metadata for the historical library.
 *
 * The database remains the source of truth for which works exist, how long
 * they are and what their dates are. This module adds only the thing a shelf
 * needs and a table cannot supply: a one-line reason to read each work, keyed
 * by the same `(author, title)` pair the reader uses.
 *
 * A work the catalogue has not seen yet is not hidden. `workBlurb` falls back
 * to a truthful generic line, so a concurrent corpus import appears on the
 * shelf immediately rather than after someone remembers to edit this file.
 */

/** The fields the shelf needs. `WorkSummary` is structurally assignable. */
export interface LibraryWork {
  author: string
  title: string
  authorSlug: string
  workSlug: string
  era: string
  century: number
  authorDates: string | null
  sections: number
}

export interface LibraryAuthor {
  author: string
  authorSlug: string
  authorDates: string | null
  eras: Era[]
  works: number
  sections: number
}

type CatalogEntry = {
  author: string
  title: string
  blurb: string
  featured?: boolean
  /**
   * True when the work was composed in English. Its `translator` is empty
   * because there is no translator to name, not because the edition is silent:
   * the reader presents these works as original English rather than as a
   * missing-translator sentinel. A work is a translation only when this is
   * absent; the flag is a property of the work, never inferred from an author.
   */
  originalEnglish?: boolean
}

export const CATALOG: readonly CatalogEntry[] = [
  {
    author: 'Athanasius',
    title: 'On the Incarnation',
    blurb:
      'The fourth-century defence of why God became man — short, muscular, and still the place to begin.',
    featured: true,
  },
  {
    author: 'Athanasius',
    title: 'Life of Antony',
    blurb:
      'Athanasius’s account of the desert father who sold his inheritance, outlasted the demons, and made the wilderness a city.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'City of God',
    blurb:
      'Rome has fallen, and Augustine reads all of history as the contest of two loves.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'Confessions',
    blurb:
      'The first spiritual autobiography: a restless life turned to God, told with a psychologist’s honesty.',
    featured: true,
  },
  {
    author: 'Augustine of Hippo',
    title: 'Enchiridion',
    blurb:
      'A short handbook on faith, hope and love — Augustine’s own summary of the Christian life.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'On Christian Doctrine',
    blurb:
      'The first great theory of biblical interpretation and Christian preaching: how to read Scripture, and how to say it.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'On the Trinity',
    blurb:
      'His masterpiece and longest work: fifteen books on the mystery that shapes every other doctrine.',
    featured: true,
  },
  {
    author: 'John Chrysostom',
    title: 'Homilies on John',
    blurb:
      'The greatest preacher of the patristic age reading the Fourth Gospel, line by line, to a congregation.',
  },
  {
    author: 'Anselm of Canterbury',
    title: 'Proslogion',
    blurb:
      'The prayer that produced the ontological argument — “faith seeking understanding” at its most concentrated.',
    featured: true,
  },
  {
    author: 'Thomas Aquinas',
    title: 'Summa Contra Gentiles',
    blurb:
      'Aquinas arguing the faith with those who do not share it: reason, creation, and the God whom all may know.',
  },
  {
    author: 'Thomas Aquinas',
    title: 'Summa Theologica',
    blurb:
      'The medieval summa: everything from the existence of God to the sacraments, in questions, objections and replies.',
  },
  {
    author: 'John Bunyan',
    title: 'Grace Abounding',
    originalEnglish: true,
    blurb:
      'The tinker-preacher’s own account of despair and mercy — the spiritual autobiography behind Pilgrim’s Progress.',
  },
  {
    author: 'John Bunyan',
    title: 'The Pilgrim\u2019s Progress',
    originalEnglish: true,
    blurb:
      'The most widely read Protestant allegory in English: the Christian life as a journey, in images that will not leave you.',
  },
  {
    author: 'Jonathan Edwards',
    title: 'Sinners in the Hands of an Angry God',
    originalEnglish: true,
    blurb:
      'The sermon that became a byword — read it and meet a preacher of God’s sovereignty, not a caricature.',
  },
  {
    author: 'John Calvin',
    title: 'Commentary on Romans',
    blurb:
      'The reformer’s exegesis at its clearest: the letter that shaped the Reformation, read verse by verse.',
  },
  {
    author: 'John Calvin',
    title: 'Institutes of the Christian Religion',
    blurb:
      'The systematic statement of Reformed theology, ordered around the knowledge of God the Creator and Redeemer.',
  },
  {
    author: 'Martin Luther',
    title: 'Commentary on Galatians',
    blurb:
      'Luther on justification by faith, in the commentary he said he had written on his own behalf.',
  },
  {
    author: 'Martin Luther',
    title: 'Table Talk',
    blurb:
      'Luther unbuttoned: the table conversation preserved by his students, by turns profound, earthy and quotable.',
  },
  {
    author: 'Anselm of Canterbury',
    title: 'Cur Deus Homo',
    blurb:
      'Why God became man: Anselm’s dialogue on necessity, satisfaction and the atonement.',
  },
  {
    author: 'Anselm of Canterbury',
    title: 'Monologium',
    blurb: 'Anselm’s meditation on the being of God, reasoning from creation to its source.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'Homilies on the First Epistle of John',
    blurb:
      'Augustine preaching through 1 John, where love of God and love of neighbour are one command.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'Tractates on the Gospel of John',
    blurb:
      'Augustine’s verse-by-verse sermons on the Fourth Gospel, from the Word made flesh to the resurrection.',
  },
  {
    author: 'Barnabas',
    title: 'The Epistle of Barnabas',
    blurb:
      'An early Christian letter reading the Old Testament as a figure of Christ and the church.',
  },
  {
    author: 'Basil the Great',
    title: 'On the Holy Spirit',
    blurb:
      'Basil’s defence of the divinity of the Spirit, and of the church’s worship of Father, Son and Spirit.',
  },
  {
    author: 'Bernard of Clairvaux',
    title: 'On Loving God',
    blurb:
      'Bernard’s short treatise on why and how we are to love God, and the degrees by which love grows.',
  },
  {
    author: 'Boethius',
    title: 'The Consolation of Philosophy',
    blurb:
      'Philosophy visits a condemned Roman and answers his grief with providence, fortune and the highest good.',
  },
  {
    author: 'Boethius',
    title: 'The Trinity is One God Not Three Gods',
    blurb:
      'A short Latin treatise on the unity of God and the meaning of person and substance in the Trinity.',
  },
  {
    author: 'Clement of Rome',
    title: 'The First Epistle of Clement to the Corinthians',
    blurb:
      'The church of Rome writes to Corinth on order, humility and the resurrection — an early witness to the apostolic tradition.',
  },
  {
    author: 'Gregory the Great',
    title: 'Pastoral Rule',
    blurb:
      'Gregory’s guide to the care of souls: who should be a pastor, how to live, and how to teach each kind of person.',
  },
  {
    author: 'Gregory the Great',
    title: 'Dialogues',
    blurb:
      'The Latin West’s great book of the miraculous: the Italian fathers and Saint Benedict, and, in Book IV, the patristic case for what becomes of the soul at death.',
  },
  {
    author: 'Irenaeus of Lyons',
    title: 'Against Heresies',
    blurb:
      'Irenaeus’s five-book refutation of Gnostic teaching, and the earliest large-scale account of the church’s rule of faith.',
  },
  {
    author: 'Justin Martyr',
    title: 'The First Apology',
    blurb:
      'Justin’s defence of Christians to the emperor: their worship, their morals, and the charges against them.',
  },
  {
    author: 'Justin Martyr',
    title: 'The Second Apology',
    blurb: 'Justin’s shorter defence of the faith, written at Rome and addressed to the senate.',
  },
  {
    author: 'Justin Martyr',
    title: 'Dialogue with Trypho',
    blurb:
      'A two-day dialogue with a Jewish teacher, arguing the Old Testament’s hope from the law and the prophets to Christ.',
  },
  {
    author: 'Mathetes',
    title: 'The Epistle of Mathetes to Diognetus',
    blurb:
      'An early defence of the Christian life addressed to a pagan enquirer: why the church is in the world but not of it.',
  },
  {
    author: 'John Henry Newman',
    title: 'Apologia pro Vita Sua',
    originalEnglish: true,
    blurb:
      'Newman’s own account of his religious development and his move from the Church of England to Rome.',
  },
  {
    author: 'John Henry Newman',
    title: 'An Essay on the Development of Christian Doctrine',
    originalEnglish: true,
    blurb:
      'Newman’s argument that Christian doctrine grows and is clarified in history without becoming another faith.',
  },
  {
    author: 'John Henry Newman',
    title: 'An Essay in Aid of a Grammar of Assent',
    originalEnglish: true,
    blurb:
      'Newman’s account of how we come to believe — not by formal proof alone, but by the convergence of evidence and conscience.',
  },
  {
    author: 'John Henry Newman',
    title: 'The Idea of a University',
    originalEnglish: true,
    blurb:
      'Nine discourses and ten lectures on what a university is for, and what a liberal education is.',
  },
  {
    author: 'John Henry Newman',
    title: 'Parochial and Plain Sermons, Vol. VII',
    originalEnglish: true,
    blurb:
      'Eighteen sermons from Newman’s Anglican ministry, on faith, repentance and the life of the church.',
  },
  {
    author: 'John Henry Newman',
    title: 'Parochial and Plain Sermons, Vol. VIII',
    originalEnglish: true,
    blurb:
      'Eighteen more sermons from the same series, on worship, obedience and the hope of heaven.',
  },
  {
    author: 'Bede',
    title: "Bede's Ecclesiastical History of England",
    blurb:
      'The Venerable Bede’s five-book history of the English church, in A. M. Sellar’s 1907 translation.',
  },
  {
    author: 'Anonymous',
    title: 'The Cloud of Unknowing',
    originalEnglish: true,
    blurb:
      'The fourteenth-century guide to contemplative prayer, in seventy-five chapters, edited by Evelyn Underhill.',
  },
  {
    author: 'Julian of Norwich',
    title: 'Revelations of Divine Love',
    originalEnglish: true,
    blurb:
      'The anchorite’s sixteen shewings of divine love, in eighty-six chapters, in Grace Warrack’s 1901 edition.',
  },
  {
    author: 'Richard Rolle',
    title: 'The Fire of Love',
    blurb:
      'The fourteenth-century hermit’s ardent account of the love of God, in Richard Misyn’s 1435 English translation.',
  },
  {
    author: 'Richard Rolle',
    title: 'The Mending of Life',
    blurb:
      'Rolle’s twelve-chapter guide to conversion, penance and contemplation, in Richard Misyn’s 1434 English translation.',
  },
  {
    author: 'Augustine of Hippo',
    title: 'Soliloquies',
    blurb:
      'Augustine’s earliest Christian work: two books of prayer and reasoning about the soul, truth and immortality.',
  },
  {
    author: 'Tertullian',
    title: 'Apology',
    blurb:
      'Tertullian’s defence of the Christians before the Roman authorities, in fifty chapters of urgent, combative Latin prose.',
  },
  {
    author: 'Cyprian of Carthage',
    title: 'The Epistles of Cyprian',
    blurb:
      'The letters of the third-century bishop of Carthage, written under persecution and in the baptismal controversy.',
  },
  {
    author: 'Cyprian of Carthage',
    title: 'The Treatises of Cyprian',
    blurb:
      'Cyprian’s short treatises on almsgiving, the lapsed, the Lord’s Prayer and martyrdom.',
  },
  {
    author: 'John Owen',
    title: 'The Death of Death in the Death of Christ',
    originalEnglish: true,
    blurb:
      'The Puritan case for definite atonement, argued from Scripture and the covenant in four books.',
  },
  {
    author: 'Jonathan Edwards',
    title: 'Freedom of the Will',
    originalEnglish: true,
    blurb:
      'Edwards’ philosophical defence of moral necessity against the Arminian notion of a self-determining will.',
  },
  {
    author: 'Blaise Pascal',
    title: 'Pensées',
    blurb:
      'Pascal’s fragments on reason, the wager and the hidden God, printed in the numbered order the reader can follow.',
  },
  {
    author: 'Jeremy Taylor',
    title: 'Holy Living',
    originalEnglish: true,
    blurb:
      'The seventeenth-century devotional manual on the means of virtue and the remedies against vice, with prayers for every occasion.',
  },
  {
    author: 'William Law',
    title: 'A Serious Call to a Devout and Holy Life',
    originalEnglish: true,
    blurb:
      'Law’s plain, unsettling argument that devotion must order the whole of ordinary life, not only its prayers.',
  },
  {
    author: 'Origen',
    title: 'Against Celsus',
    blurb:
      'Origen’s answer to the pagan critic Celsus, in eight books, chapter by chapter, in the 1869 T. & T. Clark translation.',
  },
  {
    author: 'Origen',
    title: 'On First Principles',
    blurb:
      'Origen’s four books on first principles, with the work’s own preface and Rufinus’ preface to Book III.',
  },
  {
    author: 'Athanasius',
    title: 'Four Discourses Against the Arians',
    blurb:
      'Athanasius against the Arians in four discourses, in Newman’s translation as revised by Archibald Robertson.',
  },
  {
    author: 'John Calvin',
    title: 'Commentary on the Gospel According to John',
    blurb:
      'Calvin on the Fourth Gospel in William Pringle’s translation, with the translator’s 1847 preface and the printed chapter arguments.',
  },
  {
    author: 'John Calvin',
    title: 'Commentary on Genesis',
    blurb:
      'Calvin’s commentary on Genesis in John King’s translation, in fifty chapters from the creation onward.',
  },
  {
    author: 'John Calvin',
    title: 'Commentary on the Book of Psalms',
    blurb:
      'Calvin’s commentary on all 150 psalms in James Anderson’s translation, in five volumes with their own openings.',
  },
  {
    author: 'John Chrysostom',
    title: 'Homilies on Hebrews',
    blurb:
      'Chrysostom’s thirty-four homilies on Hebrews in Frederic Gardiner’s translation, with the edition’s preface.',
  },
  {
    author: 'Jonathan Edwards',
    title: 'Religious Affections',
    originalEnglish: true,
    blurb:
      'Edwards’ treatise on religious affections in three parts, from the nature of the affections to Christian practice.',
  },
  {
    author: 'Thomas à Kempis',
    title: 'The Imitation of Christ',
    blurb:
      'The four books of the Imitation in William Benham’s translation, with the edition’s title page and its own chapter titles.',
  },
  {
    author: 'Anonymous',
    title: 'Theologia Germanica',
    blurb:
      'The German mystical treatise in Susanna Winkworth’s translation, in fifty-four chapters, with the edition’s own chapter titles.',
  },
  {
    author: 'John Wesley',
    title: 'Sermons on Several Occasions',
    originalEnglish: true,
    blurb:
      'The standard sermons of Methodism, in five printed series, from “Salvation by Faith” to the last discourses.',
  },
  // Pseudo-Dionysius (6th c.), the Parker translation (1897/1899): two treatises
  // of one CCEL volume, imported 2026-11-24.
  {
    author: 'Pseudo-Dionysius the Areopagite',
    title: 'The Heavenly Hierarchy',
    blurb:
      'The nine angelic orders and the images Scripture uses for them, in John Parker’s 1897 translation of the Dionysian corpus.',
  },
  {
    author: 'Pseudo-Dionysius the Areopagite',
    title: 'The Ecclesiastical Hierarchy',
    blurb:
      'The sixth-century mystical theology of the church’s liturgy and orders — baptism, eucharist, ordination — in John Parker’s translation.',
  },
  // Cassian, Lactantius, Athenagoras and Cyril (2026-11-25): five works sliced
  // out of four patristic volumes.
  {
    author: 'John Cassian',
    title: 'The Institutes',
    blurb:
      'Cassian’s twelve books on the monastic life and the eight principal faults, in Gibson’s translation for the Nicene and Post-Nicene Fathers.',
  },
  {
    author: 'John Cassian',
    title: 'The Conferences',
    blurb:
      'Cassian’s twenty-four conferences with the desert fathers, from Abbot Moses on the goal of the monk to Abbot Abraham on mortification.',
  },
  {
    author: 'Lactantius',
    title: 'The Divine Institutes',
    blurb:
      'Lactantius’ seven books of Christian apology and instruction, from the false worship of the gods to the blessed life, in Fletcher’s translation.',
  },
  {
    author: 'Athenagoras of Athens',
    title: 'A Plea for the Christians',
    blurb:
      'Athenagoras’ second-century defence of the Christians before Marcus Aurelius, answering the charges of atheism, cannibalism and incest.',
  },
  {
    author: 'Cyril of Jerusalem',
    title: 'The Catechetical Lectures',
    blurb:
      'Cyril’s procatechesis and twenty-three lectures to the catechumens of Jerusalem, on faith, baptism and the eucharist, in Gifford’s revised translation.',
  },
  // The Apostolic Constitutions and Sulpitius Severus (2026-11-25): one work
  // from ANF07 and two from NPNF2-11, each sliced from a multi-author volume.
  {
    author: 'Pseudo-Clement of Rome',
    title: 'The Apostolic Constitutions',
    blurb:
      'The fourth-century church order in eight books — bishops, baptism, the eucharist and the liturgy — in Whiston’s translation as Donaldson revised it.',
  },
  {
    author: 'Sulpitius Severus',
    title: 'The Life of St. Martin',
    blurb:
      'Severus’ life of the soldier-bishop of Tours, in twenty-seven chapters and a preface to Desiderius, in Alexander Roberts’ translation.',
  },
  {
    author: 'Sulpitius Severus',
    title: 'Dialogues of Sulpitius Severus',
    blurb:
      'Three dialogues with Gallus on the monks of the East, the virtues of Martin and the miracles of Egyptian hermits, in Roberts’ translation.',
  },
  {
    author: 'King James VI and I',
    title: 'Daemonologie',
    blurb:
      'King James VI’s 1597 dialogue on witchcraft and demons — three books of Reformed demonology, printed as a historical primary source, not as doctrine.',
    originalEnglish: true,
  },
  {
    author: 'Cotton Mather',
    title: 'The Wonders of the Invisible World',
    blurb:
      'Cotton Mather’s 1693 account of the Salem trials, printed here as a historical primary source, not as a trustworthy record or a verdict on the accused.',
    originalEnglish: true,
  },
  {
    author: 'Heinrich Kramer',
    title: 'Malleus Maleficarum',
    blurb:
      'The 1480s inquisitors’ manual in Summers’s 1928 translation: a document of its period, printed to study its misogyny and procedure, not as doctrine or devotion.',
  },
] as const

/**
 * The map is keyed by the pair's reader slugs, not by the display strings: the
 * corpus stores `The Pilgrim's Progress` with a straight apostrophe while the
 * catalogue prints a typographic one, and that is the same work.
 */
const BLURBS = new Map(
  CATALOG.map((entry) => [
    `${slugify(entry.author)}\u001f${slugify(entry.title)}`,
    entry.blurb,
  ]),
)

/**
 * Works whose original language is English, keyed by reader slug rather than by
 * the exact display string: the corpus stores `The Pilgrim's Progress` with a
 * straight apostrophe while the catalogue prints a typographic one, and that is
 * the same work. A missing translator on these works means "there is no
 * translator", not "the edition withheld one".
 */
const ENGLISH_ORIGINALS = new Set(
  CATALOG.filter((entry) => entry.originalEnglish).map(
    (entry) => `${slugify(entry.author)}\u001f${slugify(entry.title)}`,
  ),
)

export function catalogKey(author: string, title: string): string {
  return `${author}\u001f${title}`
}

/** True when the work was composed in English and therefore has no translator. */
export function isOriginalEnglish(author: string, title: string): boolean {
  return ENGLISH_ORIGINALS.has(`${slugify(author)}\u001f${slugify(title)}`)
}

/**
 * A work's one-line reason to read it. Unknown works get an honest generic
 * line: the shelf should never render a gap because the catalogue lagged a
 * corpus import.
 */
export function workBlurb(author: string, title: string): string {
  return (
    BLURBS.get(`${slugify(author)}\u001f${slugify(title)}`) ??
    'A public-domain edition, read with its edition and source named, and its translator where the edition states one.'
  )
}

/** The works the home page puts on its shelf, in reading order. */
export const FEATURED = CATALOG.filter((entry) => entry.featured).map((entry) => ({
  author: entry.author,
  title: entry.title,
  authorSlug: slugify(entry.author),
  workSlug: slugify(entry.title),
  blurb: entry.blurb,
}))

/** Group works in era order, preserving the reader's author/title order within a shelf. */
export function groupWorksByEra<T extends { era: string }>(works: readonly T[]): Array<{
  era: Era
  works: T[]
}> {
  return ERA_ORDER.map((era) => ({
    era,
    works: works.filter((work) => work.era === era),
  })).filter((group) => group.works.length > 0)
}

/** One row per author, with their work and section totals. */
export function authorsFromWorks(works: readonly LibraryWork[]): LibraryAuthor[] {
  const bySlug = new Map<string, LibraryAuthor>()

  for (const work of works) {
    const existing = bySlug.get(work.authorSlug)
    if (existing) {
      existing.works += 1
      existing.sections += work.sections
      if (isEraString(work.era) && !existing.eras.includes(work.era)) existing.eras.push(work.era)
      continue
    }
    bySlug.set(work.authorSlug, {
      author: work.author,
      authorSlug: work.authorSlug,
      authorDates: work.authorDates,
      eras: isEraString(work.era) ? [work.era] : [],
      works: 1,
      sections: work.sections,
    })
  }

  return [...bySlug.values()].sort((a, b) => a.author.localeCompare(b.author))
}

function isEraString(value: string): value is Era {
  return (ERA_ORDER as readonly string[]).includes(value)
}

/** "4th", "11th", "18th" — a century reads as an ordinal on a shelf. */
export function ordinal(value: number): string {
  const mod100 = value % 100
  if (mod100 >= 11 && mod100 <= 13) return `${value}th`
  switch (value % 10) {
    case 1:
      return `${value}st`
    case 2:
      return `${value}nd`
    case 3:
      return `${value}rd`
    default:
      return `${value}th`
  }
}
