import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("exegesis-lab")

export default function ExegesisLabGuide() {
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
              Exegesis Lab: Deep Biblical Analysis Made Accessible
            </h1>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <p className="text-blue-600 dark:text-blue-400">
                  <strong>Advanced Tool:</strong> For in-depth Scripture study | <strong>Perfect for:</strong> Sermon
                  preparation, academic research, personal study
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">What is the Exegesis Lab?</h2>
            <p className="text-muted-foreground leading-relaxed">
              The Exegesis Lab is your digital workspace for comprehensive biblical analysis. It brings together
              original language tools, historical context, grammatical analysis, and theological insights in one
              powerful interface.
            </p>

            <Card className="bg-purple-500/10 border-purple-500/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3">Lab Features at a Glance</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Original Language Parsing</h5>
                      <p className="text-sm text-muted-foreground">Automatic Greek/Hebrew analysis with morphological parsing</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Grammatical Analysis</h5>
                      <p className="text-sm text-muted-foreground">Sentence diagrams and syntax trees</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Historical Context</h5>
                      <p className="text-sm text-muted-foreground">Cultural and historical background integration</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Theological Synthesis</h5>
                      <p className="text-sm text-muted-foreground">Connections to systematic theology and doctrine</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started with a Passage</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Enter Your Passage</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Start with any Bible passage. For this guide, we&apos;ll use <strong>Philippians 2:5-11</strong> (the
              Christ Hymn).
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-3">Accessing the Exegesis Lab</h4>
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Go to the <strong>Research</strong> menu in the top navigation</li>
                  <li>Select <strong>Exegesis Lab</strong></li>
                  <li>Enter &quot;Philippians 2:5-11&quot; in the passage field</li>
                  <li>Click <strong>Analyze</strong> to begin</li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 2: Explore the Analysis Panels</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Lab opens with multiple analysis panels. Here&apos;s what each one shows for Philippians 2:5-11:
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Exegesis Lab Interface</h4>
                <div className="space-y-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Text Panel (Left)</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Displays the Greek text with interlinear translation and clickable words
                    </p>
                    <div className="bg-muted p-3 rounded text-sm font-mono">
                      <span className="text-accent cursor-pointer">τοῦτο</span>{" "}
                      <span className="text-muted-foreground">// this</span>{" "}
                      <span className="text-accent cursor-pointer">φρονεῖτε</span>{" "}
                      <span className="text-muted-foreground">// think</span>{" "}
                      <span className="text-accent cursor-pointer">ἐν</span>{" "}
                      <span className="text-muted-foreground">// in</span>{" "}
                      <span className="text-accent cursor-pointer">ὑμῖν</span>{" "}
                      <span className="text-muted-foreground">// you</span>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Grammar Panel (Center)</h5>
                    <p className="text-sm text-muted-foreground mb-2">Shows grammatical analysis and sentence structure</p>
                    <Card className="bg-accent/10 border-accent/20">
                      <CardContent className="p-3">
                        <p className="text-sm text-accent">
                          <strong>Imperative Mood:</strong> φρονεῖτε is a present active imperative - a continuing command
                        </p>
                        <p className="text-sm text-accent mt-2">
                          <strong>Prepositional Phrase:</strong> ἐν ὑμῖν indicates the sphere in which thinking occurs
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Theology Panel (Right)</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Connects to theological concepts and historical interpretation
                    </p>
                    <Card className="bg-purple-500/10 border-purple-500/20">
                      <CardContent className="p-3">
                        <p className="text-sm text-purple-600 dark:text-purple-400">
                          <strong>Christology:</strong> Early Christian hymn showing Christ&apos;s pre-existence and
                          humiliation
                        </p>
                        <p className="text-sm text-purple-600 dark:text-purple-400 mt-2">
                          <strong>Ethics:</strong> Ethical imperative based on Christ&apos;s example (imitatio Christi)
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Features</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Original Language Deep Dive</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Click any Greek word to see detailed analysis. For example, click <strong>ἁρπαγμὸν</strong> in verse 6:
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Word Study: ἁρπαγμὸν (harpagmon)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Lexical Data</h5>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>
                          <strong>Definition:</strong> Something to be grasped, prize, treasure
                        </li>
                        <li>
                          <strong>Morphology:</strong> Accusative singular masculine
                        </li>
                        <li>
                          <strong>Usage:</strong> Only here in NT; rare in Greek literature
                        </li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Exegetical Significance</h5>
                      <ul className="text-sm text-muted-foreground space-y-1">
                        <li>Christ did not consider equality something to be grasped</li>
                        <li>Implies voluntary relinquishment of divine prerogatives</li>
                        <li>Key to understanding kenosis (self-emptying)</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Sentence Diagramming</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Lab can generate sentence diagrams to visualize grammatical relationships:
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-3">Philippians 2:6-7 Diagram</h4>
                <div className="bg-background p-4 rounded border border-border font-mono text-xs overflow-x-auto">
                  <pre className="whitespace-pre-wrap">
                    {`[ὃς ἐν μορφῇ θεοῦ ὑπάρχων]
 |
 +-- SUBJECT: who (Christ)
 +-- CIRCUMSTANTIAL: being in form of God
 +-- MAIN CLAUSE: did not consider equality with God something to be grasped
 +-- BUT: emptied himself
     +-- MANNER: taking form of servant
     +-- RESULT: becoming in likeness of men`}
                  </pre>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Practical Workflow Examples</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">For Sermon Preparation</h3>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Sermon Prep Workflow</h4>
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Initial Analysis:</strong> Use the Lab to understand the passage&apos;s original meaning
                  </li>
                  <li>
                    <strong>Word Studies:</strong> Click key theological terms for deeper understanding
                  </li>
                  <li>
                    <strong>Cross-References:</strong> Use the connections panel to find related passages
                  </li>
                  <li>
                    <strong>Theological Synthesis:</strong> Connect exegetical findings to systematic theology
                  </li>
                  <li>
                    <strong>Application:</strong> Use insights to develop practical applications
                  </li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">For Academic Research</h3>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <h4 className="text-blue-600 dark:text-blue-400 font-semibold mb-3">Research Workflow</h4>
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Textual Analysis:</strong> Examine Greek text and variants
                  </li>
                  <li>
                    <strong>Grammatical Analysis:</strong> Study syntax and sentence structure
                  </li>
                  <li>
                    <strong>Historical Context:</strong> Research background using integrated tools
                  </li>
                  <li>
                    <strong>Interpretive History:</strong> See how the passage has been understood
                  </li>
                  <li>
                    <strong>Export Findings:</strong> Download analysis for papers or publications
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Pro Tips and Best Practices</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Time-Saving Tips</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Use keyboard shortcuts for faster navigation</li>
                    <li>Save common analysis templates for repeated use</li>
                    <li>Bookmark key word studies for quick reference</li>
                    <li>Export analysis to your preferred format</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Accuracy Tips</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Always check multiple translations</li>
                    <li>Consult historical context for difficult passages</li>
                    <li>Use the theologian chats for interpretive insights</li>
                    <li>Verify unusual grammatical findings with standard references</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Integration with Other Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Exegesis Lab connects seamlessly with other Veritas ex omnia features:
            </p>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📝</div>
                      <h5 className="font-semibold text-foreground">Content Generation</h5>
                      <p className="text-xs text-muted-foreground">Export analysis to sermon or study guides</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">👥</div>
                      <h5 className="font-semibold text-foreground">AI Theologians</h5>
                      <p className="text-xs text-muted-foreground">Discuss findings with historical theologians</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🕰️</div>
                      <h5 className="font-semibold text-foreground">Historical Timeline</h5>
                      <p className="text-xs text-muted-foreground">See how interpretation developed over time</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Master the Exegesis Lab?</h3>
              <p className="text-muted-foreground mb-4">
                The Exegesis Lab is one of our most powerful tools for serious Bible study. Start with a familiar
                passage, then gradually explore more complex texts as you become comfortable with the features.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="research" tab="exegesis">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Exegesis Lab</Button>
                </SearchControl>
                <Button variant="outline" asChild>
                  <Link href="/word-study">Try Practice Exercise</Link>
                </Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Guides</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/research-guides/word-studies" className="text-accent hover:text-accent/80 transition-colors">
                Original Language Word Studies →
              </Link>
              <Link
                href="/research-guides/historical-timeline"
                className="text-accent hover:text-accent/80 transition-colors"
              >
                Historical Timeline Usage →
              </Link>
              <Link
                href="/research-guides/intertextual-analysis"
                className="text-accent hover:text-accent/80 transition-colors"
              >
                Cross-Reference Mapping →
              </Link>
              <SearchControl category="content" tab="sermon">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Sermon Generator Guide →
                </button>
              </SearchControl>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

