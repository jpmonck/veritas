'use client'

/**
 * Why the reference lexica are in English.
 *
 * The owner's decision is that BDB, TBESH, Gesenius, TBESG and Strong's are not
 * machine-translated: they are nineteenth- and twentieth-century technical
 * philology, where a machine rendering is confidently wrong (BDB's "Qal, of
 * treading a wine-press" is not a sentence a translator should paraphrase).
 *
 * The note exists so an untranslated body does not read as a failed load or a
 * missing locale. It is styled like the other small provenance labels on these
 * pages — a pill plus one sentence — and it names the works only when the
 * surface already knows them. Work codes and titles stay untranslated: they are
 * identities, not prose.
 */
import { useOptionalI18n } from '@/components/i18n-provider'

export function LexiconUntranslatedNote({
  works = [],
  className = '',
}: {
  /** Titles the surface already knows, e.g. from the entry's reference groups. */
  works?: string[]
  className?: string
}) {
  const { t } = useOptionalI18n()
  const named = works.filter(Boolean)
  const body = named.length
    ? t(
        'lexicon.untranslated.works',
        '{works} — presented untranslated: this is technical reference material, and machine translation would misrepresent it. The English is kept deliberately, not because a translation is missing.',
      ).replace(/\{works\}/g, named.join(' · '))
    : t(
        'lexicon.untranslated.body',
        'BDB, TBESH, Gesenius, TBESG and Strong’s are shown in their original English. This is technical reference material from nineteenth- and twentieth-century philology, where machine translation would misrepresent the argument — so the English is kept deliberately, not because a translation is missing.',
      )

  return (
    <aside
      data-testid="lexicon-untranslated-note"
      className={`mt-4 max-w-3xl border-l-2 border-border/70 pl-3 ${className}`}
    >
      <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
        {t('lexicon.untranslated.badge', 'Presented untranslated')}
      </span>
      <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">{body}</p>
    </aside>
  )
}
