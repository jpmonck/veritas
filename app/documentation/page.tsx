import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Documentation — Veritas ex omnia",
  description:
    "Guides for using Veritas, the open-source code behind it, and how to contribute to the project.",
  path: "/documentation",
})

export default function DocumentationPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Documentation</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Guides for Veritas ex omnia. The project is open source, for the glory of God, and anyone may use it.
          </p>
        </header>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif">The source</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-muted-foreground">
            <p>
              The code is MIT. Read it, run a copy, and change it. English Bible text from a publisher, and lexicons
              that are still under copyright, stay under their own terms.
            </p>
            <p>
              <Link href="https://github.com/jpmonck/veritas" className="text-accent hover:underline">
                github.com/jpmonck/veritas
              </Link>
              {" · "}
              <Link href="/contributing" className="text-accent hover:underline">
                How to contribute
              </Link>
            </p>
          </CardContent>
        </Card>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">🚀</div>
              <CardTitle className="font-serif">Getting Started</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>
                  <Link href="/docs/quick-start" className="text-accent hover:text-accent/80 transition-colors">
                    Quick Start Guide
                  </Link>
                </li>
                <li>
                  <Link href="/docs/ask-modes" className="text-accent hover:text-accent/80 transition-colors">
                    Ask: General and Study
                  </Link>
                </li>
                <li>
                  <Link href="/docs/features-overview" className="text-accent hover:text-accent/80 transition-colors">
                    Features Overview
                  </Link>
                </li>
                <li>
                  <Link href="/docs/user-interface" className="text-accent hover:text-accent/80 transition-colors">
                    User Interface Tour
                  </Link>
                </li>
                <li>
                  <Link href="/docs/first-research" className="text-accent hover:text-accent/80 transition-colors">
                    Your First Research Project
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">🔬</div>
              <CardTitle className="font-serif">Research Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>
                  <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                    Exegesis Lab Guide
                  </Link>
                </li>
                <li>
                  <Link href="/docs/original-language-analysis" className="text-accent hover:text-accent/80 transition-colors">
                    Original Language Analysis
                  </Link>
                </li>
                <li>
                  <Link href="/docs/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                    Historical Timeline Usage
                  </Link>
                </li>
                <li>
                  <Link href="/docs/cross-reference" className="text-accent hover:text-accent/80 transition-colors">
                    Cross-Reference Mapping
                  </Link>
                </li>
                <li>
                  <Link href="/docs/exporting-research" className="text-accent hover:text-accent/80 transition-colors">
                    Exporting Research & Content
                  </Link>
                </li>
                <li>
                  <Link href="/docs/word-studies-semantic-analysis" className="text-accent hover:text-accent/80 transition-colors">
                    Word Studies & Semantic Analysis
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">📝</div>
              <CardTitle className="font-serif">Content Generation</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>
                  <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                    Sermon Generator Guide
                  </Link>
                </li>
                <li>
                  <Link href="/docs/blog-content" className="text-accent hover:text-accent/80 transition-colors">
                    Blog & Article Writing
                  </Link>
                </li>
                <li>
                  <Link href="/docs/podcast-scripts" className="text-accent hover:text-accent/80 transition-colors">
                    Podcast Script Creation
                  </Link>
                </li>
                <li>
                  <Link href="/docs/content-calendar" className="text-accent hover:text-accent/80 transition-colors">
                    Content Calendar Planning
                  </Link>
                </li>
                <li>
                  <Link href="/docs/research-methodology" className="text-accent hover:text-accent/80 transition-colors">
                    Research Methodology
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">👥</div>
              <CardTitle className="font-serif">AI Theologians</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>
                  <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                    Conversing with Augustine
                  </Link>
                </li>
                <li>
                  <Link href="/docs/calvin-luther" className="text-accent hover:text-accent/80 transition-colors">
                    Reformation Theologians
                  </Link>
                </li>
                <li>
                  <Link href="/docs/theological-debate" className="text-accent hover:text-accent/80 transition-colors">
                    Theological Debate Simulator (planned)
                  </Link>
                </li>
                <li>
                  <Link href="/docs/comparative-theology" className="text-accent hover:text-accent/80 transition-colors">
                    Comparative Theology Tools (planned)
                  </Link>
                </li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-serif text-foreground mb-4">Need Help?</h3>
            <p className="text-muted-foreground mb-6">
              Our community is here to support your theological research journey.
            </p>
            <Link
              href="/community"
              className="bg-primary text-primary-foreground px-8 py-3 rounded-lg font-semibold hover:bg-primary/90 transition-colors inline-block"
            >
              Join Community Forum
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

