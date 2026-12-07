import { describe, expect, it } from 'vitest'
import {
  GLOBAL_BURST,
  RATE_LIMIT_POLICIES,
  isDurablyLimited,
  resolvePolicyName,
} from '@/lib/rate-limit/policies'

describe('rate-limit route classification', () => {
  it('puts every paid generation surface behind a durable policy', () => {
    const cases: Array<[string, string, string]> = [
      ['/api/content/email', 'POST', 'contentGeneration'],
      ['/api/content/sermon-to-content', 'POST', 'contentGeneration'],
      ['/api/research', 'POST', 'researchAi'],
      ['/api/research/exegesis', 'POST', 'researchAi'],
      ['/api/research/historical', 'POST', 'researchAi'],
      ['/api/research/crossrefs', 'POST', 'researchCrossrefs'],
      ['/api/theologian/aquinas', 'POST', 'theologian'],
      ['/api/theologian/origen', 'POST', 'theologian'],
      ['/api/sermon/generate', 'POST', 'sermonGeneration'],
      ['/api/devotional/generate', 'POST', 'devotionalGeneration'],
      ['/api/generate-embedding', 'POST', 'embeddingGeneration'],
      ['/api/translation/ai', 'POST', 'translationAi'],
      ['/api/translation/quality', 'POST', 'translationQuality'],
      ['/api/commentary/generate', 'POST', 'commentaryGeneration'],
      ['/api/commentary/John%203:16', 'POST', 'commentaryGeneration'],
      ['/api/commentary/feedback', 'POST', 'commentaryFeedback'],
      ['/api/voice/generate', 'POST', 'voiceGeneration'],
      ['/api/voice/generate', 'GET', 'voiceCatalog'],
      ['/api/chat', 'POST', 'chatStudy'],
      ['/api/admin/translation-cache/purge', 'POST', 'adminCacheMutation'],
      ['/api/admin/translation-cache/regenerate', 'POST', 'adminCacheMutation'],
      ['/api/personal-lexicon', 'POST', 'personalLexiconWrite'],
      ['/api/personal-lexicon/0b8f1a2c-1111-4a2b-9c3d-4e5f6a7b8c9d', 'PATCH', 'personalLexiconWrite'],
      ['/api/personal-lexicon/0b8f1a2c-1111-4a2b-9c3d-4e5f6a7b8c9d', 'DELETE', 'personalLexiconWrite'],
    ]

    for (const [pathname, method, expected] of cases) {
      expect(resolvePolicyName(pathname, method), `${method} ${pathname}`).toBe(expected)
      expect(isDurablyLimited(pathname, method)).toBe(true)
    }
  })

  it('leaves public corpus reads and already-cheap routes on the global brake only', () => {
    const publicReads: Array<[string, string]> = [
      ['/api/health', 'GET'],
      ['/api/auth/signup', 'POST'],
      ['/api/bible/verse', 'GET'],
      ['/api/bible/verse', 'POST'],
      ['/api/bible/chapter-lexicon', 'GET'],
      ['/api/lexicon', 'GET'],
      ['/api/lexicon/H1234', 'GET'],
      ['/api/geography/places', 'GET'],
      ['/api/geography/events', 'GET'],
      ['/api/geography/boundaries', 'GET'],
      ['/api/words/search', 'GET'],
      ['/api/words/H1234', 'GET'],
      ['/api/words/semantic-domains', 'GET'],
      ['/api/research/lexical', 'POST'],
      ['/api/research/original-language', 'POST'],
      ['/api/research/concept-map', 'POST'],
      ['/api/research/authorial/profile', 'POST'],
      ['/api/commentary/feedback', 'GET'],
      ['/api/chat', 'GET'],
      ['/api/sermons/recent', 'GET'],
      ['/api/profile/voice', 'GET'],
      ['/api/cron/daily-devotional', 'GET'],
      ['/api/personal-lexicon', 'GET'],
    ]

    for (const [pathname, method] of publicReads) {
      expect(resolvePolicyName(pathname, method), `${method} ${pathname}`).toBeNull()
      expect(isDurablyLimited(pathname, method)).toBe(false)
    }
  })

  it('does not apply the paid policy to a different HTTP verb on the same path', () => {
    expect(resolvePolicyName('/api/sermon/generate', 'GET')).toBeNull()
    expect(resolvePolicyName('/api/translation/ai', 'GET')).toBeNull()
    expect(resolvePolicyName('/api/content/email', 'GET')).toBeNull()
  })

  it('keeps every rule internally consistent and every paid policy day-capped', () => {
    for (const policy of Object.values(RATE_LIMIT_POLICIES)) {
      for (const rule of [policy.anonymous, policy.authenticated]) {
        expect(rule.perMinute).toBeGreaterThan(0)
        expect(rule.perDay).toBeGreaterThan(0)
        expect(rule.perDay).toBeGreaterThanOrEqual(rule.perMinute)
      }

      // Anonymous access gets a shared wallet guard on top of the per-IP one.
      expect(policy.anonymous.globalAnonymousPerDay).toBeGreaterThan(0)
    }

    expect(GLOBAL_BURST.perMinute).toBeGreaterThan(0)
  })

  it('caps anonymous text-to-speech far below the authenticated allowance', () => {
    const voice = RATE_LIMIT_POLICIES.voiceGeneration
    expect(voice.anonymous.perDay).toBeLessThanOrEqual(5)
    expect(voice.anonymous.globalAnonymousPerDay).toBeLessThanOrEqual(100)
    expect(voice.authenticated.perDay).toBeGreaterThan(voice.anonymous.perDay)
  })

  it('gives the automatically mounted cross-reference graph its own bucket', () => {
    // `/search?tab=crossrefs` renders this route from a URL state, so a
    // browsing session consumes quota without asking for research. It must not
    // spend the shared `researchAi` allowance (`/api/research` and its
    // concept/exegesis/historical/systematic siblings), or a reader browsing
    // cross-references would be refused the research request they did make.
    const crossrefs = RATE_LIMIT_POLICIES.researchCrossrefs
    const research = RATE_LIMIT_POLICIES.researchAi

    expect(crossrefs.name).toBe('research-crossrefs')
    expect(crossrefs.name).not.toBe(research.name)

    // Exactly this path, and exactly POST (the route exports no other verb).
    expect(resolvePolicyName('/api/research/crossrefs', 'POST')).toBe('researchCrossrefs')
    expect(resolvePolicyName('/api/research/crossrefs', 'GET')).toBeNull()
    for (const sibling of [
      '/api/research',
      '/api/research/concept',
      '/api/research/exegesis',
      '/api/research/historical',
      '/api/research/systematic',
    ]) {
      expect(resolvePolicyName(sibling, 'POST'), `POST ${sibling}`).toBe('researchAi')
    }

    // The minute is at least the ceiling one tab imposes on itself while a
    // ~3.5 s cache-miss completion runs (60 / 3.5 ≈ 17), so a reader browsing
    // cannot exhaust it; the day is the spend bound and stays below the DB-only
    // lexical cross-reference policy's 150.
    expect(crossrefs.anonymous.perMinute).toBeGreaterThanOrEqual(17)
    expect(crossrefs.anonymous.perDay).toBeLessThanOrEqual(150)
    // A shared ceiling has to exceed one identity's daily quota.
    expect(crossrefs.anonymous.globalAnonymousPerDay).toBeGreaterThan(
      crossrefs.anonymous.perDay,
    )
    expect(crossrefs.authenticated.perDay).toBeGreaterThan(crossrefs.anonymous.perDay)
  })

  it('caps the per-verse Bible chapter fan-out instead of leaving it open', () => {
    // `/api/bible/verse` POST is not durably limited by the proxy (the version
    // lives in the body), so the route consumes this policy itself before it
    // touches a provider. WEB/KJV are one helloao document now; AIV and an
    // ESV read without its key can still fan out per verse.
    const fanOut = RATE_LIMIT_POLICIES.bibleChapterFanout
    expect(fanOut.anonymous.perDay).toBeLessThanOrEqual(50)
    expect(fanOut.anonymous.globalAnonymousPerDay).toBeLessThanOrEqual(500)
    expect(fanOut.anonymous.perMinute).toBeLessThanOrEqual(10)
  })
})
