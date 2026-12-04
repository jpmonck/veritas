import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ToolLink } from "@/components/tool-link"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "For Pastors — Veritas ex omnia",
  description:
    "Sermon preparation, content planning, and congregational care tools for pastors, each linked to the tool that exists.",
  path: "/for-pastors",
})

interface PastorTool {
  name: string
  description: string
  /**
   * The surface the tool opens. `/create` is one indexable page, so its tab is
   * state carried in `tab` and applied at activation time, never written into
   * the href (a `/create?tab=…` anchor is a crawlable duplicate of `/create`).
   */
  href: string
  tab?: string
}

const pastorTools: Array<{ category: string; tools: PastorTool[] }> = [
  {
    category: "Sermon Preparation",
    tools: [
      {
        name: "Sermon Generator",
        description: "Create full sermons in 15-60 minute formats",
        href: "/create",
        tab: "sermon",
      },
      {
        name: "Exegetical Research",
        description: "Deep original language analysis made accessible",
        href: "/word-study",
      },
    ],
  },
  {
    category: "Ministry Management",
    tools: [
      {
        name: "Content Calendar",
        description: "Plan sermons, blogs, and social media in one place",
        href: "/create",
        tab: "calendar",
      },
      {
        name: "Newsletter Builder",
        description: "Keep your congregation updated",
        href: "/create",
        tab: "newsletter",
      },
    ],
  },
  {
    category: "Congregation Care",
    tools: [
      {
        name: "Devotional Generator",
        description: "Create daily devotionals for your church",
        href: "/create",
        tab: "devotional",
      },
      {
        name: "Crisis Response",
        description: "Create pastoral messages for difficult times",
        href: "/create",
        tab: "crisis",
      },
    ],
  },
]

export default function ForPastorsPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">For Pastors</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Tools for sermon preparation, ministry planning and congregational care, grounded in the biblical text
          </p>
        </header>

        {pastorTools.map((category) => (
          <section key={category.category} className="mb-12">
            <h2 className="text-2xl font-serif text-foreground mb-6">{category.category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {category.tools.map((tool) => (
                <Card key={tool.name} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-xl font-serif">{tool.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 text-sm">{tool.description}</p>
                    {tool.tab ? (
                      <ToolLink href={tool.href} tab={tool.tab}>
                        Try Now
                      </ToolLink>
                    ) : (
                      <Button size="sm" className="bg-primary text-primary-foreground" asChild>
                        <Link href={tool.href}>Try Now</Link>
                      </Button>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  )
}
