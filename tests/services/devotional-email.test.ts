/**
 * The daily devotional email is the reader's only view of what the provider
 * served. Before this, the email named the passage and printed the model's
 * prose with no translation label, so a WEB stand-in sent to a NASB subscriber
 * read as NASB.
 *
 * The transport is stubbed; these tests inspect the HTML the service would send.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { EmailService } from '@/lib/services/email-service'

const BASE = {
  title: 'Daily Devotional - John 3:16',
  passage: 'John 3:16',
  content: 'A reflection.',
  date: '2026-01-05',
}

async function renderHtml(
  scripture: Parameters<EmailService['sendDevotionalEmail']>[1]['scripture'],
): Promise<string> {
  const service = new EmailService()
  const send = vi.spyOn(service, 'sendEmail').mockResolvedValue({ success: true })

  await service.sendDevotionalEmail('reader@example.com', { ...BASE, scripture })

  return String(send.mock.calls[0]?.[0].html)
}

describe('devotional email edition label', () => {
  it('names the edition the provider served', async () => {
    const html = await renderHtml({
      reference: 'John 3:16',
      requestedVersion: 'ESV',
      servedVersion: 'ESV',
      servedEdition: 'ESV',
      label: 'ESV',
      notice: null,
    })

    expect(html).toContain('Scripture (ESV)')
  })

  it('discloses a WEB stand-in under the passage heading', async () => {
    const html = await renderHtml({
      reference: 'John 3:16',
      requestedVersion: 'NASB',
      servedVersion: 'NASB*',
      servedEdition: 'the WEB (World English Bible)',
      label: 'WEB',
      notice:
        'The NASB provider did not serve this verse. The verse shown is from the WEB ' +
        '(World English Bible); it is genuine Scripture, but not NASB.',
    })

    expect(html).toContain('Scripture (WEB)')
    expect(html).toContain('genuine Scripture, but not NASB')
    // The wire marker is not reader-facing copy.
    expect(html).not.toContain('NASB*')
  })

  it('prints no label when no Scripture was fetched', async () => {
    const html = await renderHtml(null)

    expect(html).not.toContain('Scripture (')
    expect(html).toContain('John 3:16')
  })
})

/**
 * The link in the email is the one thing a reader clicks from outside the app,
 * so it is the one place a local-development origin can reach a stranger's
 * inbox. The same class of misconfiguration sent Supabase auth redirects to
 * `127.0.0.1`; these pin that the devotional email cannot.
 */
describe('devotional email links', () => {
  const ENV_KEYS = [
    'NEXT_PUBLIC_SITE_URL',
    'SITE_URL',
    'VERCEL_PROJECT_PRODUCTION_URL',
    'VERCEL_URL',
  ] as const

  let saved: Array<[(typeof ENV_KEYS)[number], string | undefined]> = []

  beforeEach(() => {
    saved = ENV_KEYS.map((key) => [key, process.env[key]] as const)
    for (const key of ENV_KEYS) delete process.env[key]
  })

  afterEach(() => {
    for (const [key, value] of saved) {
      if (value === undefined) delete process.env[key]
      else process.env[key] = value
    }
  })

  it('never links to a loopback host, even when the env var says localhost', async () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'http://localhost:3000'

    const html = await renderHtml(null)

    expect(html).toContain('href="https://www.veritasapp.au/settings"')
    expect(html).not.toContain('localhost')
    expect(html).not.toContain('127.0.0.1')
  })

  it('never links to a vercel.app technical host', async () => {
    process.env.VERCEL_URL = 'veritas-abc123-imaginetech.vercel.app'
    process.env.VERCEL_PROJECT_PRODUCTION_URL = 'veritas.vercel.app'

    const html = await renderHtml(null)

    expect(html).toContain('href="https://www.veritasapp.au/settings"')
    expect(html).not.toContain('vercel.app')
  })

  it('honours an explicit public origin', async () => {
    process.env.NEXT_PUBLIC_SITE_URL = 'https://staging.veritasapp.au/'

    const html = await renderHtml(null)

    expect(html).toContain('href="https://staging.veritasapp.au/settings"')
  })
})
