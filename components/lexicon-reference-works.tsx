import Link from 'next/link'
import type { ReactNode } from 'react'
import type {
  LexiconCorpusStats,
  LexiconReferenceGroup,
} from '@/lib/services/lexicon-reference'
import { OriginalLanguageText } from '@/components/original-language'
import { hasOriginalScript } from '@/lib/script-language'

/**
 * Two deliberately different sections.
 *
 * `ReferenceWorksSection` renders text that a published lexicon asserts. The
 * source's wording, sense numbering and entry reference are preserved; the
 * source's attribution and licence are printed with it.
 *
 * `CorpusStatsSection` renders arithmetic over our own token tables. It never
 * describes what the word means, only where and how often our stored corpus
 * uses it, and it says so before showing a number.
 */

function SourceBadge({ children }: { children: ReactNode }) {
  return (
    <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
      {children}
    </span>
  )
}

export function ReferenceWorksSection({
  groups,
  strongs,
  latinCurated,
}: {
  groups: LexiconReferenceGroup[]
  strongs: string
  /** Latin only: true for a curated record, false for an attested form. */
  latinCurated?: boolean
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Reference works</h2>
        {groups.length > 0 && <SourceBadge>Imported text</SourceBadge>}
      </div>
      {groups.length > 0 ? (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          These entries are reproduced from published lexica, in each source&apos;s own wording and
          sense numbering. Veritas has not paraphrased, merged or generated them. The attribution and
          licence for each work are printed with it;{' '}
          <Link href="/credits" className="underline underline-offset-2 hover:text-foreground">
            full source and licence details
          </Link>
          .
        </p>
      ) : null}

      {groups.length === 0 ? (
        <p className="mt-4 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          {strongs.toUpperCase().startsWith('L') ? (
            latinCurated === false ? (
              <>
                No published lexicon entry is imported for Latin headwords. The readings above are
                Whitaker&rsquo;s Words&rsquo; analysis of this spelling, not an entry aligned to a
                Veritas headword, and this section stays empty rather than filling the gap with an
                imported claim.
              </>
            ) : (
              <>
                No published lexicon entry is imported for Latin headwords. The definition above is
                the curated Veritas entry for this Clementine headword, and this section stays empty
                rather than filling the gap with an imported claim.
              </>
            )
          ) : (
            <>
              No reference-work entry has been imported for {strongs} yet. The definition and
              occurrences above come from Veritas&apos;s own lexicon tables. This section stays empty
              rather than filling the gap with a generated description.
            </>
          )}
        </p>
      ) : (
        <div className="mt-5 space-y-7">
          {groups.map((group) => (
            <article key={group.source.id} className="border-t border-border/60 pt-4">
              <header className="flex flex-wrap items-baseline justify-between gap-2">
                <div>
                  <h3 className="font-serif text-lg">{group.source.title}</h3>
                  <p className="mt-0.5 text-xs text-muted-foreground">
                    {[group.source.author, group.source.year ? String(group.source.year) : '']
                      .filter(Boolean)
                      .join(' · ')}
                  </p>
                </div>
                <a
                  href={group.source.licenceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="rounded-full border border-border/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                >
                  {group.source.licence}
                </a>
              </header>

              <ol className="mt-4 space-y-4">
                {group.entries.map((entry, index) => (
                  <li key={`${group.source.id}-${entry.entryRef ?? index}`}>
                    {(group.entries.length > 1 || entry.entryRef) && (
                      <p className="text-xs font-medium text-muted-foreground">
                        {entry.entryRef ? (
                          <OriginalLanguageText text={entry.entryRef} />
                        ) : (
                          `Entry ${index + 1}`
                        )}
                        {entry.gloss ? (
                          hasOriginalScript(entry.gloss) ? (
                            <>
                              {' — '}
                              <OriginalLanguageText text={entry.gloss} />
                            </>
                          ) : (
                            ` — ${entry.gloss}`
                          )
                        ) : null}
                      </p>
                    )}
                    <p className="mt-1 whitespace-pre-line text-sm leading-relaxed">
                      <OriginalLanguageText text={entry.bodyText} />
                    </p>
                  </li>
                ))}
              </ol>

              <p className="mt-3 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
                <OriginalLanguageText text={group.source.attribution} />{' '}
                <a
                  href={group.source.sourceUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="underline underline-offset-2 hover:text-foreground"
                >
                  Source
                </a>
              </p>
              {group.source.alignmentNote ? (
                <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-muted-foreground/80">
                  <span className="font-medium">Attached by {group.source.alignmentMethod ?? 'a documented rule'}</span>
                  {' — '}
                  <OriginalLanguageText text={group.source.alignmentNote} />
                </p>
              ) : null}
              {group.source.notes ? (
                <p className="mt-1 max-w-3xl text-[11px] leading-relaxed text-muted-foreground/80">
                  <OriginalLanguageText text={group.source.notes} />
                </p>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </section>
  )
}

function languageLabel(counts: LexiconCorpusStats['languages']): string {
  const parts = [
    counts.hebrew ? `${counts.hebrew.toLocaleString('en-US')} Hebrew` : '',
    counts.aramaic ? `${counts.aramaic.toLocaleString('en-US')} Aramaic` : '',
    counts.greek ? `${counts.greek.toLocaleString('en-US')} Greek` : '',
  ].filter(Boolean)
  return parts.join(' · ')
}

export function CorpusStatsSection({
  stats,
  strongs,
  latin,
}: {
  stats: LexiconCorpusStats | null
  strongs: string
  /** Latin has no Strong's number, so the token-table counts do not apply. */
  latin?: boolean
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Corpus statistics</h2>
        <SourceBadge>Computed by Veritas</SourceBadge>
      </div>
      {!strongs.toUpperCase().startsWith('L') && (
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Counted from Veritas&apos;s own stored Hebrew, Aramaic and Greek tokens. These are
          occurrence counts, not lexical claims: they say where and how often the number is used in
          the texts we hold, not what it means.
        </p>
      )}

      {stats === null ? (
        <p className="mt-4 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          {latin ? (
            <>
              These counts are computed over the stored Hebrew, Greek and Aramaic token tables, which
              are keyed by Strong&rsquo;s number; Latin has no Strong&rsquo;s numbering, so there is
              no corpus count for this entry. The occurrences above come from the Clementine record
              instead.
            </>
          ) : (
            <>The corpus count could not be computed for {strongs}. No estimate is shown.</>
          )}
        </p>
      ) : stats.totalTokens === 0 ? (
        <p className="mt-4 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          {strongs.toUpperCase().startsWith('L') ? (
            <>
              These counts are computed over the stored Hebrew, Greek and Aramaic token tables, so
              there is no corpus count for a Latin headword. The occurrence verses above come from
              the curated Clementine record instead.
            </>
          ) : (
            <>
              No stored token in the corpus is attached to {strongs}. Bound forms that the source does
              not link to a numbered entry are deliberately not attributed to one here, so this can be
              zero even for a word that appears in the text.
            </>
          )}
        </p>
      ) : (
        <div className="mt-5 space-y-6">
          <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            <div>
              <dt className="text-xs text-muted-foreground">Tokens</dt>
              <dd className="text-2xl font-serif">{stats.totalTokens.toLocaleString('en-US')}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Verses</dt>
              <dd className="text-2xl font-serif">{stats.totalVerses.toLocaleString('en-US')}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">First in corpus</dt>
              <dd className="text-sm font-medium">
                {stats.first ? stats.first.passage : '—'}
                {stats.first?.textBase === 'tr' ? (
                  <span className="ml-1 text-[11px] font-normal text-muted-foreground">
                    (Textus Receptus only)
                  </span>
                ) : null}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Language split</dt>
              <dd className="text-sm font-medium">{languageLabel(stats.languages) || '—'}</dd>
            </div>
          </dl>

          {stats.languages.greek > 0 ? (
            <p className="text-xs text-muted-foreground">
              {`${stats.criticalTokens.toLocaleString('en-US')} ${
                stats.criticalTokens === 1 ? 'token' : 'tokens'
              } in the critical-text stream${
                stats.trOnlyTokens > 0
                  ? ` · ${stats.trOnlyTokens.toLocaleString('en-US')} in Textus-Receptus-only verses`
                  : ' · no Textus-Receptus-only tokens'
              }.`}
            </p>
          ) : null}

          <div>
            <h3 className="text-xs uppercase tracking-wide text-muted-foreground">By book</h3>
            <ul className="mt-2 space-y-1.5">
              {stats.topBooks.map((row) => {
                const max = stats.topBooks[0]?.count || 1
                return (
                  <li key={row.book} className="flex items-center gap-3 text-sm">
                    <span className="w-32 shrink-0 text-muted-foreground">{row.book}</span>
                    <span
                      className="h-2 rounded-sm bg-foreground/20"
                      style={{ width: `${Math.max(2, Math.round((row.count / max) * 180))}px` }}
                      aria-hidden
                    />
                    <span className="tabular-nums">{row.count.toLocaleString('en-US')}</span>
                  </li>
                )
              })}
            </ul>
            {stats.books.length > stats.topBooks.length ? (
              <p className="mt-1.5 text-xs text-muted-foreground">
                {`and ${stats.books.length - stats.topBooks.length} other ${
                  stats.books.length - stats.topBooks.length === 1 ? 'book' : 'books'
                }`}
              </p>
            ) : null}
          </div>

          {stats.forms.length > 0 ? (
            <div>
              <h3 className="text-xs uppercase tracking-wide text-muted-foreground">Stored forms</h3>
              <p className="mt-1 text-xs text-muted-foreground">
                Written forms as they appear in our text, with the number of tokens in each form.
              </p>
              <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm">
                {stats.forms.map((row) => (
                  <li key={row.form} className="whitespace-nowrap">
                    <OriginalLanguageText className="font-serif" text={row.form} />{' '}
                    <span className="text-xs text-muted-foreground">×{row.count}</span>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <div>
            <h3 className="text-xs uppercase tracking-wide text-muted-foreground">
              Editions Veritas serves
            </h3>
            <p className="mt-1 text-sm">
              {stats.editions
                .filter((edition) => edition.served)
                .map((edition) => edition.code)
                .join(' · ') || 'No editions are configured in this deployment.'}
            </p>
            {stats.editions.some((edition) => !edition.served && edition.servedFrom) ? (
              <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
                {stats.editions
                  .filter((edition) => !edition.served && edition.servedFrom)
                  .map((edition) => `${edition.code} is requested and served from ${edition.servedFrom}`)
                  .join('; ')}
                .
              </p>
            ) : null}
            {stats.editions.some((edition) => !edition.served && edition.unavailableReason) ? (
              <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
                {stats.editions
                  .filter((edition) => !edition.served && edition.unavailableReason)
                  .map((edition) => `${edition.code} cannot load here (${edition.unavailableReason})`)
                  .join('; ')}
                .
              </p>
            ) : null}
            <p className="mt-1 max-w-3xl text-xs text-muted-foreground">
              Veritas keeps source words and English verses in separate layers and does not store a
              word-level translation alignment, so this page does not claim how any particular
              edition renders this word.
            </p>
          </div>

          <details className="border-t border-border/60 pt-3">
            <summary className="cursor-pointer text-xs text-muted-foreground hover:text-foreground">
              How these numbers are computed
            </summary>
            <div className="mt-2 space-y-2 text-xs leading-relaxed text-muted-foreground">
              <p className="max-w-3xl">
                Every figure above comes from <code>public.lexicon_corpus_tokens</code>, one row per
                stored token that resolves to a Strong&apos;s number. Language is read from the
                morphology prefix (H = Hebrew, A = Aramaic), never from the book or the number. Greek
                rows carry the critical-text / Textus-Receptus stream. Tokens the source leaves
                unlinked to a numbered entry are excluded rather than guessed at.
              </p>
              <pre className="overflow-x-auto rounded-md border border-border/60 bg-muted/40 p-3 text-[11px] leading-relaxed">
                {stats.audit}
              </pre>
            </div>
          </details>
        </div>
      )}
    </section>
  )
}
