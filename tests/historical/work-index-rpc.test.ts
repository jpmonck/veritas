/**
 * The library index reads one grouped row per work from
 * `public.historical_work_index()` instead of paging through every section row.
 * This test pins the shape the function returns (snake_case columns, bigint
 * section count as a string through PostgREST) and the era/author ordering both
 * list paths share.
 */
import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { describe, expect, it, vi } from 'vitest'

const rows = [
  {
    author: 'John Wesley',
    work_title: 'Sermons on Several Occasions',
    era: 'modern',
    century: 18,
    author_dates: '1703-1791 AD',
    sections: '141',
  },
  {
    author: 'Athanasius',
    work_title: 'Life of Antony',
    era: 'early-church',
    century: 4,
    author_dates: 'c. 296-373 AD',
    sections: '94',
  },
  {
    author: 'Athanasius',
    work_title: 'Four Discourses Against the Arians',
    era: 'early-church',
    century: 4,
    author_dates: 'c. 296-373 AD',
    sections: '31',
  },
]

vi.mock('@/lib/supabase/server', () => ({
  createServerSupabaseClient: async () => ({
    rpc: async (name: string) => {
      expect(name).toBe('historical_work_index')
      return { data: rows, error: null }
    },
  }),
}))

import { listWorks } from '@/app/scholar/historical-texts/data'

describe('grouped historical work index', () => {
  it('turns the RPC rows into ordered work summaries with numeric section counts', async () => {
    const { works, error } = await listWorks()
    expect(error).toBeNull()
    expect(works.map((work) => `${work.era}:${work.author}:${work.title}:${work.sections}`)).toEqual([
      'early-church:Athanasius:Four Discourses Against the Arians:31',
      'early-church:Athanasius:Life of Antony:94',
      'modern:John Wesley:Sermons on Several Occasions:141',
    ])
    expect(works[1].authorSlug).toBe('athanasius')
    expect(works[1].workSlug).toBe('life-of-antony')
  })

  it('keeps the paged fallback so an unmigrated database still renders', () => {
    const source = readFileSync(join(process.cwd(), 'app/scholar/historical-texts/data.ts'), 'utf8')
    expect(source).toContain("supabase.rpc('historical_work_index')")
    expect(source).toContain('const { rows: data, error: queryError } = await collectRows')
  })
})
