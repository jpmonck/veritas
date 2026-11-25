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
  ...docsMetadata("theological-debate"),
  robots: { index: false, follow: true },
}

export default function TheologicalDebateSimulatorGuide() {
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
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">
                    Theological Debate Simulator
                  </h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      Status: Planned, not built
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-amber-500 rounded-full mr-2"></span>
                      Availability: No debate tool in the app today
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Intended for: Apologetics training, education
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-purple-500/10 border-purple-500/20">
                <CardContent className="p-6">
                  <p className="text-purple-600 dark:text-purple-400 text-lg">
                    <strong>Not available yet:</strong> Veritas has no debate simulator. The debate engine in this
                    repository is present but is not connected to any page, so there is nothing to launch. This page
                    records the design so that the idea is not repeated as if it were a feature.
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
                      <li>No debate page, menu entry, or simulator.</li>
                      <li>No difficulty settings, scoring, or performance feedback.</li>
                      <li>
                        Theologian chat under <strong>Search → Theologians</strong> answers questions from one
                        tradition at a time. It does not stage an argument between positions.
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
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>An opponent arguing a named historical position</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Counter-arguments drawn from that tradition&apos;s own sources</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Historical context and attributed quotations</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Feedback on the strength of an argument</span>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Debate Categories & Topics</h2>
                <p className="text-muted-foreground mb-6">
                  The design sketches these debate areas. None of them is playable in Veritas today; the list is here
                  to show the scope that was considered.
                </p>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-red-600 dark:text-red-400 mb-4">Soteriology Debates</h3>
                      <div className="space-y-3">
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Calvinism vs. Arminianism</h4>
                            <p className="text-xs text-muted-foreground">
                              Predestination, free will, and divine sovereignty
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Faith vs. Works</h4>
                            <p className="text-xs text-muted-foreground">
                              Justification and sanctification relationship
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Lordship Salvation</h4>
                            <p className="text-xs text-muted-foreground">
                              Cost of discipleship and salvation requirements
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-blue-600 dark:text-blue-400 mb-4">Ecclesiology Debates</h3>
                      <div className="space-y-3">
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Baptism Modes</h4>
                            <p className="text-xs text-muted-foreground">Infant vs. believer&apos;s baptism and methods</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Church Government</h4>
                            <p className="text-xs text-muted-foreground">
                              Episcopal, Presbyterian, Congregational models
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Lord&apos;s Supper</h4>
                            <p className="text-xs text-muted-foreground">
                              Real presence, spiritual presence, memorial views
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-green-600 dark:text-green-400 mb-4">Eschatology Debates</h3>
                      <div className="space-y-3">
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Millennial Views</h4>
                            <p className="text-xs text-muted-foreground">
                              Premillennial, postmillennial, amillennial positions
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Rapture Timing</h4>
                            <p className="text-xs text-muted-foreground">Pre-trib, mid-trib, post-trib perspectives</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Israel & Church</h4>
                            <p className="text-xs text-muted-foreground">
                              Replacement theology vs. dispensationalism
                            </p>
                          </CardContent>
                        </Card>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-6">
                      <h3 className="font-semibold text-purple-600 dark:text-purple-400 mb-4">Historical Debates</h3>
                      <div className="space-y-3">
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Arian Controversy</h4>
                            <p className="text-xs text-muted-foreground">
                              Christ&apos;s divinity and relationship to the Father
                            </p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Pelagian Debate</h4>
                            <p className="text-xs text-muted-foreground">Original sin, grace, and human ability</p>
                          </CardContent>
                        </Card>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <h4 className="font-semibold text-foreground text-sm mb-1">Iconoclasm</h4>
                            <p className="text-xs text-muted-foreground">Use of images in worship and devotion</p>
                          </CardContent>
                        </Card>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">Not Available Yet</h2>
              <p className="text-muted-foreground mb-6">
                We would rather say this plainly than imply a tool exists. If debate simulation ships, this page will
                describe how to use it; until then, the links below lead to tools that do run.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="theologians" tab="theologians">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Theologian Chat</Button>
                </SearchControl>
                <Link href="/docs/comparative-theology">
                  <Button variant="outline">Comparative Theology (also planned)</Button>
                </Link>
                <Link href="/community">
                  <Button variant="outline">Join the Community</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Continue Your Training</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/comparative-theology" className="text-accent hover:text-accent/80 transition-colors">
                Comparative Theology Tools →
              </Link>
              <Link href="/docs/calvin-luther" className="text-accent hover:text-accent/80 transition-colors">
                Reformation Theologians →
              </Link>
              <Link href="/docs/research-methodology" className="text-accent hover:text-accent/80 transition-colors">
                Research Methodology →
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

