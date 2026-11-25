import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

// Design notes for something that does not exist yet. Reachable from
// /documentation, but not something to put in front of a search engine: the
// page's whole subject is an absent feature. Consistent with /search/cosmic.
export const metadata: Metadata = {
  ...docsMetadata("comparative-theology"),
  robots: { index: false, follow: true },
}

export default function ComparativeTheologyToolsGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Comparative Theology Tools</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      Status: Planned, not built
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      Availability: No comparison tool in the app today
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Intended for: Ecumenical study, academic research
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-indigo-500/10 border-indigo-500/20">
                <CardContent className="p-6">
                  <p className="text-indigo-600 dark:text-indigo-400 text-lg">
                    <strong>Not available yet:</strong> Veritas has no comparative-theology tool. There is no page,
                    menu entry, or comparison view behind this guide. What follows records the design so the idea is
                    not advertised as something you can use.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Where This Stands
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">In the app today</h3>
                    <ul className="list-disc pl-6 space-y-3 text-muted-foreground">
                      <li>No comparison page, menu entry, or tradition-by-tradition view.</li>
                      <li>No doctrine selector, depth setting, or generated comparison.</li>
                      <li>
                        Historical and systematic research run per passage, not as a comparison across traditions.
                      </li>
                    </ul>

                    <Card className="bg-blue-500/10 border-blue-500/20 mt-4">
                      <CardContent className="p-4">
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                          Read the rest of this page as a design note, not a walkthrough. There are no setup steps
                          because there is no tool to open.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">What the design covers</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></span>
                          <span>Where traditions differ, and where they agree</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></span>
                          <span>The biblical passages each position cites</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></span>
                          <span>How each doctrine developed historically</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-indigo-500 rounded-full mr-3"></span>
                          <span>What the differences mean for worship and practice</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Traditions the Design Sketches</h2>
                <p className="text-muted-foreground mb-6">
                  These are the traditions the comparison design was written around. Nothing on this page is
                  interactive, and no comparison text exists yet.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-blue-600 dark:text-blue-400">☦️</span>
                        </div>
                        <h3 className="font-semibold text-blue-600 dark:text-blue-400">Eastern Orthodox</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Ancient Christian tradition emphasizing mystery, liturgy, and continuity with early church.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          Byzantine Rite
                        </span>
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          Mystical Theology
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-red-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-red-600 dark:text-red-400">⛪</span>
                        </div>
                        <h3 className="font-semibold text-red-600 dark:text-red-400">Roman Catholic</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Largest Christian tradition with papal authority, sacraments, and magisterial teaching.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          Papal Authority
                        </span>
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          Sacramental
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-green-600 dark:text-green-400">✝️</span>
                        </div>
                        <h3 className="font-semibold text-green-600 dark:text-green-400">Lutheran</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Reformation tradition emphasizing justification by faith and Word and Sacrament ministry.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          Justification
                        </span>
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          Two Kingdoms
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-500/10 border-orange-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-orange-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-orange-600 dark:text-orange-400">🏔️</span>
                        </div>
                        <h3 className="font-semibold text-orange-600 dark:text-orange-400">Reformed</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Calvinist tradition with emphasis on God&apos;s sovereignty and covenant theology.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                          Sovereignty
                        </span>
                        <span className="bg-background text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                          Covenant
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-purple-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-purple-600 dark:text-purple-400">🇬🇧</span>
                        </div>
                        <h3 className="font-semibold text-purple-600 dark:text-purple-400">Anglican</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Via media tradition with Catholic structure and Reformed theology via Book of Common Prayer.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          Via Media
                        </span>
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          Liturgical
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-teal-500/10 border-teal-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-teal-500/20 rounded-full flex items-center justify-center mr-3">
                          <span className="text-teal-600 dark:text-teal-400">💧</span>
                        </div>
                        <h3 className="font-semibold text-teal-600 dark:text-teal-400">Baptist</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Free church tradition emphasizing believer&apos;s baptism and congregational governance.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-teal-600 dark:text-teal-400 px-2 py-1 rounded text-xs">
                          Believer&apos;s Baptism
                        </span>
                        <span className="bg-background text-teal-600 dark:text-teal-400 px-2 py-1 rounded text-xs">
                          Soul Liberty
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">
                Not Available Yet
              </h2>
              <p className="text-muted-foreground mb-6">
                We would rather say this plainly than imply a tool exists. If comparison tools ship, this page will
                describe how to use them; until then, the links below lead to tools that do run.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="research" tab="historical">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Historical Research</Button>
                </SearchControl>
                <Link href="/docs/theological-debate">
                  <Button variant="outline">Debate Simulator (also planned)</Button>
                </Link>
                <Link href="/community">
                  <Button variant="outline">Join the Community</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Deepen Your Understanding</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/theological-debate" className="text-accent hover:text-accent/80 transition-colors">
                Theological Debate Simulator →
              </Link>
              <Link href="/docs/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                Historical Timeline Usage →
              </Link>
              <Link href="/docs/calvin-luther" className="text-accent hover:text-accent/80 transition-colors">
                Reformation Theologians →
              </Link>
              <Link href="/docs/features-overview" className="text-accent hover:text-accent/80 transition-colors">
                Features Overview →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

