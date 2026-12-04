import type { Metadata } from "next"
import Link from "next/link"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Blog — Veritas ex omnia",
  description:
    "Essays on reading Scripture in its original languages and on the limits and accountability of machine assistance in theological research.",
  path: "/blog",
})

const POSTS = [
  {
    href: "/blog/why-original-languages",
    title: "Why Original Languages Matter: Beyond Translation Limitations",
    date: "2025-11-01",
    dateLabel: "November 1, 2025",
    summary:
      "What translation filters out, using John 21:15–17 as the case study, and what a reader gains from the Greek and Hebrew behind the English.",
  },
  {
    href: "/blog/ai-theological-integrity",
    title: "AI and Theological Integrity: Can Machines Understand Divine Truth?",
    date: "2025-11-01",
    dateLabel: "November 1, 2025",
    summary:
      "Where AI genuinely helps theological research, where it cannot, and what accountability has to look like if it is used as a tool rather than trusted as an authority.",
  },
] as const

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto max-w-3xl px-4">
        <header className="mb-12">
          <h1 className="mb-4 font-serif text-4xl text-foreground">Blog</h1>
          <p className="text-lg text-muted-foreground">
            Essays on the original languages and on the honest use of tools in
            theological research.
          </p>
        </header>

        <div className="space-y-6">
          {POSTS.map((post) => (
            <Card key={post.href} className="transition-shadow hover:shadow-lg">
              <CardHeader>
                <p className="text-sm text-muted-foreground">
                  <time dateTime={post.date}>{post.dateLabel}</time>
                </p>
                <CardTitle className="font-serif text-2xl">
                  <Link href={post.href} className="hover:text-accent">
                    {post.title}
                  </Link>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground">{post.summary}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
