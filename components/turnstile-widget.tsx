'use client'

/**
 * Cloudflare Turnstile widget for the signup form.
 *
 * Renders the Turnstile script once per document, mounts an explicit widget
 * into a container, and exposes the token through `onVerify` (and a hidden
 * `cf-turnstile-response` input for form-shaped consumers). The caller sends
 * that token to `POST /api/auth/signup`, which verifies it server-side before
 * creating the user.
 *
 * `NEXT_PUBLIC_TURNSTILE_SITE_KEY` is the public site key. When it is unset the
 * widget renders nothing and `onVerify(null)` is reported; the route still
 * fails closed in production (see `lib/security/turnstile.ts`), so a missing
 * site key cannot silently disable the check there.
 */

import Script from 'next/script'
import { useCallback, useEffect, useRef, useState } from 'react'

const TURNSTILE_SCRIPT_SRC =
  'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit'

interface TurnstileApi {
  render(
    container: HTMLElement | string,
    options: Record<string, unknown>,
  ): string
  remove(widgetId: string): void
  reset(widgetId?: string): void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

export interface TurnstileWidgetProps {
  /** Public site key. Defaults to `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. */
  siteKey?: string
  /** Receives the token after a human passes the check, or `null` when it expires/errors. */
  onVerify: (token: string | null) => void
  theme?: 'light' | 'dark' | 'auto'
  className?: string
}

/**
 * The widget lives in a modal that is mounted/unmounted often. Remount with a
 * new `key` to reset it; Turnstile tokens are single-use.
 */
export function TurnstileWidget({
  siteKey = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY,
  onVerify,
  theme = 'auto',
  className,
}: TurnstileWidgetProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetIdRef = useRef<string | null>(null)
  // A previous modal mount may have already loaded the script, in which case
  // `onLoad` will not fire for this one.
  const [scriptReady, setScriptReady] = useState(
    () => typeof window !== 'undefined' && Boolean(window.turnstile),
  )
  const [token, setToken] = useState<string | null>(null)

  // Keep the latest callback without re-rendering the widget when the parent
  // passes a new closure.
  const onVerifyRef = useRef(onVerify)
  useEffect(() => {
    onVerifyRef.current = onVerify
  }, [onVerify])

  const report = useCallback((next: string | null) => {
    setToken(next)
    onVerifyRef.current(next)
  }, [])

  useEffect(() => {
    if (!scriptReady || !siteKey) return
    const container = containerRef.current
    if (!container || !window.turnstile) return
    if (widgetIdRef.current) return

    const widgetId = window.turnstile.render(container, {
      sitekey: siteKey,
      theme,
      callback: (value: string) => report(value),
      'expired-callback': () => report(null),
      'error-callback': () => report(null),
    })
    widgetIdRef.current = widgetId

    return () => {
      const api = window.turnstile
      const id = widgetIdRef.current
      widgetIdRef.current = null
      if (api && id) {
        try {
          api.remove(id)
        } catch {
          // The container may already be detached during unmount.
        }
      }
    }
    // `report` is stable (setToken and the callback ref never change identity),
    // so a parent re-render cannot re-render the widget.
  }, [scriptReady, siteKey, theme, report])

  // A missing site key means there is nothing a human can solve. Report `null`
  // once so the form does not hold a stale token from a previous mount.
  useEffect(() => {
    if (!siteKey) onVerifyRef.current(null)
  }, [siteKey])

  return (
    <div className={className}>
      {siteKey ? (
        <Script
          id="cloudflare-turnstile"
          src={TURNSTILE_SCRIPT_SRC}
          strategy="afterInteractive"
          onLoad={() => setScriptReady(true)}
          onError={() => {
            setScriptReady(false)
            onVerifyRef.current(null)
          }}
        />
      ) : null}

      <div ref={containerRef} data-turnstile-widget={siteKey ? '' : undefined} />

      <input
        type="hidden"
        name="cf-turnstile-response"
        value={token ?? ''}
        readOnly
      />
    </div>
  )
}
