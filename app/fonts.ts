import localFont from 'next/font/local'

/**
 * Self-hosted Noto Serif (Latin + Greek) and Noto Serif Hebrew.
 *
 * These were the only two Google families that made `next build` flaky. Google
 * intermittently answers the CSS request with the legacy
 * `fonts.gstatic.com/l/font?kit=...&skey=...&v=...` URL form, Turbopack embeds
 * that URL without escaping its two raw `&`s, and the build dies with
 * "next/font/google queries have exactly one entry" -- then caches the failure
 * in `.next/cache/turbopack`. Committing the woff2 files removes the
 * build-time request entirely. Cormorant and Geist stay on next/font/google:
 * they never returned that URL form and converting them would be churn.
 *
 * One file per family, covering every subset that was in effect before:
 * Noto Serif has latin, latin-ext, greek and greek-ext (the last one matters --
 * next/font/google emitted a U+1F00-1FFF face and the reader renders polytonic
 * Greek such as ἀ/ἦ/ὁ). Both files are variable fonts spanning wght 100-900, so
 * one file backs both declared weights.
 *
 * `font-weight` is declared as two discrete faces (400 and 600) instead of a
 * `'400 600'` range on purpose: a range would render weight 500 at 500, whereas
 * the previous next/font/google output declared the same two discrete faces and
 * so resolved 500 to the 400 face. The two `src` entries share a file; the
 * loader emits one media file and two @font-face rules, exactly like before.
 */
export const notoSerifScript = localFont({
  src: [
    { path: './fonts/noto-serif.woff2', weight: '400' },
    { path: './fonts/noto-serif.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-script',
  adjustFontFallback: 'Times New Roman',
})

export const notoSerifHebrew = localFont({
  src: [
    { path: './fonts/noto-serif-hebrew.woff2', weight: '400' },
    { path: './fonts/noto-serif-hebrew.woff2', weight: '600' },
  ],
  display: 'swap',
  variable: '--font-hebrew',
  adjustFontFallback: 'Times New Roman',
})
