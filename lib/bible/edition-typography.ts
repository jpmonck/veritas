/**
 * Typeface and direction for an edition's verse text.
 *
 * Han characters are unified across Chinese, Japanese and Korean: the same code
 * point can render with a Japanese glyph (e.g. 直 with a different top) when the
 * browser is left to pick. Two things choose correctly, and both are needed:
 *
 * 1. the `lang` attribute (`zh-Hant` / `zh-Hans`), which is the signal the font
 *    matcher uses to select a script-appropriate face; and
 * 2. a font stack whose Chinese families come BEFORE any Japanese family. A
 *    generic `sans-serif` stack on macOS can resolve Han runs to Hiragino Sans
 *    (Japanese) because it is earlier in the system fallback order.
 *
 * The classes are declared in `app/globals.css` (`.scripture-han-tc` and
 * `.scripture-han-sc`). They are plain CSS rather than a next/font family
 * because the build must not depend on a Google Fonts request: the existing
 * self-hosted Noto Serif covers Latin/Greek/Hebrew only, and a build-time CJK
 * fetch is both large and the exact failure mode `app/fonts.ts` documents.
 *
 * `Noto Serif CJK TC/SC` is included for Linux and Android; `Songti`/`PingFang`
 * cover macOS; `Microsoft JhengHei`/`Microsoft YaHei` cover Windows.
 */
import { editionForCode, type EditionLanguage } from './versions'

export interface EditionTypography {
  lang: string
  dir: 'ltr'
  /** CSS class carrying the script's font stack, or `undefined` for Latin script. */
  className?: string
}

const HAN_TRADITIONAL_CLASS = 'scripture-han-tc'
const HAN_SIMPLIFIED_CLASS = 'scripture-han-sc'

export function typographyForLanguage(language: EditionLanguage): EditionTypography {
  if (language === 'zh-Hant') {
    return { lang: 'zh-Hant', dir: 'ltr', className: HAN_TRADITIONAL_CLASS }
  }
  if (language === 'zh-Hans') {
    return { lang: 'zh-Hans', dir: 'ltr', className: HAN_SIMPLIFIED_CLASS }
  }
  return { lang: language, dir: 'ltr' }
}

/** The verse line's typography for an edition code. */
export function editionTypography(code: string | null | undefined): EditionTypography {
  return typographyForLanguage(editionForCode(code)?.language ?? 'en')
}
