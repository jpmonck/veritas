import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("first-research")

export default function YourFirstResearchProjectGuide() {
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
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Your First Research Project</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Time to complete: 30-45 minutes
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Perfect for: First-time project creation
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      Workflow: 5 guided steps
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-blue-500/10 border-blue-500/20">
                <CardContent className="p-6">
                  <p className="text-blue-600 dark:text-blue-400 text-lg">
                    <strong>Project-Based Learning:</strong> This guide walks you through creating a complete research
                    project from start to finish. You&apos;ll learn how the tools work together in a real workflow.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Project Overview: Understanding Grace in Ephesians
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                  <Card className="bg-muted">
                    <CardContent className="text-center p-6">
                      <div className="text-3xl mb-2">📖</div>
                      <h3 className="font-semibold text-foreground mb-2">Core Passage</h3>
                      <p className="text-sm text-muted-foreground">Ephesians 2:8-9</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="text-center p-6">
                      <div className="text-3xl mb-2">🎯</div>
                      <h3 className="font-semibold text-foreground mb-2">Research Goal</h3>
                      <p className="text-sm text-muted-foreground">Comprehensive study of grace in Pauline theology</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="text-center p-6">
                      <div className="text-3xl mb-2">📝</div>
                      <h3 className="font-semibold text-foreground mb-2">Final Output</h3>
                      <p className="text-sm text-muted-foreground">Research paper or sermon outline</p>
                    </CardContent>
                  </Card>
                </div>

                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-6">
                    <h4 className="font-semibold text-accent mb-3">What You&apos;ll Create</h4>
                    <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                      <li>Complete exegesis of Ephesians 2:8-9 with original language analysis</li>
                      <li>Historical timeline of grace doctrine development</li>
                      <li>Conversations with Augustine and Calvin on grace</li>
                      <li>Cross-reference map of grace themes in Paul&apos;s letters</li>
                      <li>Research paper or sermon outline you can copy</li>
                    </ul>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="space-y-8">
            {/* Step 1 */}
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8">
              <CardContent className="p-0">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mr-4">
                    1
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Create Your Research Project</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Setting Up the Project</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Click <strong>Research → New Project</strong> in the main navigation
                      </li>
                      <li>
                        Name your project: <em>&quot;Grace in Ephesians: A Comprehensive Study&quot;</em>
                      </li>
                      <li>
                        Set project type: <strong>Academic Research</strong> (or Sermon Preparation if you&apos;re a
                        pastor)
                      </li>
                      <li>
                        Add description: &quot;Exploring the doctrine of grace through exegesis of Ephesians 2:8-9 and
                        related passages&quot;
                      </li>
                      <li>
                        Click <strong>Create Project</strong>
                      </li>
                    </ol>

                    <Card className="bg-accent/10 border-accent/20 mt-4">
                      <CardContent className="p-4">
                        <p className="text-sm text-muted-foreground">
                          <strong>Pro Tip:</strong> Use descriptive project names that you&apos;ll recognize later. Good
                          organization saves time when you have multiple research projects.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">Project Settings Example</h4>
                      <div className="space-y-3 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Project Name:</span>
                          <span className="font-semibold">Grace in Ephesians</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Type:</span>
                          <span className="font-semibold">Academic Research</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Status:</span>
                          <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                            Active
                          </span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Created:</span>
                          <span className="font-semibold">Today</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Step 2 */}
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8">
              <CardContent className="p-0">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mr-4">
                    2
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Initial Exegesis: Ephesians 2:8-9</h2>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-foreground mb-4">Core Passage Analysis</h3>
                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <p className="text-lg text-muted-foreground italic text-center">
                        &quot;For by grace you have been saved through faith. And this is not your own doing; it is the
                        gift of God, not a result of works, so that no one may boast.&quot;
                        <br />
                        <span className="text-sm text-muted-foreground">— Ephesians 2:8-9 (ESV)</span>
                      </p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Exegesis Steps</h4>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        In your project, click <strong>Add Passage → Ephesians 2:8-9</strong>
                      </li>
                      <li>
                        Open the <strong>Exegesis Lab</strong> from the research panel
                      </li>
                      <li>
                        Click on key words: <em>grace, saved, faith, gift, works</em>
                      </li>
                      <li>Note the Greek terms and their definitions</li>
                      <li>Note significant insights for your paper</li>
                    </ol>
                  </div>

                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Key Discoveries to Make</h4>
                    <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                      <li>
                        Greek: <em>χάριτι</em> (chariti) - grace, gift, favor
                      </li>
                      <li>
                        Greek: <em>πίστεως</em> (pisteōs) - faith, trust, belief
                      </li>
                      <li>Grammar: Passive voice - &quot;you have been saved&quot;</li>
                      <li>Context: Preceded by discussion of spiritual death</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Step 3 */}
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8">
              <CardContent className="p-0">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mr-4">
                    3
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Expand with Cross-References</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Building Connections</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        In the Connections panel, click <strong>Find Related Passages</strong>
                      </li>
                      <li>
                        Add these key passages to your project:
                        <ul className="list-disc pl-6 mt-2 space-y-1">
                          <li>Romans 3:23-24 (Justification by grace)</li>
                          <li>Romans 11:6 (Grace vs. works)</li>
                          <li>Titus 3:4-7 (Renewal by the Spirit)</li>
                          <li>2 Timothy 1:9 (God&apos;s purpose and grace)</li>
                        </ul>
                      </li>
                      <li>
                        Use the <strong>Concept Tracer</strong> to map &quot;grace&quot; across Paul&apos;s letters
                      </li>
                    </ol>
                  </div>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-purple-600 dark:text-purple-400 mb-3">
                        Cross-Reference Insights
                      </h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p>
                          🔗 <strong>Romans 3:24</strong> reinforces justification as gift
                        </p>
                        <p>
                          🔗 <strong>Romans 11:6</strong> explicitly contrasts grace and works
                        </p>
                        <p>
                          🔗 <strong>Titus 3:5-7</strong> connects grace with regeneration
                        </p>
                        <p>
                          📊 <strong>Pattern:</strong> Grace as unmerited divine gift emerges consistently
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Step 4 */}
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8">
              <CardContent className="p-0">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mr-4">
                    4
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Consult Historical Theologians</h2>
                </div>

                <div className="mb-6">
                  <h3 className="font-semibold text-foreground mb-4">Gain Historical Perspective</h3>
                  <p className="text-muted-foreground mb-4">
                    Understand how great theologians interpreted these passages throughout church history.
                  </p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h4 className="font-semibold text-foreground mb-3">Conversations to Have</h4>
                    <div className="space-y-4">
                      <div className="border-l-4 border-blue-500 pl-4">
                        <h5 className="font-semibold text-blue-600 dark:text-blue-400">Ask Augustine</h5>
                        <p className="text-sm text-muted-foreground">
                          &quot;How does Ephesians 2:8-9 relate to your understanding of predestination and
                          God&apos;s sovereign grace?&quot;
                        </p>
                      </div>
                      <div className="border-l-4 border-green-500 pl-4">
                        <h5 className="font-semibold text-green-600 dark:text-green-400">Ask Calvin</h5>
                        <p className="text-sm text-muted-foreground">
                          &quot;How would you explain the relationship between grace and faith in this passage?&quot;
                        </p>
                      </div>
                      <div className="border-l-4 border-red-500 pl-4">
                        <h5 className="font-semibold text-red-600 dark:text-red-400">Compare Their Answers Yourself</h5>
                        <p className="text-sm text-muted-foreground">
                          Ask each theologian in turn: &quot;Is grace resistible or irresistible based on Ephesians
                          2?&quot; There is no debate simulator in Veritas yet, so the comparison is yours to draw.
                        </p>
                      </div>
                    </div>
                  </div>

                  <Card className="bg-orange-500/10 border-orange-500/20">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-orange-600 dark:text-orange-400 mb-3">
                        Historical Insights to Capture
                      </h4>
                      <ul className="list-disc pl-6 space-y-2 text-sm text-muted-foreground">
                        <li>Augustine&apos;s emphasis on God&apos;s initiating grace</li>
                        <li>Calvin&apos;s connection to total depravity and election</li>
                        <li>Reformation debates on faith as gift vs. human response</li>
                        <li>Early church views on grace in salvation</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            {/* Step 5 */}
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8">
              <CardContent className="p-0">
                <div className="flex items-center mb-6">
                  <div className="w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-lg mr-4">
                    5
                  </div>
                  <h2 className="text-2xl font-serif font-bold text-foreground">Create Your Final Output</h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Generate Research Paper</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Go to <strong>Content → Academic Tools</strong>
                      </li>
                      <li>Select your project: &quot;Grace in Ephesians&quot;</li>
                      <li>
                        Choose paper type: <strong>Academic Paper</strong>
                      </li>
                      <li>
                        Set length: <strong>2000-3000 words</strong>
                      </li>
                      <li>
                        Click <strong>Generate Paper</strong>
                      </li>
                      <li>Review and edit the generated content</li>
                      <li>Copy the generated paper into your editor</li>
                    </ol>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Alternative: Sermon Outline</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Go to <strong>Content → Sermon Generator</strong>
                      </li>
                      <li>Select your project research</li>
                      <li>
                        Choose sermon type: <strong>Expository</strong>
                      </li>
                      <li>
                        Set length: <strong>30-40 minutes</strong>
                      </li>
                      <li>Add illustrations and applications</li>
                      <li>Copy the generated outline for your preaching platform</li>
                    </ol>
                  </div>
                </div>

                <Card className="bg-accent/10 border-accent/20 mt-6">
                  <CardContent className="p-6">
                    <h4 className="font-semibold text-accent mb-3">Final Output Options</h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                      <Card className="bg-background">
                        <CardContent className="p-4">
                          <div className="text-2xl mb-2">📄</div>
                          <p className="text-sm font-semibold text-foreground">Research Paper</p>
                          <p className="text-xs text-muted-foreground">Academic formatting with citations</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-background">
                        <CardContent className="p-4">
                          <div className="text-2xl mb-2">📝</div>
                          <p className="text-sm font-semibold text-foreground">Sermon Outline</p>
                          <p className="text-xs text-muted-foreground">Preaching notes with applications</p>
                        </CardContent>
                      </Card>
                      <Card className="bg-background">
                        <CardContent className="p-4">
                          <div className="text-2xl mb-2">🌐</div>
                          <p className="text-sm font-semibold text-foreground">Blog Post</p>
                          <p className="text-xs text-muted-foreground">Shareable article for your audience</p>
                        </CardContent>
                      </Card>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 mt-12 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">
                Congratulations! Project Complete
              </h2>
              <p className="text-muted-foreground mb-6">
                You&apos;ve successfully completed your first research project using Veritas ex omnia. You now
                understand how to use multiple tools together in a cohesive workflow.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="research">
                  <Button type="submit" className="bg-primary text-primary-foreground">Start Your Own Project</Button>
                </SearchControl>
                <Link href="/docs/exegesis-lab">
                  <Button variant="outline">Deep Dive: Exegesis Lab</Button>
                </Link>
                <Link href="/community">
                  <Button variant="outline">Visit the Community</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Continue Your Learning</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                Sermon Generator Guide →
              </Link>
              <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                AI Theologians Guide →
              </Link>
              <Link href="/docs/research-methodology" className="text-accent hover:text-accent/80 transition-colors">
                Research Methodology →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

