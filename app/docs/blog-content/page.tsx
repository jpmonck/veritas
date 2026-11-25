import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("blog-content")

export default function BlogArticleWritingGuide() {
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
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Blog & Article Writing</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Content Types: 15+ formats
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Perfect for: Writers, bloggers, ministry leaders
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      Integration: Research tools + AI theologians
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-green-500/10 border-green-500/20">
                <CardContent className="p-6">
                  <p className="text-green-600 dark:text-green-400 text-lg">
                    <strong>Transform Research into Readable Content:</strong> Create theologically sound, engaging
                    articles that connect biblical truth with contemporary audiences.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Quick Start: Create Your First Article
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">3-Minute Setup</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Go to <strong>Content → Writing Studio</strong>
                      </li>
                      <li>
                        Select <strong>Blog & Article Writing</strong>
                      </li>
                      <li>Choose topic: &quot;Understanding God&apos;s Grace&quot;</li>
                      <li>
                        Select format: <strong>Standard Blog Post</strong>
                      </li>
                      <li>
                        Set length: <strong>800-1200 words</strong>
                      </li>
                      <li>
                        Click <strong>Generate</strong>
                      </li>
                    </ol>

                    <Card className="bg-blue-500/10 border-blue-500/20 mt-4">
                      <CardContent className="p-4">
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                          <strong>Pro Tip:</strong> Connect to your research projects to automatically include your
                          exegetical findings and theologian conversations.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">Sample Output Structure</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                          <span>Engaging introduction with contemporary hook</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                          <span>Biblical foundation with original language insights</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                          <span>Historical perspectives from Church Fathers</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                          <span>Practical applications for modern life</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-primary rounded-full mr-3"></span>
                          <span>Discussion questions for groups</span>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Article Types & Formats</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">📖</div>
                      <h3 className="font-semibold text-blue-600 dark:text-blue-400 mb-2">Devotional Post</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Short, inspirational content for daily reading and reflection
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          500-800 words
                        </span>
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          Personal tone
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">🎓</div>
                      <h3 className="font-semibold text-green-600 dark:text-green-400 mb-2">Academic Article</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Scholarly treatments with citations and research depth
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          2000-5000 words
                        </span>
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          Citations included
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">💡</div>
                      <h3 className="font-semibold text-purple-600 dark:text-purple-400 mb-2">Explainer Post</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Clear explanations of complex theological topics
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          1000-1500 words
                        </span>
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          Beginner-friendly
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-orange-500/10 border-orange-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">📊</div>
                      <h3 className="font-semibold text-orange-600 dark:text-orange-400 mb-2">List Article</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        &quot;Top 10&quot; style content that&apos;s highly shareable
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                          5-10 points
                        </span>
                        <span className="bg-background text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                          Scan-friendly
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">❓</div>
                      <h3 className="font-semibold text-red-600 dark:text-red-400 mb-2">Q&A Format</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Question and answer structure for common theological questions
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          3-7 questions
                        </span>
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          Direct answers
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-indigo-500/10 border-indigo-500/20">
                    <CardContent className="p-6">
                      <div className="text-3xl mb-3">📰</div>
                      <h3 className="font-semibold text-indigo-600 dark:text-indigo-400 mb-2">Newsletter Edition</h3>
                      <p className="text-sm text-muted-foreground mb-3">
                        Email-friendly format with clickable excerpts
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded text-xs">
                          300-600 words
                        </span>
                        <span className="bg-background text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded text-xs">
                          Action-oriented
                        </span>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Advanced Writing Features</h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">SEO Optimization</h3>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🔍
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Keyword Integration</p>
                          <p className="text-xs text-muted-foreground">
                            Automatic inclusion of relevant theological search terms
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          📝
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Meta Description</p>
                          <p className="text-xs text-muted-foreground">Compelling descriptions for search results</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🏷️
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Header Structure</p>
                          <p className="text-xs text-muted-foreground">
                            Proper H1, H2, H3 hierarchy for readability and SEO
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Content Enhancement</h3>
                    <div className="space-y-4">
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🎨
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Style Adaptation</p>
                          <p className="text-xs text-muted-foreground">Match your unique voice and writing style</p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          🔄
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Repurposing Engine</p>
                          <p className="text-xs text-muted-foreground">
                            Transform one article into multiple formats
                          </p>
                        </div>
                      </div>
                      <div className="flex items-start">
                        <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-sm mr-3 mt-1">
                          📚
                        </span>
                        <div>
                          <p className="text-sm font-semibold text-foreground">Research Integration</p>
                          <p className="text-xs text-muted-foreground">
                            Automatically include your exegetical findings
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Complete Workflow Example</h2>

                <div className="space-y-6">
                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-sm mr-4 mt-1">
                      1
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">Research Phase</h3>
                      <p className="text-muted-foreground text-sm">
                        Use Exegesis Lab to study Romans 8:28-30. Analyze Greek terms, consult Calvin on
                        predestination, map cross-references.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-sm mr-4 mt-1">
                      2
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">Outline Generation</h3>
                      <p className="text-muted-foreground text-sm">
                        Generate article outline: &quot;Understanding God&apos;s Sovereignty in Suffering&quot; with 5
                        main points and applications.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-sm mr-4 mt-1">
                      3
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">Content Creation</h3>
                      <p className="text-muted-foreground text-sm">
                        Generate full article with research integrated, add personal stories, include discussion
                        questions.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start">
                    <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center font-bold text-sm mr-4 mt-1">
                      4
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-foreground mb-2">Repurposing</h3>
                      <p className="text-muted-foreground text-sm">
                        Create social media snippets, email newsletter version, and podcast outline from the same
                        content.
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Export & Publishing Options</h2>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📄</div>
                      <p className="text-sm font-semibold text-foreground">HTML</p>
                      <p className="text-xs text-muted-foreground">Web-ready formatting</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📝</div>
                      <p className="text-sm font-semibold text-foreground">Markdown</p>
                      <p className="text-xs text-muted-foreground">Static site generators</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📘</div>
                      <p className="text-sm font-semibold text-foreground">Word Document</p>
                      <p className="text-xs text-muted-foreground">Editing and formatting</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-muted">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📱</div>
                      <p className="text-sm font-semibold text-foreground">Platform-Specific</p>
                      <p className="text-xs text-muted-foreground">WordPress, Medium, Substack</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">Start Writing Today</h2>
              <p className="text-muted-foreground mb-6">
                Transform your theological insights into engaging content that reaches and impacts your audience.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="content" tab="blog">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Writing Studio</Button>
                </SearchControl>
                <Button variant="outline">Browse Templates</Button>
                <Link href="/community">
                  <Button variant="outline">Join Writers Community</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/content-calendar" className="text-accent hover:text-accent/80 transition-colors">
                Content Calendar Planning →
              </Link>
              <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                Sermon Generator Guide →
              </Link>
              <Link href="/docs/first-research" className="text-accent hover:text-accent/80 transition-colors">
                Your First Research Project →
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

