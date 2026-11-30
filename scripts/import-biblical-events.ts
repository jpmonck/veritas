/**
 * Seed `public.biblical_events` for the geography map's Events layer.
 *
 * WHY THIS SCRIPT EXISTS
 *
 * `scripts/import-comprehensive-biblical-data.ts` already carried 22 events,
 * but it never inserted them. Its 2025-11-05 run stopped after the 44th place
 * ("Philadelphia") and before the array's four "Major Regions" entries, so the
 * events loop that follows was never reached. Even a completed run would not
 * have rendered: that loop inserted each event without coordinates and wrote
 * the coordinate UPDATEs to `scripts/update-event-coordinates.sql` for manual
 * execution — a file that has never existed in the repo. The API route drops
 * rows whose coordinates are NULL, so the layer would still have drawn nothing.
 *
 * This script is the single reproducible seeding path. It is idempotent:
 * `event_name` carries a UNIQUE constraint, so every run upserts the same rows.
 *
 * COORDINATE CONVENTION
 *
 * The column is the built-in Postgres `point`, not PostGIS geometry, and
 * PostgREST returns it as the string "(x,y)". x is longitude and y is latitude
 * because the repo's importers write `point(lng, lat)` — `biblical_places`
 * stores Jericho as "(35.4437,31.8707)". For an event whose site is an existing
 * place, this script copies that place's point string verbatim, so the Places
 * and Events layers cannot disagree. There is no independent "eyeballed" pair
 * for those rows.
 *
 * Run: npx tsx scripts/import-biblical-events.ts
 */

import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'
import { dbPoint, parseDbPoint } from '../lib/geo/point'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing NEXT_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY')
}

const supabase = createClient(supabaseUrl, supabaseKey)

const PERIODS = [
  'patriarchal',
  'exodus',
  'judges',
  'united_kingdom',
  'divided_kingdom',
  'exile',
  'post_exilic',
  'intertestamental',
  'nt',
] as const

type BiblicalPeriod = (typeof PERIODS)[number]

type BookReference = { book: string; chapter: number; verse: number | null }

/**
 * A site is either the name of one of the 59 `biblical_places` rows (its
 * coordinates are copied exactly) or a longitude/latitude pair for a site the
 * places table does not carry. There is deliberately no way to give both.
 */
type Site = { place: string } | { lat: number; lng: number }

interface CuratedEvent {
  event_name: string
  description: string
  event_type: string
  biblical_period: BiblicalPeriod
  approximate_year: number
  year_range_start?: number
  year_range_end?: number
  site: Site
  participants: string[]
  book_references: BookReference[]
}

function ref(book: string, chapter: number, verse: number | null = null): BookReference {
  return { book, chapter, verse }
}

/**
 * The curated set. Every event cites a passage that records it. Where the site
 * is a traditional identification rather than a name the text gives, the
 * description says so instead of implying the text names it.
 */
const EVENTS: CuratedEvent[] = [
  // ---------------------------------------------------------------- patriarchal
  {
    event_name: "Abram's arrival at Shechem",
    description:
      'Abram enters Canaan from Haran, and the LORD appears to him at Shechem and promises the land to his offspring.',
    event_type: 'journey',
    biblical_period: 'patriarchal',
    approximate_year: -2000,
    year_range_start: -2100,
    year_range_end: -1900,
    site: { place: 'Shechem' },
    participants: ['Abram', 'Canaanites'],
    book_references: [ref('genesis', 12, 6)],
  },
  {
    event_name: 'Sodom and Gomorrah destroyed',
    description:
      'The cities of the plain are destroyed. The text places them in the plain of the Jordan; their exact sites are unidentified, and the point is the traditional region south of the Dead Sea.',
    event_type: 'judgment',
    biblical_period: 'patriarchal',
    approximate_year: -1900,
    year_range_start: -2100,
    year_range_end: -1800,
    site: { place: 'Sodom' },
    participants: ['LORD', 'Lot', 'Sodomites'],
    book_references: [ref('genesis', 19, 24)],
  },
  {
    event_name: 'The binding of Isaac',
    description:
      "Abraham is told to offer Isaac in the land of Moriah. The text names Moriah, not Jerusalem; the point is the traditional identification with the Temple Mount in Jerusalem.",
    event_type: 'test',
    biblical_period: 'patriarchal',
    approximate_year: -1900,
    year_range_start: -2000,
    year_range_end: -1800,
    site: { place: 'Jerusalem' },
    participants: ['Abraham', 'Isaac', 'LORD'],
    book_references: [ref('genesis', 22, 1)],
  },
  {
    event_name: 'Joseph sold into slavery',
    description:
      "Joseph's brothers first pasture at Shechem and then move to Dothan, where they sell him to Midianite traders. The point is Dothan.",
    event_type: 'betrayal',
    biblical_period: 'patriarchal',
    approximate_year: -1900,
    year_range_start: -2000,
    year_range_end: -1800,
    site: { lat: 32.413, lng: 35.271 },
    participants: ['Joseph', 'Jacob', 'Joseph\'s brothers', 'Midianites'],
    book_references: [ref('genesis', 37, 12), ref('genesis', 37, 28)],
  },

  // --------------------------------------------------------------------- exodus
  {
    event_name: 'The Passover in Egypt',
    description:
      'Israel celebrates the first Passover and leaves Egypt. The text names no city; the point marks the eastern Nile Delta, the region of Goshen.',
    event_type: 'deliverance',
    biblical_period: 'exodus',
    approximate_year: -1446,
    year_range_start: -1446,
    year_range_end: -1260,
    site: { lat: 30.79, lng: 31.3 },
    participants: ['Moses', 'Aaron', 'Pharaoh', 'Israelites'],
    book_references: [ref('exodus', 12, 1), ref('exodus', 12, 37)],
  },
  {
    event_name: 'Exodus from Egypt',
    description:
      'Israel departs from Rameses and camps at Succoth on the way to the sea. The point marks the eastern Delta departure route.',
    event_type: 'journey',
    biblical_period: 'exodus',
    approximate_year: -1446,
    year_range_start: -1446,
    year_range_end: -1260,
    site: { lat: 30.0, lng: 32.5 },
    participants: ['Moses', 'Israelites', 'Pharaoh'],
    book_references: [ref('exodus', 12, 37), ref('exodus', 13, 17)],
  },
  {
    event_name: 'Crossing the Red Sea',
    description:
      'The sea is divided and Israel crosses on dry ground. The crossing place is unidentified; the point marks the northern Red Sea, the traditional region of the crossing.',
    event_type: 'miracle',
    biblical_period: 'exodus',
    approximate_year: -1446,
    year_range_start: -1446,
    year_range_end: -1260,
    site: { place: 'Red Sea' },
    participants: ['Moses', 'Israelites', 'Pharaoh', 'Egyptians'],
    book_references: [ref('exodus', 14, 21)],
  },
  {
    event_name: 'The Ten Commandments at Mount Sinai',
    description:
      "Israel camps at Sinai and the LORD gives the Ten Commandments. Sinai's location is debated; the point is the traditional Jebel Musa in the southern Sinai Peninsula.",
    event_type: 'revelation',
    biblical_period: 'exodus',
    approximate_year: -1446,
    year_range_start: -1446,
    year_range_end: -1260,
    site: { place: 'Mount Sinai' },
    participants: ['Moses', 'LORD', 'Israelites'],
    book_references: [ref('exodus', 19, 1), ref('exodus', 20, 1)],
  },
  {
    event_name: 'The golden calf',
    description:
      'While Moses is on the mountain, Israel makes and worships a golden calf.',
    event_type: 'apostasy',
    biblical_period: 'exodus',
    approximate_year: -1446,
    year_range_start: -1446,
    year_range_end: -1260,
    site: { place: 'Mount Sinai' },
    participants: ['Moses', 'Aaron', 'Israelites'],
    book_references: [ref('exodus', 32, 1)],
  },
  {
    event_name: 'Battle of Jericho',
    description:
      'Israel crosses the Jordan and the walls of Jericho fall after seven days of marching.',
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    year_range_start: -1400,
    year_range_end: -1250,
    site: { place: 'Jericho' },
    participants: ['Joshua', 'Israelites', 'Canaanites'],
    book_references: [ref('joshua', 6, 1)],
  },
  {
    event_name: 'Battle of Ai',
    description:
      'Israel is defeated at Ai, then takes the city after Achan\'s sin is dealt with. The identification of Ai is disputed; the point is the conventional site near Bethel.',
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    year_range_start: -1400,
    year_range_end: -1250,
    site: { lat: 31.9167, lng: 35.2667 },
    participants: ['Joshua', 'Israelites', 'Canaanites'],
    book_references: [ref('joshua', 7, 1), ref('joshua', 8, 1)],
  },
  {
    event_name: 'Battle of Gibeon',
    description:
      "Joshua's long day: the sun stands still over Gibeon while Israel defeats the Amorite coalition. The point is the site identified with el-Jib.",
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    year_range_start: -1400,
    year_range_end: -1250,
    site: { lat: 31.85, lng: 35.1833 },
    participants: ['Joshua', 'Israelites', 'Amorite coalition'],
    book_references: [ref('joshua', 10, 12)],
  },
  {
    event_name: 'Crossing the Jordan',
    description:
      'The Jordan is divided and Israel crosses into the Promised Land opposite Jericho.',
    event_type: 'journey',
    biblical_period: 'exodus',
    approximate_year: -1400,
    year_range_start: -1400,
    year_range_end: -1250,
    site: { place: 'Jordan River' },
    participants: ['Joshua', 'Israelites', 'Priests'],
    book_references: [ref('joshua', 3, 14), ref('joshua', 4, 1)],
  },
  {
    event_name: 'Moses views the Promised Land from Mount Nebo',
    description:
      'Moses sees the land from Mount Nebo and dies there; the text names the mountain.',
    event_type: 'death',
    biblical_period: 'exodus',
    approximate_year: -1406,
    year_range_start: -1406,
    year_range_end: -1250,
    site: { place: 'Mount Nebo' },
    participants: ['Moses', 'LORD'],
    book_references: [ref('deuteronomy', 34, 1)],
  },

  // --------------------------------------------------------------------- judges
  {
    event_name: 'Ehud delivers Israel from Moab',
    description:
      "Ehud kills Eglon, king of Moab, at the City of Palms (Jericho) and leads Israel's deliverance.",
    event_type: 'assassination',
    biblical_period: 'judges',
    approximate_year: -1300,
    year_range_start: -1350,
    year_range_end: -1200,
    site: { place: 'Jericho' },
    participants: ['Ehud', 'Eglon', 'Moabites', 'Israelites'],
    book_references: [ref('judges', 3, 12), ref('judges', 3, 20)],
  },
  {
    event_name: "Deborah and Barak's victory",
    description:
      'Barak leads Israel down from Mount Tabor and defeats Sisera and the Canaanite army at the Kishon.',
    event_type: 'battle',
    biblical_period: 'judges',
    approximate_year: -1200,
    year_range_start: -1230,
    year_range_end: -1150,
    site: { place: 'Mount Tabor' },
    participants: ['Deborah', 'Barak', 'Sisera', 'Jabin', 'Israelites', 'Canaanites'],
    book_references: [ref('judges', 4, 6), ref('judges', 4, 14)],
  },
  {
    event_name: "Gideon's victory",
    description:
      "Gideon's 300 men rout the Midianites from the spring of Harod. The point is the spring, north of the Jezreel Valley.",
    event_type: 'battle',
    biblical_period: 'judges',
    approximate_year: -1150,
    year_range_start: -1180,
    year_range_end: -1100,
    site: { lat: 32.55, lng: 35.36 },
    participants: ['Gideon', 'Israelites', 'Midianites'],
    book_references: [ref('judges', 7, 1), ref('judges', 7, 19)],
  },
  {
    event_name: 'Samson pulls down the temple at Gaza',
    description:
      'Samson, blinded and imprisoned, pulls down the Philistine temple in Gaza and dies with his captors.',
    event_type: 'miracle',
    biblical_period: 'judges',
    approximate_year: -1100,
    year_range_start: -1150,
    year_range_end: -1050,
    site: { place: 'Gaza' },
    participants: ['Samson', 'Philistines'],
    book_references: [ref('judges', 16, 23)],
  },
  {
    event_name: "Samuel's call at Shiloh",
    description:
      'The LORD calls the boy Samuel at the sanctuary in Shiloh.',
    event_type: 'call',
    biblical_period: 'judges',
    approximate_year: -1100,
    year_range_start: -1100,
    year_range_end: -1050,
    site: { place: 'Shiloh' },
    participants: ['Samuel', 'Eli', 'LORD'],
    book_references: [ref('1 samuel', 3, 1)],
  },

  // ------------------------------------------------------------- united kingdom
  {
    event_name: 'David vs Goliath',
    description:
      'David kills the Philistine champion Goliath in the Valley of Elah.',
    event_type: 'battle',
    biblical_period: 'united_kingdom',
    approximate_year: -1010,
    year_range_start: -1020,
    year_range_end: -1000,
    site: { lat: 31.7, lng: 34.95 },
    participants: ['David', 'Goliath', 'Israelites', 'Philistines'],
    book_references: [ref('1 samuel', 17, 1), ref('1 samuel', 17, 45)],
  },
  {
    event_name: 'David captures Jerusalem',
    description:
      'David takes the Jebusite stronghold of Zion and makes Jerusalem his capital.',
    event_type: 'conquest',
    biblical_period: 'united_kingdom',
    approximate_year: -1000,
    year_range_start: -1010,
    year_range_end: -990,
    site: { place: 'Jerusalem' },
    participants: ['David', 'Jebusites', 'Israelites'],
    book_references: [ref('2 samuel', 5, 6), ref('1 chronicles', 11, 4)],
  },
  {
    event_name: 'David brings the ark to Jerusalem',
    description:
      'David brings the ark of the covenant up to Jerusalem with dancing and sacrifice.',
    event_type: 'worship',
    biblical_period: 'united_kingdom',
    approximate_year: -1000,
    year_range_start: -1010,
    year_range_end: -990,
    site: { place: 'Jerusalem' },
    participants: ['David', 'Israelites', 'Levites'],
    book_references: [ref('2 samuel', 6, 12), ref('1 chronicles', 15, 1)],
  },
  {
    event_name: 'Solomon dedicates the Temple',
    description:
      'Solomon completes and dedicates the first Temple in Jerusalem.',
    event_type: 'dedication',
    biblical_period: 'united_kingdom',
    approximate_year: -960,
    year_range_start: -966,
    year_range_end: -950,
    site: { place: 'Jerusalem' },
    participants: ['Solomon', 'Israelites', 'Priests'],
    book_references: [ref('1 kings', 6, 1), ref('1 kings', 8, 1)],
  },
  {
    event_name: 'The Queen of Sheba visits Solomon',
    description:
      "The queen of Sheba comes to Jerusalem to test Solomon's wisdom.",
    event_type: 'visit',
    biblical_period: 'united_kingdom',
    approximate_year: -950,
    year_range_start: -960,
    year_range_end: -940,
    site: { place: 'Jerusalem' },
    participants: ['Queen of Sheba', 'Solomon'],
    book_references: [ref('1 kings', 10, 1), ref('2 chronicles', 9, 1)],
  },

  // ------------------------------------------------------------ divided kingdom
  {
    event_name: 'The kingdom divides at Shechem',
    description:
      "Rehoboam's harsh answer at Shechem splits the kingdom; the northern tribes reject the house of David.",
    event_type: 'revolt',
    biblical_period: 'divided_kingdom',
    approximate_year: -930,
    year_range_start: -935,
    year_range_end: -925,
    site: { place: 'Shechem' },
    participants: ['Rehoboam', 'Jeroboam', 'Israelites', 'Judahites'],
    book_references: [ref('1 kings', 12, 1), ref('1 kings', 12, 16)],
  },
  {
    event_name: "Jeroboam's golden calves at Dan and Bethel",
    description:
      'Jeroboam sets up golden calves at Dan and Bethel as rival centres of worship. The point is Dan.',
    event_type: 'apostasy',
    biblical_period: 'divided_kingdom',
    approximate_year: -930,
    year_range_start: -935,
    year_range_end: -920,
    site: { place: 'Dan' },
    participants: ['Jeroboam', 'Northern tribes'],
    book_references: [ref('1 kings', 12, 25), ref('1 kings', 12, 28)],
  },
  {
    event_name: 'Elijah on Mount Carmel',
    description:
      "Elijah challenges the prophets of Baal on Mount Carmel and fire falls from heaven.",
    event_type: 'miracle',
    biblical_period: 'divided_kingdom',
    approximate_year: -860,
    year_range_start: -870,
    year_range_end: -850,
    site: { place: 'Mount Carmel' },
    participants: ['Elijah', 'Prophets of Baal', 'Ahab', 'People of Israel'],
    book_references: [ref('1 kings', 18, 20), ref('1 kings', 18, 36)],
  },
  {
    event_name: 'Fall of Samaria',
    description:
      'Assyria besieges and takes Samaria, ending the northern kingdom of Israel.',
    event_type: 'conquest',
    biblical_period: 'divided_kingdom',
    approximate_year: -722,
    year_range_start: -725,
    year_range_end: -720,
    site: { place: 'Samaria' },
    participants: ['Assyrians', 'Shalmaneser V', 'Sargon II', 'Israelites'],
    book_references: [ref('2 kings', 17, 1), ref('2 kings', 17, 6)],
  },
  {
    event_name: 'Sennacherib besieges Jerusalem',
    description:
      'The Assyrian army surrounds Jerusalem in the reign of Hezekiah and is struck down; the city is not taken.',
    event_type: 'siege',
    biblical_period: 'divided_kingdom',
    approximate_year: -701,
    year_range_start: -705,
    year_range_end: -700,
    site: { place: 'Jerusalem' },
    participants: ['Sennacherib', 'Hezekiah', 'Isaiah', 'Assyrians', 'Judahites'],
    book_references: [ref('2 kings', 18, 13), ref('2 kings', 19, 35), ref('isaiah', 36, 1)],
  },
  {
    event_name: 'Josiah finds the Book of the Law',
    description:
      "During repairs to the Temple, Hilkiah finds the Book of the Law; Josiah's reform follows.",
    event_type: 'reform',
    biblical_period: 'divided_kingdom',
    approximate_year: -622,
    year_range_start: -622,
    year_range_end: -609,
    site: { place: 'Jerusalem' },
    participants: ['Josiah', 'Hilkiah', 'Huldah', 'Judahites'],
    book_references: [ref('2 kings', 22, 8), ref('2 kings', 23, 1)],
  },
  {
    event_name: 'Nebuchadnezzar besieges Jerusalem (597 BC)',
    description:
      'Babylon takes Jerusalem for the first time and deports Jehoiachin and the leading families.',
    event_type: 'siege',
    biblical_period: 'divided_kingdom',
    approximate_year: -597,
    year_range_start: -598,
    year_range_end: -596,
    site: { place: 'Jerusalem' },
    participants: ['Nebuchadnezzar', 'Jehoiachin', 'Babylonians', 'Judahites'],
    book_references: [ref('2 kings', 24, 10), ref('2 chronicles', 36, 10)],
  },

  // ---------------------------------------------------------------------- exile
  {
    event_name: 'Fall of Jerusalem (586 BC)',
    description:
      'Babylon breaches Jerusalem, burns the Temple and deports the remaining population.',
    event_type: 'destruction',
    biblical_period: 'exile',
    approximate_year: -586,
    year_range_start: -588,
    year_range_end: -586,
    site: { place: 'Jerusalem' },
    participants: ['Nebuchadnezzar', 'Nebuzaradan', 'Zedekiah', 'Babylonians', 'Judahites'],
    book_references: [ref('2 kings', 25, 1), ref('2 chronicles', 36, 15), ref('jeremiah', 39, 1), ref('jeremiah', 52, 1)],
  },
  {
    event_name: "Ezekiel's vision by the Chebar canal",
    description:
      'Ezekiel, among the exiles in Babylonia, sees the chariot-throne vision by the Chebar canal. The canal is unidentified; the point marks the Babylonian region near Nippur.',
    event_type: 'vision',
    biblical_period: 'exile',
    approximate_year: -593,
    year_range_start: -595,
    year_range_end: -590,
    site: { lat: 32.13, lng: 45.23 },
    participants: ['Ezekiel', 'LORD'],
    book_references: [ref('ezekiel', 1, 1)],
  },
  {
    event_name: 'The fiery furnace',
    description:
      "Shadrach, Meshach and Abednego are thrown into the furnace and delivered. The text names the plain of Dura in the province of Babylon; Dura's site is unidentified, and the point is Babylon.",
    event_type: 'deliverance',
    biblical_period: 'exile',
    approximate_year: -590,
    year_range_start: -605,
    year_range_end: -580,
    site: { place: 'Babylon' },
    participants: ['Shadrach', 'Meshach', 'Abednego', 'Nebuchadnezzar'],
    book_references: [ref('daniel', 3, 1), ref('daniel', 3, 19)],
  },
  {
    event_name: "Daniel in the lions' den",
    description:
      'Daniel is thrown into the lions\' den for praying to his God, and is preserved.',
    event_type: 'deliverance',
    biblical_period: 'exile',
    approximate_year: -539,
    year_range_start: -539,
    year_range_end: -538,
    site: { place: 'Babylon' },
    participants: ['Daniel', 'Darius', 'Lions'],
    book_references: [ref('daniel', 6, 1), ref('daniel', 6, 16)],
  },

  // ---------------------------------------------------------------- post-exilic
  {
    event_name: "Cyrus's decree allows the exiles to return",
    description:
      'Cyrus issues the decree that permits the Jewish exiles to return and rebuild the Temple. It was issued from Babylon; the first return was to Jerusalem.',
    event_type: 'decree',
    biblical_period: 'post_exilic',
    approximate_year: -538,
    year_range_start: -539,
    year_range_end: -537,
    site: { place: 'Babylon' },
    participants: ['Cyrus', 'Jewish exiles', 'Sheshbazzar'],
    book_references: [ref('ezra', 1, 1), ref('2 chronicles', 36, 22)],
  },
  {
    event_name: 'The second temple is completed',
    description:
      'The returned exiles finish the second Temple and dedicate it.',
    event_type: 'dedication',
    biblical_period: 'post_exilic',
    approximate_year: -516,
    year_range_start: -520,
    year_range_end: -515,
    site: { place: 'Jerusalem' },
    participants: ['Zerubbabel', 'Jeshua', 'Haggai', 'Zechariah', 'Jewish exiles'],
    book_references: [ref('ezra', 6, 13), ref('haggai', 2, 18)],
  },
  {
    event_name: 'Nehemiah rebuilds the walls of Jerusalem',
    description:
      'Nehemiah returns from Susa and the wall is rebuilt in fifty-two days despite opposition.',
    event_type: 'rebuilding',
    biblical_period: 'post_exilic',
    approximate_year: -445,
    year_range_start: -445,
    year_range_end: -433,
    site: { place: 'Jerusalem' },
    participants: ['Nehemiah', 'Artaxerxes', 'Judahites'],
    book_references: [ref('nehemiah', 2, 1), ref('nehemiah', 6, 15)],
  },
  {
    event_name: 'Ezra reads the Law',
    description:
      'Ezra reads the Book of the Law to the assembly at the Water Gate and the people renew their covenant.',
    event_type: 'reform',
    biblical_period: 'post_exilic',
    approximate_year: -444,
    year_range_start: -458,
    year_range_end: -430,
    site: { place: 'Jerusalem' },
    participants: ['Ezra', 'Nehemiah', 'Levites', 'Judahites'],
    book_references: [ref('nehemiah', 8, 1), ref('nehemiah', 8, 5)],
  },
  {
    event_name: 'Esther and the deliverance of the Jews in Susa',
    description:
      'Esther intercedes with Ahasuerus and the Jews of the Persian empire are delivered; Purim commemorates it.',
    event_type: 'deliverance',
    biblical_period: 'post_exilic',
    approximate_year: -473,
    year_range_start: -483,
    year_range_end: -473,
    site: { place: 'Susa' },
    participants: ['Esther', 'Mordecai', 'Ahasuerus', 'Haman'],
    book_references: [ref('esther', 2, 1), ref('esther', 9, 20)],
  },

  // ----------------------------------------------------------- intertestamental
  {
    event_name: 'Antiochus IV persecutes the Jews',
    description:
      'Antiochus IV Epiphanes outlaws Jewish worship, desecrates the Temple and sets up the abomination of desolation. Recorded in 1 Maccabees.',
    event_type: 'persecution',
    biblical_period: 'intertestamental',
    approximate_year: -167,
    year_range_start: -169,
    year_range_end: -164,
    site: { place: 'Jerusalem' },
    participants: ['Antiochus IV', 'Jews', 'Seleucid officials'],
    book_references: [ref('1 maccabees', 1, 41), ref('1 maccabees', 1, 54)],
  },
  {
    event_name: 'Mattathias begins the Maccabean revolt at Modein',
    description:
      'Mattathias refuses to sacrifice to the gods and kills an apostate Jew and a Seleucid officer at Modein. The text names Modein; the point is the traditional site.',
    event_type: 'revolt',
    biblical_period: 'intertestamental',
    approximate_year: -167,
    year_range_start: -167,
    year_range_end: -166,
    site: { lat: 31.892, lng: 35.008 },
    participants: ['Mattathias', 'Judas Maccabeus', 'Seleucid officer'],
    book_references: [ref('1 maccabees', 2, 1), ref('1 maccabees', 2, 23)],
  },
  {
    event_name: 'Judas Maccabeus rededicates the Temple',
    description:
      'Judas Maccabeus cleanses the Temple and restores its worship; Hanukkah commemorates the rededication. Recorded in 1 Maccabees.',
    event_type: 'dedication',
    biblical_period: 'intertestamental',
    approximate_year: -164,
    year_range_start: -164,
    year_range_end: -163,
    site: { place: 'Jerusalem' },
    participants: ['Judas Maccabeus', 'Maccabean forces', 'Priests'],
    book_references: [ref('1 maccabees', 4, 36), ref('1 maccabees', 4, 52)],
  },

  // ------------------------------------------------------------------------- nt
  {
    event_name: 'The birth of Jesus',
    description:
      'Jesus is born in Bethlehem of Judea.',
    event_type: 'birth',
    biblical_period: 'nt',
    approximate_year: -5,
    year_range_start: -6,
    year_range_end: -4,
    site: { place: 'Bethlehem' },
    participants: ['Jesus', 'Mary', 'Joseph', 'Shepherds'],
    book_references: [ref('luke', 2, 1), ref('matthew', 2, 1)],
  },
  {
    event_name: "Jesus' baptism",
    description:
      'Jesus is baptized by John in the Jordan. The text names the Jordan; the point is the traditional region near Qasr el-Yahud.',
    event_type: 'baptism',
    biblical_period: 'nt',
    approximate_year: 27,
    year_range_start: 26,
    year_range_end: 29,
    site: { place: 'Jordan River' },
    participants: ['Jesus', 'John the Baptist'],
    book_references: [ref('matthew', 3, 13), ref('mark', 1, 9), ref('luke', 3, 21), ref('john', 1, 29)],
  },
  {
    event_name: 'Jesus calls Peter and Andrew at Capernaum',
    description:
      'By the Sea of Galilee at Capernaum, Jesus calls Simon Peter, Andrew, James and John.',
    event_type: 'call',
    biblical_period: 'nt',
    approximate_year: 27,
    year_range_start: 27,
    year_range_end: 29,
    site: { place: 'Capernaum' },
    participants: ['Jesus', 'Peter', 'Andrew', 'James', 'John'],
    book_references: [ref('mark', 1, 16), ref('matthew', 4, 18)],
  },
  {
    event_name: 'Sermon on the Mount',
    description:
      "Jesus delivers the Beatitudes and the teaching of Matthew 5-7. The text names only 'a mountain'; the point is the traditional hill above Capernaum.",
    event_type: 'sermon',
    biblical_period: 'nt',
    approximate_year: 28,
    year_range_start: 28,
    year_range_end: 29,
    site: { place: 'Capernaum' },
    participants: ['Jesus', 'Disciples', 'Multitude'],
    book_references: [ref('matthew', 5, 1), ref('luke', 6, 20)],
  },
  {
    event_name: 'Jesus and the Samaritan woman at Sychar',
    description:
      'Jesus speaks with a Samaritan woman at the well near Sychar. Sychar is identified with the area of Shechem; the point is Shechem.',
    event_type: 'encounter',
    biblical_period: 'nt',
    approximate_year: 28,
    year_range_start: 28,
    year_range_end: 30,
    site: { place: 'Shechem' },
    participants: ['Jesus', 'Samaritan woman', 'Disciples', 'Samaritans'],
    book_references: [ref('john', 4, 1), ref('john', 4, 5)],
  },
  {
    event_name: 'Feeding of the 5,000',
    description:
      "Jesus feeds five thousand with five loaves and two fish. The text names a desolate place near the Sea of Galilee; the point is the lake's northwestern shore (traditional Tabgha).",
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 29,
    year_range_start: 29,
    year_range_end: 30,
    site: { place: 'Sea of Galilee' },
    participants: ['Jesus', 'Disciples', 'Multitude'],
    book_references: [ref('matthew', 14, 13), ref('mark', 6, 30), ref('luke', 9, 10), ref('john', 6, 1)],
  },
  {
    event_name: 'Transfiguration',
    description:
      "Jesus is transfigured before Peter, James and John. The text names only 'a high mountain'; the point is the traditional Mount Tabor.",
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 29,
    year_range_start: 29,
    year_range_end: 30,
    site: { place: 'Mount Tabor' },
    participants: ['Jesus', 'Peter', 'James', 'John', 'Moses', 'Elijah'],
    book_references: [ref('matthew', 17, 1), ref('mark', 9, 2), ref('luke', 9, 28), ref('2 peter', 1, 16)],
  },
  {
    event_name: 'The raising of Lazarus',
    description:
      'Jesus raises Lazarus at Bethany, on the eastern slope of the Mount of Olives.',
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 29,
    year_range_start: 29,
    year_range_end: 30,
    site: { lat: 31.7715, lng: 35.262 },
    participants: ['Jesus', 'Lazarus', 'Martha', 'Mary'],
    book_references: [ref('john', 11, 1), ref('john', 11, 38)],
  },
  {
    event_name: 'Crucifixion',
    description:
      'Jesus is crucified at Golgotha outside Jerusalem.',
    event_type: 'death',
    biblical_period: 'nt',
    approximate_year: 30,
    year_range_start: 30,
    year_range_end: 33,
    site: { place: 'Jerusalem' },
    participants: ['Jesus', 'Roman soldiers', 'Mary', 'John', 'Crowd'],
    book_references: [ref('matthew', 27, 32), ref('mark', 15, 21), ref('luke', 23, 26), ref('john', 19, 17)],
  },
  {
    event_name: 'Resurrection',
    description:
      'Jesus rises from the dead and appears to his disciples in and around Jerusalem.',
    event_type: 'resurrection',
    biblical_period: 'nt',
    approximate_year: 30,
    year_range_start: 30,
    year_range_end: 33,
    site: { place: 'Jerusalem' },
    participants: ['Jesus', 'Mary Magdalene', 'Disciples', 'Women'],
    book_references: [ref('matthew', 28, 1), ref('mark', 16, 1), ref('luke', 24, 1), ref('john', 20, 1), ref('1 corinthians', 15, 3)],
  },
  {
    event_name: 'Pentecost',
    description:
      'The Holy Spirit descends on the disciples in Jerusalem and the church begins.',
    event_type: 'outpouring',
    biblical_period: 'nt',
    approximate_year: 30,
    year_range_start: 30,
    year_range_end: 33,
    site: { place: 'Jerusalem' },
    participants: ['Disciples', 'Multitude', 'Holy Spirit', 'Peter'],
    book_references: [ref('acts', 2, 1), ref('acts', 2, 14)],
  },
  {
    event_name: "Paul's conversion on the road to Damascus",
    description:
      'Saul is confronted by the risen Jesus near Damascus and is baptized. The text says "near Damascus"; the point is Damascus.',
    event_type: 'conversion',
    biblical_period: 'nt',
    approximate_year: 34,
    year_range_start: 33,
    year_range_end: 36,
    site: { place: 'Damascus' },
    participants: ['Saul', 'Jesus', 'Ananias'],
    book_references: [ref('acts', 9, 1), ref('acts', 22, 6), ref('acts', 26, 12)],
  },
  {
    event_name: "Paul's First Missionary Journey",
    description:
      'Paul and Barnabas are sent from Antioch and travel through Cyprus and Asia Minor. The point marks Antioch, the sending church.',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 46,
    year_range_start: 46,
    year_range_end: 48,
    site: { place: 'Antioch' },
    participants: ['Paul', 'Barnabas', 'John Mark'],
    book_references: [ref('acts', 13, 1), ref('acts', 14, 26)],
  },
  {
    event_name: 'The Council of Jerusalem',
    description:
      'The apostles and elders meet in Jerusalem and decide that Gentile converts need not be circumcised.',
    event_type: 'council',
    biblical_period: 'nt',
    approximate_year: 49,
    year_range_start: 48,
    year_range_end: 50,
    site: { place: 'Jerusalem' },
    participants: ['Peter', 'Paul', 'Barnabas', 'James', 'Apostles', 'Elders'],
    book_references: [ref('acts', 15, 1), ref('acts', 15, 6)],
  },
  {
    event_name: "Paul's Second Missionary Journey",
    description:
      'Paul, Silas and Timothy travel through Asia Minor, Macedonia and Greece. The point marks Antioch, where the journey began.',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 49,
    year_range_start: 49,
    year_range_end: 52,
    site: { place: 'Antioch' },
    participants: ['Paul', 'Silas', 'Timothy', 'Luke'],
    book_references: [ref('acts', 15, 36), ref('acts', 18, 22)],
  },
  {
    event_name: "Paul's Third Missionary Journey",
    description:
      'Paul travels through Galatia and Asia, spends three years at Ephesus and returns to Jerusalem. The point marks Antioch, where the journey began.',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 53,
    year_range_start: 53,
    year_range_end: 57,
    site: { place: 'Antioch' },
    participants: ['Paul', 'Timothy', 'Luke', 'Ephesian disciples'],
    book_references: [ref('acts', 18, 23), ref('acts', 21, 17)],
  },
  {
    event_name: 'Paul arrives in Rome',
    description:
      'After the shipwreck and the winter at Malta, Paul reaches Rome and preaches there under house arrest.',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 60,
    year_range_start: 59,
    year_range_end: 62,
    site: { place: 'Rome' },
    participants: ['Paul', 'Luke', 'Roman guard', 'Roman Jews'],
    book_references: [ref('acts', 28, 11), ref('acts', 28, 30)],
  },
]

/** Broad boxes used to sanity-check every point. They overlap; one must match. */
const REGIONS: Array<{ name: string; lat: [number, number]; lng: [number, number] }> = [
  { name: 'Levant', lat: [29, 34], lng: [33, 37] },
  { name: 'Egypt and Sinai', lat: [24, 31.5], lng: [29, 35.5] },
  { name: 'Mesopotamia', lat: [30, 37], lng: [38, 49] },
  { name: 'Syria and Asia Minor', lat: [34, 42], lng: [25, 38] },
  { name: 'Greece and Italy', lat: [35, 42], lng: [12, 25] },
]

function regionFor(lat: number, lng: number): string | null {
  const match = REGIONS.find(
    (region) =>
      lat >= region.lat[0] &&
      lat <= region.lat[1] &&
      lng >= region.lng[0] &&
      lng <= region.lng[1],
  )
  return match ? match.name : null
}

async function main() {
  const placeNames = [
    ...new Set(
      EVENTS.flatMap((event) => ('place' in event.site ? [event.site.place] : [])),
    ),
  ].sort()

  const { data: places, error: placesError } = await supabase
    .from('biblical_places')
    .select('id, name, coordinates')
    .in('name', placeNames)

  if (placesError) throw placesError

  const placeByName = new Map((places || []).map((place) => [place.name, place]))
  const missing = placeNames.filter((name) => !placeByName.has(name))
  if (missing.length > 0) {
    throw new Error(`biblical_places is missing referenced sites: ${missing.join(', ')}`)
  }
  const withoutCoordinates = placeNames.filter((name) => !placeByName.get(name)?.coordinates)
  if (withoutCoordinates.length > 0) {
    throw new Error(`Referenced sites have NULL coordinates: ${withoutCoordinates.join(', ')}`)
  }

  const rows = EVENTS.map((event) => {
    const place = 'place' in event.site ? placeByName.get(event.site.place) : null
    // Copy the place's own point string verbatim so the two layers agree.
    const coordinates = place
      ? place.coordinates
      : dbPoint((event.site as { lat: number; lng: number }).lng, (event.site as { lat: number; lng: number }).lat)

    return {
      event_name: event.event_name,
      description: event.description,
      place_id: place?.id ?? null,
      coordinates,
      approximate_year: event.approximate_year,
      year_range_start: event.year_range_start ?? null,
      year_range_end: event.year_range_end ?? null,
      biblical_period: event.biblical_period,
      book_references: event.book_references,
      event_type: event.event_type,
      participants: event.participants,
    }
  })

  const { data: written, error: writeError } = await supabase
    .from('biblical_events')
    .upsert(rows, { onConflict: 'event_name' })
    .select('event_name')

  if (writeError) throw writeError
  if (!written || written.length !== rows.length) {
    throw new Error(`Upsert wrote ${written?.length ?? 0} of ${rows.length} events`)
  }

  // Read everything back and verify the geometry, not just the row count.
  const { data: stored, error: readError } = await supabase
    .from('biblical_events')
    .select('event_name, coordinates, place_id, biblical_period')
    .in('event_name', EVENTS.map((event) => event.event_name))

  if (readError) throw readError
  if (stored.length !== EVENTS.length) {
    throw new Error(`Read back ${stored.length} of ${EVENTS.length} events`)
  }

  const problems: string[] = []
  const perPeriod = new Map<string, number>()
  const byName = new Map(stored.map((row) => [row.event_name, row]))

  for (const event of EVENTS) {
    const row = byName.get(event.event_name)
    if (!row) {
      problems.push(`missing row: ${event.event_name}`)
      continue
    }
    perPeriod.set(row.biblical_period, (perPeriod.get(row.biblical_period) || 0) + 1)

    if (!row.coordinates) {
      problems.push(`${event.event_name}: NULL coordinates`)
      continue
    }

    const point = parseDbPoint(row.coordinates)
    if (!point) {
      problems.push(`${event.event_name}: unreadable point ${row.coordinates}`)
      continue
    }

    const [lat, lng] = point
    if (!regionFor(lat, lng)) {
      problems.push(
        `${event.event_name}: (${lat}, ${lng}) is outside every plausible region box`,
      )
    }

    if ('place' in event.site) {
      const place = placeByName.get(event.site.place)
      if (!place) {
        problems.push(`${event.event_name}: site ${event.site.place} is not in biblical_places`)
      } else if (row.coordinates !== place.coordinates) {
        problems.push(
          `${event.event_name}: coordinates ${row.coordinates} != place ${event.site.place} ${place.coordinates}`,
        )
      }
    }
  }

  for (const period of PERIODS) {
    if (!perPeriod.get(period)) problems.push(`period has no events: ${period}`)
  }

  // The transposition check, stated explicitly: Jericho must come back
  // lat 31.87 / lng 35.44, and the event must equal the place row.
  const jericho = byName.get('Battle of Jericho')
  const jerichoPlace = placeByName.get('Jericho')
  const jerichoPoint = jericho ? parseDbPoint(jericho.coordinates) : null
  if (!jericho || !jerichoPlace) {
    problems.push('Battle of Jericho or the Jericho place row is missing')
  } else if (!jerichoPoint) {
    problems.push('Battle of Jericho: no readable point')
  } else {
    const [lat, lng] = jerichoPoint
    if (Math.abs(lat - 31.8707) > 0.0001 || Math.abs(lng - 35.4437) > 0.0001) {
      problems.push(`Battle of Jericho: expected lat 31.8707 / lng 35.4437, got lat ${lat} / lng ${lng}`)
    }
    if (jericho.coordinates !== jerichoPlace.coordinates) {
      problems.push('Battle of Jericho does not copy the Jericho place point')
    }
  }

  console.log(`Upserted ${rows.length} events (${placeNames.length} linked to biblical_places).`)
  console.log('Events per period:')
  for (const period of PERIODS) {
    console.log(`  ${period.padEnd(18)} ${perPeriod.get(period) || 0}`)
  }
  if (jericho && jerichoPlace) {
    console.log(
      `Jericho check: place ${jerichoPlace.coordinates} -> event ${jericho.coordinates} -> [lat, lng] ${JSON.stringify(jerichoPoint)}`,
    )
  }

  if (problems.length > 0) {
    console.error('\nVerification failed:')
    for (const problem of problems) console.error(`  - ${problem}`)
    process.exit(1)
  }

  console.log('\nVerification passed: every row has coordinates, all nine periods are populated,')
  console.log('every place-linked event copies its place point, and every point is inside a plausible region.')
}

main().catch((error) => {
  console.error('Failed to seed biblical_events:', error)
  process.exit(1)
})
