import { embedQuestion, searchSimilarReferences, semanticArmEnabled } from '@/lib/services/semantic-embeddings'

async function main() {
  console.log('key present:', semanticArmEnabled())
  const questions = [
    'I am up against a wall',
    'My back is against the wall',
    'I am at the end of my tether',
    'I feel like I am sinking',
    'I am out of options',
  ]
  const vectors: number[][] = []
  for (const question of questions) {
    const start = Date.now()
    const vector = await embedQuestion(question)
    const ms = Date.now() - start
    if (!vector) {
      console.log(`embed ${ms}ms MISS ${question}`)
      continue
    }
    vectors.push(vector)
    console.log(`embed ${ms}ms ok ${question}`)
  }
  for (const [index, vector] of vectors.entries()) {
    const start = Date.now()
    const rows = await searchSimilarReferences(vector)
    const ms = Date.now() - start
    console.log(`query ${ms}ms rows=${rows?.length ?? 'null'} top=${rows?.[0]?.reference ?? '-'} sim=${rows?.[0]?.similarity?.toFixed(4) ?? '-'} q=${index}`)
  }
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
