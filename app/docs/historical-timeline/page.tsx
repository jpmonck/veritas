import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("historical-timeline")

export default function HistoricalTimelineGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">
              Historical Timeline Usage: Tracing Doctrine Through Church History
            </h1>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <p className="text-purple-600 dark:text-purple-400">
                  <strong>Historical Tool:</strong> Visual timeline of doctrinal development | <strong>Perfect for:</strong>{" "}
                  Understanding theological evolution, sermon preparation, academic research
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Navigate 2,000 Years of Church History
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              The Historical Timeline tool visualizes how Christian doctrines, practices, and movements developed over
              centuries. Trace the evolution of theological concepts from their biblical foundations through the early
              church, medieval period, Reformation, and into modern times.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">What the Timeline Shows</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Historical Periods</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Early Church (1st-5th centuries)</li>
                      <li>Medieval Period (6th-15th centuries)</li>
                      <li>Reformation Era (16th-17th centuries)</li>
                      <li>Modern Period (18th century-present)</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Key Elements</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Major theologians and their contributions</li>
                      <li>Church councils and creeds</li>
                      <li>Doctrinal developments and debates</li>
                      <li>Historical events affecting Christianity</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started with the Timeline</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Access the Timeline</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Navigate to <strong>Research → Historical Timeline</strong></li>
                  <li>Enter a passage, doctrine, or theological concept</li>
                  <li>Select an era to focus on (or view all periods)</li>
                  <li>The timeline will generate automatically</li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 2: Navigate the Timeline</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The timeline interface provides multiple ways to explore church history:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Navigation Features</h4>
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Timeline Scrolling</h5>
                    <p className="text-sm text-muted-foreground">
                      Scroll horizontally to move through centuries, or use the era selector to jump to specific
                      periods.
                    </p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Event Markers</h5>
                    <p className="text-sm text-muted-foreground">
                      Click on any event, figure, or doctrine to see detailed information, related passages, and
                      connections.
                    </p>
                  </div>
                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Filter Options</h5>
                    <p className="text-sm text-muted-foreground">
                      Filter by era, theological tradition, doctrinal category, or specific figures.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Understanding Doctrinal Development</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The timeline helps you trace how key Christian doctrines developed over time:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Major Doctrinal Developments</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-blue-600 dark:text-blue-400">Early Church</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 text-left">
                        <li>Trinity development and councils</li>
                        <li>Christological debates</li>
                        <li>Canon formation</li>
                        <li>Apostolic succession</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-purple-600 dark:text-purple-400">Medieval</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 text-left">
                        <li>Scholastic theology emergence</li>
                        <li>Sacramental theology refinement</li>
                        <li>Marian doctrines development</li>
                        <li>Mystical traditions</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-red-600 dark:text-red-400">Roman Catholic</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 text-left">
                        <li>Development of papal authority</li>
                        <li>Scholastic theology development</li>
                        <li>Council of Trent and reforms</li>
                        <li>Vatican I &amp; II developments</li>
                      </ul>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-green-600 dark:text-green-400">Protestant</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1 text-left">
                        <li>Reformation break and recovery</li>
                        <li>Denominational diversification</li>
                        <li>Enlightenment challenges</li>
                        <li>Modern evangelical movements</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Interactive Connection Mapping</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              See how events, figures, and doctrines interrelate:
            </p>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Connection Visualization Example</h4>
                <Card className="bg-background">
                  <CardContent className="p-4">
                    <div className="text-center text-sm text-muted-foreground mb-4">
                      <strong>Council of Chalcedon (451 AD)</strong> - Central Node
                    </div>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-2 text-center">
                      <Card className="bg-blue-500/20">
                        <CardContent className="p-2">
                          <div className="text-xs">
                            <strong>Influenced By:</strong>
                            <br />
                            Cyril of Alexandria
                            <br />
                            Leo I&apos;s Tome
                            <br />
                            Nestorian controversy
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-green-500/20">
                        <CardContent className="p-2">
                          <div className="text-xs">
                            <strong>Direct Outcomes:</strong>
                            <br />
                            Chalcedonian Definition
                            <br />
                            Christological settlement
                            <br />
                            Oriental Orthodox separation
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-purple-500/20">
                        <CardContent className="p-2">
                          <div className="text-xs">
                            <strong>Key Figures:</strong>
                            <br />
                            Marcian (emperor)
                            <br />
                            Dioscorus of Alexandria
                            <br />
                            Roman and Eastern bishops
                          </div>
                        </CardContent>
                      </Card>
                      <Card className="bg-red-500/20">
                        <CardContent className="p-2">
                          <div className="text-xs">
                            <strong>Long-term Impact:</strong>
                            <br />
                            Church divisions
                            <br />
                            Later Christologies
                            <br />
                            Ecumenical discussions
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Integration with Other Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The timeline works seamlessly with Veritas&apos; other research tools:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With Exegesis Lab</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>See historical context for biblical passages</li>
                    <li>Trace interpretation history of specific verses</li>
                    <li>Understand original audience setting</li>
                    <li>Connect grammatical insights to historical setting</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With AI Theologians</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Get historical figures&apos; perspectives on doctrines</li>
                    <li>Understand theological development context</li>
                    <li>See how different eras approached same topics</li>
                    <li>Compare historical and modern interpretations</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Export and Sharing Options</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Multiple ways to use your timeline research:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Export Formats</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🖼️</div>
                      <h5 className="font-semibold text-foreground">Image Export</h5>
                      <p className="text-xs text-muted-foreground">
                        High-resolution timeline images for presentations
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📊</div>
                      <h5 className="font-semibold text-foreground">Data Export</h5>
                      <p className="text-xs text-muted-foreground">
                        CSV/JSON for further analysis or custom visualizations
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🔗</div>
                      <h5 className="font-semibold text-foreground">Shareable Links</h5>
                      <p className="text-xs text-muted-foreground">
                        Interactive timeline views to share with others
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Best Practices for Historical Research</h2>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <h4 className="text-destructive font-semibold mb-3">Historical Method Guidelines</h4>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Contextualize carefully:</strong> Understand figures and events in their historical context,
                    not through modern lenses
                  </li>
                  <li>
                    <strong>Primary sources first:</strong> Use the timeline as a guide to original sources, not a
                    replacement for them
                  </li>
                  <li>
                    <strong>Note historiographical debates:</strong> Be aware that historians interpret events
                    differently
                  </li>
                  <li>
                    <strong>Consider multiple perspectives:</strong> Look at how different traditions interpret the same
                    events
                  </li>
                  <li>
                    <strong>Avoid anachronism:</strong> Don&apos;t project later developments back onto earlier periods
                  </li>
                  <li>
                    <strong>Trace development, not just events:</strong> Focus on how ideas and institutions evolved over
                    time
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Start Exploring Church History</h3>
              <p className="text-muted-foreground mb-4">
                Whether you&apos;re preparing a sermon, writing a paper, or simply curious about how Christian thought
                developed, the Historical Timeline provides the context and connections you need to understand 2,000
                years of church history in a visual, interactive format.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="research" tab="historical">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Historical Timeline</Button>
                </SearchControl>
                <Button variant="outline">Explore Doctrinal Development</Button>
                <Button variant="outline">View Sample Timelines</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                AI Theologians Guide →
              </Link>
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/research-guides/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                Historical Timeline Research Guide →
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

