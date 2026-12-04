import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { ToolLink } from "@/components/tool-link"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "For Students — Veritas ex omnia",
  description:
    "Academic and spiritual-formation tools for seminary and Bible college students: academic writing support, original-language courses, word studies, and devotionals.",
  path: "/for-students",
})

interface StudentResource {
  name: string
  description: string
  icon: string
  /**
   * The surface the resource opens. `/create` is one indexable page, so its tab
   * is state carried in `tab` and applied at activation time, never written
   * into the href (a `/create?tab=…` anchor is a crawlable duplicate of
   * `/create`).
   */
  href: string
  tab?: string
}

const studentResources: Array<{ category: string; resources: StudentResource[] }> = [
  {
    category: "Academic Success",
    resources: [
      {
        name: "Academic Tools",
        description: "Abstracts, proposals, and footnotes for research writing",
        icon: "📝",
        href: "/create",
        tab: "academic",
      },
      {
        name: "Original Language Courses",
        description: "Work through Greek, Hebrew, Aramaic, and Latin",
        icon: "🏛️",
        href: "/education",
      },
    ],
  },
  {
    category: "Study Tools",
    resources: [
      {
        name: "Word Studies",
        description: "Trace a biblical word through its occurrences and lexicon entries",
        icon: "🔎",
        href: "/word-study",
      },
      {
        name: "Passage Research",
        description: "Search the corpus by reference, word, or theme",
        icon: "📚",
        href: "/search",
      },
    ],
  },
  {
    category: "Spiritual Growth",
    resources: [
      {
        name: "Devotional Generator",
        description: "Custom daily reading and reflection plans",
        icon: "📖",
        href: "/create",
        tab: "devotional",
      },
      {
        name: "Read the Library",
        description: "Public-domain patristic, medieval, Reformation, and modern theology",
        icon: "✝️",
        href: "/scholar",
      },
    ],
  },
]

export default function ForStudentsPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">For Students</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Academic tools and spiritual formation resources for seminary and Bible college students
          </p>
        </header>

        {studentResources.map((category) => (
          <section key={category.category} className="mb-12">
            <h2 className="text-2xl font-serif text-foreground mb-6">{category.category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {category.resources.map((resource) => (
                <Card key={resource.name} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="text-3xl mb-4">{resource.icon}</div>
                    <CardTitle className="text-xl font-serif">{resource.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 text-sm">{resource.description}</p>
                    {resource.tab ? (
                      <ToolLink href={resource.href} tab={resource.tab}>
                        Open
                      </ToolLink>
                    ) : (
                      <Button size="sm" className="bg-primary text-primary-foreground" asChild>
                        <Link href={resource.href}>Open</Link>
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
