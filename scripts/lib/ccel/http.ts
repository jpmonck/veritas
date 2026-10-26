/**
 * Small, injectable HTTP client for imports.
 *
 * - per-host rate limiting (one request at a time, minimum spacing)
 * - retry with exponential backoff + jitter for 408/425/429/5xx/network errors
 * - honours Retry-After (seconds)
 * - request timeout
 * - every dependency (fetch, sleep, clock, random) is injectable, so tests never
 *   touch the network. tests/setup.ts stubs global fetch to throw; the default
 *   implementation is only reached by the real CLI.
 */

export interface HttpResponseLike {
  ok: boolean
  status: number
  statusText?: string
  headers?: { get(name: string): string | null }
  text(): Promise<string>
}

export type FetchLike = (
  url: string,
  init?: { headers?: Record<string, string>; signal?: AbortSignal },
) => Promise<HttpResponseLike>

export class HttpError extends Error {
  readonly code: 'http_status' | 'network' | 'empty_response'
  readonly status?: number
  readonly url: string
  readonly attempts: number

  constructor(
    code: 'http_status' | 'network' | 'empty_response',
    message: string,
    details: { url: string; attempts: number; status?: number },
  ) {
    super(message)
    this.name = 'HttpError'
    this.code = code
    this.url = details.url
    this.attempts = details.attempts
    this.status = details.status
  }
}

export interface HttpClientOptions {
  fetchImpl?: FetchLike
  /** Minimum spacing between requests to the same host. Default 2000ms. */
  minIntervalMs?: number
  /**
   * Per-host spacing that overrides `minIntervalMs`, keyed by hostname. Used to
   * honour a host's declared `Crawl-delay`; the effective interval is the larger
   * of the two, so this can only slow the importer down, never speed it up.
   */
  hostDelaysMs?: Record<string, number>
  maxRetries?: number
  baseDelayMs?: number
  maxDelayMs?: number
  timeoutMs?: number
  sleep?: (ms: number) => Promise<void>
  now?: () => Date
  random?: () => number
  userAgent?: string
  log?: (message: string) => void
}

export interface FetchTextResult {
  body: string
  finalUrl: string
  retrievedAt: string
  attempts: number
}

const RETRYABLE_STATUS = new Set([408, 425, 429, 500, 502, 503, 504])

/**
 * Declared crawl delays for the hosts this importer reads.
 *
 * CCEL's robots.txt (read 2026-10-26) says `User-agent: *` / `Crawl-delay: 10`,
 * and the default client pacing was 2 s — five times faster than the site asks
 * for, on downloads that reach 16 MB. Honouring it is both the polite thing to
 * do and the practical one: a host that starts refusing the importer turns a
 * data problem into a network problem.
 */
const DEFAULTS: { hostDelaysMs: Record<string, number> } = {
  hostDelaysMs: { 'ccel.org': 10_000, 'www.ccel.org': 10_000 },
}

function defaultSleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.toLowerCase()
  } catch {
    return url
  }
}

export class HttpClient {
  private readonly fetchImpl: FetchLike
  private readonly minIntervalMs: number
  private readonly hostDelaysMs: Record<string, number>
  private readonly maxRetries: number
  private readonly baseDelayMs: number
  private readonly maxDelayMs: number
  private readonly timeoutMs: number
  private readonly sleep: (ms: number) => Promise<void>
  private readonly now: () => Date
  private readonly random: () => number
  private readonly userAgent: string
  private readonly log: (message: string) => void

  private readonly lastRequestAt = new Map<string, number>()
  private readonly hostQueue = new Map<string, Promise<void>>()

  constructor(options: HttpClientOptions = {}) {
    this.fetchImpl =
      options.fetchImpl ??
      ((url, init) => fetch(url, init) as unknown as Promise<HttpResponseLike>)
    this.minIntervalMs = options.minIntervalMs ?? 2_000
    this.hostDelaysMs = { ...DEFAULTS.hostDelaysMs, ...(options.hostDelaysMs ?? {}) }
    this.maxRetries = options.maxRetries ?? 4
    this.baseDelayMs = options.baseDelayMs ?? 500
    this.maxDelayMs = options.maxDelayMs ?? 30_000
    this.timeoutMs = options.timeoutMs ?? 30_000
    this.sleep = options.sleep ?? defaultSleep
    this.now = options.now ?? (() => new Date())
    this.random = options.random ?? Math.random
    this.userAgent = options.userAgent ?? 'Veritas-CCEL-Importer/2.0 (https://github.com/veritas)'
    this.log = options.log ?? (() => {})
  }

  /** The spacing this host gets: its declared crawl delay, or the global floor. */
  private intervalForHost(host: string): number {
    const bare = host.replace(/^www\./, '')
    const declared = this.hostDelaysMs[host] ?? this.hostDelaysMs[bare]
    return declared === undefined ? this.minIntervalMs : Math.max(this.minIntervalMs, declared)
  }

  private async waitForHost(host: string): Promise<void> {
    // Serialize requests per host, then wait out the rate-limit window.
    const previous = this.hostQueue.get(host) ?? Promise.resolve()
    let release!: () => void
    const current = new Promise<void>((resolve) => {
      release = resolve
    })
    this.hostQueue.set(
      host,
      previous.then(() => current),
    )

    try {
      await previous

      const last = this.lastRequestAt.get(host)
      if (last !== undefined) {
        const elapsed = this.now().getTime() - last
        const remaining = this.intervalForHost(host) - elapsed
        if (remaining > 0) await this.sleep(remaining)
      }

      this.lastRequestAt.set(host, this.now().getTime())
    } finally {
      release()
    }
  }

  private async fetchOnce(url: string): Promise<HttpResponseLike> {
    const controller = typeof AbortController === 'function' ? new AbortController() : undefined
    const timer = controller
      ? setTimeout(() => controller.abort(), this.timeoutMs)
      : undefined

    try {
      return await this.fetchImpl(url, {
        headers: { 'User-Agent': this.userAgent, Accept: 'text/html,text/plain;q=0.9,*/*;q=0.1' },
        signal: controller?.signal,
      })
    } finally {
      if (timer !== undefined) clearTimeout(timer)
    }
  }

  private backoffMs(attempt: number): number {
    const exponential = Math.min(this.maxDelayMs, this.baseDelayMs * 2 ** attempt)
    const jitter = 0.5 + this.random()
    return Math.round(exponential * jitter)
  }

  private retryAfterMs(response: HttpResponseLike): number | undefined {
    const raw = response.headers?.get('retry-after') ?? response.headers?.get('Retry-After')
    if (!raw) return undefined
    const seconds = Number(raw)
    if (Number.isFinite(seconds) && seconds >= 0) return Math.min(this.maxDelayMs, Math.round(seconds * 1000))
    return undefined
  }

  async getText(url: string): Promise<FetchTextResult> {
    const host = hostOf(url)
    let lastError: Error | undefined

    for (let attempt = 0; attempt <= this.maxRetries; attempt++) {
      await this.waitForHost(host)

      let retryAfter: number | undefined

      try {
        const response = await this.fetchOnce(url)

        if (response.ok) {
          const body = await response.text()
          if (!body || body.trim().length === 0) {
            throw new HttpError('empty_response', `empty response body from ${url}`, { url, attempts: attempt + 1 })
          }
          return {
            body,
            finalUrl: url,
            retrievedAt: this.now().toISOString(),
            attempts: attempt + 1,
          }
        }

        const status = response.status
        if (!RETRYABLE_STATUS.has(status)) {
          throw new HttpError('http_status', `HTTP ${status} for ${url}`, { url, attempts: attempt + 1, status })
        }

        retryAfter = this.retryAfterMs(response)
        lastError = new HttpError('http_status', `HTTP ${status} for ${url}`, {
          url,
          attempts: attempt + 1,
          status,
        })
      } catch (error) {
        if (error instanceof HttpError && error.code === 'http_status' && error.status && !RETRYABLE_STATUS.has(error.status)) {
          throw error
        }
        if (error instanceof HttpError && error.code === 'empty_response') throw error
        lastError = error instanceof Error ? error : new Error(String(error))
      }

      if (attempt < this.maxRetries) {
        const delay = retryAfter ?? this.backoffMs(attempt)
        this.log(
          `retry ${attempt + 1}/${this.maxRetries} for ${url} after ${delay}ms (${lastError?.message ?? 'unknown error'})`,
        )
        await this.sleep(delay)
      }
    }

    throw new HttpError('network', `failed to fetch ${url} after ${this.maxRetries + 1} attempts: ${lastError?.message ?? 'unknown error'}`, {
      url,
      attempts: this.maxRetries + 1,
      status: lastError instanceof HttpError ? lastError.status : undefined,
    })
  }
}
