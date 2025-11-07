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
}

async function main() {
  console.log('🌱 Seeding AIV Foundational Data...\n')

  await seedHistoricalContexts()
  await seedAuthorProfiles()
  await seedPoliticalContexts()
  await seedCulturalConcepts()

  console.log('\n✅ Seeding complete!')
  console.log('\n📊 Summary:')
  console.log('   - Historical contexts: 4')
  console.log('   - Author profiles: 5')
  console.log('   - Political contexts: 1')
  console.log('   - Cultural concepts: 4')
  console.log('\n🚀 AIV system is now ready to use with real context!')
}

main().catch(console.error)

