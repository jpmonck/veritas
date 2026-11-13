import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("user-interface")

export default function UserInterfaceTour() {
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
              User Interface Tour: Navigating Veritas ex omnia
            </h1>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <p className="text-blue-600 dark:text-blue-400">
                  <strong>Interactive Guide:</strong> Learn where everything lives | <strong>Time:</strong> 10 minutes
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Welcome to Your Digital Scriptorium</h2>
            <p className="text-muted-foreground leading-relaxed">
              Veritas ex omnia is designed as a modern &quot;digital scriptorium&quot; - a sacred space for theological
              research. Every element of the interface is crafted to support deep study while maintaining aesthetic beauty
              and usability.
            </p>

            <Card className="mt-6">
              <CardContent className="p-6">
                <h3 className="font-semibold text-foreground mb-4">Main Navigation Bar</h3>
                <div className="bg-muted p-4 rounded-lg mb-4">
                  <div className="flex items-center justify-between flex-wrap gap-4">
                    <div className="flex items-center space-x-8">
                      <span className="text-2xl font-serif text-accent">Veritas ex omnia</span>
                      <div className="flex space-x-4 text-muted-foreground">
                        <span className="hover:text-foreground cursor-pointer">Research</span>
                        <span className="hover:text-foreground cursor-pointer">Content</span>
                        <span className="hover:text-foreground cursor-pointer">Study</span>
                        <span className="hover:text-foreground cursor-pointer">Theologians</span>
                        <span className="hover:text-foreground cursor-pointer">Tools</span>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <Button variant="ghost" size="sm">
                        🔍
                      </Button>
                      <Button size="sm">Get Started</Button>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-muted-foreground">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Primary Sections</h5>
                    <ul className="list-disc pl-6 space-y-1">
                      <li>
                        <strong>Research:</strong> Deep analysis tools and exegesis
                      </li>
                      <li>
                        <strong>Content:</strong> Generation tools for sermons, blogs, etc.
                      </li>
                      <li>
                        <strong>Study:</strong> Learning resources and personal growth
                      </li>
                      <li>
                        <strong>Theologians:</strong> AI conversations with historical figures
                      </li>
                      <li>
                        <strong>Tools:</strong> Utilities and specialized features
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Quick Access</h5>
                    <ul className="list-disc pl-6 space-y-1">
                      <li>
                        <strong>Search:</strong> Universal search across all content
                      </li>
                      <li>
                        <strong>Get Started:</strong> Quick onboarding for new users
                      </li>
                      <li>
                        <strong>User Menu:</strong> Your profile and settings (when logged in)
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">The Research Workspace</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The heart of Veritas ex omnia is the research interface, designed for multi-faceted biblical analysis.
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Three-Panel Research Layout</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-blue-600 dark:text-blue-400 text-lg font-semibold mb-2">📖 Text Panel (25%)</div>
                      <p className="text-sm text-muted-foreground">
                        Original language text with interlinear translation and clickable words for detailed study.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-green-600 dark:text-green-400 text-lg font-semibold mb-2">🔍 Analysis Panel (50%)</div>
                      <p className="text-sm text-muted-foreground">
                        Grammatical analysis, word studies, and exegetical insights in the main workspace.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-purple-600 dark:text-purple-400 text-lg font-semibold mb-2">🕸️ Connections Panel (25%)</div>
                      <p className="text-sm text-muted-foreground">
                        Cross-references, theological themes, and historical context.
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <Card className="bg-accent/10 border-accent/20">
                  <CardContent className="p-4">
                    <h5 className="text-accent font-semibold mb-2">Pro Tip: Panel Management</h5>
                    <ul className="list-disc pl-6 text-muted-foreground text-sm space-y-1">
                      <li>
                        Click the <strong>↔️</strong> icons to resize panels
                      </li>
                      <li>
                        Use <strong>⌘+1/2/3</strong> (Mac) or <strong>Ctrl+1/2/3</strong> (Windows) to switch focus between
                        panels
                      </li>
                      <li>
                        Click the <strong>📌</strong> icon to pin important insights
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Content Generation Studio</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The content creation area provides powerful tools for transforming research into usable materials.
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Content Creation Interface</h4>
                <div className="space-y-4">
                  <div className="flex items-start space-x-4 p-4 bg-muted rounded">
                    <div className="text-2xl text-accent">⚡</div>
                    <div>
                      <h5 className="font-semibold text-foreground">Quick Start Templates</h5>
                      <p className="text-sm text-muted-foreground">
                        Pre-configured settings for common content types (sermons, devotionals, blog posts)
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4 p-4 bg-muted rounded">
                    <div className="text-2xl text-accent">🎛️</div>
                    <div>
                      <h5 className="font-semibold text-foreground">Customization Panel</h5>
                      <p className="text-sm text-muted-foreground">
                        Adjust length, style, audience, and theological perspective for generated content
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start space-x-4 p-4 bg-muted rounded">
                    <div className="text-2xl text-accent">📊</div>
                    <div>
                      <h5 className="font-semibold text-foreground">Live Preview</h5>
                      <p className="text-sm text-muted-foreground">
                        See your content take shape in real-time as you adjust settings
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">AI Theologians Chamber</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Engage in conversations with great Christian thinkers throughout history.
            </p>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-4">Theologian Chat Interface</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Theologian Selection</h5>
                      <p className="text-sm text-muted-foreground">
                        Choose from Augustine, Calvin, Luther, Aquinas, and other historical figures
                      </p>
                      <div className="mt-2 flex flex-wrap gap-2">
                        <span className="bg-muted px-2 py-1 rounded text-xs">Augustine</span>
                        <span className="bg-muted px-2 py-1 rounded text-xs">Calvin</span>
                        <span className="bg-muted px-2 py-1 rounded text-xs">Luther</span>
                        <span className="bg-muted px-2 py-1 rounded text-xs">Aquinas</span>
                      </div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Conversation Features</h5>
                      <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                        <li>Ask specific theological questions</li>
                        <li>Get insights based on their actual writings</li>
                        <li>Compare perspectives across traditions</li>
                        <li>Save conversations for future reference</li>
                      </ul>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Quick Access Sidebar</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              For power users, the quick access sidebar provides instant access to frequently used tools.
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="flex items-start space-x-6">
                  <Card className="bg-background p-4 w-16 text-center">
                    <CardContent className="p-0 space-y-4">
                      <div className="text-2xl text-blue-500 cursor-pointer hover:scale-110 transition-transform">
                        ✝️
                      </div>
                      <div className="text-2xl text-green-500 cursor-pointer hover:scale-110 transition-transform">
                        📖
                      </div>
                      <div className="text-2xl text-purple-500 cursor-pointer hover:scale-110 transition-transform">
                        🔍
                      </div>
                      <div className="text-2xl text-orange-500 cursor-pointer hover:scale-110 transition-transform">
                        ✍️
                      </div>
                      <div className="text-2xl text-red-500 cursor-pointer hover:scale-110 transition-transform">
                        📊
                      </div>
                    </CardContent>
                  </Card>
                  <div className="flex-1">
                    <h5 className="font-semibold text-foreground mb-3">Floating Tool Palette</h5>
                    <p className="text-sm text-muted-foreground mb-4">
                      This collapsible sidebar appears when you need it and hides when you don&apos;t. Hover over each
                      icon to see its function:
                    </p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      <div className="flex items-center">
                        <span className="text-blue-500 mr-2">✝️</span>
                        <span>Sermon Generator</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-green-500 mr-2">📖</span>
                        <span>Daily Devotional</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-purple-500 mr-2">🔍</span>
                        <span>Research Tools</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-orange-500 mr-2">✍️</span>
                        <span>Writing Studio</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-red-500 mr-2">📊</span>
                        <span>Content Planning</span>
                      </div>
                      <div className="flex items-center">
                        <span className="text-indigo-500 mr-2">👥</span>
                        <span>Theologian Chats</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Keyboard Shortcuts</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Speed up your workflow with these essential keyboard shortcuts:
            </p>
            <Card>
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Navigation Shortcuts</h5>
                    <table className="w-full text-sm">
                      <tbody className="space-y-2">
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘K</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Command palette (search anything)</td>
                        </tr>
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘/</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Quick help</td>
                        </tr>
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘B</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Toggle sidebar</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Research Shortcuts</h5>
                    <table className="w-full text-sm">
                      <tbody className="space-y-2">
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘1-3</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Switch research panels</td>
                        </tr>
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘S</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Save current research</td>
                        </tr>
                        <tr>
                          <td className="py-1">
                            <kbd className="bg-muted px-2 py-1 rounded">⌘E</kbd>
                          </td>
                          <td className="py-1 text-muted-foreground">Export findings</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Mobile Interface</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Veritas ex omnia is fully responsive and works beautifully on mobile devices.
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Mobile-Optimized Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Stacked Layout</h5>
                      <p className="text-sm text-muted-foreground">
                        Research panels stack vertically for easy scrolling on small screens
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Touch Gestures</h5>
                      <p className="text-sm text-muted-foreground">
                        Swipe between panels and tap words for quick analysis
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Offline Access</h5>
                      <p className="text-sm text-muted-foreground">Save research for offline reading and study</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Mobile Menu</h5>
                      <p className="text-sm text-muted-foreground">
                        Hamburger menu provides access to all features
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Master the Interface</h3>
              <p className="text-muted-foreground mb-4">
                Now that you understand the layout, you&apos;re ready to explore efficiently. Remember: every tool is
                designed to serve your study of Scripture. Don&apos;t hesitate to experiment and discover workflows that
                fit your needs.
              </p>
              <div className="flex flex-wrap gap-4">
                <Button className="bg-primary text-primary-foreground">Take Interactive Tour</Button>
                <Button variant="outline">Download Cheat Sheet</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Next Steps</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/quick-start" className="text-accent hover:text-accent/80 transition-colors">
                Quick Start Guide →
              </Link>
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                Sermon Generator Guide →
              </Link>
              <Link href="/community" className="text-accent hover:text-accent/80 transition-colors">
                Ask Questions in Community →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

