'use client'

import { Shield, BookOpen, Users, Layers, Clock, Network, Languages, Book } from 'lucide-react'
import { FeatureTooltip } from '@/components/feature-tooltip'
import { useI18n } from '@/components/i18n-provider'

/**
 * The feature chips, with the English copy as the fallback.
 *
 * `id` is the stable catalogue key suffix: the footer renders on every route,
 * so its sentences come from the `footer` namespace in all five locales. The
 * English strings here are what a missing translation falls back to, exactly
 * as every other `t(key, fallback)` call site in the app does it. The brand
 * (`Veritas ex omnia`), `MIT`, `GitHub`, the licence name and the copyright
 * holder are proper nouns and stay untranslated in every locale.
 */
const FEATURES = [
  {
    id: 'originalLanguage',
    label: 'Original Language Analysis',
    tip: 'Deep exegesis using Greek, Hebrew, and Aramaic texts with morphological parsing, lexical definitions, and grammatical analysis powered by multiple scholarly sources.',
  },
  {
    id: 'historicalTheology',
    label: 'Historical Theology Integration',
    tip: 'Trace doctrinal development from Early Church Fathers through Reformation to modern theologians with contextual commentary and historical timeline visualization.',
  },
  {
    id: 'systematicTheology',
    label: 'Systematic Theology Connections',
    tip: 'Map theological themes across Scripture with interconnected doctrine studies, thematic tracing, and systematic framework analysis.',
  },
  {
    id: 'crossReference',
    label: 'Cross-Reference Mapping',
    tip: 'Interactive visual networks showing Scripture connections, intertextual relationships, and thematic links across the biblical canon.',
  },
  {
    id: 'scholarlyCommentary',
    label: 'Scholarly Commentary Access',
    tip: 'Curated insights from trusted theologians across centuries with AI-powered analysis of Augustine, Calvin, Luther, Aquinas, and modern scholars.',
  },
  {
    id: 'translations',
    label: 'Multiple Bible Translations',
    tip: 'Read the editions this app actually serves: ESV, KJV, WEB, the Latin Clementine Vulgate, and NLT/NIV through API.Bible — plus a machine-generated AIV that is labelled as such. NASB and CSB have no text source; selecting either reads WEB and says so. NRSVue is listed as unavailable because this deployment has no licence for it.',
  },
] as const

/** The two link columns. `key` is the catalogue suffix; `href` is the route. */
const RESOURCE_LINKS = [
  { key: 'documentation', href: '/documentation', label: 'Documentation' },
  { key: 'researchGuides', href: '/research-guides', label: 'Research Guides' },
  { key: 'scholarlyPapers', href: '/scholarly-papers', label: 'Scholarly Papers' },
] as const

const COMMUNITY_LINKS = [
  { key: 'forScholars', href: '/for-scholars', label: 'For Scholars' },
  { key: 'forPastors', href: '/for-pastors', label: 'For Pastors' },
  { key: 'forStudents', href: '/for-students', label: 'For Students' },
  { key: 'contributing', href: '/contributing', label: 'Contributing' },
] as const

/**
 * The reading surfaces themselves, as real server-rendered anchors.
 *
 * The header navigation is a set of disclosure buttons: its links exist only
 * after a click, so the server HTML of every page contained one anchor (the
 * logo) and nine footer links — none of them to `/lexicon`, `/word/read`,
 * `/education`, `/explore` or `/scholar`. Measured 2026-11-24: a breadth-first
 * crawl from `/` reached the historical units at depth 2 and the lexicon
 * entries only at depth 5, and Search Console held 15,459 URLs at "Discovered —
 * currently not indexed" while the sitemap advertised 28,167. Everything the
 * sitemap advertises is reachable from one of these nine pages in at most three
 * more clicks, so naming them in the footer gives every page on the site a
 * crawlable path to each of them.
 *
 * These are plain `<a>` elements like the two columns beside them: the footer
 * renders on every route, and a full navigation here costs nothing a reader
 * would notice.
 */
const CORPUS_LINKS = [
  { key: 'lexicon', href: '/lexicon', label: 'Lexicon' },
  { key: 'lexiconHebrew', href: '/lexicon/hebrew', label: 'Hebrew and Aramaic' },
  { key: 'lexiconGreek', href: '/lexicon/greek', label: 'Greek' },
  { key: 'bible', href: '/read', label: 'Bible: every chapter' },
  { key: 'reader', href: '/word/read', label: 'Bible Reader' },
  { key: 'education', href: '/education', label: 'Learn the languages' },
  { key: 'library', href: '/explore', label: 'The Library' },
  { key: 'historicalTexts', href: '/scholar/historical-texts', label: 'Historical texts' },
  { key: 'credits', href: '/credits', label: 'Sources and credits' },
] as const

export function TrustFooter() {
  const { t } = useI18n()

  return (
    <footer className="bg-primary text-primary-foreground py-16 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-5 gap-8 mb-12">
          <div className="md:col-span-2">
            <h3 className="text-3xl font-serif mb-4 text-primary-foreground">Veritas ex omnia</h3>
            <p className="text-primary-foreground/80 mb-6 max-w-md leading-relaxed">
              {t(
                'footer.tagline',
                'Open source tools for reading Scripture, so that Christ is known and the Church is built up.',
              )}
            </p>
            <div className="flex flex-wrap gap-2">
              {FEATURES.map((feature) => {
                const label = t(`footer.feature.${feature.id}`, feature.label)
                return (
                  <FeatureTooltip
                    key={feature.id}
                    label={label}
                    description={t(`footer.feature.${feature.id}.tip`, feature.tip)}
                  >
                    <span
                      className="bg-primary-foreground/10 px-3 py-1 rounded-full text-sm text-primary-foreground/80 border border-primary-foreground/20 cursor-help hover:bg-primary-foreground/20 transition-colors"
                    >
                      {label}
                    </span>
                  </FeatureTooltip>
                )
              })}
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-foreground">
              {t('footer.corpus', 'Read the corpus')}
            </h4>
            <ul className="space-y-2 text-primary-foreground/70">
              {CORPUS_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-primary-foreground transition-colors">
                    {t(`footer.link.${link.key}`, link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-foreground">
              {t('footer.resources', 'Resources')}
            </h4>
            <ul className="space-y-2 text-primary-foreground/70">
              {RESOURCE_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-primary-foreground transition-colors">
                    {t(`footer.link.${link.key}`, link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-primary-foreground">
              {t('footer.community', 'Community')}
            </h4>
            <ul className="space-y-2 text-primary-foreground/70">
              {COMMUNITY_LINKS.map((link) => (
                <li key={link.href}>
                  <a href={link.href} className="hover:text-primary-foreground transition-colors">
                    {t(`footer.link.${link.key}`, link.label)}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-foreground/20 pt-8">
          <div className="text-center space-y-4">
            <p className="text-lg font-serif italic text-primary-foreground/90">
              {t('footer.motto', 'Open source, for the glory of God.')}
            </p>
            <p className="text-primary-foreground/70">
              {t('footer.licence', 'A tool for the Church. MIT License. © 2026 jpmonck and contributors')}
            </p>
            <div className="flex flex-wrap justify-center gap-4 mt-6 text-sm">
              <a
                href="https://github.com/jpmonck/veritas"
                className="bg-primary-foreground/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-primary-foreground/20 hover:bg-primary-foreground/20 transition-colors"
              >
                {t('footer.link.source', 'Source on GitHub')}
              </a>
              <a
                href="/contributing"
                className="bg-primary-foreground/10 px-4 py-2 rounded-lg backdrop-blur-sm border border-primary-foreground/20 hover:bg-primary-foreground/20 transition-colors"
              >
                {t('footer.link.contribute', 'Contribute')}
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  )
}
