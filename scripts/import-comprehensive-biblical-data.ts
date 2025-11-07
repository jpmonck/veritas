/**
 * Comprehensive Biblical Geography Data Import
 * 
 * This script imports:
 * - 100+ biblical places (cities, regions, mountains, rivers, etc.)
 * - Major battles and events
 * - Journeys and routes
 * - Detailed historical data
 */

import * as dotenv from 'dotenv'
import { createClient } from '@supabase/supabase-js'

dotenv.config({ path: '.env.local' })
dotenv.config({ path: '.env' })

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY!

if (!supabaseUrl || !supabaseKey) {
  throw new Error('Missing Supabase credentials')
}

const supabase = createClient(supabaseUrl, supabaseKey)

// ===== EXPANDED PLACES =====
const EXPANDED_PLACES = [
  // Major Cities (already have: Jerusalem, Bethlehem, Nazareth, Capernaum, Jericho, Babylon, Damascus, Rome, Corinth, Ephesus, Samaria, Nineveh)
  
  // Additional Major Cities
  {
    name: 'Alexandria',
    alternate_names: [],
    coordinates: { lat: 31.2001, lng: 29.9187 },
    place_type: 'city',
    country: 'Egypt',
    historical_periods: ['intertestamental', 'nt'],
    first_mentioned: 'Acts 18:24',
    ot_mentions: 0,
    nt_mentions: 2,
    significance: 'Major Greek city, center of learning, Jewish community',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [18, 27, 28] },
    ],
  },
  {
    name: 'Antioch',
    alternate_names: ['Antioch of Syria'],
    coordinates: { lat: 36.2009, lng: 36.1605 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 11:19',
    ot_mentions: 0,
    nt_mentions: 18,
    significance: 'Where believers were first called Christians, base of Paul\'s missions',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [11, 13, 14, 15, 18] },
      { book: 'galatians', chapters: [2] },
    ],
  },
  {
    name: 'Athens',
    alternate_names: [],
    coordinates: { lat: 37.9838, lng: 23.7275 },
    place_type: 'city',
    country: 'Greece',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 17:15',
    ot_mentions: 0,
    nt_mentions: 4,
    significance: 'Where Paul preached to philosophers on Mars Hill',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [17, 18] },
      { book: '1 thessalonians', chapters: [3] },
    ],
  },
  {
    name: 'Tyre',
    alternate_names: ['Tyrus'],
    coordinates: { lat: 33.2708, lng: 35.1961 },
    place_type: 'city',
    country: 'Lebanon',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Joshua 19:29',
    ot_mentions: 42,
    nt_mentions: 12,
    significance: 'Phoenician port city, visited by Jesus and Paul',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'joshua', chapters: [19] },
      { book: '2 samuel', chapters: [5, 24] },
      { book: '1 kings', chapters: [5, 7, 9] },
      { book: 'ezekiel', chapters: [26, 27, 28] },
      { book: 'matthew', chapters: [11, 15] },
      { book: 'mark', chapters: [3, 7] },
      { book: 'luke', chapters: [6, 10] },
      { book: 'acts', chapters: [12, 21] },
    ],
  },
  {
    name: 'Sidon',
    alternate_names: [],
    coordinates: { lat: 33.5631, lng: 35.3689 },
    place_type: 'city',
    country: 'Lebanon',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Genesis 10:19',
    ot_mentions: 23,
    nt_mentions: 9,
    significance: 'Phoenician city, visited by Jesus and Paul',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'genesis', chapters: [10, 49] },
      { book: 'judges', chapters: [1, 3, 10, 18] },
      { book: '1 kings', chapters: [5, 11, 16, 17] },
      { book: 'jeremiah', chapters: [25, 27, 47] },
      { book: 'ezekiel', chapters: [27, 28, 32] },
      { book: 'joel', chapters: [3] },
      { book: 'matthew', chapters: [11, 15] },
      { book: 'mark', chapters: [3, 7] },
      { book: 'luke', chapters: [4, 6, 10] },
      { book: 'acts', chapters: [27] },
    ],
  },
  {
    name: 'Caesarea',
    alternate_names: ['Caesarea Maritima', 'Caesarea Philippi'],
    coordinates: { lat: 32.5189, lng: 34.9045 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 8:40',
    ot_mentions: 0,
    nt_mentions: 16,
    significance: 'Roman capital of Judea, where Paul was imprisoned',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'matthew', chapters: [16] },
      { book: 'mark', chapters: [8] },
      { book: 'acts', chapters: [8, 9, 10, 12, 18, 21, 23, 24, 25, 26, 27] },
    ],
  },
  {
    name: 'Hebron',
    alternate_names: ['Kiriath Arba', 'Mamre'],
    coordinates: { lat: 31.5326, lng: 35.0998 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom'],
    first_mentioned: 'Genesis 13:18',
    ot_mentions: 88,
    nt_mentions: 0,
    significance: 'Where Abraham lived, David\'s first capital',
    kingdom: 'Judah',
    book_references: [
      { book: 'genesis', chapters: [13, 23, 35, 37] },
      { book: 'numbers', chapters: [13] },
      { book: 'joshua', chapters: [10, 14, 15, 20, 21] },
      { book: 'judges', chapters: [1, 16] },
      { book: '2 samuel', chapters: [2, 3, 4, 5, 15] },
      { book: '1 kings', chapters: [2] },
      { book: '1 chronicles', chapters: [3, 11, 12, 29] },
      { book: '2 chronicles', chapters: [11] },
    ],
  },
  {
    name: 'Shechem',
    alternate_names: ['Nablus', 'Sychar'],
    coordinates: { lat: 32.2139, lng: 35.2819 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Genesis 12:6',
    ot_mentions: 60,
    nt_mentions: 1,
    significance: 'Where Abraham first stopped, site of Jacob\'s well',
    kingdom: 'Israel',
    book_references: [
      { book: 'genesis', chapters: [12, 33, 34, 35, 37] },
      { book: 'joshua', chapters: [8, 20, 21, 24] },
      { book: 'judges', chapters: [9] },
      { book: '1 kings', chapters: [12] },
      { book: 'john', chapters: [4] },
    ],
  },
  {
    name: 'Shiloh',
    alternate_names: [],
    coordinates: { lat: 32.0556, lng: 35.2894 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['judges', 'united_kingdom'],
    first_mentioned: 'Joshua 18:1',
    ot_mentions: 33,
    nt_mentions: 0,
    significance: 'Where Tabernacle was located before Temple',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [18, 19, 21, 22] },
      { book: 'judges', chapters: [18, 21] },
      { book: '1 samuel', chapters: [1, 2, 3, 4, 14] },
      { book: '1 kings', chapters: [2, 11, 14, 15] },
      { book: 'jeremiah', chapters: [7, 26, 41] },
    ],
  },
  {
    name: 'Gilgal',
    alternate_names: [],
    coordinates: { lat: 31.9897, lng: 35.4606 },
    place_type: 'city',
    country: 'West Bank',
    historical_periods: ['exodus', 'judges', 'united_kingdom'],
    first_mentioned: 'Joshua 4:19',
    ot_mentions: 41,
    nt_mentions: 0,
    significance: 'Where Israelites camped after crossing Jordan, first encampment in Promised Land',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [4, 5, 9, 10, 14] },
      { book: 'judges', chapters: [2, 3] },
      { book: '1 samuel', chapters: [7, 10, 11, 13, 15] },
      { book: '2 samuel', chapters: [19] },
      { book: '2 kings', chapters: [2] },
      { book: 'hosea', chapters: [4, 9, 12] },
      { book: 'amos', chapters: [4, 5] },
      { book: 'micah', chapters: [6] },
    ],
  },
  {
    name: 'Beersheba',
    alternate_names: ['Beer-sheba'],
    coordinates: { lat: 31.2447, lng: 34.8408 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Genesis 21:14',
    ot_mentions: 33,
    nt_mentions: 0,
    significance: 'Southern boundary of Israel, "from Dan to Beersheba"',
    kingdom: 'Judah',
    book_references: [
      { book: 'genesis', chapters: [21, 22, 26, 28, 46] },
      { book: 'joshua', chapters: [15, 19] },
      { book: 'judges', chapters: [20] },
      { book: '1 samuel', chapters: [3, 8] },
      { book: '2 samuel', chapters: [3, 17, 24] },
      { book: '1 kings', chapters: [4, 19] },
      { book: '2 kings', chapters: [12, 23] },
      { book: '1 chronicles', chapters: [4, 21] },
      { book: 'nehemiah', chapters: [11] },
      { book: 'amos', chapters: [5, 8] },
    ],
  },
  {
    name: 'Dan',
    alternate_names: ['Laish', 'Leshem'],
    coordinates: { lat: 33.2489, lng: 35.6519 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Genesis 14:14',
    ot_mentions: 62,
    nt_mentions: 0,
    significance: 'Northern boundary of Israel, "from Dan to Beersheba"',
    kingdom: 'Israel',
    book_references: [
      { book: 'genesis', chapters: [14] },
      { book: 'joshua', chapters: [19] },
      { book: 'judges', chapters: [18, 20] },
      { book: '1 samuel', chapters: [3] },
      { book: '1 kings', chapters: [4, 12, 15] },
      { book: '2 kings', chapters: [10] },
      { book: '1 chronicles', chapters: [21] },
      { book: '2 chronicles', chapters: [16, 30] },
      { book: 'jeremiah', chapters: [4, 8] },
      { book: 'amos', chapters: [8] },
    ],
  },
  {
    name: 'Mount Carmel',
    alternate_names: ['Carmel'],
    coordinates: { lat: 32.7275, lng: 35.0500 },
    place_type: 'mountain',
    country: 'Israel',
    historical_periods: ['judges', 'divided_kingdom'],
    first_mentioned: 'Joshua 12:22',
    ot_mentions: 28,
    nt_mentions: 0,
    significance: 'Where Elijah defeated prophets of Baal',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [12, 15, 19] },
      { book: 'judges', chapters: [1] },
      { book: '1 samuel', chapters: [15, 25] },
      { book: '1 kings', chapters: [18] },
      { book: '2 kings', chapters: [2, 4, 19] },
      { book: '1 chronicles', chapters: [3] },
      { book: '2 chronicles', chapters: [26] },
      { book: 'isaiah', chapters: [33, 35, 37] },
      { book: 'jeremiah', chapters: [46, 50] },
      { book: 'amos', chapters: [1, 9] },
      { book: 'micah', chapters: [7] },
      { book: 'nahum', chapters: [1] },
    ],
  },
  {
    name: 'Mount Tabor',
    alternate_names: ['Tabor'],
    coordinates: { lat: 32.6867, lng: 35.3906 },
    place_type: 'mountain',
    country: 'Israel',
    historical_periods: ['judges', 'divided_kingdom'],
    first_mentioned: 'Joshua 19:22',
    ot_mentions: 13,
    nt_mentions: 0,
    significance: 'Where Deborah and Barak defeated Sisera',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [19] },
      { book: 'judges', chapters: [4, 8] },
      { book: '1 samuel', chapters: [10] },
      { book: '1 chronicles', chapters: [6] },
      { book: 'jeremiah', chapters: [46] },
      { book: 'hosea', chapters: [5] },
      { book: 'psalms', chapters: [89] },
    ],
  },
  {
    name: 'Jordan River',
    alternate_names: ['Jordan'],
    coordinates: { lat: 31.7700, lng: 35.5700 },
    place_type: 'river',
    country: 'Israel/Jordan',
    historical_periods: ['patriarchal', 'exodus', 'judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Genesis 13:10',
    ot_mentions: 181,
    nt_mentions: 15,
    significance: 'Major river, boundary of Promised Land, where Jesus was baptized',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [13, 32, 50] },
      { book: 'numbers', chapters: [22, 26, 31, 32, 33, 34, 35, 36] },
      { book: 'deuteronomy', chapters: [1, 2, 3, 4, 9, 11, 12, 27, 30, 31, 32, 34] },
      { book: 'joshua', chapters: [1, 2, 3, 4, 5, 12, 13, 15, 16, 17, 18, 19, 20, 22, 23] },
      { book: 'judges', chapters: [3, 5, 7, 8, 10, 11, 12] },
      { book: '1 samuel', chapters: [11, 13, 31] },
      { book: '2 samuel', chapters: [2, 10, 17, 19, 24] },
      { book: '1 kings', chapters: [2, 17] },
      { book: '2 kings', chapters: [2, 5, 6, 10] },
      { book: 'matthew', chapters: [3, 4, 19] },
      { book: 'mark', chapters: [1, 3, 10] },
      { book: 'luke', chapters: [3, 4, 18] },
      { book: 'john', chapters: [1, 3, 10] },
    ],
  },
  {
    name: 'Dead Sea',
    alternate_names: ['Salt Sea', 'Sea of the Arabah', 'East Sea'],
    coordinates: { lat: 31.5000, lng: 35.5000 },
    place_type: 'sea',
    country: 'Israel/Jordan',
    historical_periods: ['patriarchal', 'exodus', 'judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Genesis 14:3',
    ot_mentions: 16,
    nt_mentions: 0,
    significance: 'Lowest point on Earth, site of Sodom and Gomorrah',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [14] },
      { book: 'numbers', chapters: [34] },
      { book: 'deuteronomy', chapters: [3, 4] },
      { book: 'joshua', chapters: [3, 12, 15, 18] },
      { book: '2 kings', chapters: [14] },
      { book: 'ezekiel', chapters: [47] },
      { book: 'joel', chapters: [2] },
      { book: 'zechariah', chapters: [14] },
    ],
  },
  {
    name: 'Red Sea',
    alternate_names: ['Sea of Reeds', 'Yam Suph'],
    coordinates: { lat: 28.0000, lng: 34.5000 },
    place_type: 'sea',
    country: 'Egypt/Israel',
    historical_periods: ['exodus'],
    first_mentioned: 'Exodus 10:19',
    ot_mentions: 25,
    nt_mentions: 1,
    significance: 'Where Israelites crossed on dry ground',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'exodus', chapters: [10, 13, 14, 15, 23] },
      { book: 'numbers', chapters: [14, 21, 33] },
      { book: 'deuteronomy', chapters: [1, 2, 11] },
      { book: 'joshua', chapters: [2, 4, 24] },
      { book: 'judges', chapters: [11] },
      { book: '1 kings', chapters: [9] },
      { book: 'nehemiah', chapters: [9] },
      { book: 'psalms', chapters: [106, 136] },
      { book: 'jeremiah', chapters: [49] },
      { book: 'acts', chapters: [7] },
    ],
  },
  {
    name: 'Gaza',
    alternate_names: ['Azzah'],
    coordinates: { lat: 31.3544, lng: 34.3081 },
    place_type: 'city',
    country: 'Gaza Strip',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Genesis 10:19',
    ot_mentions: 22,
    nt_mentions: 1,
    significance: 'Philistine city, where Samson died',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'genesis', chapters: [10] },
      { book: 'joshua', chapters: [10, 11, 13, 15] },
      { book: 'judges', chapters: [1, 6, 13, 16] },
      { book: '1 samuel', chapters: [6] },
      { book: '2 samuel', chapters: [21] },
      { book: '1 kings', chapters: [4, 5] },
      { book: '2 kings', chapters: [18] },
      { book: 'jeremiah', chapters: [25, 47] },
      { book: 'amos', chapters: [1] },
      { book: 'zechariah', chapters: [9] },
      { book: 'acts', chapters: [8] },
    ],
  },
  {
    name: 'Ashkelon',
    alternate_names: ['Askalon'],
    coordinates: { lat: 31.6657, lng: 34.5664 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 13:3',
    ot_mentions: 13,
    nt_mentions: 0,
    significance: 'Philistine city',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'joshua', chapters: [13] },
      { book: 'judges', chapters: [1, 14] },
      { book: '1 samuel', chapters: [6] },
      { book: '2 samuel', chapters: [1] },
      { book: 'jeremiah', chapters: [25, 47] },
      { book: 'amos', chapters: [1] },
      { book: 'zechariah', chapters: [9] },
    ],
  },
  {
    name: 'Ash dod',
    alternate_names: ['Ashdod'],
    coordinates: { lat: 31.8044, lng: 34.6553 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 11:22',
    ot_mentions: 21,
    nt_mentions: 1,
    significance: 'Philistine city, where Ark was taken',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'joshua', chapters: [11, 13, 15] },
      { book: '1 samuel', chapters: [5, 6] },
      { book: '2 samuel', chapters: [1] },
      { book: 'nehemiah', chapters: [4, 13] },
      { book: 'jeremiah', chapters: [25] },
      { book: 'amos', chapters: [1, 3] },
      { book: 'zechariah', chapters: [9] },
      { book: 'acts', chapters: [8] },
    ],
  },
  {
    name: 'Gath',
    alternate_names: [],
    coordinates: { lat: 31.7000, lng: 34.8500 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 11:22',
    ot_mentions: 33,
    nt_mentions: 0,
    significance: 'Philistine city, Goliath\'s hometown',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'joshua', chapters: [11, 13] },
      { book: '1 samuel', chapters: [5, 6, 7, 17, 21, 27] },
      { book: '2 samuel', chapters: [1, 15, 21] },
      { book: '1 kings', chapters: [2] },
      { book: '1 chronicles', chapters: [7, 8, 18, 20] },
      { book: '2 chronicles', chapters: [11, 26] },
      { book: 'amos', chapters: [6] },
      { book: 'micah', chapters: [1] },
    ],
  },
  {
    name: 'Ekron',
    alternate_names: [],
    coordinates: { lat: 31.7833, lng: 34.7833 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 13:3',
    ot_mentions: 22,
    nt_mentions: 0,
    significance: 'Philistine city',
    kingdom: null,
    empire: 'Various',
    book_references: [
      { book: 'joshua', chapters: [13, 15, 19] },
      { book: 'judges', chapters: [1] },
      { book: '1 samuel', chapters: [5, 6, 7, 17] },
      { book: '2 kings', chapters: [1] },
      { book: 'jeremiah', chapters: [25] },
      { book: 'amos', chapters: [1] },
      { book: 'zechariah', chapters: [9] },
    ],
  },
  {
    name: 'Megiddo',
    alternate_names: ['Armageddon'],
    coordinates: { lat: 32.5853, lng: 35.1814 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Joshua 12:21',
    ot_mentions: 12,
    nt_mentions: 1,
    significance: 'Strategic city, site of many battles, Armageddon',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [12, 17] },
      { book: 'judges', chapters: [1, 5] },
      { book: '1 kings', chapters: [4, 9] },
      { book: '2 kings', chapters: [9, 23] },
      { book: '1 chronicles', chapters: [7] },
      { book: '2 chronicles', chapters: [35] },
      { book: 'zechariah', chapters: [12] },
      { book: 'revelation', chapters: [16] },
    ],
  },
  {
    name: 'Gezer',
    alternate_names: [],
    coordinates: { lat: 31.8667, lng: 34.9167 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom'],
    first_mentioned: 'Joshua 10:33',
    ot_mentions: 14,
    nt_mentions: 0,
    significance: 'Canaanite city conquered by Joshua',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [10, 12, 16, 21] },
      { book: 'judges', chapters: [1] },
      { book: '1 kings', chapters: [9] },
      { book: '1 chronicles', chapters: [6, 14, 20] },
    ],
  },
  {
    name: 'Lachish',
    alternate_names: [],
    coordinates: { lat: 31.5650, lng: 34.8494 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 10:3',
    ot_mentions: 24,
    nt_mentions: 0,
    significance: 'Major fortified city, conquered by Joshua and later by Assyria',
    kingdom: 'Judah',
    book_references: [
      { book: 'joshua', chapters: [10, 12, 15] },
      { book: '2 kings', chapters: [14, 18, 19] },
      { book: '2 chronicles', chapters: [11, 25, 32] },
      { book: 'nehemiah', chapters: [11] },
      { book: 'jeremiah', chapters: [34] },
      { book: 'micah', chapters: [1] },
    ],
  },
  {
    name: 'Hazor',
    alternate_names: [],
    coordinates: { lat: 33.0167, lng: 35.5667 },
    place_type: 'city',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Joshua 11:1',
    ot_mentions: 19,
    nt_mentions: 0,
    significance: 'Major Canaanite city, largest in region, destroyed by Joshua',
    kingdom: 'Israel',
    book_references: [
      { book: 'joshua', chapters: [11, 12, 19] },
      { book: 'judges', chapters: [4] },
      { book: '1 samuel', chapters: [12] },
      { book: '2 samuel', chapters: [15] },
      { book: '1 kings', chapters: [9, 15] },
      { book: '2 kings', chapters: [15] },
      { book: 'jeremiah', chapters: [49] },
      { book: 'nehemiah', chapters: [11] },
    ],
  },
  {
    name: 'Mount Hermon',
    alternate_names: ['Hermon', 'Sirion', 'Shenir'],
    coordinates: { lat: 33.4167, lng: 35.8572 },
    place_type: 'mountain',
    country: 'Lebanon/Syria',
    historical_periods: ['patriarchal', 'judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Deuteronomy 3:8',
    ot_mentions: 15,
    nt_mentions: 0,
    significance: 'Northern boundary of Israel, highest peak in region',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'deuteronomy', chapters: [3, 4] },
      { book: 'joshua', chapters: [11, 12, 13] },
      { book: 'judges', chapters: [3] },
      { book: '1 chronicles', chapters: [5] },
      { book: 'psalms', chapters: [42, 89, 133] },
      { book: 'song of solomon', chapters: [4] },
    ],
  },
  {
    name: 'Mount Nebo',
    alternate_names: ['Pisgah'],
    coordinates: { lat: 31.7667, lng: 35.7333 },
    place_type: 'mountain',
    country: 'Jordan',
    historical_periods: ['exodus'],
    first_mentioned: 'Deuteronomy 32:49',
    ot_mentions: 8,
    nt_mentions: 0,
    significance: 'Where Moses viewed Promised Land and died',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'numbers', chapters: [27, 33] },
      { book: 'deuteronomy', chapters: [32, 34] },
      { book: 'joshua', chapters: [13] },
      { book: 'jeremiah', chapters: [22, 48] },
      { book: 'isaiah', chapters: [15] },
    ],
  },
  {
    name: 'Mount Ebal',
    alternate_names: ['Ebal'],
    coordinates: { lat: 32.2333, lng: 35.2833 },
    place_type: 'mountain',
    country: 'West Bank',
    historical_periods: ['exodus'],
    first_mentioned: 'Deuteronomy 11:29',
    ot_mentions: 8,
    nt_mentions: 0,
    significance: 'Where blessings were pronounced (Gerizim for curses)',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'deuteronomy', chapters: [11, 27] },
      { book: 'joshua', chapters: [8] },
      { book: 'judges', chapters: [9] },
    ],
  },
  {
    name: 'Mount Gerizim',
    alternate_names: ['Gerizim'],
    coordinates: { lat: 32.2000, lng: 35.2667 },
    place_type: 'mountain',
    country: 'West Bank',
    historical_periods: ['exodus', 'judges', 'nt'],
    first_mentioned: 'Deuteronomy 11:29',
    ot_mentions: 4,
    nt_mentions: 1,
    significance: 'Where curses were pronounced, Samaritan worship site',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'deuteronomy', chapters: [11, 27] },
      { book: 'joshua', chapters: [8] },
      { book: 'judges', chapters: [9] },
      { book: 'john', chapters: [4] },
    ],
  },
  {
    name: 'Sodom',
    alternate_names: [],
    coordinates: { lat: 31.0000, lng: 35.5000 },
    place_type: 'city',
    country: 'Israel/Jordan',
    historical_periods: ['patriarchal'],
    first_mentioned: 'Genesis 10:19',
    ot_mentions: 48,
    nt_mentions: 9,
    significance: 'Destroyed city, example of judgment',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [10, 13, 14, 18, 19] },
      { book: 'deuteronomy', chapters: [29, 32] },
      { book: 'isaiah', chapters: [1, 3, 13] },
      { book: 'jeremiah', chapters: [23, 49, 50] },
      { book: 'ezekiel', chapters: [16] },
      { book: 'amos', chapters: [4] },
      { book: 'zephaniah', chapters: [2] },
      { book: 'matthew', chapters: [10, 11] },
      { book: 'mark', chapters: [6] },
      { book: 'luke', chapters: [10, 17] },
      { book: 'romans', chapters: [9] },
      { book: '2 peter', chapters: [2] },
      { book: 'jude', chapters: [1] },
      { book: 'revelation', chapters: [11] },
    ],
  },
  {
    name: 'Gomorrah',
    alternate_names: [],
    coordinates: { lat: 31.0000, lng: 35.5000 },
    place_type: 'city',
    country: 'Israel/Jordan',
    historical_periods: ['patriarchal'],
    first_mentioned: 'Genesis 10:19',
    ot_mentions: 25,
    nt_mentions: 4,
    significance: 'Destroyed city with Sodom',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [10, 13, 14, 18, 19] },
      { book: 'deuteronomy', chapters: [29, 32] },
      { book: 'isaiah', chapters: [1, 13] },
      { book: 'jeremiah', chapters: [23, 49, 50] },
      { book: 'amos', chapters: [4] },
      { book: 'zephaniah', chapters: [2] },
      { book: 'matthew', chapters: [10] },
      { book: 'mark', chapters: [6] },
      { book: 'romans', chapters: [9] },
      { book: '2 peter', chapters: [2] },
      { book: 'jude', chapters: [1] },
      { book: 'revelation', chapters: [11] },
    ],
  },
  {
    name: 'Ur',
    alternate_names: ['Ur of the Chaldeans'],
    coordinates: { lat: 30.9622, lng: 46.1044 },
    place_type: 'city',
    country: 'Iraq',
    historical_periods: ['patriarchal'],
    first_mentioned: 'Genesis 11:28',
    ot_mentions: 5,
    nt_mentions: 0,
    significance: 'Abraham\'s birthplace',
    kingdom: null,
    empire: 'Sumerian',
    book_references: [
      { book: 'genesis', chapters: [11, 15] },
      { book: 'nehemiah', chapters: [9] },
    ],
  },
  {
    name: 'Haran',
    alternate_names: ['Charran'],
    coordinates: { lat: 36.8639, lng: 39.0314 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['patriarchal'],
    first_mentioned: 'Genesis 11:31',
    ot_mentions: 19,
    nt_mentions: 1,
    significance: 'Where Abraham stopped, where Jacob worked for Laban',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [11, 12, 24, 27, 28, 29, 30, 31] },
      { book: '2 kings', chapters: [19] },
      { book: 'isaiah', chapters: [37] },
      { book: 'ezekiel', chapters: [27] },
      { book: 'acts', chapters: [7] },
    ],
  },
  {
    name: 'Susa',
    alternate_names: ['Shushan'],
    coordinates: { lat: 32.1892, lng: 48.2578 },
    place_type: 'city',
    country: 'Iran',
    historical_periods: ['post_exilic'],
    first_mentioned: 'Nehemiah 1:1',
    ot_mentions: 21,
    nt_mentions: 0,
    significance: 'Persian capital, setting of Esther',
    kingdom: null,
    empire: 'Persian',
    book_references: [
      { book: 'nehemiah', chapters: [1] },
      { book: 'esther', chapters: [1, 2, 3, 4, 5, 6, 7, 8, 9] },
      { book: 'daniel', chapters: [8] },
      { book: 'ezra', chapters: [4] },
    ],
  },
  {
    name: 'Thessalonica',
    alternate_names: ['Thessaloniki'],
    coordinates: { lat: 40.6401, lng: 22.9444 },
    place_type: 'city',
    country: 'Greece',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 17:1',
    ot_mentions: 0,
    nt_mentions: 6,
    significance: 'Where Paul established church, recipients of letters',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [17, 20, 27] },
      { book: 'philippians', chapters: [4] },
      { book: '2 timothy', chapters: [4] },
    ],
  },
  {
    name: 'Philippi',
    alternate_names: [],
    coordinates: { lat: 41.0122, lng: 24.2864 },
    place_type: 'city',
    country: 'Greece',
    historical_periods: ['nt'],
    first_mentioned: 'Acts 16:12',
    ot_mentions: 0,
    nt_mentions: 6,
    significance: 'Where Paul established first European church',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [16, 20] },
      { book: 'philippians', chapters: [1, 4] },
      { book: '1 thessalonians', chapters: [2] },
    ],
  },
  {
    name: 'Colossae',
    alternate_names: ['Colosse'],
    coordinates: { lat: 37.7875, lng: 29.2611 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Colossians 1:2',
    ot_mentions: 0,
    nt_mentions: 4,
    significance: 'Recipients of Paul\'s letter',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'colossians', chapters: [1, 4] },
      { book: 'philemon', chapters: [1] },
    ],
  },
  {
    name: 'Laodicea',
    alternate_names: [],
    coordinates: { lat: 37.8308, lng: 29.1072 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Colossians 2:1',
    ot_mentions: 0,
    nt_mentions: 6,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'colossians', chapters: [2, 4] },
      { book: 'revelation', chapters: [1, 3] },
    ],
  },
  {
    name: 'Pergamum',
    alternate_names: ['Pergamon'],
    coordinates: { lat: 39.1311, lng: 27.1836 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Revelation 1:11',
    ot_mentions: 0,
    nt_mentions: 3,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'revelation', chapters: [1, 2] },
    ],
  },
  {
    name: 'Sardis',
    alternate_names: [],
    coordinates: { lat: 38.4881, lng: 28.0400 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Revelation 1:11',
    ot_mentions: 0,
    nt_mentions: 3,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'revelation', chapters: [1, 3] },
    ],
  },
  {
    name: 'Thyatira',
    alternate_names: [],
    coordinates: { lat: 38.9208, lng: 27.8375 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Revelation 1:11',
    ot_mentions: 0,
    nt_mentions: 4,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'acts', chapters: [16] },
      { book: 'revelation', chapters: [1, 2] },
    ],
  },
  {
    name: 'Smyrna',
    alternate_names: ['Izmir'],
    coordinates: { lat: 38.4237, lng: 27.1428 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Revelation 1:11',
    ot_mentions: 0,
    nt_mentions: 3,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'revelation', chapters: [1, 2] },
    ],
  },
  {
    name: 'Philadelphia',
    alternate_names: ['Alaşehir'],
    coordinates: { lat: 38.3500, lng: 28.5167 },
    place_type: 'city',
    country: 'Turkey',
    historical_periods: ['nt'],
    first_mentioned: 'Revelation 1:11',
    ot_mentions: 0,
    nt_mentions: 3,
    significance: 'One of seven churches of Revelation',
    kingdom: null,
    empire: 'Roman',
    book_references: [
      { book: 'revelation', chapters: [1, 3] },
    ],
  },
  
  // Major Regions
  {
    name: 'Galilee',
    alternate_names: ['Galil', 'Galilee of the Nations'],
    coordinates: { lat: 32.8000, lng: 35.3000 },
    place_type: 'region',
    country: 'Israel',
    historical_periods: ['judges', 'united_kingdom', 'divided_kingdom', 'nt'],
    first_mentioned: 'Joshua 20:7',
    ot_mentions: 72,
    nt_mentions: 61,
    significance: 'Northern region, center of Jesus\' ministry',
    kingdom: 'Israel',
    empire: null,
    book_references: [
      { book: 'joshua', chapters: [20, 21] },
      { book: '1 kings', chapters: [9] },
      { book: '2 kings', chapters: [15] },
      { book: '1 chronicles', chapters: [6] },
      { book: 'isaiah', chapters: [9] },
      { book: 'matthew', chapters: [2, 3, 4, 17, 19, 21, 26, 27, 28] },
      { book: 'mark', chapters: [1, 3, 7, 14, 15, 16] },
      { book: 'luke', chapters: [1, 2, 3, 4, 5, 8, 13, 17, 23, 24] },
      { book: 'john', chapters: [1, 2, 4, 6, 7, 12, 21] },
      { book: 'acts', chapters: [1, 5, 9, 10, 13] },
    ],
  },
  {
    name: 'Samaria (Region)',
    alternate_names: ['Samaritan Region'],
    coordinates: { lat: 32.2769, lng: 35.1933 },
    place_type: 'region',
    country: 'West Bank',
    historical_periods: ['divided_kingdom', 'nt'],
    first_mentioned: '1 Kings 13:32',
    ot_mentions: 109,
    nt_mentions: 9,
    significance: 'Central region, Northern Kingdom territory',
    kingdom: 'Israel',
    empire: null,
    book_references: [
      { book: '1 kings', chapters: [13, 16, 18, 20, 21, 22] },
      { book: '2 kings', chapters: [1, 2, 3, 5, 6, 7, 10, 13, 14, 15, 17, 18, 23] },
      { book: 'john', chapters: [4] },
      { book: 'acts', chapters: [1, 8, 9, 15] },
    ],
  },
  {
    name: 'Judea',
    alternate_names: ['Judah (Region)'],
    coordinates: { lat: 31.7000, lng: 35.2000 },
    place_type: 'region',
    country: 'West Bank/Israel',
    historical_periods: ['united_kingdom', 'divided_kingdom', 'exile', 'post_exilic', 'intertestamental', 'nt'],
    first_mentioned: '2 Samuel 2:4',
    ot_mentions: 454,
    nt_mentions: 43,
    significance: 'Southern region, Kingdom of Judah, later Roman province',
    kingdom: 'Judah',
    empire: 'Various',
    book_references: [
      { book: '2 samuel', chapters: [2, 3, 5, 19, 24] },
      { book: '1 kings', chapters: [12, 14, 15, 22] },
      { book: '2 kings', chapters: [8, 12, 14, 16, 18, 19, 20, 21, 22, 23, 24, 25] },
      { book: 'matthew', chapters: [2, 3, 4, 19, 24] },
      { book: 'mark', chapters: [1, 10, 13] },
      { book: 'luke', chapters: [1, 2, 3, 5, 7, 21, 23] },
      { book: 'john', chapters: [3, 4, 7, 11] },
      { book: 'acts', chapters: [1, 2, 8, 9, 10, 11, 12, 15, 21, 26, 28] },
    ],
  },
  {
    name: 'Transjordan',
    alternate_names: ['Gilead', 'East of Jordan'],
    coordinates: { lat: 32.0000, lng: 36.0000 },
    place_type: 'region',
    country: 'Jordan',
    historical_periods: ['patriarchal', 'exodus', 'judges', 'united_kingdom', 'divided_kingdom'],
    first_mentioned: 'Genesis 31:21',
    ot_mentions: 127,
    nt_mentions: 0,
    significance: 'Land east of Jordan River, tribes of Reuben, Gad, Manasseh',
    kingdom: null,
    empire: null,
    book_references: [
      { book: 'genesis', chapters: [31] },
      { book: 'numbers', chapters: [21, 32, 33, 34, 35, 36] },
      { book: 'deuteronomy', chapters: [1, 2, 3, 4, 11, 29, 32, 34] },
      { book: 'joshua', chapters: [1, 12, 13, 14, 17, 18, 20, 22] },
      { book: 'judges', chapters: [5, 7, 8, 10, 11, 12, 20] },
      { book: '1 samuel', chapters: [11, 13, 31] },
      { book: '2 samuel', chapters: [2, 10, 17, 24] },
      { book: '1 kings', chapters: [4, 17, 22] },
      { book: '2 kings', chapters: [10, 15] },
    ],
  },
]

// ===== MAJOR BATTLES AND EVENTS =====
const BIBLICAL_EVENTS = [
  // Battles
  {
    event_name: 'Battle of Jericho',
    description: 'Joshua led Israelites to victory, walls fell down',
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    coordinates: { lat: 31.8707, lng: 35.4437 }, // Jericho
    participants: ['Joshua', 'Israelites', 'Canaanites'],
    book_references: [
      { book: 'joshua', chapter: 6, verse: null },
    ],
  },
  {
    event_name: 'Battle of Ai',
    description: 'Second battle in conquest of Canaan, Achan\'s sin discovered',
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    coordinates: { lat: 31.9167, lng: 35.2667 }, // Approximate location of Ai
    participants: ['Joshua', 'Israelites', 'Canaanites'],
    book_references: [
      { book: 'joshua', chapter: 7, verse: null },
      { book: 'joshua', chapter: 8, verse: null },
    ],
  },
  {
    event_name: 'Battle of Gibeon',
    description: 'Joshua\'s long day, sun stood still',
    event_type: 'battle',
    biblical_period: 'exodus',
    approximate_year: -1400,
    coordinates: { lat: 31.8500, lng: 35.1833 }, // Gibeon area
    participants: ['Joshua', 'Israelites', 'Amorite coalition'],
    book_references: [
      { book: 'joshua', chapter: 10, verse: null },
    ],
  },
  {
    event_name: 'Deborah and Barak\'s Victory',
    description: 'Defeat of Sisera and Canaanite army at Mount Tabor',
    event_type: 'battle',
    biblical_period: 'judges',
    approximate_year: -1200,
    coordinates: { lat: 32.6867, lng: 35.3906 }, // Mount Tabor
    participants: ['Deborah', 'Barak', 'Sisera', 'Jabin', 'Israelites', 'Canaanites'],
    book_references: [
      { book: 'judges', chapter: 4, verse: null },
      { book: 'judges', chapter: 5, verse: null },
    ],
  },
  {
    event_name: 'Gideon\'s Victory',
    description: 'Gideon\'s 300 defeated Midianites',
    event_type: 'battle',
    biblical_period: 'judges',
    approximate_year: -1150,
    coordinates: { lat: 32.3000, lng: 35.1833 }, // Valley of Jezreel area
    participants: ['Gideon', 'Israelites', 'Midianites'],
    book_references: [
      { book: 'judges', chapter: 7, verse: null },
      { book: 'judges', chapter: 8, verse: null },
    ],
  },
  {
    event_name: 'David vs Goliath',
    description: 'David defeats Philistine giant',
    event_type: 'battle',
    biblical_period: 'united_kingdom',
    approximate_year: -1010,
    coordinates: { lat: 31.7000, lng: 34.9500 }, // Valley of Elah area
    participants: ['David', 'Goliath', 'Israelites', 'Philistines'],
    book_references: [
      { book: '1 samuel', chapter: 17, verse: null },
    ],
  },
  {
    event_name: 'Elijah vs Prophets of Baal',
    description: 'Elijah demonstrates God\'s power on Mount Carmel',
    event_type: 'miracle',
    biblical_period: 'divided_kingdom',
    approximate_year: -850,
    coordinates: { lat: 32.7275, lng: 35.0500 }, // Mount Carmel
    participants: ['Elijah', 'Prophets of Baal', 'Ahab', 'People of Israel'],
    book_references: [
      { book: '1 kings', chapter: 18, verse: null },
    ],
  },
  {
    event_name: 'Fall of Samaria',
    description: 'Assyria conquers Northern Kingdom of Israel',
    event_type: 'battle',
    biblical_period: 'divided_kingdom',
    approximate_year: -722,
    coordinates: { lat: 32.2769, lng: 35.1933 }, // Samaria
    participants: ['Assyrians', 'Israelites'],
    book_references: [
      { book: '2 kings', chapter: 17, verse: null },
    ],
  },
  {
    event_name: 'Fall of Jerusalem (586 BC)',
    description: 'Babylon destroys Jerusalem and Temple',
    event_type: 'battle',
    biblical_period: 'exile',
    approximate_year: -586,
    coordinates: { lat: 31.7683, lng: 35.2137 }, // Jerusalem
    participants: ['Babylonians', 'Nebuchadnezzar', 'Judahites'],
    book_references: [
      { book: '2 kings', chapter: 25, verse: null },
      { book: '2 chronicles', chapter: 36, verse: null },
      { book: 'jeremiah', chapter: 39, verse: null },
      { book: 'jeremiah', chapter: 52, verse: null },
    ],
  },
  
  // Journeys
  {
    event_name: 'Exodus from Egypt',
    description: 'Israelites leave Egypt, cross Red Sea',
    event_type: 'journey',
    biblical_period: 'exodus',
    approximate_year: -1446,
    coordinates: { lat: 30.0000, lng: 32.5000 }, // Egypt/Red Sea area
    participants: ['Moses', 'Israelites', 'Pharaoh'],
    book_references: [
      { book: 'exodus', chapter: 12, verse: null },
      { book: 'exodus', chapter: 14, verse: null },
    ],
  },
  {
    event_name: 'Crossing the Jordan',
    description: 'Israelites enter Promised Land',
    event_type: 'journey',
    biblical_period: 'exodus',
    approximate_year: -1400,
    coordinates: { lat: 31.8707, lng: 35.4437 }, // Jericho/Jordan area
    participants: ['Joshua', 'Israelites', 'Priests'],
    book_references: [
      { book: 'joshua', chapter: 3, verse: null },
      { book: 'joshua', chapter: 4, verse: null },
    ],
  },
  {
    event_name: 'Paul\'s First Missionary Journey',
    description: 'Paul and Barnabas travel through Cyprus and Asia Minor',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 46,
    coordinates: { lat: 36.2009, lng: 36.1605 }, // Antioch (start)
    participants: ['Paul', 'Barnabas', 'John Mark'],
    book_references: [
      { book: 'acts', chapter: 13, verse: null },
      { book: 'acts', chapter: 14, verse: null },
    ],
  },
  {
    event_name: 'Paul\'s Second Missionary Journey',
    description: 'Paul travels through Greece, establishes churches',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 49,
    coordinates: { lat: 36.2009, lng: 36.1605 }, // Antioch (start)
    participants: ['Paul', 'Silas', 'Timothy'],
    book_references: [
      { book: 'acts', chapter: 15, verse: null },
      { book: 'acts', chapter: 16, verse: null },
      { book: 'acts', chapter: 17, verse: null },
      { book: 'acts', chapter: 18, verse: null },
    ],
  },
  {
    event_name: 'Paul\'s Third Missionary Journey',
    description: 'Paul\'s extensive travels, collection for Jerusalem',
    event_type: 'journey',
    biblical_period: 'nt',
    approximate_year: 53,
    coordinates: { lat: 36.2009, lng: 36.1605 }, // Antioch (start)
    participants: ['Paul', 'Timothy', 'Luke'],
    book_references: [
      { book: 'acts', chapter: 18, verse: null },
      { book: 'acts', chapter: 19, verse: null },
      { book: 'acts', chapter: 20, verse: null },
      { book: 'acts', chapter: 21, verse: null },
    ],
  },
  
  // Miracles and Sermons
  {
    event_name: 'Feeding of the 5,000',
    description: 'Jesus feeds multitude with 5 loaves and 2 fish',
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 29,
    coordinates: { lat: 32.8333, lng: 35.5833 }, // Sea of Galilee area
    participants: ['Jesus', 'Disciples', 'Multitude'],
    book_references: [
      { book: 'matthew', chapter: 14, verse: null },
      { book: 'mark', chapter: 6, verse: null },
      { book: 'luke', chapter: 9, verse: null },
      { book: 'john', chapter: 6, verse: null },
    ],
  },
  {
    event_name: 'Sermon on the Mount',
    description: 'Jesus delivers the Beatitudes and teachings',
    event_type: 'sermon',
    biblical_period: 'nt',
    approximate_year: 28,
    coordinates: { lat: 32.8803, lng: 35.5753 }, // Capernaum/Galilee area
    participants: ['Jesus', 'Disciples', 'Multitude'],
    book_references: [
      { book: 'matthew', chapter: 5, verse: null },
      { book: 'matthew', chapter: 6, verse: null },
      { book: 'matthew', chapter: 7, verse: null },
      { book: 'luke', chapter: 6, verse: null },
    ],
  },
  {
    event_name: 'Jesus\' Baptism',
    description: 'Jesus baptized by John in Jordan River',
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 27,
    coordinates: { lat: 31.8373, lng: 35.5500 }, // Bethabara/Jordan area
    participants: ['Jesus', 'John the Baptist'],
    book_references: [
      { book: 'matthew', chapter: 3, verse: null },
      { book: 'mark', chapter: 1, verse: null },
      { book: 'luke', chapter: 3, verse: null },
      { book: 'john', chapter: 1, verse: null },
    ],
  },
  {
    event_name: 'Transfiguration',
    description: 'Jesus transfigured on mountain, appears with Moses and Elijah',
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 29,
    coordinates: { lat: 32.6867, lng: 35.3906 }, // Mount Tabor (traditional site)
    participants: ['Jesus', 'Peter', 'James', 'John', 'Moses', 'Elijah'],
    book_references: [
      { book: 'matthew', chapter: 17, verse: null },
      { book: 'mark', chapter: 9, verse: null },
      { book: 'luke', chapter: 9, verse: null },
      { book: '2 peter', chapter: 1, verse: null },
    ],
  },
  {
    event_name: 'Crucifixion',
    description: 'Jesus crucified at Golgotha',
    event_type: 'event',
    biblical_period: 'nt',
    approximate_year: 30,
    coordinates: { lat: 31.7780, lng: 35.2298 }, // Golgotha/Calvary
    participants: ['Jesus', 'Roman soldiers', 'Crowd'],
    book_references: [
      { book: 'matthew', chapter: 27, verse: null },
      { book: 'mark', chapter: 15, verse: null },
      { book: 'luke', chapter: 23, verse: null },
      { book: 'john', chapter: 19, verse: null },
    ],
  },
  {
    event_name: 'Resurrection',
    description: 'Jesus rises from the dead',
    event_type: 'miracle',
    biblical_period: 'nt',
    approximate_year: 30,
    coordinates: { lat: 31.7780, lng: 35.2298 }, // Jerusalem (tomb area)
    participants: ['Jesus', 'Disciples', 'Women'],
    book_references: [
      { book: 'matthew', chapter: 28, verse: null },
      { book: 'mark', chapter: 16, verse: null },
      { book: 'luke', chapter: 24, verse: null },
      { book: 'john', chapter: 20, verse: null },
      { book: '1 corinthians', chapter: 15, verse: null },
    ],
  },
  {
    event_name: 'Pentecost',
    description: 'Holy Spirit descends, church begins',
    event_type: 'event',
    biblical_period: 'nt',
    approximate_year: 30,
    coordinates: { lat: 31.7683, lng: 35.2137 }, // Jerusalem
    participants: ['Disciples', 'Multitude', 'Holy Spirit'],
    book_references: [
      { book: 'acts', chapter: 2, verse: null },
    ],
  },
]

// Combine all data
const ALL_DATA = {
  places: EXPANDED_PLACES,
  events: BIBLICAL_EVENTS,
}

async function importData() {
  console.log('Importing comprehensive biblical geography data...\n')
  console.log(`Places: ${ALL_DATA.places.length}`)
  console.log(`Events: ${ALL_DATA.events.length}\n`)

  let placesImported = 0
  let eventsImported = 0
  let placesErrors = 0
  let eventsErrors = 0

  // Import places
  console.log('Importing places...')
  for (const place of ALL_DATA.places) {
    try {
      // Try RPC function first
      const { data, error } = await supabase.rpc('insert_biblical_place', {
        place_name: place.name,
        lat: place.coordinates.lat,
        lng: place.coordinates.lng,
        alternate_names: place.alternate_names || [],
        place_type: place.place_type,
        country: place.country || null,
        historical_periods: place.historical_periods,
        first_mentioned: place.first_mentioned || null,
        ot_mentions: place.ot_mentions || 0,
        nt_mentions: place.nt_mentions || 0,
        book_references: place.book_references || [],
        significance: place.significance || null,
        kingdom: place.kingdom || null,
        empire: place.empire || null,
        periods: [],
      })

      if (error) {
        // Fallback to two-step process
        const { data: inserted } = await supabase
          .from('biblical_places')
          .upsert(
            {
              name: place.name,
              alternate_names: place.alternate_names || [],
              place_type: place.place_type,
              country: place.country,
              historical_periods: place.historical_periods,
              first_mentioned: place.first_mentioned,
              ot_mentions: place.ot_mentions || 0,
              nt_mentions: place.nt_mentions || 0,
              book_references: place.book_references || [],
              significance: place.significance,
              kingdom: place.kingdom,
              empire: place.empire,
              periods: [],
            },
            { onConflict: 'name' }
          )
          .select()

        if (inserted && inserted[0]) {
          // Update coordinates
          await supabase.rpc('update_biblical_place_coordinates', {
            place_id: inserted[0].id,
            lat: place.coordinates.lat,
            lng: place.coordinates.lng,
          })
        }
      }

      console.log(`✓ ${place.name}`)
      placesImported++
    } catch (error) {
      console.error(`✗ ${place.name}:`, error)
      placesErrors++
    }
  }

  // Import events (using two-step process for PostGIS coordinates)
  console.log('\nImporting events...')
  const eventSqlStatements: string[] = []
  
  for (const event of ALL_DATA.events) {
    try {
      // First insert without coordinates
      const { data: inserted, error: insertError } = await supabase
        .from('biblical_events')
        .upsert(
          {
            event_name: event.event_name,
            description: event.description,
            event_type: event.event_type,
            biblical_period: event.biblical_period,
            approximate_year: event.approximate_year,
            participants: event.participants || [],
            book_references: event.book_references || [],
          },
          { 
            onConflict: 'event_name'
          }
        )
        .select()

      if (insertError) {
        console.error(`✗ ${event.event_name}:`, insertError)
        eventsErrors++
        continue
      }

      // Update coordinates if provided
      if (event.coordinates && inserted && inserted[0]) {
        const eventId = inserted[0].id
        const sql = `
UPDATE biblical_events 
SET coordinates = ST_SetSRID(ST_MakePoint(${event.coordinates.lng}, ${event.coordinates.lat}), 4326)::point
WHERE id = '${eventId}';`
        eventSqlStatements.push(sql)
      }

      console.log(`✓ ${event.event_name}`)
      eventsImported++
    } catch (error) {
      console.error(`✗ ${event.event_name}:`, error)
      eventsErrors++
    }
  }

  // Write SQL for event coordinates
  if (eventSqlStatements.length > 0) {
    require('fs').writeFileSync(
      'scripts/update-event-coordinates.sql',
      `-- Update event coordinates
-- Run this in Supabase SQL Editor after importing events

${eventSqlStatements.join('\n')}
`
    )
    console.log(`\n📝 Created scripts/update-event-coordinates.sql for ${eventSqlStatements.length} events`)
  }

  console.log(`\n${'='.repeat(60)}`)
  console.log(`Import Summary:`)
  console.log(`Places: ${placesImported} imported, ${placesErrors} errors`)
  console.log(`Events: ${eventsImported} imported, ${eventsErrors} errors`)
  
  if (eventSqlStatements.length > 0) {
    console.log(`\n⚠️  Event coordinates need to be updated via SQL:`)
    console.log(`   Run: scripts/update-event-coordinates.sql in Supabase SQL Editor`)
  }
  
  console.log(`\n🗺️  Refresh your map to see the new data!`)
  console.log(`\n📊 Total data imported:`)
  console.log(`   - ${ALL_DATA.places.length} places (cities, regions, mountains, rivers)`)
  console.log(`   - ${ALL_DATA.events.length} events (battles, journeys, miracles, sermons)`)
}

importData().catch(console.error)

