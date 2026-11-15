import type { Metadata } from "next"
import type { ReactNode } from "react"

import { loadMessages } from "@/lib/i18n"
import { getServerPreferredUiLanguage } from "@/lib/preferences/get-ui-language"
import { pageMetadata } from "@/lib/seo"

/**
 * The reader's document metadata, in the reader's language.
 *
 * The title is part of the chrome: a `zh-Hant` reader whose tab says "Bible
 * reader" has been told the locale is decorative. The brand name `Veritas`
 * stays untranslated in every locale.
 *
 * The locale is resolved the same way the rest of the server-rendered surfaces
 * resolve it — cookie, then `accept-language`, then the signed-in preference —
 * so the tab, the page and the picker cannot disagree.
 */
export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerPreferredUiLanguage()
  const messages = await loadMessages(locale, "components")
  const t = (key: string, fallback: string) => messages[key] ?? fallback

  return pageMetadata({
    title: t("word.read.title", "Bible reader — Veritas ex omnia"),
    description: t(
      "word.read.description",
      "Read any translation with the Greek and Hebrew behind each word, and open a lexicon entry without leaving the text.",
    ),
    path: "/word/read",
  })
}

export default function WordReadLayout({ children }: { children: ReactNode }) {
  return <>{children}</>
}
