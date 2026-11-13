import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "API Access — Veritas ex omnia",
  description:
    "Get an API key and see the endpoints: sermon and devotional generation, exegesis and research, and conversations with historical theologians.",
  path: "/api-access",
})

const endpoints = [
  {
    category: "Content Generation",
    endpoints: [
      {
        method: "POST",
        path: "/api/sermon/generate",
        description: "Generate sermons of various lengths and styles",
      },
      {
        method: "POST",
        path: "/api/devotional/generate",
        description: "Create daily devotionals and study guides",
      },
      {
        method: "POST",
        path: "/api/content/blog",
        description: "Generate blog posts and articles",
      },
    ],
  },
  {
    category: "Research & Analysis",
    endpoints: [
      {
        method: "GET",
        path: "/api/research/exegesis",
        description: "Deep exegetical analysis with original languages",
      },
      {
        method: "GET",
        path: "/api/research/crossrefs",
        description: "Cross-reference mapping and visualization",
      },
      {
        method: "GET",
        path: "/api/research/historical",
        description: "Historical theology timeline data",
      },
    ],
  },
  {
    category: "Theologian AI",
    endpoints: [
      {
        method: "POST",
        path: "/api/theologian/augustine",
        description: "Chat with Augustine AI theologian",
      },
      {
        method: "POST",
        path: "/api/theologian/calvin",
        description: "Consult with John Calvin AI",
      },
      {
        method: "POST",
        path: "/api/theologian/luther",
        description: "Discuss with Martin Luther AI",
      },
    ],
  },
]

export default function APIAccessPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">API Access</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Integrate Veritas ex omnia&apos;s powerful theological tools into your applications
          </p>
        </header>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif">Getting Started with Our API</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="text-center p-6 bg-muted rounded-lg">
                <div className="text-3xl mb-4">1</div>
                <h3 className="font-semibold text-foreground mb-2">Get API Key</h3>
                <p className="text-muted-foreground text-sm">Register for free API access with rate limits</p>
              </div>
              <div className="text-center p-6 bg-muted rounded-lg">
                <div className="text-3xl mb-4">2</div>
                <h3 className="font-semibold text-foreground mb-2">Review Documentation</h3>
                <p className="text-muted-foreground text-sm">Study our comprehensive API reference</p>
              </div>
              <div className="text-center p-6 bg-muted rounded-lg">
                <div className="text-3xl mb-4">3</div>
                <h3 className="font-semibold text-foreground mb-2">Start Building</h3>
                <p className="text-muted-foreground text-sm">Integrate theological AI into your apps</p>
              </div>
            </div>
            <div className="text-center">
              <Button className="bg-primary text-primary-foreground">
                Get API Key
              </Button>
            </div>
          </CardContent>
        </Card>

        {endpoints.map((category) => (
          <section key={category.category} className="mb-12">
            <h2 className="text-2xl font-serif text-foreground mb-6">{category.category}</h2>
            <Card>
              <CardContent className="p-0">
                {category.endpoints.map((endpoint) => (
                  <div
                    key={endpoint.path}
                    className="flex items-center justify-between p-6 border-b border-border last:border-b-0 hover:bg-muted/50 transition-colors"
                  >
                    <div className="flex items-center gap-4">
                      <span
                        className={`inline-block px-3 py-1 rounded-full text-sm font-mono ${
                          endpoint.method === "GET"
                            ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                            : "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                        }`}
                      >
                        {endpoint.method}
                      </span>
                      <code className="font-mono text-foreground">{endpoint.path}</code>
                    </div>
                    <div className="text-muted-foreground flex-1 ml-8">{endpoint.description}</div>
                    <Link href="/api-access/details">
                      <Button variant="ghost" size="sm" className="text-accent hover:text-accent/80">
                        View Docs
                      </Button>
                    </Link>
                  </div>
                ))}
              </CardContent>
            </Card>
          </section>
        ))}

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4">API Use Cases</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-card p-6 rounded-lg border border-border">
                <h4 className="font-semibold text-foreground mb-2">Church Management Systems</h4>
                <p className="text-muted-foreground text-sm">
                  Integrate sermon preparation and devotional tools directly into your church software.
                </p>
              </div>
              <div className="bg-card p-6 rounded-lg border border-border">
                <h4 className="font-semibold text-foreground mb-2">Educational Platforms</h4>
                <p className="text-muted-foreground text-sm">
                  Enhance seminary courses and Bible college curriculum with AI-powered research tools.
                </p>
              </div>
              <div className="bg-card p-6 rounded-lg border border-border">
                <h4 className="font-semibold text-foreground mb-2">Mobile Applications</h4>
                <p className="text-muted-foreground text-sm">
                  Build custom Bible study apps with advanced theological analysis capabilities.
                </p>
              </div>
              <div className="bg-card p-6 rounded-lg border border-border">
                <h4 className="font-semibold text-foreground mb-2">Research Institutions</h4>
                <p className="text-muted-foreground text-sm">
                  Accelerate academic research with automated exegesis and historical analysis.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

