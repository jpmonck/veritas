import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("podcast-scripts")

export default function PodcastScriptCreationGuide() {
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
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Podcast Script Creation</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Formats: 8+ podcast types
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Perfect for: Audio content creators
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      Integration: Research + theologian insights
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-orange-500/10 border-orange-500/20">
                <CardContent className="p-6">
                  <p className="text-orange-600 dark:text-orange-400 text-lg">
                    <strong>Transform Theological Research into Engaging Audio:</strong> Create podcast episodes that
                    combine scholarly depth with conversational accessibility.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Quick Start: Your First Podcast Episode
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">5-Minute Setup</h3>
                    <ol className="list-decimal pl-6 space-y-3 text-muted-foreground">
                      <li>
                        Go to <strong>Content → Podcast Studio</strong>
                      </li>
                      <li>
                        Select <strong>Solo Episode</strong> format
                      </li>
                      <li>Choose topic: &quot;Understanding Grace&quot;</li>
                      <li>
                        Set length: <strong>25 minutes</strong>
                      </li>
                      <li>
                        Click <strong>Generate Script</strong>
                      </li>
                    </ol>

                    <Card className="bg-blue-500/10 border-blue-500/20 mt-4">
                      <CardContent className="p-4">
                        <p className="text-sm text-blue-600 dark:text-blue-400">
                          <strong>Pro Tip:</strong> Connect to your research on Ephesians 2:8-9 to automatically include
                          your exegetical findings.
                        </p>
                      </CardContent>
                    </Card>
                  </div>

                  <Card className="bg-muted">
                    <CardContent className="p-6">
                      <h4 className="font-semibold text-foreground mb-3">What You&apos;ll Get</h4>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                          <span>Complete script with timing markers</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                          <span>Show notes with key takeaways</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                          <span>Discussion questions for engagement</span>
                        </div>
                        <div className="flex items-center">
                          <span className="w-2 h-2 bg-orange-500 rounded-full mr-3"></span>
                          <span>Social media promotion snippets</span>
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
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">8 Podcast Formats Available</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-blue-600 dark:text-blue-400">🎙️</span>
                        </div>
                        <h3 className="font-semibold text-blue-600 dark:text-blue-400">Solo Teaching</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Single host explaining theological concepts with examples and applications.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          15-45 min
                        </span>
                        <span className="bg-background text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                          Structured
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-green-600 dark:text-green-400">👥</span>
                        </div>
                        <h3 className="font-semibold text-green-600 dark:text-green-400">Interview Format</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Host + guest with prepared questions and conversation flow.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          30-60 min
                        </span>
                        <span className="bg-background text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                          Conversational
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-purple-600 dark:text-purple-400">💬</span>
                        </div>
                        <h3 className="font-semibold text-purple-600 dark:text-purple-400">Panel Discussion</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Multiple guests discussing theological topics with moderator.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          45-90 min
                        </span>
                        <span className="bg-background text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                          Multi-perspective
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-red-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-red-600 dark:text-red-400">📖</span>
                        </div>
                        <h3 className="font-semibold text-red-600 dark:text-red-400">Q&A Session</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Answering listener questions with biblical and theological depth.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          20-40 min
                        </span>
                        <span className="bg-background text-red-600 dark:text-red-400 px-2 py-1 rounded text-xs">
                          Interactive
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-indigo-500/10 border-indigo-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-indigo-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-indigo-600 dark:text-indigo-400">🕰️</span>
                        </div>
                        <h3 className="font-semibold text-indigo-600 dark:text-indigo-400">Historical Deep Dive</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Exploring church history and historical theology topics.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded text-xs">
                          25-50 min
                        </span>
                        <span className="bg-background text-indigo-600 dark:text-indigo-400 px-2 py-1 rounded text-xs">
                          Educational
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="glass-gold border-transparent">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-[#fbf6e6] rounded-lg flex items-center justify-center mr-3">
                          <span className="text-[#d4af37]">📚</span>
                        </div>
                        <h3 className="font-semibold text-[#d4af37]">Book Study</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Chapter-by-chapter discussion of theological works.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-[#d4af37] px-2 py-1 rounded text-xs">
                          20-35 min
                        </span>
                        <span className="bg-background text-[#d4af37] px-2 py-1 rounded text-xs">
                          Sequential
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-teal-500/10 border-teal-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-teal-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-teal-600 dark:text-teal-400">🎭</span>
                        </div>
                        <h3 className="font-semibold text-teal-600 dark:text-teal-400">Narrative Storytelling</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Biblical stories and character studies in engaging narrative format.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-teal-600 dark:text-teal-400 px-2 py-1 rounded text-xs">
                          15-30 min
                        </span>
                        <span className="bg-background text-teal-600 dark:text-teal-400 px-2 py-1 rounded text-xs">
                          Immersive
                        </span>
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-pink-500/10 border-pink-500/20">
                    <CardContent className="p-5">
                      <div className="flex items-center mb-3">
                        <div className="w-10 h-10 bg-pink-500/20 rounded-lg flex items-center justify-center mr-3">
                          <span className="text-pink-600 dark:text-pink-400">⚡</span>
                        </div>
                        <h3 className="font-semibold text-pink-600 dark:text-pink-400">Devotional Short</h3>
                      </div>
                      <p className="text-sm text-muted-foreground mb-3">
                        Brief 5-10 minute devotionals for daily listening.
                      </p>
                      <div className="flex flex-wrap gap-1">
                        <span className="bg-background text-pink-600 dark:text-pink-400 px-2 py-1 rounded text-xs">
                          5-10 min
                        </span>
                        <span className="bg-background text-pink-600 dark:text-pink-400 px-2 py-1 rounded text-xs">
                          Daily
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
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">Start Your Podcast Today</h2>
              <p className="text-muted-foreground mb-6">
                Create engaging, theologically rich audio content that reaches new audiences and deepens understanding
                of Scripture.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="content" tab="podcast">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Podcast Studio</Button>
                </SearchControl>
                <Button variant="outline">Browse Templates</Button>
                <Link href="/community">
                  <Button variant="outline">Join Podcast Community</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/blog-content" className="text-accent hover:text-accent/80 transition-colors">
                Blog & Article Writing →
              </Link>
              <Link href="/docs/content-calendar" className="text-accent hover:text-accent/80 transition-colors">
                Content Calendar Planning →
              </Link>
              <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                Sermon Generator Guide →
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

