import Link from 'next/link'
import type { LexiconWordAnalysis } from '@/lib/services/lexicon-reference'
import { DISTRIBUTIONAL_POSITIONING } from '@/lib/services/lexicon-reference'
import { analysisPath } from '@/lib/seo/lexicon-href'

/**
 * Computed synthesis for ONE number, per corpus language.
 *
 * Nothing here is attested text and nothing here is a statement of meaning.
 * Every block prints the minimum support it applied and the statement that
 * produced it. A language with no qualifying co-occurrence is shown as empty
 * rather than filled with a weaker threshold.
 */

const LANGUAGE_LABEL: Record<string, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
}

function percent(value: number): string {
  return `${(value * 100).toFixed(1)}%`
}

function AuditBlock({ sql }: { sql: string }) {
  return (
    <details className="mt-2">
      <summary className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground">
        Reproducible query
      </summary>
      <pre className="mt-2 overflow-x-auto rounded-md border border-border/60 bg-muted/40 p-3 text-[11px] leading-relaxed">
        {sql}
      </pre>
    </details>
  )
}

export function CorpusSynthesisSection({ analyses }: { analyses: LexiconWordAnalysis[] }) {
  // The address of the corpus the first analysis covers; `analysisPath` maps
  // Hebrew to the bare `/lexicon/analysis`, where the link used to be a
  // `?language=` query.
  const corpusAnalysisHref = analysisPath(analyses[0]?.language)
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">Corpus synthesis</h2>
        <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
          Computed by Veritas
        </span>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {DISTRIBUTIONAL_POSITIONING} These figures are arithmetic over our stored tokens, computed
        separately for each corpus language. Every block states its minimum support and the query
        that produced it. Nothing on this page was written by a model.
      </p>

      {analyses.length === 0 ? (
        <p className="mt-4 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          No stored token resolves to this number, so no co-occurrence or concentration figure can
          be computed. Nothing is estimated in its place.
        </p>
      ) : (
        <div className="mt-5 space-y-8">
          {analyses.map((analysis) => (
            <article key={analysis.language} className="border-t border-border/60 pt-4">
              <h3 className="font-serif text-lg">{LANGUAGE_LABEL[analysis.language]} corpus</h3>

              <div className="mt-3">
                <h4 className="text-xs uppercase tracking-wide text-muted-foreground">
                  Collocates beyond chance
                </h4>
                {analysis.collocations === null ? (
                  <p className="mt-2 text-sm text-muted-foreground">
                    The co-occurrence count could not be computed for this language. No estimate is
                    shown.
                  </p>
                ) : analysis.collocations.rows.length === 0 ? (
                  <p className="mt-2 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
                    No other number shares at least n = {analysis.collocations.minJoint} verses with
                    this one in the {LANGUAGE_LABEL[analysis.language]} corpus. Pairs below that
                    support are withheld rather than shown as weak evidence.
                  </p>
                ) : (
                  <>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Minimum support n = {analysis.collocations.minJoint} shared verses ·{' '}
                      {analysis.collocations.corpusVerses.toLocaleString('en-US')} verses in this language ·{' '}
                      {analysis.collocations.targetVerses.toLocaleString('en-US')} verses contain this
                      number.
                    </p>
                    <div className="mt-2 overflow-x-auto">
                      <table className="w-full min-w-[34rem] border-collapse text-sm">
                        <thead>
                          <tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
                            <th className="py-1.5 pr-3 font-medium">Number</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Shared verses</th>
                            <th className="py-1.5 pr-3 text-right font-medium">Its verses</th>
                            <th className="py-1.5 pr-3 text-right font-medium">PMI (bits)</th>
                            <th className="py-1.5 text-right font-medium">Cosine</th>
                          </tr>
                        </thead>
                        <tbody>
                          {analysis.collocations.rows.map((row) => (
                            <tr key={row.collocate} className="border-b border-border/40">
                              <td className="py-1.5 pr-3">
                                <Link
                                  href={`/lexicon/${encodeURIComponent(row.collocate)}`}
                                  className="underline-offset-2 hover:underline"
                                >
                                  {row.collocate}
                                </Link>
                              </td>
                              <td className="py-1.5 pr-3 text-right tabular-nums">{row.joint}</td>
                              <td className="py-1.5 pr-3 text-right tabular-nums">
                                {row.collocateVerses.toLocaleString('en-US')}
                              </td>
                              <td className="py-1.5 pr-3 text-right tabular-nums">
                                {row.pmi.toFixed(2)}
                              </td>
                              <td className="py-1.5 text-right tabular-nums">
                                {row.cosine.toFixed(4)}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="mt-2 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
                      PMI = log2(observed / expected) verse co-occurrence. Cosine = joint ÷
                      √(this number&apos;s verses × the collocate&apos;s verses). A high PMI on a
                      few shared verses is a property of this corpus, not evidence about the
                      language.
                    </p>
                    <AuditBlock sql={analysis.collocations.audit} />
                  </>
                )}
              </div>

              {analysis.concentration ? (
                <div className="mt-5">
                  <h4 className="text-xs uppercase tracking-wide text-muted-foreground">
                    Distribution across books
                  </h4>
                  <dl className="mt-2 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
                    <div>
                      <dt className="text-xs text-muted-foreground">Books</dt>
                      <dd className="tabular-nums">{analysis.concentration.books}</dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Top book</dt>
                      <dd>
                        {analysis.concentration.topBook ?? '—'}{' '}
                        <span className="text-xs text-muted-foreground">
                          {percent(analysis.concentration.topBookShare)}
                        </span>
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Entropy</dt>
                      <dd className="tabular-nums">
                        {analysis.concentration.entropyBits.toFixed(2)} /{' '}
                        {analysis.concentration.maxEntropyBits.toFixed(2)} bits
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-muted-foreground">Verses</dt>
                      <dd className="tabular-nums">
                        {analysis.concentration.totalVerses.toLocaleString('en-US')}
                      </dd>
                    </div>
                  </dl>
                  <p className="mt-2 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
                    Entropy is Shannon entropy of the token distribution over books; the maximum is
                    log2(books). A value close to the maximum means the number is spread evenly
                    across the books it appears in. This describes this corpus only.
                  </p>
                  <AuditBlock sql={analysis.concentration.audit} />
                </div>
              ) : null}
            </article>
          ))}
        </div>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        <Link
          // The address of the analysed corpus, not a `?language=` filter: the
          // three views are separate documents, and Hebrew is the bare page.
          href={corpusAnalysisHref}
          className="underline underline-offset-2 hover:text-foreground"
        >
          Corpus-wide analysis
        </Link>{' '}
        — concentration outliers, deterministic distributional clusters, and the Hebrew/Aramaic
        boundary verses.
      </p>
    </section>
  )
}
