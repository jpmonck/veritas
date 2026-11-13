import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("features-overview")

export default function FeaturesOverview() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">
              Features Overview: The Complete Veritas ex omnia Toolkit
            </h1>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <p className="text-blue-600 dark:text-blue-400">
                  <strong>Comprehensive Guide:</strong> 50+ tools across 5 categories | <strong>Perfect for:</strong>{" "}
                  Understanding the full platform capabilities
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Welcome to Your Complete Theological Workshop</h2>
            <p className="text-muted-foreground leading-relaxed">
              Veritas ex omnia brings together decades of theological research methodology and cutting-edge AI in one
              integrated platform. Whether you&apos;re preparing a sermon, writing a paper, or pursuing personal study,
              you&apos;ll find tools designed to deepen your understanding and accelerate your work.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Platform at a Glance</h4>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">50+</div>
                      <div className="text-sm text-muted-foreground">Tools & Features</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">5</div>
                      <div className="text-sm text-muted-foreground">Main Categories</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">20+</div>
                      <div className="text-sm text-muted-foreground">Content Types</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">6</div>
                      <div className="text-sm text-muted-foreground">AI Theologians</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">🔬 Research & Analysis Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Deep biblical analysis with original languages and scholarly methodology.
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Core Research Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Exegesis Lab</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Multi-panel workspace for comprehensive passage analysis with original language parsing,
                      grammatical analysis, and theological synthesis.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Greek/Hebrew parsing
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Syntax diagrams
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Word studies
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Original Language Analysis</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Deep dive into Greek and Hebrew texts with morphological analysis, lexical data, and usage patterns
                      across Scripture.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Morphology
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Semantic range
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Word frequency
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Historical Timeline</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Trace doctrinal development from early church to modern era with key figures, events, and
                      theological movements.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Doctrinal development
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Church history
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Key figures
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-orange-500 pl-4">
                    <h5 className="font-semibold text-orange-600 dark:text-orange-400">Cross-Reference Mapping</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Visualize connections between Scripture passages with interactive network graphs and thematic
                      linking.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Intertextual analysis
                      </span>
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Thematic connections
                      </span>
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Visual mapping
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Advanced Research Tools</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Specialized Analysis</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Systematic Theology Explorer:</strong> Connect passages to doctrinal categories
                      </li>
                      <li>
                        <strong>Concept Tracer:</strong> Follow theological themes across Scripture
                      </li>
                      <li>
                        <strong>Manuscript Comparator:</strong> Examine textual variants
                      </li>
                      <li>
                        <strong>Cultural Context Explorer:</strong> Historical and archaeological background
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Academic Tools</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Citation Generator:</strong> Academic formatting for papers
                      </li>
                      <li>
                        <strong>Research Paper Assistant:</strong> Structure and writing help
                      </li>
                      <li>
                        <strong>Thesis Builder:</strong> Develop research arguments
                      </li>
                      <li>
                        <strong>Peer Review Simulator:</strong> Prepare for academic feedback
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">📝 Content Generation Suite</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Transform research into ready-to-use content for various ministries and contexts.
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Content Creation Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border-l-4 border-primary pl-4">
                    <h5 className="font-semibold text-primary">Sermon Generator</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Create complete sermons in various styles (expository, topical, narrative) with illustrations and
                      applications.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs">15-60 minutes</span>
                      <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs">Multiple styles</span>
                      <span className="bg-primary/20 text-primary px-2 py-1 rounded text-xs">Illustrations</span>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Blog & Article Writing</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Generate theological articles, blog posts, and educational content in various lengths and styles.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Multiple formats
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        SEO optimized
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Academic/devotional
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Podcast Script Creation</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Produce podcast episodes with show notes, interview questions, and engaging content structures.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        5-60 minutes
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Solo/interview
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Show notes
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Devotional Generator</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Create daily devotionals, group study guides, and personal reflection materials.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Daily/weekly
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Group/personal
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Seasonal/thematic
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Content Management & Planning</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Planning Tools</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Content Calendar:</strong> Plan months of content across platforms
                      </li>
                      <li>
                        <strong>Sermon Series Planner:</strong> Develop connected message series
                      </li>
                      <li>
                        <strong>Email Series Generator:</strong> Create automated email courses
                      </li>
                      <li>
                        <strong>Newsletter Builder:</strong> Complete church newsletter creation
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Communication Tools</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Social Media Generator:</strong> Platform-specific content
                      </li>
                      <li>
                        <strong>Crisis Response Creator:</strong> Pastoral messages for difficult times
                      </li>
                      <li>
                        <strong>Weekly Content Bundle:</strong> Multiple content types at once
                      </li>
                      <li>
                        <strong>Repurposing Engine:</strong> Transform one piece into many formats
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">👥 AI Theologians Chamber</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Engage in conversations with great Christian thinkers throughout history.
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Historical Theologians Available</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-4xl mb-2">🏛️</div>
                    <h5 className="font-semibold text-foreground">Augustine</h5>
                    <p className="text-sm text-muted-foreground">Grace, Trinity, Church</p>
                    <div className="mt-2 text-xs text-muted-foreground">354-430 AD</div>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-2">📚</div>
                    <h5 className="font-semibold text-foreground">Thomas Aquinas</h5>
                    <p className="text-sm text-muted-foreground">Natural theology, Summa</p>
                    <div className="mt-2 text-xs text-muted-foreground">1225-1274</div>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-2">⚡</div>
                    <h5 className="font-semibold text-foreground">Martin Luther</h5>
                    <p className="text-sm text-muted-foreground">Justification, Scripture</p>
                    <div className="mt-2 text-xs text-muted-foreground">1483-1546</div>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-2">🏔️</div>
                    <h5 className="font-semibold text-foreground">John Calvin</h5>
                    <p className="text-sm text-muted-foreground">Sovereignty, Institutes</p>
                    <div className="mt-2 text-xs text-muted-foreground">1509-1564</div>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-2">✝️</div>
                    <h5 className="font-semibold text-foreground">Athanasius</h5>
                    <p className="text-sm text-muted-foreground">Christology, Trinity</p>
                    <div className="mt-2 text-xs text-muted-foreground">296-373</div>
                  </div>

                  <div className="text-center">
                    <div className="text-4xl mb-2">🔍</div>
                    <h5 className="font-semibold text-foreground">Origen</h5>
                    <p className="text-sm text-muted-foreground">Allegory, Scripture</p>
                    <div className="mt-2 text-xs text-muted-foreground">184-253</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Advanced Theologian Features</h3>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400 mb-3">Interactive Tools</h5>
                    <ul className="list-disc pl-6 text-purple-700 dark:text-purple-300 space-y-2">
                      <li>
                        <strong>Planned, not available: Theological Debate Simulator.</strong> A design for multiple
                        theologians discussing difficult topics; no UI exists yet.
                      </li>
                      <li>
                        <strong>Planned, not available: Comparative Theology.</strong> A design for side-by-side
                        comparison of traditions; no UI exists yet.
                      </li>
                      <li>
                        <strong>Historical Context:</strong> Understand theologians in their era
                      </li>
                      <li>
                        <strong>Writing Analysis:</strong> Get feedback on your theological writing
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400 mb-3">Learning Features</h5>
                    <ul className="list-disc pl-6 text-purple-700 dark:text-purple-300 space-y-2">
                      <li>
                        <strong>Q&A Sessions:</strong> Structured question and answer formats
                      </li>
                      <li>
                        <strong>Doctrine Deep Dives:</strong> Explore specific theological topics
                      </li>
                      <li>
                        <strong>Historical Development:</strong> Trace doctrine through multiple thinkers
                      </li>
                      <li>
                        <strong>Practical Application:</strong> Get pastoral insights from historical figures
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">📚 Study & Educational Resources</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Learning tools for personal growth and theological education.
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Educational Features</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Language Learning</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Comprehensive courses in Biblical Greek and Hebrew with interactive exercises and real text
                      practice.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Greek basics
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Hebrew foundation
                      </span>
                      <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-2 py-1 rounded text-xs">
                        Interactive exercises
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Theology Education</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Systematic theology, hermeneutics, church history, and practical ministry courses.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Systematic theology
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Hermeneutics
                      </span>
                      <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-2 py-1 rounded text-xs">
                        Church history
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Spiritual Formation</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Devotional guides, prayer generators, and spiritual discipline planners for personal growth.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Daily devotionals
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Prayer guides
                      </span>
                      <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-2 py-1 rounded text-xs">
                        Spiritual disciplines
                      </span>
                    </div>
                  </div>

                  <div className="border-l-4 border-orange-500 pl-4">
                    <h5 className="font-semibold text-orange-600 dark:text-orange-400">Study Tools</h5>
                    <p className="text-sm text-muted-foreground mb-2">
                      Flashcard generators, quiz creators, and study group organizers for effective learning.
                    </p>
                    <div className="flex flex-wrap gap-1">
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Flashcards
                      </span>
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Quizzes
                      </span>
                      <span className="bg-orange-500/20 text-orange-600 dark:text-orange-400 px-2 py-1 rounded text-xs">
                        Study groups
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">🛠️ Utility & Specialized Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Specialized utilities for specific ministry and research needs.
            </p>

            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Ministry Resources</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Wedding Ceremony Builder:</strong> Complete wedding service creation
                      </li>
                      <li>
                        <strong>Funeral Message Assistant:</strong> Comforting and appropriate messages
                      </li>
                      <li>
                        <strong>Baptism/Confirmation Prep:</strong> Curriculum and materials
                      </li>
                      <li>
                        <strong>Pastoral Care Resources:</strong> Biblical perspectives on common issues
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-3">Visual & Creative Tools</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                      <li>
                        <strong>Infographic Creator:</strong> Visual summaries of research
                      </li>
                      <li>
                        <strong>Timeline Generator:</strong> Biblical and historical timelines
                      </li>
                      <li>
                        <strong>Concept Mapping:</strong> Visualize theological relationships
                      </li>
                      <li>
                        <strong>Social Media Graphics:</strong> Scripture images and quote cards
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Platform Integration & Workflow</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4">Seamless Tool Integration</h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Research to Content Pipeline</h5>
                      <p className="text-sm text-muted-foreground">
                        Start with exegetical research, consult theologians, then generate sermons, studies, or articles
                        - all within the same platform with your findings automatically integrated.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Cross-Platform Export</h5>
                      <p className="text-sm text-muted-foreground">
                        Export content in multiple formats (PDF, Word, Markdown, PowerPoint) for use in other
                        applications and platforms.
                      </p>
                    </CardContent>
                  </Card>

                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">API Access</h5>
                      <p className="text-sm text-muted-foreground">
                        Developers can integrate Veritas ex omnia tools into their own applications through our
                        comprehensive API.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting the Most from Veritas ex omnia</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">For Pastors & Teachers</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Use sermon generator for weekly preparation</li>
                    <li>Create small group studies with devotional generator</li>
                    <li>Plan sermon series with content calendar</li>
                    <li>Get illustrations from database and AI theologians</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">For Scholars & Students</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Use exegesis lab for paper research</li>
                    <li>Consult multiple theologians for perspectives</li>
                    <li>Generate academic papers and citations</li>
                    <li>Take language and theology courses</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Explore All These Features?</h3>
              <p className="text-muted-foreground mb-4">
                This overview just scratches the surface of what&apos;s possible with Veritas ex omnia. The platform is
                designed to grow with you - start with the tools you need immediately, then gradually explore more advanced
                features as your needs evolve.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/search">
                  <Button className="bg-primary text-primary-foreground">Start Exploring Now</Button>
                </Link>
                <Button variant="outline">Watch Platform Tour</Button>
                <Button variant="outline">Get Personalized Recommendations</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Detailed Feature Guides</h3>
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
              <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                Augustine Chat Guide →
              </Link>
              <Link href="/docs/user-interface" className="text-accent hover:text-accent/80 transition-colors">
                User Interface Tour →
              </Link>
              <Link href="/docs/original-language-analysis" className="text-accent hover:text-accent/80 transition-colors">
                Original Language Analysis →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

