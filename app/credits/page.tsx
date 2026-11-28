import type { Metadata } from 'next'
import Link from 'next/link'
import { getLexiconSources } from '@/lib/services/lexicon-reference'
import { OPENBIBLE_CROSS_REFERENCE_SOURCE } from '@/lib/data/cross-reference-sources'
import { pageMetadata } from '@/lib/seo'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = pageMetadata({
  title: 'Sources and licences',
  description:
    'The published lexica and text corpora behind Veritas, with their attribution and licences, and the works that are linked rather than imported.',
  path: '/credits',
  type: 'article',
})

const LANGUAGE_LABEL: Record<string, string> = {
  hebrew: 'Hebrew',
  aramaic: 'Aramaic',
  greek: 'Greek',
}

const LINK_ONLY = [
  {
    name: 'TFLSJ — LSJ (Liddell-Scott-Jones, 1940), formatted by STEPBible',
    licence: 'CC BY 4.0 (STEPBible edition); the 1940 text is public domain',
    why: 'Not imported. It is a classical Greek lexicon of 23 MB keyed to numbers beyond this corpus, so importing it would add thousands of entries no page can reach. No LSJ text is reproduced here.',
    href: 'https://github.com/STEPBible/STEPBible-Data',
  },
  {
    name: 'Jastrow, A Dictionary of the Targumim (1903)',
    licence: 'Public domain (text); the UniquePixels digitisation is MIT-licensed',
    why: 'Not imported. Jastrow has no Strong\u2019s keys and no per-token alignment for biblical Aramaic; 387 of our matched headwords map to more than one Jastrow entry. Joining it automatically would risk attaching a Talmudic sense to a biblical token. The biblical Aramaic entries come from TBESH, which is Strong\u2019s-keyed; Jastrow is offered as a link for readers who need the wider Talmudic range.',
    href: 'https://github.com/UniquePixels/jastrow',
  },
  {
    name: 'Thayer, Greek-English Lexicon of the New Testament (1889)',
    licence: 'Public domain',
    why: 'Not imported. TBESG\u2019s Abbott-Smith (1922) was written to supersede Thayer with twentieth-century papyrological evidence, and it is already keyed to our numbering. Adding Thayer would duplicate the same senses under a second name.',
    href: 'https://en.wikipedia.org/wiki/Thayer%27s_Greek%E2%80%93English_Lexicon_of_the_New_Testament',
  },
  {
    name: 'Sefaria, Perseus, Logeion, CAL',
    licence: 'Varies by collection; not cached here',
    why: 'Link-only, not imported. Their terms differ per collection and some prohibit bulk caching. No text from them is stored or displayed.',
    href: 'https://www.sefaria.org',
  },
]

export default async function CreditsPage() {
  const sources = await getLexiconSources()
  // A source row can exist before its import has run. It is registered and
  // attributed, but nothing from it is on a word page, so it must not be
  // presented as imported text.
  const imported = sources.filter((source) => source.entryCount > 0)
  const registered = sources.filter((source) => source.entryCount === 0)

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-background pb-16">
      <div className="mx-auto max-w-4xl px-4 pt-10 sm:px-6">
        <p className="text-sm text-muted-foreground">
          <Link href="/lexicon" className="hover:text-foreground">
            ← Lexicon
          </Link>
        </p>
        <h1 className="mt-4 font-serif text-4xl">Sources and licences</h1>
        <p className="mt-4 max-w-3xl text-sm leading-relaxed text-muted-foreground">
          Veritas does not generate lexical scholarship. The attested entries on a word page are
          reproduced from the published works below, with the source&apos;s own wording and sense
          numbering, and the source is named on every entry. Everything else on a word page is
          arithmetic over our own stored text and is labelled as computed.
        </p>

        <section className="mt-10">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
            Imported reference works
          </h2>
          {sources.length === 0 ? (
            <p className="mt-3 text-sm text-muted-foreground">
              The source register could not be read. The word pages still show their own lexicon
              definitions and computed counts.
            </p>
          ) : (
            <ul className="mt-4 space-y-6">
              {imported.map((source) => (
                <li key={source.id} className="border-t border-border/60 pt-4">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <h3 className="font-serif text-xl">{source.title}</h3>
                    <a
                      href={source.licenceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="rounded-full border border-border/70 px-2 py-0.5 text-[11px] font-medium text-muted-foreground hover:text-foreground"
                    >
                      {source.licence}
                    </a>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[source.author, source.year ? String(source.year) : '']
                      .filter(Boolean)
                      .join(' · ')}
                    {source.covers.length > 0
                      ? ` · ${source.covers.map((cover) => LANGUAGE_LABEL[cover] ?? cover).join(', ')}`
                      : ''}
                    {source.entryCount > 0
                      ? ` · ${source.entryCount.toLocaleString('en-US')} entries imported`
                      : ' · no entries imported'}
                  </p>
                  <p className="mt-3 max-w-3xl text-sm leading-relaxed">{source.attribution}</p>
                  {source.alignmentMethod ? (
                    <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                      <span className="font-medium">
                        Attached by {source.alignmentMethod}
                      </span>
                      {source.alignmentNote ? <> — {source.alignmentNote}</> : null}
                    </p>
                  ) : null}
                  <p className="mt-2 text-xs text-muted-foreground">
                    <a
                      href={source.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="underline underline-offset-2 hover:text-foreground"
                    >
                      {source.sourceUrl}
                    </a>
                  </p>
                  {source.notes ? (
                    <p className="mt-2 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                      {source.notes}
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>
          )}

          {registered.length > 0 ? (
            <div className="mt-8">
              <h3 className="text-xs uppercase tracking-wide text-muted-foreground">
                Registered, awaiting import
              </h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                These works are registered with their attribution and licence, but no entries have
                been imported yet. Nothing from them is shown on a word page.
              </p>
              <ul className="mt-3 space-y-2">
                {registered.map((source) => (
                  <li key={source.id} className="text-sm">
                    <span className="font-medium">{source.title}</span>
                    <span className="text-muted-foreground">
                      {[source.author, source.year ? String(source.year) : '']
                        .filter(Boolean)
                        .map((part) => ` · ${part}`)
                        .join('')}
                      {` · ${source.licence}`}
                    </span>
                    {source.notes ? (
                      <p className="mt-1 max-w-3xl text-xs leading-relaxed text-muted-foreground">
                        {source.notes}
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>

        <section className="mt-12">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
            Computed corpus statistics
          </h2>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              Occurrence totals, the Hebrew/Aramaic/Greek split, book distribution, stored forms and
              the first occurrence are counted from the tokens Veritas stores. They are not
              statements from any lexicon.
            </p>
            <p>
              Language is read from each token&apos;s morphology prefix: <code>H</code> is Hebrew and{' '}
              <code>A</code> is Aramaic. It is never inferred from the book or the Strong&apos;s
              number, so a mixed verse such as Daniel 2:4 is counted token by token. Greek rows
              carry the critical-text or Textus-Receptus stream. Tokens the source leaves unlinked to
              a numbered entry are excluded rather than assigned to one.
            </p>
            <p>
              Every figure can be reproduced with{' '}
              <code>select * from public.lexicon_corpus_tokens where strongs_number = …</code> or{' '}
              <code>select public.lexicon_corpus_summary(…)</code>. The page&apos;s own disclosure
              prints the statement it ran.
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
            Cross-references
          </h2>
          <div className="mt-3 max-w-3xl space-y-3 text-sm leading-relaxed text-muted-foreground">
            <p>
              The cross-references stored for a verse are labelled with their provenance. Rows
              written from an AI reply carry <code>api_generated</code>; the small curated fallback
              carries <code>curated</code>; rows imported from the published compilation below carry{' '}
              <code>{OPENBIBLE_CROSS_REFERENCE_SOURCE.id}</code>. None of them is marked{' '}
              <code>verified</code> unless a person has checked the claim.
            </p>
            <p>
              <a
                href={OPENBIBLE_CROSS_REFERENCE_SOURCE.sourceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {OPENBIBLE_CROSS_REFERENCE_SOURCE.name}
              </a>{' '}
              —{' '}
              <a
                href={OPENBIBLE_CROSS_REFERENCE_SOURCE.licenceUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2 hover:text-foreground"
              >
                {OPENBIBLE_CROSS_REFERENCE_SOURCE.licence}
              </a>
              . {OPENBIBLE_CROSS_REFERENCE_SOURCE.attribution}
            </p>
          </div>
        </section>

        <section className="mt-12">
          <h2 className="text-xs uppercase tracking-wide text-muted-foreground">
            Evaluated and not imported
          </h2>
          <ul className="mt-4 space-y-5">
            {LINK_ONLY.map((item) => (
              <li key={item.name} className="border-t border-border/60 pt-4">
                <h3 className="text-sm font-medium">{item.name}</h3>
                <p className="mt-1 text-xs text-muted-foreground">{item.licence}</p>
                <p className="mt-2 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                  {item.why}
                </p>
                <a
                  href={item.href}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-1 inline-block text-xs underline underline-offset-2 hover:text-foreground"
                >
                  Reference
                </a>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  )
}
