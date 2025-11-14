/**
 * Seed AIV Foundational Data
 * 
 * Populates historical contexts, author profiles, political contexts,
 * and cultural concept mappings for the AIV translation system.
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

async function seedHistoricalContexts() {
  console.log('📜 Seeding historical contexts...')

  const contexts = [
    {
      time_period: '1st Century Palestine',
      geographic_region: 'Palestine, Roman Empire',
      date_range_start: 1,
      date_range_end: 100,
      political_context: {
        ruling_power: 'Roman Empire',
        local_governance: 'Roman governors (Pilate, Felix, Festus)',
        military_presence: true,
        tax_system: 'Roman taxation with local collectors',
      },
      cultural_norms: {
        honor_shame: 'Public reputation central to social standing',
        patronage: 'Benefactor-client relationships with obligations',
        purity_laws: 'Ritual purity for temple worship',
        family_structure: 'Extended family units, patriarchal',
      },
      economic_factors: {
        agriculture: 'Primary economy',
        trade: 'Mediterranean trade routes',
        urban_rural: 'Mix of urban centers and rural villages',
        social_classes: 'Elite, middle, poor, slaves',
      },
      religious_background: {
        temple_worship: 'Second Temple in Jerusalem',
        sectarian_movements: 'Pharisees, Sadducees, Essenes, Zealots',
        synagogues: 'Local gathering places for study',
        messianic_expectation: 'Widespread hope for deliverer',
      },
      description: 'The period of Jesus\' ministry and early church, under Roman occupation',
    },
    {
      time_period: 'Exilic Period',
      geographic_region: 'Babylon, Persia',
      date_range_start: -586,
      date_range_end: -538,
      political_context: {
        ruling_power: 'Babylonian Empire (then Persian)',
        local_governance: 'Exiled Jewish community',
        military_presence: true,
        displacement: 'Forced exile from homeland',
      },
      cultural_norms: {
        identity_crisis: 'Loss of land, temple, king',
        adaptation: 'Learning to live in foreign culture',
        preservation: 'Maintaining Jewish identity in diaspora',
      },
      economic_factors: {
        status: 'Captives, some achieved positions',
        agriculture: 'Limited, mostly urban',
      },
      religious_background: {
        temple_destruction: 'No temple worship possible',
        synagogues: 'Emergence of synagogue system',
        scripture_focus: 'Increased emphasis on written Torah',
        prophetic_activity: 'Ezekiel, Second Isaiah',
      },
      description: 'The period of Babylonian exile and early Persian rule',
    },
    {
      time_period: 'Hellenistic Judaism',
      geographic_region: 'Eastern Mediterranean',
      date_range_start: -330,
      date_range_end: -63,
      political_context: {
        ruling_power: 'Ptolemaic then Seleucid Empires',
        local_governance: 'Hellenistic city-states',
        cultural_pressure: 'Greek language and culture dominant',
      },
      cultural_norms: {
        hellenization: 'Adoption of Greek customs',
        resistance: 'Maccabean revolt against Hellenization',
        dual_language: 'Greek and Hebrew/Aramaic',
      },
      economic_factors: {
        trade: 'Expanded Mediterranean commerce',
        urbanization: 'Growth of Greek-style cities',
      },
      religious_background: {
        lxx: 'Translation of Hebrew Bible into Greek (Septuagint)',
        apocrypha: 'New writings in Greek',
        temple: 'Second Temple period',
      },
      description: 'Period of Greek cultural influence on Judaism',
    },
    {
      time_period: 'Early Roman Empire',
      geographic_region: 'Mediterranean',
      date_range_start: -27,
      date_range_end: 200,
      political_context: {
        ruling_power: 'Roman Empire',
        pax_romana: 'Period of relative peace',
        infrastructure: 'Roads, aqueducts, trade networks',
      },
      cultural_norms: {
        roman_law: 'Legal system and citizenship',
        urban_culture: 'City-based civilization',
        religious_tolerance: 'Generally tolerant of local religions',
      },
      economic_factors: {
        prosperity: 'Economic expansion',
        trade: 'Extensive trade networks',
        slavery: 'Significant slave economy',
      },
      religious_background: {
        pluralism: 'Multiple religions coexisting',
        mystery_cults: 'Various mystery religions',
        emperor_worship: 'Imperial cult',
        christianity_emergence: 'Rise of Christianity',
      },
      description: 'The period of Roman imperial expansion and early Christianity',
    },
    {
      time_period: 'Patriarchal Era (Abrahamic)',
      geographic_region: 'Canaan, Mesopotamia, Egypt',
      date_range_start: -2100,
      date_range_end: -1700,
      political_context: {
        ruling_power: 'City-states and tribal coalitions',
        governance: 'Clan-based leadership',
        treaties: 'Suzerain-vassal treaties with regional kings',
      },
      cultural_norms: {
        kinship_loyalty: 'Household allegiance defined identity',
        hospitality: 'Protection and provision for travelers',
        oath_swearing: 'Binding agreements sealed with rituals',
      },
      economic_factors: {
        pastoralism: 'Semi-nomadic herding economy',
        agriculture: 'Seasonal farming in Canaan',
        trade: 'Caravan routes linking Mesopotamia and Egypt',
      },
      religious_background: {
        patriarchal_worship: 'Altars and theophanies in open spaces',
        covenant_practice: 'Divine promises tied to land and offspring',
        family_gods: 'Household deities contrasted with Yahweh',
      },
      description: 'Era of the patriarchs where covenant identity and kinship loyalty were forged.',
    },
    {
      time_period: 'Exodus and Wilderness Wanderings',
      geographic_region: 'Egypt, Sinai Peninsula, Transjordan',
      date_range_start: -1446,
      date_range_end: -1406,
      political_context: {
        ruling_power: 'New Kingdom Egypt',
        oppression: 'Forced labor and imperial control',
        transition: 'Formation of a covenant nation under Yahweh',
      },
      cultural_norms: {
        liberation_memory: 'Passover as identity-forming event',
        law_receiving: 'Torah given as covenant charter',
        camp_structure: 'Tribal organization around tabernacle',
      },
      economic_factors: {
        manna_provision: 'Divine sustenance in wilderness',
        nomadic_life: 'Tent dwelling and portable worship',
        plunder: 'Resources carried from Egypt',
      },
      religious_background: {
        tabernacle: 'Mobile sanctuary and sacrificial system',
        priesthood: 'Aaronic priesthood established',
        covenant: 'Sinai covenant with stipulations and blessings',
      },
      description: 'Foundational period of liberation, covenant formation, and wilderness testing.',
    },
    {
      time_period: 'Conquest and Judges',
      geographic_region: 'Canaan',
      date_range_start: -1400,
      date_range_end: -1050,
      political_context: {
        ruling_power: 'Emerging tribal confederation',
        local_governance: 'Charismatic judges deliver Israel',
        external_pressure: 'Philistines, Moabites, Midianites',
      },
      cultural_norms: {
        tribal_identity: 'Loose coalition of tribes',
        covenant_fidelity: 'Cycles of apostasy and repentance',
        inheritance: 'Land allotments by tribe',
      },
      economic_factors: {
        agriculture: 'Transition to settled farming',
        warfare: 'Seasonal battles and plunder',
        tribute: 'Occasional subjugation by foreign powers',
      },
      religious_background: {
        covenant_land: 'Command to resist syncretism',
        shrines: 'Local worship centers (Shiloh, Bethel)',
        charismatic_leadership: 'Spirit-empowered deliverers',
      },
      description: 'Era of tribal confederation marked by cycles of covenant faithfulness and crisis.',
    },
    {
      time_period: 'United Monarchy of Israel',
      geographic_region: 'Israel and Judah',
      date_range_start: -1050,
      date_range_end: -930,
      political_context: {
        ruling_power: 'Monarchy under Saul, David, Solomon',
        governance: 'Centralized kingship with royal bureaucracy',
        expansion: 'Territorial growth and international treaties',
      },
      cultural_norms: {
        royal_psalms: 'Court worship and temple planning',
        wisdom_tradition: 'Diplomatic wisdom literature flourished',
        covenant_loyalty: 'Davidic covenant established',
      },
      economic_factors: {
        taxation: 'Royal taxation to support projects',
        building_programs: 'Temple and palace construction',
        trade_alliances: 'Phoenician partnerships',
      },
      religious_background: {
        ark_centralization: 'Ark brought to Jerusalem',
        temple_preparation: 'Temple planning under David',
        worship_forms: 'Institution of Levitical choirs',
      },
      description: 'Period of unified monarchy with strong political and cultic centralization.',
    },
    {
      time_period: 'Divided Monarchy (Israel and Judah)',
      geographic_region: 'Northern and Southern Kingdoms',
      date_range_start: -930,
      date_range_end: -586,
      political_context: {
        ruling_power: 'Separate monarchies facing Assyrian pressure',
        alliances: 'Treaties with Egypt, Aram, Assyria',
        prophetic_challenge: 'Prophets confront royal policies',
      },
      cultural_norms: {
        temple_competition: 'Northern sanctuaries vs. Jerusalem temple',
        prophetic_tradition: 'Rise of writing prophets',
        social_justice: 'Calls for righteousness and mercy',
      },
      economic_factors: {
        tribute: 'Heavy tribute to Assyria',
        class_divide: 'Elite wealth versus peasant hardship',
        agriculture: 'Terraced farming and wine/oil export',
      },
      religious_background: {
        syncretism: 'Baal worship alongside Yahweh',
        covenant_renewal: 'Periodic reforms (Hezekiah, Josiah)',
        prophetic_warnings: 'Impending exile announced',
      },
      description: 'Era of political fragmentation and prophetic activity leading to exile.',
    },
    {
      time_period: 'Neo-Assyrian Crisis',
      geographic_region: 'Israel, Judah, Assyria',
      date_range_start: -750,
      date_range_end: -612,
      political_context: {
        ruling_power: 'Neo-Assyrian Empire',
        imperial_policy: 'Vassal treaties, mass deportations, military garrisons',
        regional_response: 'Coalitions, tribute, or resistance from Levantine states',
      },
      cultural_norms: {
        diplomatic_letters: 'Royal correspondence negotiating tribute and protection',
        prophetic_advocacy: 'Isaiah, Micah, Hosea confronting imperial reliance',
        fortification: 'Urban defense projects such as Lachish ramparts and Hezekiah\'s tunnel',
      },
      economic_factors: {
        tribute_burden: 'Heavy silver and grain tribute destabilized agrarian economy',
        wartime_taxation: 'Emergency levies to fund fortifications and armies',
        refugee_movement: 'Displaced northerners resettled in Judahite towns',
      },
      religious_background: {
        covenant_crisis: 'Debate over trusting Yahweh versus foreign alliances',
        prophetic_signs: 'Symbolic acts warning against Assyrian dependence',
        reform_moments: 'Hezekiah\'s centralization of worship in Jerusalem',
      },
      description: 'Backdrop for eighth-century prophets where Assyrian domination forced theological and political decisions.',
    },
    {
      time_period: 'Post-Exilic Restoration',
      geographic_region: 'Yehud (Persian Province)',
      date_range_start: -538,
      date_range_end: -332,
      political_context: {
        ruling_power: 'Persian Empire',
        governance: 'Local governors (Zerubbabel, Nehemiah)',
        imperial_policy: 'Religious tolerance under Persian oversight',
      },
      cultural_norms: {
        community_reform: 'Rebuilding identity around Torah',
        intermarriage_debates: 'Boundary maintenance issues',
        festival_renewal: 'Restored feasts and covenant ceremonies',
      },
      economic_factors: {
        rebuilding: 'Temple and wall reconstruction',
        agriculture: 'Restoration of rural economy',
        taxation: 'Persian tribute obligations',
      },
      religious_background: {
        second_temple: 'Temple rebuilt and dedicated',
        scribal_activity: 'Rise of Ezra and Torah reading',
        prophetic_voice: 'Haggai, Zechariah, Malachi',
      },
      description: 'Period of Persian rule focused on temple restoration and covenant renewal.',
    },
    {
      time_period: 'Diaspora Synagogue Networks',
      geographic_region: 'Alexandria, Antioch, Rome, Asia Minor',
      date_range_start: -200,
      date_range_end: 70,
      political_context: {
        ruling_power: 'Hellenistic kingdoms transitioning to Rome',
        legal_status: 'Synagogues recognized as civic associations (collegia)',
        patronage: 'Local benefactors funded meeting houses and scrolls',
      },
      cultural_norms: {
        bilingual_liturgy: 'Hebrew or Aramaic prayers interpreted into Greek',
        civic_mobility: 'Jews participated in guilds while guarding Torah identity',
        communal_governance: 'Archisynagogues and elders managed discipline and charity',
      },
      economic_factors: {
        trade_diaspora: 'Merchants connected Judea to Mediterranean markets',
        philanthropy: 'Alms gathered for Jerusalem temple and impoverished communities',
        professional_guilds: 'Synagogue members embedded within urban craft networks',
      },
      religious_background: {
        scripture_reading: 'Weekly Torah and Prophets readings shaped imagination',
        god_fearers: 'Gentile adherents orbiting synagogues before conversion',
        pilgrimage_links: 'Diaspora delegations traveled to feasts in Jerusalem',
      },
      description: 'Urban diaspora matrix that framed Paul\'s missions and Acts narratives, blending Hellenistic civic life with Torah fidelity.',
    },
    {
      time_period: 'Hasmonean and Herodian Transition',
      geographic_region: 'Judea, Galilee, Idumea',
      date_range_start: -164,
      date_range_end: -4,
      political_context: {
        ruling_power: 'Hasmonean dynasty shifting to Herodian client kings',
        governance: 'Priestly kingship then Roman-backed monarchy',
        factions: 'Rise of Pharisees, Sadducees, Essenes',
      },
      cultural_norms: {
        temple_control: 'Priestly authority contested',
        identity_debates: 'Law observance and Hellenization tension',
        messianic_expectation: 'Hope for Davidic restoration',
      },
      economic_factors: {
        coinage: 'Hasmonean minting and economic nationalism',
        land_consolidation: 'Elite estates versus peasant holdings',
        pilgrimage: 'Temple festivals driving commerce',
      },
      religious_background: {
        apocalyptic_literature: 'Emergence of apocalyptic worldview',
        purity_movements: 'Qumran community and sectarian purity',
        synagogue_network: 'Expansion of local worship centers',
      },
      description: 'Transitional era between Jewish independence and Roman client rule.',
    },
    {
      time_period: 'Greco-Roman Household Codes',
      geographic_region: 'Mediterranean urban centers',
      date_range_start: -50,
      date_range_end: 150,
      political_context: {
        ruling_power: 'Roman Empire with municipal councils',
        civic_expectations: 'Households viewed as microcosms of imperial order',
        legal_frames: 'Paterfamilias held legal authority over dependents and slaves',
      },
      cultural_norms: {
        patronage_webs: 'Households functioned as hubs of reciprocity and status',
        domestic_cults: 'House altars honored ancestors and household gods',
        gender_roles: 'Virtus and pudicitia defined male and female honor codes',
      },
      economic_factors: {
        villa_economies: 'Urban elites managed estates through household staff',
        artisanal_workshops: 'Domestic spaces doubled as production centers',
        dowry_and_inheritance: 'Family wealth transferred through marriages and wills',
      },
      religious_background: {
        household_churches: 'Early Christians met in patron homes such as Priscilla and Aquila',
        ethical_parenesis: 'New Testament household codes adapted familiar moral frames',
        baptismal_identity: 'Reframed status for slaves, women, and children within the body of Christ',
      },
      description: 'Social architecture informing Pauline and Petrine instructions on marriage, parenting, and slavery within the empire.',
    },
    {
      time_period: 'Early Church Expansion',
      geographic_region: 'Jerusalem, Asia Minor, Mediterranean Diaspora',
      date_range_start: 30,
      date_range_end: 120,
      political_context: {
        ruling_power: 'Roman Empire with provincial variations',
        legal_status: 'Christianity seen as Jewish sect, later distinct',
        persecution: 'Periodic local persecutions (Nero, Domitian)',
      },
      cultural_norms: {
        house_churches: 'Believers meeting in homes',
        patronage_networks: 'Support from benefactors like Lydia, Phoebe',
        communal_sharing: 'Koinonia and mutual aid',
      },
      economic_factors: {
        bivocational_ministry: 'Apostles supporting themselves',
        relief_collections: 'Offerings for suffering churches',
        urban_focus: 'Mission centers in major cities',
      },
      religious_background: {
        jewish_gentile_relations: 'Council of Jerusalem resolves inclusion',
        sacramental_practice: 'Baptism and Eucharist in house gatherings',
        mission_strategy: 'Synagogue preaching then outreach to Gentiles',
      },
      description: 'Phase of rapid gospel spread across the Roman world with emerging church structures.',
    },
  ]

  for (const context of contexts) {
    const { error } = await supabase
      .from('historical_contexts')
      .upsert(context, { onConflict: 'time_period' })

    if (error) {
      console.error(`Error seeding ${context.time_period}:`, error)
    } else {
      console.log(`  ✅ ${context.time_period}`)
    }
  }

  return contexts.length
}

async function seedAuthorProfiles() {
  console.log('\n👤 Seeding author profiles...')

  const authors = [
    {
      author_name: 'Paul',
      education_background: 'Pharisaic training under Gamaliel, Greek education',
      cultural_background: 'Hellenistic Jew, Roman citizen',
      occupation: 'Tentmaker',
      temporal_context: '1st Century Palestine',
      geographic_origins: 'Tarsus (Cilicia)',
      known_languages: ['Greek', 'Hebrew', 'Aramaic', 'Latin'],
      target_audience: 'Mixed Jewish/Gentile churches',
      theological_emphasis: {
        justification: 'Central theme',
        unity: 'Jew and Gentile in Christ',
        grace: 'Unmerited favor',
        resurrection: 'Bodily resurrection',
      },
      linguistic_style: {
        style: 'Diatribe, pastoral, argumentative',
        techniques: ['rhetorical_questions', 'chiasm', 'allusion'],
      },
      rhetorical_techniques: ['chiasm', 'inclusio', 'allusion', 'diatribe'],
      theological_concerns: ['justification', 'unity', 'holiness', 'eschatology'],
      confidence_level: 0.9,
    },
    {
      author_name: 'John',
      education_background: 'Likely Greek education, possibly priestly background',
      cultural_background: 'Hellenistic Jew',
      occupation: 'Fisherman, later apostle',
      temporal_context: '1st Century Palestine',
      geographic_origins: 'Galilee',
      known_languages: ['Greek', 'Aramaic'],
      target_audience: 'Greek-speaking churches, possibly Ephesus',
      theological_emphasis: {
        incarnation: 'Word became flesh',
        love: 'Divine and human love (agape)',
        eternal_life: 'Present and future',
        light_darkness: 'Cosmic dualism',
      },
      linguistic_style: {
        style: 'Theological narrative, symbolic',
        techniques: ['symbolism', 'irony', 'double_meaning'],
      },
      rhetorical_techniques: ['symbolism', 'irony', 'inclusio'],
      theological_concerns: ['incarnation', 'love', 'eternal_life', 'truth'],
      confidence_level: 0.85,
    },
    {
      author_name: 'Luke',
      education_background: 'Medical training, Greek education',
      cultural_background: 'Gentile or Hellenistic Jew',
      occupation: 'Physician',
      temporal_context: '1st Century Palestine',
      geographic_origins: 'Possibly Antioch',
      known_languages: ['Greek', 'possibly Aramaic'],
      target_audience: 'Gentile converts, Theophilus',
      theological_emphasis: {
        universal_salvation: 'For all nations',
        holy_spirit: 'Emphasis on Spirit\'s work',
        prayer: 'Importance of prayer',
        women: 'Significant role of women',
      },
      linguistic_style: {
        style: 'Historical narrative, careful research',
        techniques: ['historical_preface', 'eyewitness_accounts'],
      },
      rhetorical_techniques: ['historical_narrative', 'inclusio'],
      theological_concerns: ['universality', 'spirit', 'prayer', 'history'],
      confidence_level: 0.85,
    },
    {
      author_name: 'Matthew',
      education_background: 'Jewish education, possibly scribal training',
      cultural_background: 'Jewish',
      occupation: 'Tax collector (before conversion)',
      temporal_context: '1st Century Palestine',
      geographic_origins: 'Galilee',
      known_languages: ['Greek', 'Hebrew', 'Aramaic'],
      target_audience: 'Jewish Christians',
      theological_emphasis: {
        fulfillment: 'OT prophecies fulfilled',
        kingdom: 'Kingdom of heaven',
        law: 'Jesus as fulfillment of law',
        judgment: 'Final judgment',
      },
      linguistic_style: {
        style: 'Teaching narrative, structured',
        techniques: ['fulfillment_formulas', 'structured_discourse'],
      },
      rhetorical_techniques: ['fulfillment_formulas', 'chiasm'],
      theological_concerns: ['fulfillment', 'kingdom', 'law', 'judgment'],
      confidence_level: 0.8,
    },
    {
      author_name: 'Mark',
      education_background: 'Greek education',
      cultural_background: 'Hellenistic (possibly Roman)',
      occupation: 'Unknown',
      temporal_context: '1st Century Palestine',
      geographic_origins: 'Possibly Rome',
      known_languages: ['Greek'],
      target_audience: 'Roman/Gentile Christians',
      theological_emphasis: {
        messianic_secret: 'Jesus\' identity gradually revealed',
        suffering: 'Suffering servant',
        discipleship: 'Cost of following',
      },
      linguistic_style: {
        style: 'Fast-paced narrative, action-oriented',
        techniques: ['immediacy', 'vivid_detail'],
      },
      rhetorical_techniques: ['sandwich_structure', 'immediacy'],
      theological_concerns: ['messiah', 'suffering', 'discipleship'],
      confidence_level: 0.75,
    },
    {
      author_name: 'Peter',
      education_background: 'Informal education as fisherman, formed by discipleship with Jesus',
      cultural_background: 'Galilean Jew',
      occupation: 'Fisherman turned apostle',
      temporal_context: 'Early Church Expansion',
      geographic_origins: 'Bethsaida/Capernaum',
      known_languages: ['Aramaic', 'Greek'],
      target_audience: 'Diaspora believers facing suffering',
      theological_emphasis: {
        hope: 'Living hope through resurrection',
        holiness: 'Life marked by holiness and submission',
        suffering: 'Suffering produces glory',
      },
      linguistic_style: {
        style: 'Pastoral exhortation with OT allusions',
        techniques: ['midrash', 'household_codes'],
      },
      rhetorical_techniques: ['exhortation', 'eschatological_motivation'],
      theological_concerns: ['perseverance', 'identity', 'witness'],
      confidence_level: 0.78,
    },
    {
      author_name: 'James',
      education_background: 'Jewish Torah training, leader in Jerusalem church',
      cultural_background: 'Jewish',
      occupation: 'Church leader',
      temporal_context: 'Early Church Expansion',
      geographic_origins: 'Jerusalem',
      known_languages: ['Aramaic', 'Greek'],
      target_audience: 'Diaspora Jewish believers',
      theological_emphasis: {
        wisdom: 'Practical wisdom for daily life',
        integrity: 'Wholehearted devotion to God',
        social_justice: 'Care for poor and oppressed',
      },
      linguistic_style: {
        style: 'Wisdom discourse with prophetic edge',
        techniques: ['aphorism', 'diatribe', 'metaphor'],
      },
      rhetorical_techniques: ['imperatives', 'chiasm'],
      theological_concerns: ['faith_and_works', 'speech_ethics', 'community'],
      confidence_level: 0.76,
    },
    {
      author_name: 'Jude',
      education_background: 'Jewish upbringing, exposure to apocalyptic tradition',
      cultural_background: 'Jewish Christian',
      occupation: 'Church teacher',
      temporal_context: 'Early Church Expansion',
      geographic_origins: 'Judah',
      known_languages: ['Greek', 'Aramaic'],
      target_audience: 'Believers contending with false teachers',
      theological_emphasis: {
        contending: 'Defend the faith once delivered',
        judgment: 'Certainty of divine judgment on rebels',
        mercy: 'Show mercy mixed with reverent fear',
      },
      linguistic_style: {
        style: 'Apocalyptic exhortation with Jewish traditions',
        techniques: ['use_of_enoch', 'typology', 'triads'],
      },
      rhetorical_techniques: ['triadic_structure', 'symbolic_language'],
      theological_concerns: ['false_teaching', 'holiness', 'perseverance'],
      confidence_level: 0.7,
    },
    {
      author_name: 'Moses',
      education_background: 'Egyptian court education, wilderness leadership',
      cultural_background: 'Hebrew raised in Egyptian context',
      occupation: 'Prophet and lawgiver',
      temporal_context: 'Exodus and Wilderness Wanderings',
      geographic_origins: 'Goshen/Egypt',
      known_languages: ['Egyptian', 'Hebrew'],
      target_audience: 'Israel in wilderness and on cusp of promised land',
      theological_emphasis: {
        covenant: 'Yahweh\'s covenant stipulations',
        holiness: 'Call to be set apart',
        remembrance: 'Remember acts of deliverance',
      },
      linguistic_style: {
        style: 'Narrative interwoven with legal instruction',
        techniques: ['covenant_structure', 'song_poetry'],
      },
      rhetorical_techniques: ['covenant_sanctions', 'historical_prologue'],
      theological_concerns: ['law', 'worship', 'community_identity'],
      confidence_level: 0.8,
    },
    {
      author_name: 'Isaiah',
      education_background: 'Court prophet with elite training',
      cultural_background: 'Judahite aristocracy',
      occupation: 'Prophet',
      temporal_context: 'Divided Monarchy (Israel and Judah)',
      geographic_origins: 'Jerusalem',
      known_languages: ['Hebrew'],
      target_audience: 'Judah, Jerusalem leadership, exilic and post-exilic readers',
      theological_emphasis: {
        holiness: 'Yahweh\'s holiness and sovereignty',
        remnant: 'Faithful remnant doctrine',
        messiah: 'Servant and royal hope',
      },
      linguistic_style: {
        style: 'Poetic prophecy with rich imagery',
        techniques: ['vision_reports', 'woe_oracles', 'symbolic_children'],
      },
      rhetorical_techniques: ['parallelism', 'sign_acts'],
      theological_concerns: ['justice', 'hope', 'judgment'],
      confidence_level: 0.82,
    },
  ]

  for (const author of authors) {
    const { error } = await supabase
      .from('author_profiles')
      .upsert(author, { onConflict: 'author_name' })

    if (error) {
      console.error(`Error seeding ${author.author_name}:`, error)
    } else {
      console.log(`  ✅ ${author.author_name}`)
    }
  }

  return authors.length
}

async function seedPoliticalContexts() {
  console.log('\n🏛️ Seeding political contexts...')

  const contexts = [
    {
      period: 'Roman Occupation of Palestine',
      date_range_start: -63,
      date_range_end: 135,
      ruling_power: 'Roman Empire',
      local_governance: {
        type: 'Provincial administration',
        governors: 'Prefects/Procurators (Pilate, Felix, Festus)',
        client_kings: 'Herod family',
      },
      tax_systems: {
        type: 'Roman taxation',
        collectors: 'Local tax collectors (publicani)',
        burden: 'Heavy taxation',
      },
      military_presence: true,
      military_structure: {
        legions: 'X Fretensis stationed in region',
        auxiliaries: 'Local auxiliary forces',
      },
      religious_tensions: {
        jewish_roman: 'Tensions over temple, taxes, identity',
        messianic_movements: 'Multiple messianic claimants',
        zealots: 'Revolutionary movements',
      },
      economic_conditions: 'Mixed - some prosperity, significant poverty',
      social_classes: {
        elite: 'Herodian family, priestly aristocracy',
        middle: 'Merchants, artisans',
        poor: 'Peasants, day laborers',
        slaves: 'Significant slave population',
      },
      regions_affected: ['Judea', 'Galilee', 'Samaria', 'Decapolis'],
      description: 'Period of direct Roman rule over Palestine',
    },
    {
      period: 'Persian Province of Yehud',
      date_range_start: -538,
      date_range_end: -332,
      ruling_power: 'Persian Empire',
      local_governance: {
        type: 'Imperial province with local governors',
        governors: 'Zerubbabel, Nehemiah, later high priests',
        legal_framework: 'Imperial law with allowance for Torah',
      },
      tax_systems: {
        type: 'Imperial tribute and temple dues',
        collectors: 'Persian officials and temple administrators',
        burden: 'Moderate but consistent',
      },
      military_presence: true,
      military_structure: {
        garrisons: 'Persian garrisons in key cities',
        defenses: 'Rebuilt walls under Nehemiah',
      },
      religious_tensions: {
        temple_authority: 'Priestly leadership reasserted',
        intermarriage: 'Debate on covenant fidelity',
        samaritan_relations: 'Conflict over temple legitimacy',
      },
      economic_conditions: 'Rebuilding economy with agrarian focus',
      social_classes: {
        elite: 'Priests and Persian-appointed officials',
        middle: 'Artisans, scribes',
        poor: 'Resettled farmers, returning exiles',
        slaves: 'Debt slavery present despite reforms',
      },
      regions_affected: ['Jerusalem', 'Yehud', 'Samaria'],
      description: 'Persian administration overseeing temple restoration and Torah-centered community.',
    },
    {
      period: 'Hasmonean Kingdom',
      date_range_start: -164,
      date_range_end: -63,
      ruling_power: 'Hasmonean dynasty',
      local_governance: {
        type: 'Priestly monarchy',
        governors: 'Hasmonean rulers (Judas, Jonathan, Simon, Hyrcanus)',
        legal_framework: 'Torah interpreted by ruling family',
      },
      tax_systems: {
        type: 'Temple tax plus royal levies',
        collectors: 'High priestly administration',
        burden: 'Used to fund military campaigns',
      },
      military_presence: true,
      military_structure: {
        army: 'Militia and professional soldiers',
        campaigns: 'Expansion into neighboring regions',
      },
      religious_tensions: {
        hellenist_traditionalist: 'Conflict between Hellenizers and faithful',
        sectarianism: 'Rise of Pharisees, Sadducees, Essenes',
        legitimacy: 'Question of priest-kingship authority',
      },
      economic_conditions: 'Relative autonomy with increased trade',
      social_classes: {
        elite: 'Hasmonean family and supporters',
        middle: 'Urban merchants, priests',
        poor: 'Peasant farmers impacted by warfare',
        slaves: 'War captives and household servants',
      },
      regions_affected: ['Judea', 'Galilee', 'Idumea', 'Perea'],
      description: 'Independent Jewish state navigating Hellenistic influence and internal divisions.',
    },
    {
      period: 'Babylonian Exile Administration',
      date_range_start: -586,
      date_range_end: -538,
      ruling_power: 'Babylonian Empire',
      local_governance: {
        type: 'Exilic communities under imperial oversight',
        governors: 'Jewish elders, prophetic leaders',
        legal_framework: 'Imperial law with limited self-governance',
      },
      tax_systems: {
        type: 'Tribute to Babylon',
        collectors: 'Imperial officials',
        burden: 'Heavy taxation and forced labor',
      },
      military_presence: true,
      military_structure: {
        exilic_control: 'Military enforcement of exile',
        homeland: 'Garrisons left in Judah',
      },
      religious_tensions: {
        identity_crisis: 'Question of worship without temple',
        false_prophets: 'Conflict between hopeful and sober voices',
        assimilation: 'Pressure to adopt Babylonian practices',
      },
      economic_conditions: 'Displacement with opportunities for some elites',
      social_classes: {
        elite: 'Exiled nobility serving in court',
        middle: 'Artisans adapting to new context',
        poor: 'Left-behind remnant in devastated land',
        slaves: 'Captive labor force',
      },
      regions_affected: ['Babylon', 'Nippur', 'Judah'],
      description: 'Period of exile shaping theological reflection and communal resilience.',
    },
  ]

  for (const context of contexts) {
    const { error } = await supabase
      .from('political_contexts')
      .upsert(context, { onConflict: 'period' })

    if (error) {
      console.error(`Error seeding ${context.period}:`, error)
    } else {
      console.log(`  ✅ ${context.period}`)
    }
  }

  return contexts.length
}

async function seedCulturalConcepts() {
  console.log('\n🌍 Seeding cultural concept mappings...')

  const concepts = [
    {
      ancient_concept: 'honor_shame',
      ancient_definition: 'Public reputation and social standing based on how one is perceived by the community',
      ancient_context: {
        collectivist: 'Identity tied to group, not individual',
        public: 'Reputation matters more than private feelings',
        restoration: 'Shame can be removed through public acts',
      },
      modern_bridge: 'Social media presence, professional reputation, family honor',
      modern_analogies: [
        'Social media reputation',
        'Professional standing in community',
        'Family honor in traditional cultures',
      ],
      translation_note: 'Render in ways that capture the public, communal dimension of reputation',
      key_indicators: ['honor', 'shame', 'glory', 'reputation', 'face'],
      biblical_examples: [
        { passage: 'Philippians 2:9-11', description: 'God exalts Jesus, giving him highest honor' },
        { passage: '1 Corinthians 11:4-5', description: 'Head covering related to honor/shame' },
      ],
    },
    {
      ancient_concept: 'patronage',
      ancient_definition: 'Benefactor-client relationships with mutual obligations and expectations',
      ancient_context: {
        reciprocal: 'Both parties have obligations',
        hierarchical: 'Unequal but mutually beneficial',
        public: 'Relationships displayed publicly',
      },
      modern_bridge: 'Mentor relationships, networking favors, professional sponsorships',
      modern_analogies: [
        'Mentor-protégé relationships',
        'Professional networking with obligations',
        'Political patronage systems',
      ],
      translation_note: 'Capture reciprocal obligation aspect, not just one-way giving',
      key_indicators: ['patron', 'benefactor', 'client', 'grace', 'favor'],
      biblical_examples: [
        { passage: 'Romans 5:1-2', description: 'God as patron, believers as clients' },
        { passage: 'Ephesians 2:8-9', description: 'Grace as unmerited patronage' },
      ],
    },
    {
      ancient_concept: 'purity_holiness',
      ancient_definition: 'Ritual separation and consecration for divine service, not just moral purity',
      ancient_context: {
        ritual: 'Physical/ceremonial separation',
        temple: 'Temple worship requirements',
        set_apart: 'Dedicated for special purpose',
      },
      modern_bridge: 'Professional standards, ethical boundaries, dedicated service',
      modern_analogies: [
        'Professional certification standards',
        'Ethical boundaries in relationships',
        'Dedicated service to a cause',
      ],
      translation_note: 'Emphasize "set apart for special purpose" not just "morally good"',
      key_indicators: ['holy', 'sanctify', 'pure', 'clean', 'unclean', 'consecrate'],
      biblical_examples: [
        { passage: '1 Peter 1:15-16', description: 'Be holy as God is holy' },
        { passage: '1 Corinthians 6:19-20', description: 'Body as temple, set apart' },
      ],
    },
    {
      ancient_concept: 'covenant',
      ancient_definition: 'Binding relationship with mutual obligations, more than a contract',
      ancient_context: {
        relational: 'Personal relationship, not just legal',
        permanent: 'Lifelong commitment',
        obligations: 'Both parties have responsibilities',
      },
      modern_bridge: 'Marriage vows, adoption, lifelong partnerships',
      modern_analogies: [
        'Marriage covenant',
        'Adoption into family',
        'Lifelong business partnerships',
      ],
      translation_note: 'Emphasize relational, permanent nature, not just legal agreement',
      key_indicators: ['covenant', 'testament', 'promise', 'oath'],
      biblical_examples: [
        { passage: 'Jeremiah 31:31-34', description: 'New covenant' },
        { passage: '1 Corinthians 11:25', description: 'New covenant in blood' },
      ],
    },
    {
      ancient_concept: 'hospitality',
      ancient_definition: 'Obligation to provide protection, provision, and honor to travelers and guests',
      ancient_context: {
        covenantal: 'Hospitality signaled covenant loyalty',
        protective: 'Guests under household protection',
        reciprocal: 'Expectation of future reciprocity',
      },
      modern_bridge: 'Welcoming refugees, safeguarding guests, corporate hospitality culture',
      modern_analogies: [
        'Hosting exchange students or refugees',
        'Corporate client hospitality',
        'Community shelters providing safety',
      ],
      translation_note: 'Translate to capture obligation, honor, and protection dimensions',
      key_indicators: ['welcome', 'stranger', 'guest', 'table', 'lodging'],
      biblical_examples: [
        { passage: 'Genesis 18:1-8', description: 'Abraham welcomes divine visitors with lavish care' },
        { passage: 'Hebrews 13:2', description: 'Hospitality may entertain angels unaware' },
      ],
    },
    {
      ancient_concept: 'kinship_loyalty',
      ancient_definition: 'Covenant faithfulness expressed through steadfast love and obligation to family and tribe',
      ancient_context: {
        familial: 'Family allegiance supersedes individual preference',
        covenantal: 'Hesed as loyal love within covenant',
        restorative: 'Obligations to redeem and protect kin',
      },
      modern_bridge: 'Commitment to family, lifelong friendships, mutual aid networks',
      modern_analogies: [
        'Military “leave no one behind” ethos',
        'Close-knit immigrant communities supporting members',
        'Mutual aid societies providing care',
      ],
      translation_note: 'Render hesed as loyal love or covenant faithfulness rather than generic kindness',
      key_indicators: ['hesed', 'steadfast_love', 'loyalty', 'covenant', 'mercy'],
      biblical_examples: [
        { passage: 'Ruth 1:16-17', description: 'Ruth’s pledge of covenantal loyalty to Naomi' },
        { passage: 'Exodus 34:6-7', description: 'Yahweh abounds in loyal love and faithfulness' },
      ],
    },
    {
      ancient_concept: 'kinsman_redeemer',
      ancient_definition: 'Family member obligated to redeem property, people, or blood on behalf of kin',
      ancient_context: {
        economic: 'Redeems land to keep it within family',
        protective: 'Avenges wrongs against kin',
        restorative: 'Restores family members from slavery or debt',
      },
      modern_bridge: 'Legal guardianship, debt relief advocates, restorative justice mediators',
      modern_analogies: [
        'Legal guardian stepping in to protect minors',
        'Bankruptcy attorney negotiating debt relief',
        'Family advocacy in criminal justice',
      ],
      translation_note: 'Explain go\'el in terms that show legal obligation and compassionate restoration',
      key_indicators: ['redeem', 'goel', 'guardian', 'avenge', 'restore'],
      biblical_examples: [
        { passage: 'Ruth 4:1-10', description: 'Boaz acts as kinsman-redeemer for Naomi and Ruth' },
        { passage: 'Leviticus 25:47-49', description: 'Relative may redeem kin sold into slavery' },
      ],
    },
    {
      ancient_concept: 'temple_presence',
      ancient_definition: 'Sacred space signaling divine residence that required mediation, sacrifice, and purity',
      ancient_context: {
        cosmos: 'Temples mirrored the ordered universe',
        political: 'Temple building legitimized kingship',
        priestly: 'Mediators guarded holy thresholds',
      },
      modern_bridge: 'National monuments, cathedrals, high-security facilities that embody identity and require clearance',
      modern_analogies: [
        'Embassies treated as sovereign soil',
        'Clean rooms requiring special suits',
        'Memorials or capitol buildings symbolizing shared story',
      ],
      translation_note: 'Help readers see the shift from a building to Christ and the Spirit-indwelt people of God',
      key_indicators: ['temple', 'tabernacle', 'glory', 'dwelling', 'holy place'],
      biblical_examples: [
        { passage: 'Exodus 40:34-38', description: 'Glory cloud fills the tabernacle' },
        { passage: 'John 2:19-21', description: 'Jesus identifies himself as the true temple' },
        { passage: '1 Corinthians 3:16', description: 'Community becomes God\'s temple' },
      ],
    },
    {
      ancient_concept: 'sabbath_jubilee',
      ancient_definition: 'Sacred rhythms of rest, release, and restoration baked into Israel\'s economic and spiritual life',
      ancient_context: {
        weekly_rest: 'Every seventh day halted ordinary labor',
        sabbatical_year: 'Land and debts rested every seventh year',
        jubilee: 'After seven sevens, property returned and slaves liberated',
      },
      modern_bridge: 'Work-life balance policies, debt relief programs, climate fallowing cycles',
      modern_analogies: [
        'Company-wide sabbaticals to prevent burnout',
        'Government debt relief for farmers',
        'Environmental fallow periods to heal soil',
      ],
      translation_note: 'Communicate that sabbath is liberation and trust in God\'s provision, not mere rule keeping',
      key_indicators: ['sabbath', 'rest', 'jubilee', 'release', 'seventh'],
      biblical_examples: [
        { passage: 'Leviticus 25:1-17', description: 'Sabbatical and jubilee instructions' },
        { passage: 'Isaiah 58:6-14', description: 'True fasting tied to sabbath justice' },
        { passage: 'Luke 4:18-19', description: 'Jesus announces jubilee fulfillment' },
      ],
    },
    {
      ancient_concept: 'roman_adoption',
      ancient_definition: 'Legal process granting full family status, name, and inheritance to a chosen heir',
      ancient_context: {
        legal: 'Adopted child gained all rights of natural son',
        political: 'Emperors secured succession via adoption',
        financial: 'Debts cancelled and new obligations assumed',
      },
      modern_bridge: 'Court adoption ceremonies, name changes, corporate succession plans',
      modern_analogies: [
        'Adult adoption to secure inheritance',
        'Company grooming a successor CEO',
        'Citizenship ceremonies granting new rights',
      ],
      translation_note: 'Highlight that adoption is about status, inheritance, and new family identity, not merely sentiment',
      key_indicators: ['adoption', 'inheritance', 'sons', 'heirs', 'spirit of adoption'],
      biblical_examples: [
        { passage: 'Romans 8:14-17', description: 'Spirit of adoption makes believers heirs' },
        { passage: 'Galatians 4:4-7', description: 'Christ redeems so we receive adoption' },
        { passage: 'Ephesians 1:5', description: 'Predestined for adoption through Jesus' },
      ],
    },
  ]

  for (const concept of concepts) {
    const { error } = await supabase
      .from('cultural_concept_mappings')
      .upsert(concept, { onConflict: 'ancient_concept' })

    if (error) {
      console.error(`Error seeding ${concept.ancient_concept}:`, error)
    } else {
      console.log(`  ✅ ${concept.ancient_concept}`)
    }
  }

  return concepts.length
}

async function main() {
  console.log('🌱 Seeding AIV Foundational Data...\n')

  const historicalCount = await seedHistoricalContexts()
  const authorCount = await seedAuthorProfiles()
  const politicalCount = await seedPoliticalContexts()
  const culturalCount = await seedCulturalConcepts()

  console.log('\n✅ Seeding complete!')
  console.log('\n📊 Summary:')
  console.log(`   - Historical contexts: ${historicalCount}`)
  console.log(`   - Author profiles: ${authorCount}`)
  console.log(`   - Political contexts: ${politicalCount}`)
  console.log(`   - Cultural concepts: ${culturalCount}`)
  console.log('\n🚀 AIV system is now ready to use with real context!')
}

main().catch(console.error)

