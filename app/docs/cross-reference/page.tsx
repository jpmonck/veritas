import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("cross-reference")

export default function CrossReferenceMappingGuide() {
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
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Cross-Reference Mapping</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Connection Types: 12+ categories
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Perfect for: Thematic research, sermon series
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      Visual Analysis: Interactive network graphs
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-purple-500/10 border-purple-500/20">
                <CardContent className="p-6">
                  <p className="text-purple-600 dark:text-purple-400 text-lg">
                    <strong>Discover the Web of Scripture:</strong> See how biblical themes, phrases, and concepts
                    interconnect across the entire canon with our advanced cross-reference mapping system.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Quick Start: Map Your First Theme
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">2-Minute Mapping</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Open <strong>Research → Cross-Reference Mapper</strong>
                      </li>
                      <li>
                        Enter starting passage: <em>&quot;John 3:16&quot;</em>
                      </li>
                      <li>
                        Select connection type: <strong>Thematic Links</strong>
                      </li>
                      <li>
                        Set depth: <strong>3 levels</strong>
                      </li>
                      <li>
                        Click <strong>Generate Map</strong>
                      </li>
                    </ol>

                    <Card className="bg-blue-500/10 border-blue-500/20 mt-4">
                      <CardContent className="p-4">
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                          <strong>Pro Tip:</strong> Start with a well-known passage to see the power of cross-reference
                          mapping immediately.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">What You&apos;ll Discover</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>How &quot;God so loved the world&quot; connects to other love passages</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Eternal life themes throughout Scripture</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Belief/faith development across biblical writers</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-purple-500 rounded-full mr-3"></span>
                          <span>Salvation concepts in Old and New Testaments</span>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">12 Connection Types Available</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-blue-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-blue-600 dark:text-blue-400 text-sm">📖</span>
                        </div>
                        <h3 className="font-semibold text-blue-600 dark:text-blue-400">Direct Quotations</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        New Testament quotes of Old Testament passages with citation analysis.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-green-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-green-600 dark:text-green-400 text-sm">🎯</span>
                        </div>
                        <h3 className="font-semibold text-green-600 dark:text-green-400">Thematic Links</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Passages sharing common themes like grace, covenant, or redemption.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-purple-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-purple-600 dark:text-purple-400 text-sm">🔤</span>
                        </div>
                        <h3 className="font-semibold text-purple-600 dark:text-purple-400">Word Studies</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Same Greek/Hebrew word usage across different contexts.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-red-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-red-600 dark:text-red-400 text-sm">👥</span>
                        </div>
                        <h3 className="font-semibold text-red-600 dark:text-red-400">Character Studies</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        All passages mentioning specific biblical characters.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-500/10 border-orange-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-orange-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-orange-600 dark:text-orange-400 text-sm">🕰️</span>
                        </div>
                        <h3 className="font-semibold text-orange-600 dark:text-orange-400">Prophetic Fulfillment</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Old Testament prophecies and their New Testament fulfillments.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-indigo-500/10 border-indigo-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-indigo-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-indigo-600 dark:text-indigo-400 text-sm">🔄</span>
                        </div>
                        <h3 className="font-semibold text-indigo-600 dark:text-indigo-400">Type-Antitype</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Old Testament types and their New Testament antitypes.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-pink-500/10 border-pink-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-pink-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-pink-600 dark:text-pink-400 text-sm">📚</span>
                        </div>
                        <h3 className="font-semibold text-pink-600 dark:text-pink-400">Parallel Accounts</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Gospel parallels and Synoptic comparisons.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-teal-500/10 border-teal-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-teal-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-teal-600 dark:text-teal-400 text-sm">⚖️</span>
                        </div>
                        <h3 className="font-semibold text-teal-600 dark:text-teal-400">Legal/Covenant</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Covenant references and legal framework connections.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="glass-gold border-transparent">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-8 h-8 bg-[#fbf6e6] rounded-lg flex items-center justify-center mr-3">
                          <span className="text-[#d4af37] text-sm">🎭</span>
                        </div>
                        <h3 className="font-semibold text-[#d4af37]">Narrative Arcs</h3>
                      </div>
                      <p className="text-sm text-muted-foreground">
                        Story development and character journey tracking.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Visual Mapping Interface</h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Interactive Network Graph</h3>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🔍
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Zoom & Pan</p>
                          <p className="text-xs text-muted-foreground">
                            Navigate large connection maps with intuitive controls
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🎨
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Color Coding</p>
                          <p className="text-xs text-muted-foreground">
                            Different colors for connection types and testament sources
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          📊
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Node Sizing</p>
                          <p className="text-xs text-muted-foreground">
                            Larger nodes indicate more significant connection hubs
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🔗
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Link Strength</p>
                          <p className="text-xs text-muted-foreground">
                            Thicker lines show stronger thematic relationships
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-purple-600 dark:text-purple-400 mb-3">
                        Sample Map: Romans 8:28
                      </h4>
                      <div className="space-y-3 text-sm text-muted-foreground">
                        <div className="flex justify-between">
                          <span>Central Node:</span>
                          <span className="font-semibold">Romans 8:28</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Direct Connections:</span>
                          <span className="font-semibold">12 passages</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Thematic Links:</span>
                          <span className="font-semibold">Providence, Goodness</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Word Studies:</span>
                          <span className="font-semibold">συνεργέω (work together)</span>
                        </div>
                        <div className="border-t border-purple-500/20 pt-2 mt-2">
                          <p className="text-xs text-muted-foreground">
                            💡 <strong>Discovery:</strong> Strong connections to Joseph&apos;s story in Genesis 50:20
                          </p>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Advanced Mapping Features</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Filtering & Analysis</h3>
                    <div className="space-y-3">
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Testament Filter</h4>
                          <p className="text-xs text-muted-foreground">
                            Show only OT-to-NT connections or focus on single testament relationships
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Author Analysis</h4>
                          <p className="text-xs text-muted-foreground">
                            See how Paul, John, or specific prophets develop themes
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Time Period Focus</h4>
                          <p className="text-xs text-muted-foreground">
                            Filter by historical periods and literary contexts
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Export & Integration</h3>
                    <div className="space-y-3">
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Image Export</h4>
                          <p className="text-xs text-muted-foreground">
                            High-resolution maps for presentations and publications
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Data Export</h4>
                          <p className="text-xs text-muted-foreground">
                            CSV/JSON for custom analysis and visualization
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Project Integration</h4>
                          <p className="text-xs text-muted-foreground">
                            Automatically include maps in research projects and papers
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Practical Workflow Examples</h2>

                <div className="space-y-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h3 className="font-semibold text-blue-600 dark:text-blue-400 mb-3">
                      For Sermon Series Preparation
                    </h3>
                    <p className="text-sm text-muted-foreground mb-3">
                      Mapping &quot;The Fruit of the Spirit&quot; across Paul&apos;s letters:
                    </p>
                    <Card className="bg-blue-500/10 border-blue-500/20">
                      <CardContent className="p-4">
                        <ol className="list-decimal pl-6 space-y-2 text-sm text-muted-foreground">
                          <li>Start with Galatians 5:22-23 as central passage</li>
                          <li>
                            Use <strong>Thematic Links</strong> to find related virtue passages
                          </li>
                          <li>
                            Filter by <strong>Pauline Epistles</strong> for consistent theology
                          </li>
                          <li>Export map for sermon series visual aid</li>
                          <li>Generate content from discovered connections</li>
                        </ol>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h3 className="font-semibold text-green-600 dark:text-green-400 mb-3">For Academic Research</h3>
                    <p className="text-sm text-muted-foreground mb-3">Studying &quot;Covenant Theology&quot; development:</p>
                    <Card className="bg-green-500/10 border-green-500/20">
                      <CardContent className="p-4">
                        <ol className="list-decimal pl-6 space-y-2 text-sm text-muted-foreground">
                          <li>
                            Map all <strong>Covenant</strong> mentions across Scripture
                          </li>
                          <li>
                            Use <strong>Word Studies</strong> for διαθήκη and בְּרִית
                          </li>
                          <li>
                            Analyze <strong>Prophetic Fulfillment</strong> patterns
                          </li>
                          <li>Compare Old vs. New Covenant passages</li>
                          <li>Include map in research paper appendix</li>
                        </ol>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">
                Start Mapping Scripture Connections
              </h2>
              <p className="text-muted-foreground mb-6">
                Discover the interconnected beauty of Scripture like never before. See how themes develop, words
                transform, and God&apos;s story unfolds across the biblical canon.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="research" tab="cross-references">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Cross-Reference Mapper</Button>
                </SearchControl>
                <Button variant="outline">Watch Mapping Tutorial</Button>
                <Link href="/community">
                  <Button variant="outline">Explore Community Maps</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Continue Your Research Journey</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/docs/original-language-analysis" className="text-accent hover:text-accent/80 transition-colors">
                Original Language Analysis →
              </Link>
              <Link href="/docs/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                Historical Timeline Usage →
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

