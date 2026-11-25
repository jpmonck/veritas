import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("sermon-generator-guide")

export default function SermonGeneratorGuide() {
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
              Sermon Generator: From Text to Message in Minutes
            </h1>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <p className="text-blue-600 dark:text-blue-400">
                  <strong>Pastoral Tool:</strong> Create theologically sound sermons | <strong>Time Savings:</strong> 5-10
                  hours per sermon
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Transform Your Sermon Preparation</h2>
            <p className="text-muted-foreground leading-relaxed">
              The Sermon Generator combines exegetical research, theological insight, and homiletical structure to help
              you create powerful, biblical messages. Whether you need a full manuscript or just an outline, this tool
              adapts to your preaching style.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">What the Sermon Generator Provides</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📖</div>
                      <h5 className="font-semibold text-foreground">Exegetical Foundation</h5>
                      <p className="text-xs text-muted-foreground">Solid biblical analysis and original language insights</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🎯</div>
                      <h5 className="font-semibold text-foreground">Theological Depth</h5>
                      <p className="text-xs text-muted-foreground">Connections to systematic theology and doctrine</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">💡</div>
                      <h5 className="font-semibold text-foreground">Practical Application</h5>
                      <p className="text-xs text-muted-foreground">Relevant applications and illustrations</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started: Your First Sermon</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Access the Sermon Generator</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Navigate to the <strong>Content</strong> menu</li>
                  <li>Select <strong>Sermon Generator</strong></li>
                  <li>Choose your passage or topic</li>
                  <li>Select sermon length and style</li>
                  <li>Click <strong>Generate</strong> to begin</li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 2: Choose Your Sermon Type</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The generator offers multiple sermon styles tailored to different preaching contexts:
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Sermon Styles Available</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Expository</h5>
                    <p className="text-sm text-muted-foreground">
                      Verse-by-verse explanation of a passage with application. Ideal for teaching through books of the
                      Bible.
                    </p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Topical</h5>
                    <p className="text-sm text-muted-foreground">
                      Explores a theme across multiple Scriptures. Perfect for addressing specific issues or doctrines.
                    </p>
                  </div>
                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Narrative</h5>
                    <p className="text-sm text-muted-foreground">
                      Follows a biblical story with contemporary application. Great for engaging storytelling.
                    </p>
                  </div>
                  <div className="border-l-4 border-orange-500 pl-4">
                    <h5 className="font-semibold text-orange-600 dark:text-orange-400">Thematic</h5>
                    <p className="text-sm text-muted-foreground">
                      Develops a theological theme with systematic organization. Excellent for doctrinal preaching.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Customization Options</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Tailor your sermon to your specific context and congregation:
            </p>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-4">
                  Sermon Customization Panel
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Basic Settings</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Length:</strong> 15, 30, 45, or 60 minutes
                      </li>
                      <li>
                        <strong>Audience:</strong> Congregation, academic, youth, multicultural
                      </li>
                      <li>
                        <strong>Denominational Context:</strong> Interdenominational, Reformed, Methodist, Baptist,
                        etc.
                      </li>
                      <li>
                        <strong>Language:</strong> Multiple language options available
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Content Options</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Include Illustrations:</strong> Stories and examples
                      </li>
                      <li>
                        <strong>Include Applications:</strong> Practical life implications
                      </li>
                      <li>
                        <strong>Original Language Insights:</strong> Greek/Hebrew word studies
                      </li>
                      <li>
                        <strong>Cross-References:</strong> Related Scripture passages
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Case Study: Generating a Sermon on John 3:16</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4">30-Minute Expository Sermon Example</h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Sermon Structure Generated</h5>
                      <ol className="list-decimal pl-6 text-sm text-muted-foreground space-y-2">
                        <li>
                          <strong>Introduction (3 min):</strong> The most famous verse in the Bible - why it matters
                        </li>
                        <li>
                          <strong>Point 1: The Source of Love (8 min):</strong> &quot;For God so loved...&quot; -
                          exploring divine love
                        </li>
                        <li>
                          <strong>Point 2: The Scope of Love (8 min):</strong> &quot;the world&quot; - universal offer,
                          particular application
                        </li>
                        <li>
                          <strong>Point 3: The Substance of Love (8 min):</strong> &quot;gave his only Son&quot; - the
                          cost of redemption
                        </li>
                        <li>
                          <strong>Conclusion (3 min):</strong> Responding to such great love
                        </li>
                      </ol>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Included Elements</h5>
                      <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                        <div>• Greek word study on &quot;κόσμος&quot;</div>
                        <div>• Illustration: Augustine&apos;s conversion</div>
                        <div>• Cross-reference: 1 John 4:9-10</div>
                        <div>• Application: Sharing this love</div>
                        <div>• Historical context: Jewish/Gentile tension</div>
                        <div>• Theological connection: Trinity in salvation</div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Features</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Sermon Series Planning</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Create connected sermon series with consistent themes and progressive development:
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Series Generation Options</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Book Series</h5>
                      <p className="text-sm text-muted-foreground">
                        Preach through entire books with consistent approach and thematic development
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Topical Series</h5>
                      <p className="text-sm text-muted-foreground">
                        Develop multi-week series on doctrines, Christian living, or current issues
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Seasonal Series</h5>
                      <p className="text-sm text-muted-foreground">
                        Advent, Lent, Easter, or other liturgical seasons with appropriate themes
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Custom Series</h5>
                      <p className="text-sm text-muted-foreground">
                        Build your own series with mixed passage types and themes
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Integration with Research Tools</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Sermon Generator works seamlessly with your exegetical research:
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Research-to-Sermon Workflow</h4>
                <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Conduct Research:</strong> Use the Exegesis Lab to study your passage
                  </li>
                  <li>
                    <strong>Save Insights:</strong> Bookmark key findings and word studies
                  </li>
                  <li>
                    <strong>Generate Sermon:</strong> The generator incorporates your research automatically
                  </li>
                  <li>
                    <strong>Customize:</strong> Add your voice and specific applications
                  </li>
                  <li>
                    <strong>Export:</strong> Download in your preferred format for delivery
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Export and Delivery Options</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Once your sermon is generated, multiple output formats are available:
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Export Formats</h4>
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📄</div>
                      <h5 className="font-semibold text-foreground">Full Manuscript</h5>
                      <p className="text-xs text-muted-foreground">Word document with complete text</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📋</div>
                      <h5 className="font-semibold text-foreground">Detailed Outline</h5>
                      <p className="text-xs text-muted-foreground">Structured outline with main points</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🔄</div>
                      <h5 className="font-semibold text-foreground">Slide Deck</h5>
                      <p className="text-xs text-muted-foreground">PowerPoint/Keynote ready slides</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📝</div>
                      <h5 className="font-semibold text-foreground">Bulletin Insert</h5>
                      <p className="text-xs text-muted-foreground">Condensed version for handouts</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Best Practices for Using Generated Sermons</h2>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <h4 className="text-destructive font-semibold mb-3">
                  Maintaining Authenticity and Effectiveness
                </h4>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Always personalize:</strong> Add your stories, voice, and specific applications
                  </li>
                  <li>
                    <strong>Verify exegesis:</strong> Double-check any unusual interpretations or word studies
                  </li>
                  <li>
                    <strong>Consider your context:</strong> Adapt illustrations and applications to your congregation
                  </li>
                  <li>
                    <strong>Pray through the message:</strong> Let the Holy Spirit guide your final preparation
                  </li>
                  <li>
                    <strong>Disclose appropriately:</strong> Be transparent about using AI assistance if asked
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Pro Tips for Power Users</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Time-Saving Strategies</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Use templates for recurring sermon types</li>
                    <li>Save favorite customization settings</li>
                    <li>Batch generate multiple sermons for series planning</li>
                    <li>Integrate with content calendar for long-term planning</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Quality Enhancement</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Consult multiple theologians for different perspectives</li>
                    <li>Use the illustration database for fresh stories</li>
                    <li>Incorporate recent exegetical research findings</li>
                    <li>Get feedback from the community on sermon ideas</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Transform Your Sermon Preparation?</h3>
              <p className="text-muted-foreground mb-4">
                The Sermon Generator is designed to serve your preaching ministry, not replace your pastoral voice and
                spiritual preparation. Use it as a research assistant and content organizer while maintaining your unique
                calling and relationship with your congregation.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="content" tab="sermon">
                  <Button type="submit" className="bg-primary text-primary-foreground">Generate Your First Sermon</Button>
                </SearchControl>
                <Button variant="outline">Watch Sermon Generator Tutorial</Button>
                <Button variant="outline">Plan a Sermon Series</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <SearchControl category="content" tab="calendar">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Content Calendar Planning →
                </button>
              </SearchControl>
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <SearchControl category="content" tab="blog">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Blog & Article Writing →
                </button>
              </SearchControl>
              <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                AI Theologians Guide →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

