import 'dotenv/config'
import { createClient } from '@supabase/supabase-js'

const supabaseUrl =
  process.env.SUPABASE_URL ||
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  process.env.VITE_SUPABASE_URL ||
  ''
const supabaseServiceKey =
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
  process.env.SUPABASE_SERVICE_KEY ||
  ''

if (!supabaseUrl || !supabaseServiceKey) {
  console.error('❌ Missing Supabase credentials (SUPABASE_URL + SERVICE_ROLE_KEY)')
  process.exit(1)
}

const supabase = createClient(supabaseUrl, supabaseServiceKey, {
  auth: {
    persistSession: false,
  },
})

type TableDescriptor = {
  table: string
  column: string
  label?: string
}

const tables: TableDescriptor[] = [
  { table: 'cosmic_cross_references', column: 'id' },
  { table: 'cosmic_temporal_development', column: 'id' },
  { table: 'cosmic_text_repository', column: 'id' },
  { table: 'cosmic_thematic_universe', column: 'id' },
  { table: 'scholar_works_embeddings', column: 'scholar_work_id' },
  { table: 'semantic_searches', column: 'id' },
  { table: 'passage_embeddings', column: 'id' },
  { table: 'word_embeddings', column: 'id' },
]

async function clearTable({ table, column }: TableDescriptor) {
  process.stdout.write(`🧹 Clearing ${table}… `)
  const { error, count } = await supabase
    .from(table)
    .delete({ count: 'estimated' })
    .not(column, 'is', null)

  if (error) {
    console.error(`\n❌ Failed to clear ${table}:`, error.message)
    throw error
  }

  console.log(`done${typeof count === 'number' ? ` (removed ~${count} rows)` : ''}`)
}

async function main() {
  for (const descriptor of tables) {
    await clearTable(descriptor)
  }

  console.log('\n✅ Embedding tables cleared. Ready for regeneration.')
}

main().catch((error) => {
  console.error('\n💥 Reset script failed:', error)
  process.exit(1)
})

