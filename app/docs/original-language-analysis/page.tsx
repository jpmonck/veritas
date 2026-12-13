import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("original-language-analysis")

export default function OriginalLanguageAnalysisGuide() {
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
              Original Language Analysis: Unlocking Scripture&apos;s Depth
            </h1>
            <Card className="bg-green-500/10 border-green-500/20">
              <CardContent className="p-6">
                <p className="text-green-600 dark:text-green-400">
                  <strong>Advanced Tool:</strong> Greek & Hebrew analysis | <strong>Perfect for:</strong> Word studies,
                  exegesis, sermon preparation
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Beyond Translation: Why Original Languages Matter
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              While English translations are excellent, they inevitably lose nuances, wordplays, and grammatical
              subtleties present in the original Greek and Hebrew. Our Original Language Analysis tools bring these
              insights within reach, even if you haven&apos;t studied biblical languages formally.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">What You Can Discover</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Word-Level Insights</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                        <li>Precise definitions and semantic ranges</li>
                        <li>Grammatical parsing and morphology</li>
                        <li>Word frequency and usage patterns</li>
                        <li>Etymology and cognate relationships</li>
                      </ul>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Text-Level Insights</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                        <li>Sentence structure and syntax</li>
                        <li>Verbal aspect and tense significance</li>
                        <li>Rhetorical devices and literary features</li>
                        <li>Intertextual connections and allusions</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started with a Word Study</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Access the Tool</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>
                    Navigate to <strong>Research → Original Language Analysis</strong>
                  </li>
                  <li>Enter a Bible passage or specific word to study</li>
                  <li>
                    Choose between <strong>Greek (New Testament)</strong> or <strong>Hebrew (Old Testament)</strong>
                  </li>
                  <li>
                    Click <strong>Analyze</strong> to begin
                  </li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 2: Understand the Analysis Interface</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The tool provides multiple views of the original language data:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Analysis Panels Explained</h4>
                <div className="space-y-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Interlinear View</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      See the original text with word-by-word translation and parsing information.
                    </p>
                    <div className="bg-muted p-3 rounded text-sm font-mono">
                      <div className="flex justify-between items-center py-1">
                        <span className="text-primary">ἐν</span>
                        <span className="text-muted-foreground">in</span>
                        <span className="text-muted-foreground text-xs">preposition</span>
                      </div>
                      <div className="flex justify-between items-center py-1">
                        <span className="text-primary">ἀρχῇ</span>
                        <span className="text-muted-foreground">beginning</span>
                        <span className="text-muted-foreground text-xs">dative singular feminine</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Lexical Data Panel</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Detailed dictionary information for each word with definitions and usage examples.
                    </p>
                    <Card className="bg-accent/10 border-accent/20">
                      <CardContent className="p-3">
                        <p className="text-sm text-accent font-semibold">λόγος (logos)</p>
                        <p className="text-xs text-muted-foreground">Definition: word, speech, message, reason, account</p>
                        <p className="text-xs text-muted-foreground">
                          Usage: 332x in the Greek New Testament • John 40x • Acts 65x • Key theological term
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Usage Analysis</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      See how the word is used throughout Scripture and in different contexts.
                    </p>
                    <Card className="bg-purple-500/10 border-purple-500/20">
                      <CardContent className="p-3">
                        <p className="text-sm text-purple-600 dark:text-purple-400 font-semibold">Word Usage Patterns</p>
                        <p className="text-xs text-muted-foreground">
                          • Acts 65 • John 40 • Matthew 33 • Luke 32 • Mark 24
                        </p>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Key Features Deep Dive</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Morphological Analysis</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understand the grammatical form and function of each word:
            </p>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">
                  Greek Verb Parsing Example: ἐβάπτισεν (he baptized)
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Parsing Details</h5>
                      <table className="w-full text-sm">
                        <tbody>
                          <tr>
                            <td className="py-1 font-semibold">Tense:</td>
                            <td className="py-1">Aorist</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-semibold">Voice:</td>
                            <td className="py-1">Active</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-semibold">Mood:</td>
                            <td className="py-1">Indicative</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-semibold">Person:</td>
                            <td className="py-1">Third</td>
                          </tr>
                          <tr>
                            <td className="py-1 font-semibold">Number:</td>
                            <td className="py-1">Singular</td>
                          </tr>
                        </tbody>
                      </table>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Exegetical Significance</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                        <li>Aorist tense indicates completed action</li>
                        <li>Active voice shows subject performing action</li>
                        <li>Indicative mood states factual information</li>
                        <li>Points to specific historical event</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Semantic Range Analysis</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">See the full range of meanings for important words:</p>

            <Card className="bg-green-500/10 border-green-500/20">
              <CardContent className="p-6">
                <h4 className="text-green-600 dark:text-green-400 font-semibold mb-3">
                  Case Study: Greek Words for Love
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="font-serif text-xl text-accent mb-2">ἀγάπη</div>
                      <div className="font-semibold text-foreground">agapē</div>
                      <div className="text-xs text-muted-foreground">Divine, self-sacrificial love</div>
                      <div className="text-xs text-muted-foreground mt-2">John 3:16; 1 John 4:8</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="font-serif text-xl text-accent mb-2">φιλία</div>
                      <div className="font-semibold text-foreground">philia</div>
                      <div className="text-xs text-muted-foreground">Friendship, brotherly love</div>
                      <div className="text-xs text-muted-foreground mt-2">John 21:15-17; James 4:4</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="font-serif text-xl text-accent mb-2">ἔρως</div>
                      <div className="font-semibold text-foreground">eros</div>
                      <div className="text-xs text-muted-foreground">Romantic, desire love</div>
                      <div className="text-xs text-muted-foreground mt-2">Not used in NT</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Practical Workflow Examples</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">For Sermon Preparation</h3>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Sermon Research Workflow</h4>
                <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Identify Key Terms:</strong> Use the tool to find theologically significant words in your
                    passage
                  </li>
                  <li>
                    <strong>Study Word Meanings:</strong> Examine definitions, usage patterns, and semantic ranges
                  </li>
                  <li>
                    <strong>Analyze Grammar:</strong> Understand verb tenses, cases, and sentence structure
                  </li>
                  <li>
                    <strong>Find Cross-References:</strong> See how the same words are used elsewhere
                  </li>
                  <li>
                    <strong>Incorporate Insights:</strong> Use your findings to enrich sermon content
                  </li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">For Academic Writing</h3>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3">Research Paper Workflow</h4>
                <ol className="list-decimal pl-6 text-purple-700 dark:text-purple-300 space-y-2">
                  <li>
                    <strong>Thematic Word Search:</strong> Find all occurrences of your research topic
                  </li>
                  <li>
                    <strong>Usage Analysis:</strong> Study how terms are used across authors and genres
                  </li>
                  <li>
                    <strong>Grammatical Patterns:</strong> Identify significant grammatical constructions
                  </li>
                  <li>
                    <strong>Statistical Data:</strong> Use frequency and distribution information
                  </li>
                  <li>
                    <strong>Citation Preparation:</strong> Export your word-study notes as Markdown or JSON
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Features</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Word Group Analysis</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Study related words and conceptual domains:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Example: Salvation Word Group (Greek)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-primary mb-2">Verb Forms</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>σώζω (sōzō):</strong> to save, rescue, heal
                      </li>
                      <li>
                        <strong>διασώζω (diasōzō):</strong> to bring safely through
                      </li>
                      <li>
                        <strong>ἐκσώζω (eksōzō):</strong> to save out of danger
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-primary mb-2">Noun Forms</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>σωτηρία (sōtēria):</strong> salvation, deliverance
                      </li>
                      <li>
                        <strong>σωτήρ (sōtēr):</strong> savior, deliverer
                      </li>
                      <li>
                        <strong>σωτήριος (sōtērios):</strong> saving, bringing salvation
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Textual Criticism Tools</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Access manuscript variations and critical apparatus:
            </p>

            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <h4 className="text-destructive font-semibold mb-3">Manuscript Comparison</h4>
                <div className="space-y-3">
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="text-sm text-muted-foreground font-semibold">John 1:18 Variants</p>
                      <div className="grid grid-cols-2 gap-2 text-xs text-muted-foreground mt-2">
                        <div>
                          <span className="font-semibold">Majority Reading:</span>
                          <br />
                          <span className="font-serif">μονογενὴς θεὸς</span>
                          <br />
                          <span>&quot;only begotten God&quot;</span>
                        </div>
                        <div>
                          <span className="font-semibold">Alternative:</span>
                          <br />
                          <span className="font-serif">μονογενὴς υἱὸς</span>
                          <br />
                          <span>&quot;only begotten Son&quot;</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                  <p className="text-sm text-muted-foreground">
                    <strong>Significance:</strong> The &quot;God&quot; reading emphasizes Christ&apos;s divinity more
                    strongly and is supported by older manuscripts.
                  </p>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Integration with Other Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Original language analysis works seamlessly with other platform features:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With Exegesis Lab</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Automatic word study integration</li>
                    <li>Grammatical analysis in context</li>
                    <li>Theological significance highlighting</li>
                    <li>Cross-reference suggestions</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With AI Theologians</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Discuss difficult language questions</li>
                    <li>Get historical interpretation insights</li>
                    <li>Compare theological word usage</li>
                    <li>Understand doctrinal development</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Best Practices and Tips</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Using Original Language Tools Effectively</h4>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Start with context:</strong> Always study words in their literary and historical context
                  </li>
                  <li>
                    <strong>Check multiple resources:</strong> Compare definitions across lexicons
                  </li>
                  <li>
                    <strong>Consider audience:</strong> Use technical insights appropriately for your context
                  </li>
                  <li>
                    <strong>Avoid over-interpretation:</strong> Don&apos;t find more meaning than the author intended
                  </li>
                  <li>
                    <strong>Verify unusual findings:</strong> Double-check surprising grammatical or lexical insights
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Dive into the Original Languages?</h3>
              <p className="text-muted-foreground mb-4">
                Whether you&apos;re preparing a sermon, writing a paper, or pursuing personal study, original language
                insights can transform your understanding of Scripture. Start with a familiar passage and discover what
                translations alone cannot reveal.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="research" tab="exegesis">
                  <Button type="submit" className="bg-primary text-primary-foreground">Start Language Analysis</Button>
                </SearchControl>
                <Link href="/education/greek">
                  <Button variant="outline">Take a language course</Button>
                </Link>
                <Link href="/word-study">
                  <Button variant="outline">Try Practice Exercise</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/education/greek" className="text-accent hover:text-accent/80 transition-colors">
                Learn Greek →
              </Link>
              <Link href="/education/hebrew" className="text-accent hover:text-accent/80 transition-colors">
                Learn Hebrew →
              </Link>
              <Link href="/education/aramaic" className="text-accent hover:text-accent/80 transition-colors">
                Learn Aramaic →
              </Link>
              <Link href="/education/latin" className="text-accent hover:text-accent/80 transition-colors">
                Learn Latin →
              </Link>
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/research-guides/word-studies" className="text-accent hover:text-accent/80 transition-colors">
                Word Studies Research Guide →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

