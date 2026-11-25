import { ERA_LABELS } from './eras'
import type { LibraryAuthor } from './catalog'

/**
 * One orientation line per author, shown under the heading on an author page.
 *
 * The corpus stores no biography. These lines are therefore built only from
 * what the database already holds — the author's dates, the era they are
 * shelved in, and the works on this shelf — plus widely established reference
 * facts about the person (bishop of X, reformer of Y). Where a work's
 * authorship is disputed (the Epistle of Barnabas, the Epistle to Diognetus),
 * the line says so rather than resolving it.
 *
 * An author the map has never seen is not hidden: `authorSummary` falls back to
 * a truthful line drawn from the shelf, so a concurrent corpus import gets a
 * page immediately rather than a 404 or an empty heading.
 */
export const AUTHOR_NOTES: Readonly<Record<string, string>> = {
  Anonymous:
    'The author is unnamed in the manuscripts; the library files the Cloud of Unknowing and the Theologia Germanica under this label.',
  'Anselm of Canterbury':
    'An eleventh-century monk of Bec and archbishop of Canterbury, read here in his three treatises on God, freedom and the atonement.',
  Athanasius:
    'A fourth-century bishop of Alexandria, read here in his On the Incarnation.',
  'Athenagoras of Athens':
    'A second-century Athenian philosopher and apologist, read here in his Plea for the Christians addressed to Marcus Aurelius.',
  'Augustine of Hippo':
    'Bishop of Hippo, represented here by seven works from the Confessions to the City of God.',
  Barnabas:
    'The apostolic-era figure to whom the Epistle of Barnabas is traditionally ascribed; its authorship is disputed.',
  'Basil the Great':
    'A fourth-century bishop of Caesarea and Cappadocian father, read here in On the Holy Spirit.',
  Bede:
    'An eighth-century monk of Jarrow, read here in his Ecclesiastical History of the English People.',
  'Bernard of Clairvaux':
    'A twelfth-century Cistercian abbot and preacher, read here in On Loving God.',
  'Blaise Pascal':
    'A seventeenth-century French mathematician and apologist, read here in the Pensées.',
  Boethius:
    'A sixth-century Roman philosopher and statesman, read here in The Consolation of Philosophy and his treatise on the Trinity.',
  'Clement of Rome':
    'A first-century bishop of Rome whose letter to the Corinthians is among the earliest Christian writings outside the New Testament.',
  'Cotton Mather':
    'A Boston minister and prolific author whose 1693 Wonders defended the Salem trials; read here as a primary source of the episode, not as a reliable report.',
  'Cyprian of Carthage':
    'A third-century bishop of Carthage, read here in his Epistles and Treatises.',
  'Cyril of Jerusalem':
    'A fourth-century bishop of Jerusalem, read here in the Catechetical Lectures he delivered to those preparing for baptism.',
  'Gregory the Great':
    'A sixth-century bishop of Rome and Doctor of the Church, read here in his Pastoral Rule and his Dialogues.',
  'Heinrich Kramer':
    'A fifteenth-century Dominican inquisitor, long credited with Jacob Sprenger as author of the Malleus Maleficarum, the manual behind two centuries of witch prosecutions.',
  'Irenaeus of Lyons':
    'A second-century bishop of Lyons, read here in his Against Heresies.',
  'Jeremy Taylor':
    'A seventeenth-century bishop and devotional writer, read here in Holy Living.',
  'John Bunyan':
    'A seventeenth-century English preacher and allegorist, read here in Grace Abounding and The Pilgrim’s Progress.',
  'John Calvin':
    'A sixteenth-century reformer of Geneva, read here in the Institutes and the Commentary on Romans.',
  'John Cassian':
    'A fifth-century monk of Marseille, read here in the Institutes and the Conferences, the books that carried desert monasticism to the Latin West.',
  'John Chrysostom':
    'A fourth-century preacher of Antioch and Constantinople, read here in his Homilies on John.',
  'John Henry Newman':
    'A nineteenth-century English theologian and cardinal, read here in his Apologia, essays and sermons.',
  'John Owen':
    'A seventeenth-century Puritan theologian, read here in The Death of Death in the Death of Christ.',
  'John Wesley':
    'An eighteenth-century founder of Methodism, read here in his Sermons on Several Occasions.',
  'Jonathan Edwards':
    'An eighteenth-century New England pastor and theologian, read here in his sermon “Sinners in the Hands of an Angry God.”',
  'Julian of Norwich':
    'A fourteenth-century English anchoress, read here in her Revelations of Divine Love.',
  'Justin Martyr':
    'A second-century Christian apologist, read here in his two Apologies and the Dialogue with Trypho.',
  'King James VI and I':
    'King of Scots from 1567 and of England and Ireland from 1603; wrote the Daemonologie in 1597 and commissioned the 1611 Bible that bears his name.',
  Lactantius:
    'A fourth-century Latin apologist and tutor at Constantine’s court, read here in The Divine Institutes.',
  'Martin Luther':
    'A sixteenth-century reformer of Wittenberg, read here in his Commentary on Galatians and Table Talk.',
  Mathetes:
    'The second-century author of the Epistle to Diognetus; “Mathetes” means “disciple” and is the work’s author label rather than a personal name.',
  Origen:
    'A third-century Alexandrian theologian, read here in On First Principles and Against Celsus.',
  'Pseudo-Clement of Rome':
    'The unknown fourth-century compiler of the Apostolic Constitutions, which the Edinburgh edition’s title page ascribed to Clement of Rome; that ascription is traditional, not the author’s own.',
  'Pseudo-Dionysius the Areopagite':
    'The sixth-century writer who took the name of Paul’s Athenian convert, read here in the Heavenly and Ecclesiastical Hierarchies; the attribution is traditional, not the author’s own.',
  'Richard Rolle':
    'A fourteenth-century English hermit and mystic, read here in The Fire of Love and The Mending of Life.',
  'Sulpitius Severus':
    'A fifth-century Aquitanian writer and disciple of St. Martin, read here in his Life of St. Martin and the Dialogues.',
  Tertullian:
    'A second-century Carthaginian apologist, read here in his Apology.',
  'Thomas Aquinas':
    'A thirteenth-century Dominican theologian, read here in the Summa Theologica and the Summa Contra Gentiles.',
  'Thomas à Kempis':
    'A fifteenth-century Augustinian canon, traditionally credited with The Imitation of Christ; its authorship is disputed.',
  'William Law':
    'An eighteenth-century English divine, read here in A Serious Call to a Devout and Holy Life.',
}

export function authorNote(author: string): string | null {
  return AUTHOR_NOTES[author] ?? null
}

/** The author's orientation line, or an honest fallback drawn from the shelf. */
export function authorSummary(author: LibraryAuthor): string {
  const known = authorNote(author.author)
  if (known) return known

  const shelf = author.eras.length
    ? author.eras.map((era) => ERA_LABELS[era]).join(' and ')
    : 'the library'
  const works = `${author.works} ${author.works === 1 ? 'work' : 'works'}`
  return `An author on the ${shelf} shelf, with ${works} and ${author.sections.toLocaleString()} readable ${
    author.sections === 1 ? 'section' : 'sections'
  } here.`
}

/** The longest meta description Google renders before it cuts the tail. */
const MAX_DESCRIPTION_CHARS = 165

/**
 * The author page's meta description.
 *
 * `authorSummary` is the page's own visible sentence, and for an author the
 * note map has never seen it already states the work and section counts. The
 * page used to append the counts again unconditionally, so Thomas à Kempis
 * read "…with 1 work and 115 readable sections here. 1 work, 115 readable
 * sections, with edition and source named…". The counts are stated once here:
 * in the fallback sentence when there is no note, and as their own clause when
 * there is one. The closing clause is dropped whole rather than cut.
 */
export function authorDescription(author: LibraryAuthor): string {
  const known = authorNote(author.author)
  if (!known) {
    const base = authorSummary(author)
    const full = `${base} Every page names its edition and source, and its translator where the edition states one.`
    return full.length <= MAX_DESCRIPTION_CHARS ? full : base
  }
  const counts = `${author.works} ${author.works === 1 ? 'work' : 'works'}, ${author.sections.toLocaleString()} readable ${
    author.sections === 1 ? 'section' : 'sections'
  }`
  const full = `${known} ${counts}, with the edition and source named on every page, and the translator where the edition states one.`
  if (full.length <= MAX_DESCRIPTION_CHARS) return full
  const counted = `${known} ${counts}.`
  // The closing clause goes first; the counts go next; the note itself is the
  // sentence that describes the person and is never cut.
  return counted.length <= MAX_DESCRIPTION_CHARS ? counted : known
}
