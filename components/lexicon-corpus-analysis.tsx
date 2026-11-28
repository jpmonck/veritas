import Link from 'next/link'
import type {
  CorpusLanguage,
  LexiconAramaicSummary,
  LexiconClusterAnalysis,
  LexiconConcentrationOutlier,
  LexiconMixedVerse,
} from '@/lib/services/lexicon-reference'
import { DISTRIBUTIONAL_POSITIONING } from '@/lib/services/lexicon-reference'
import { scriptProps } from '@/lib/script-language'
import { analysisPath } from '@/lib/seo/lexicon-href'

/**
 * Corpus-wide analysis. Every panel is a query over our stored tokens and every
 * panel prints the parameters and the statement behind it. There is no model in
 * this page's assertion path: the SQL counts, TypeScript runs a deterministic
 * k-medoids pass, and the labels are the numbers themselves.
 */

const LANGUAGE_LABEL: Record<CorpusLanguage, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
}

const LANGUAGE_ORDER: CorpusLanguage[] = ['hebrew', 'aramaic', 'greek']

function Badge({ children }: { children: React.ReactNode }) {
  return (
    <span className="rounded-full border border-border/70 bg-muted/50 px-2 py-0.5 text-[11px] font-medium uppercase tracking-wide text-muted-foreground">
      {children}
    </span>
  )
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

function PowerWarning({
  language,
  aramaic,
}: {
  language: CorpusLanguage
  aramaic: LexiconAramaicSummary | null
}) {
  return (
    <aside className="mt-4 max-w-3xl border-l-2 border-amber-500/60 bg-amber-500/5 py-2 pl-3 pr-3 text-sm leading-relaxed">
      <p className="font-medium">Statistical power limit</p>
      {aramaic ? (
        <p className="mt-1 text-muted-foreground">
          Biblical Aramaic in this corpus is{' '}
          <strong className="text-foreground">{aramaic.aramaicVerses.toLocaleString('en-US')} verses</strong>{' '}
          {/*
            One text node per noun phrase. `verse{singular ? '' : 's'}` renders the
            word and its suffix as two nodes, which a screen reader reads with a
            spurious space: "verse s". The template string keeps them together.
          */}
          and{' '}
          {`${aramaic.aramaicTokens.toLocaleString('en-US')} linked tokens, of which ${aramaic.mixedVerses} ${
            aramaic.mixedVerses === 1 ? 'verse' : 'verses'
          } also contain Hebrew.`}
          {aramaic.unlinkedAramaicTokens > 0 ? (
            <>
              {' '}
              {`A further ${aramaic.unlinkedAramaicTokens.toLocaleString('en-US')} A-coded ${
                aramaic.unlinkedAramaicTokens === 1 ? 'token' : 'tokens'
              } are unlinked to a numbered entry and are excluded from every figure below, exactly as on a word page.`}
            </>
          ) : null}{' '}
          At that size a co-occurrence, entropy or cluster figure describes <em>these verses</em>;
          it is not an estimate of the language. Read Aramaic results as a census of a small
          corpus, not as evidence.
        </p>
      ) : (
        <p className="mt-1 text-muted-foreground">
          The corpus denominators could not be read, so the power of these figures cannot be stated.
          Treat every result below as unverified.
        </p>
      )}
      {language === 'aramaic' ? (
        <p className="mt-1 text-muted-foreground">
          You are viewing <strong className="text-foreground">Aramaic</strong>, the smallest corpus
          here. The minimum-support thresholds below are mandatory; they cannot make a{' '}
          {aramaic ? `${aramaic.aramaicVerses}-verse` : 'small'} sample large.
        </p>
      ) : null}
    </aside>
  )
}

function LanguageSwitch({ language }: { language: CorpusLanguage }) {
  return (
    <nav className="mt-4 flex flex-wrap items-center gap-2 text-sm" aria-label="Corpus language">
      {LANGUAGE_ORDER.map((candidate) => {
        const active = candidate === language
        return (
          <Link
            key={candidate}
            // A path, not `?language=`: the three views are separate documents
            // and each has its own address. The Hebrew view is the bare page.
            href={analysisPath(candidate)}
            aria-current={active ? 'page' : undefined}
            className={
              active
                ? 'rounded-full border border-foreground/30 bg-foreground/10 px-3 py-1 font-medium'
                : 'rounded-full border border-border/70 px-3 py-1 text-muted-foreground hover:text-foreground'
            }
          >
            {LANGUAGE_LABEL[candidate]}
          </Link>
        )
      })}
    </nav>
  )
}

function ClusterPanel({ analysis }: { analysis: LexiconClusterAnalysis | null }) {
  if (!analysis) {
    return (
      <section className="mt-10">
        <div className="flex flex-wrap items-center gap-2">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
            Distributional clusters
          </h2>
          <Badge>Computed by Veritas</Badge>
        </div>
        <p className="mt-2 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          The co-occurrence matrix could not be read, or the vocabulary holds fewer than two
          numbers with the required support. No clustering is shown rather than presenting a guess.
        </p>
      </section>
    )
  }
  const { parameters } = analysis
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
          Distributional clusters
        </h2>
        <Badge>Computed by Veritas</Badge>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {DISTRIBUTIONAL_POSITIONING} Numbers are grouped by the verses they share, with no prior
        category supplied by a person. A cluster is labelled by its three highest-weight members —
        those numbers only. The label is not a name for a theme.
      </p>

      <dl className="mt-3 grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
        <div>
          <dt className="text-xs text-muted-foreground">Vocabulary</dt>
          <dd className="tabular-nums">{analysis.vocabularySize} numbers</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Co-occurring pairs</dt>
          <dd className="tabular-nums">{analysis.pairCount.toLocaleString('en-US')}</dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Clusters / iterations</dt>
          <dd className="tabular-nums">
            {analysis.clusters.length} / {analysis.iterations}
          </dd>
        </div>
        <div>
          <dt className="text-xs text-muted-foreground">Unassigned</dt>
          <dd className="tabular-nums">{analysis.unassigned}</dd>
        </div>
      </dl>

      {analysis.clusters.length === 0 ? (
        <p className="mt-4 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          No cluster reached two members that share a verse. Nothing is shown rather than presenting
          a single number as a group.
        </p>
      ) : (
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {analysis.clusters.map((cluster) => {
            const shown = cluster.members.slice(0, 10)
            const rest = cluster.members.slice(10)
            return (
              <article key={cluster.id} className="border-t border-border/60 pt-3">
                <header className="flex items-baseline justify-between gap-2">
                  <h3 className="font-serif text-base">
                    Cluster {cluster.id} · {cluster.label}
                  </h3>
                  <span className="text-xs text-muted-foreground">{cluster.size} members</span>
                </header>
                <ul className="mt-2 flex flex-wrap gap-x-2 gap-y-1 text-sm">
                  {shown.map((member) => (
                    <li key={member.strongs} className="whitespace-nowrap">
                      <Link
                        href={`/lexicon/${encodeURIComponent(member.strongs)}`}
                        className="underline-offset-2 hover:underline"
                      >
                        {member.strongs}
                      </Link>{' '}
                      <span className="text-[11px] text-muted-foreground">
                        {member.weight.toFixed(2)}
                      </span>
                    </li>
                  ))}
                </ul>
                {rest.length > 0 ? (
                  <details className="mt-2">
                    <summary className="cursor-pointer text-[11px] text-muted-foreground hover:text-foreground">
                      {`${rest.length} further ${rest.length === 1 ? 'member' : 'members'}`}
                    </summary>
                    <ul className="mt-1 flex flex-wrap gap-x-2 gap-y-1 text-sm">
                      {rest.map((member) => (
                        <li key={member.strongs} className="whitespace-nowrap">
                          <Link
                            href={`/lexicon/${encodeURIComponent(member.strongs)}`}
                            className="underline-offset-2 hover:underline"
                          >
                            {member.strongs}
                          </Link>{' '}
                          <span className="text-[11px] text-muted-foreground">
                            {member.weight.toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </details>
                ) : null}
              </article>
            )
          })}
        </div>
      )}

      {/*
        One interpolated string, deliberately: splitting on `{value}, max {n}`
        leaves a text node that starts with a comma, and assistive technology
        joins the nodes with a space — "k = 6 , max 50 iterations".
      */}
      <p className="mt-4 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
        {`Parameters: vocabulary ≥ ${parameters.minTokens} tokens, top ${parameters.top} numbers, pair support ≥ ${parameters.minJoint} shared verses, k = ${parameters.k}, max ${parameters.maxIterations} iterations, ${analysis.corpusVerses.toLocaleString('en-US')} verses in this language. The figure beside a member is its total NPMI to the cluster's other members. ${analysis.algorithm}`}
      </p>
      <AuditBlock sql={analysis.audit} />
    </section>
  )
}

function OutlierPanel({
  language,
  outliers,
}: {
  language: CorpusLanguage
  outliers: { rows: LexiconConcentrationOutlier[]; audit: string } | null
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
          Concentration outliers
        </h2>
        <Badge>Computed by Veritas</Badge>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {DISTRIBUTIONAL_POSITIONING} Numbers whose stored tokens sit in at most three books, above a
        minimum token count. A number confined to one book is a fact about this corpus; it is not a
        claim that the word belongs to that book&apos;s subject matter.
      </p>

      {outliers === null ? (
        <p className="mt-3 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          The outlier count could not be computed. Nothing is shown.
        </p>
      ) : outliers.rows.length === 0 ? (
        <p className="mt-3 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          No number in the {LANGUAGE_LABEL[language]} corpus meets both thresholds (≥ 30 tokens, ≤ 3
          books). Lowering them here would report noise as structure, so they are not lowered.
        </p>
      ) : (
        <>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[38rem] border-collapse text-sm">
              <thead>
                <tr className="border-b border-border/60 text-left text-xs text-muted-foreground">
                  <th className="py-1.5 pr-3 font-medium">Number</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Tokens</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Verses</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Books</th>
                  <th className="py-1.5 pr-3 font-medium">Top book</th>
                  <th className="py-1.5 pr-3 text-right font-medium">Top share</th>
                  <th className="py-1.5 text-right font-medium">Entropy (bits)</th>
                </tr>
              </thead>
              <tbody>
                {outliers.rows.map((row) => (
                  <tr key={row.strongs} className="border-b border-border/40">
                    <td className="py-1.5 pr-3">
                      <Link
                        href={`/lexicon/${encodeURIComponent(row.strongs)}`}
                        className="underline-offset-2 hover:underline"
                      >
                        {row.strongs}
                      </Link>
                    </td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{row.tokens}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{row.verses}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">{row.books}</td>
                    <td className="py-1.5 pr-3">{row.topBook ?? '—'}</td>
                    <td className="py-1.5 pr-3 text-right tabular-nums">
                      {(row.topBookShare * 100).toFixed(1)}%
                    </td>
                    <td className="py-1.5 text-right tabular-nums">{row.entropyBits.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-2 max-w-3xl text-[11px] leading-relaxed text-muted-foreground">
            Thresholds: ≥ 30 tokens, ≤ 3 books, ordered by top-book share. Share is tokens in the
            top book ÷ all tokens of that number. Entropy is Shannon entropy over books.
          </p>
          <AuditBlock sql={outliers.audit} />
        </>
      )}
    </section>
  )
}

function BoundaryPanel({
  boundary,
}: {
  boundary: { verses: LexiconMixedVerse[]; audit: string } | null
}) {
  return (
    <section className="mt-10">
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
          Hebrew / Aramaic boundary
        </h2>
        <Badge>Computed by Veritas</Badge>
      </div>
      <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
        {DISTRIBUTIONAL_POSITIONING} Verses containing at least one H-coded and one A-coded token,
        shown token by token in stored order. Language comes from the morphology prefix, never from
        the book or the number. Unlinked tokens are included, because a switch most often happens at
        a form the source does not number.
      </p>

      {boundary === null ? (
        <p className="mt-3 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          The boundary verses could not be read. Nothing is shown.
        </p>
      ) : boundary.verses.length === 0 ? (
        <p className="mt-3 max-w-3xl border-l-2 border-border/70 pl-3 text-sm text-muted-foreground">
          No verse in this corpus contains both an H-coded and an A-coded token.
        </p>
      ) : (
        <div className="mt-4 space-y-5">
          {boundary.verses.map((verse) => (
            <article key={verse.passage} className="border-t border-border/60 pt-3">
              <header className="flex flex-wrap items-baseline gap-2">
                <h3 className="text-sm font-medium">{verse.passage}</h3>
                <span className="text-xs text-muted-foreground">
                  {verse.tokens.filter((token) => token.language === 'aramaic').length} Aramaic ·{' '}
                  {verse.tokens.filter((token) => token.language === 'hebrew').length} Hebrew
                </span>
              </header>
              <ol className="mt-2 flex list-none flex-wrap gap-x-3 gap-y-2" dir="rtl">
                {verse.tokens.map((token) => (
                  <li
                    key={`${verse.passage}-${token.wordIndex}`}
                    className={`flex flex-col items-end rounded-sm border px-1.5 py-0.5 ${
                      token.language === 'aramaic'
                        ? 'border-sky-500/40 bg-sky-500/10'
                        : 'border-border/60'
                    }`}
                  >
                    <span className="font-serif text-base leading-snug" {...scriptProps(token.language)}>{token.form}</span>
                    <span className="text-[10px] uppercase tracking-wide text-muted-foreground" dir="ltr">
                      {token.language === 'aramaic' ? 'A' : 'H'}
                      {token.morphologicalCode ? ` · ${token.morphologicalCode}` : ''}
                      {token.strongsNumber ? (
                        <>
                          {' · '}
                          <Link
                            href={`/lexicon/${encodeURIComponent(token.strongsNumber)}`}
                            className="underline underline-offset-2"
                          >
                            {token.strongsNumber}
                          </Link>
                        </>
                      ) : (
                        ' · unlinked'
                      )}
                    </span>
                  </li>
                ))}
              </ol>
            </article>
          ))}
        </div>
      )}
      <AuditBlock sql={boundary?.audit ?? `select * from public.lexicon_mixed_language_verses();`} />
    </section>
  )
}

export function LexiconCorpusAnalysis({
  language,
  clusters,
  outliers,
  aramaic,
  boundary,
}: {
  language: CorpusLanguage
  clusters: LexiconClusterAnalysis | null
  outliers: { rows: LexiconConcentrationOutlier[]; audit: string } | null
  aramaic: LexiconAramaicSummary | null
  boundary: { verses: LexiconMixedVerse[]; audit: string } | null
}) {
  return (
    <article>
      <p className="pt-8 text-sm text-muted-foreground">
        <Link href="/lexicon" className="hover:text-foreground">
          ← Lexicon
        </Link>
      </p>
      <header className="mt-3 border-b border-border/60 pb-5">
        <h1 className="font-serif text-4xl leading-tight">Corpus analysis</h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Queries over Veritas&apos;s own stored Hebrew, Aramaic and Greek tokens. Every figure is
          arithmetic or a deterministic algorithm with published parameters; none of it is written
          by a language model, and none of it claims to state what a word means.
        </p>
        <LanguageSwitch language={language} />
        <PowerWarning language={language} aramaic={aramaic} />
      </header>

      <ClusterPanel analysis={clusters} />
      <OutlierPanel language={language} outliers={outliers} />
      <BoundaryPanel boundary={boundary} />

      <section className="mt-10">
        <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
          What this page does not do
        </h2>
        <ul className="mt-2 max-w-3xl space-y-1.5 text-sm leading-relaxed text-muted-foreground">
          <li>
            It does not name a cluster. Labels are the three members with the highest internal
            co-occurrence weight, and nothing more.
          </li>
          <li>
            It does not report below its thresholds: collocation pairs need n = 5 shared verses,
            clusters need ≥ 30 tokens per number, outliers need ≥ 30 tokens and ≤ 3 books.
          </li>
          <li>
            It does not translate a distributional pattern into a meaning, a theme, a doctrine or a
            genre label. That step is interpretation and belongs to the reader.
          </li>
          <li>
            It does not use an LLM anywhere between the stored token and the number on screen.
          </li>
        </ul>
      </section>
    </article>
  )
}
