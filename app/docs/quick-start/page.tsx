import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("quick-start")

export default function QuickStartGuide() {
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
              Quick Start Guide: Your First Hour with Veritas ex omnia
            </h1>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <p className="text-accent">
                  <strong>Time to complete:</strong> 15 minutes | <strong>Perfect for:</strong> New users wanting
                  immediate value
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Welcome to Veritas ex omnia!</h2>
            <p className="text-muted-foreground leading-relaxed">
              This guide will help you experience the power of our platform in just 15 minutes. Whether you&apos;re a
              pastor, scholar, student, or curious Christian, you&apos;ll discover tools that can transform your Bible
              study and theological research.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">What You&apos;ll Accomplish</h4>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Perform your first exegetical analysis of a Bible passage</li>
                  <li>Generate a devotional or sermon outline</li>
                  <li>Explore original language insights</li>
                  <li>Discover cross-references and theological connections</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 1: Start with the Search Bar</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The main search bar is your gateway to everything. Try these searches to see different features:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Basic Passage Search</h5>
                  <p className="text-sm text-muted-foreground">Type &quot;John 3:16&quot; and press Enter</p>
                  <div className="bg-muted p-2 rounded text-xs font-mono mt-2">john 3:16</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Topic Search</h5>
                  <p className="text-sm text-muted-foreground">Search for &quot;grace in Paul&apos;s letters&quot;</p>
                  <div className="bg-muted p-2 rounded text-xs font-mono mt-2">grace in Paul&apos;s letters</div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 2: Explore the Interactive Results</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              After searching for &quot;John 3:16&quot;, you&apos;ll see our multi-panel interface:
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📖</div>
                      <h5 className="font-semibold text-foreground">Text Viewer</h5>
                      <p className="text-xs text-muted-foreground">Left panel - Read the passage with clickable words</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🔍</div>
                      <h5 className="font-semibold text-foreground">Analysis</h5>
                      <p className="text-xs text-muted-foreground">
                        Center panel - Original language and grammatical analysis
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🕸️</div>
                      <h5 className="font-semibold text-foreground">Connections</h5>
                      <p className="text-xs text-muted-foreground">
                        Right panel - Cross-references and theological insights
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Try This: Click on Key Words</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              In the John 3:16 results, click on these words to see detailed analysis:
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Interactive Word Study</h4>
                <div className="space-y-3">
                  <div className="flex items-center">
                    <span className="bg-accent/20 text-accent px-3 py-1 rounded text-sm font-mono mr-3">world</span>
                    <span className="text-sm text-muted-foreground">
                      See the Greek <strong>κόσμος</strong> and its range of meanings
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="bg-accent/20 text-accent px-3 py-1 rounded text-sm font-mono mr-3">believes</span>
                    <span className="text-sm text-muted-foreground">
                      Explore the Greek verb <strong>πιστεύω</strong> and its usage
                    </span>
                  </div>
                  <div className="flex items-center">
                    <span className="bg-accent/20 text-accent px-3 py-1 rounded text-sm font-mono mr-3">
                      eternal life
                    </span>
                    <span className="text-sm text-muted-foreground">
                      Discover the concept of <strong>ζωὴ αἰώνιος</strong> throughout Scripture
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 3: Generate Your First Content</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Now let&apos;s create something useful from your research:
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Create a Devotional</h4>
                <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                  <li>Click the <strong>&quot;Content&quot;</strong> menu in the top navigation</li>
                  <li>Select <strong>&quot;Devotional Generator&quot;</strong></li>
                  <li>Choose <strong>&quot;John 3:16&quot;</strong> as your passage</li>
                  <li>Select <strong>&quot;5-minute&quot;</strong> length and <strong>&quot;devotional&quot;</strong> style</li>
                  <li>Click <strong>&quot;Generate&quot;</strong> and watch your devotional appear!</li>
                </ol>
                <Card className="bg-accent/10 border-accent/20 mt-4">
                  <CardContent className="p-4">
                    <p className="text-accent text-sm">
                      <strong>Pro Tip:</strong> Use the &quot;Customize&quot; options to tailor the devotional to your
                      audience (youth, adults, new believers, etc.)
                    </p>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 4: Explore AI Theologians</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Get insights from great Christian thinkers throughout history:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Ask Augustine</h5>
                  <p className="text-sm text-muted-foreground mb-4">
                    Get insights from the great North African bishop on grace and salvation
                  </p>
                  <SearchControl category="theologians" tab="theologians">
                    <Button type="submit" className="w-full">Chat with Augustine</Button>
                  </SearchControl>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Consult Calvin</h5>
                  <p className="text-sm text-muted-foreground mb-4">
                    Discuss sovereignty and election with the Geneva reformer
                  </p>
                  <SearchControl category="theologians" tab="theologians">
                    <Button type="submit" className="w-full">Chat with Calvin</Button>
                  </SearchControl>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Try This Theological Conversation</h3>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <p className="text-purple-600 dark:text-purple-400">
                  Ask Augustine: <strong>
                    &quot;How would you explain God&apos;s love in John 3:16 to someone struggling to believe
                    they&apos;re included in &apos;the world&apos; God loves?&quot;
                  </strong>
                </p>
                <p className="text-purple-600 dark:text-purple-400 text-sm mt-2">
                  You&apos;ll get a response drawing from Augustine&apos;s writings on grace, predestination, and
                  God&apos;s universal love.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 5: Save and Organize Your Work</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">Don&apos;t lose your discoveries! Use these features:</p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl text-accent mb-2">📌</div>
                    <h5 className="font-semibold text-foreground">Bookmark</h5>
                    <p className="text-xs text-muted-foreground">Save any analysis or content for later</p>
                  </div>
                  <div>
                    <div className="text-2xl text-accent mb-2">📁</div>
                    <h5 className="font-semibold text-foreground">Projects</h5>
                    <p className="text-xs text-muted-foreground">Organize research into sermon series or studies</p>
                  </div>
                  <div>
                    <div className="text-2xl text-accent mb-2">📤</div>
                    <h5 className="font-semibold text-foreground">Export</h5>
                    <p className="text-xs text-muted-foreground">Download content as PDF, Word, or Markdown</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Next Steps: Deepen Your Exploration</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Now that you&apos;ve experienced the basics, here&apos;s where to go next:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">For Pastors</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Try the Sermon Generator for full sermons</li>
                    <li>Explore the Content Calendar for planning</li>
                    <li>Use Illustration Database for stories</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">For Scholars & Students</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Dive into Original Language tools</li>
                    <li>Use Historical Timeline for research</li>
                    <li>Explore Systematic Theology connections</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Congratulations! You&apos;re Ready to Explore</h3>
              <p className="text-muted-foreground mb-4">
                You&apos;ve experienced the core features of Veritas ex omnia. The platform only gets more powerful as
                you explore deeper. Remember: every tool is designed to serve your study of Scripture, not replace it.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/search">
                  <Button className="bg-primary text-primary-foreground">Start Exploring Now</Button>
                </Link>
                <Button variant="outline">Watch Video Tutorials</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Need Help?</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/documentation" className="text-accent hover:text-accent/80 transition-colors">
                Full Documentation →
              </Link>
              <Link href="/community" className="text-accent hover:text-accent/80 transition-colors">
                Ask Community →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

