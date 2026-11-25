import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("content-calendar")

export default function ContentCalendarPlanningGuide() {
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
              Content Calendar Planning: Strategic Content for Ministry Impact
            </h1>
            <Card className="bg-green-500/10 border-green-500/20">
              <CardContent className="p-6">
                <p className="text-green-600 dark:text-green-400">
                  <strong>Strategic Planning:</strong> Content scheduling and strategy | <strong>Perfect for:</strong>{" "}
                  Ministry leaders, content creators, church communicators
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Plan Your Ministry Content Strategically</h2>
            <p className="text-muted-foreground leading-relaxed">
              Create a comprehensive content strategy that aligns with your church calendar, sermon series, and ministry
              goals. The Content Calendar tools help you plan, schedule, and execute a cohesive content strategy across
              all your platforms.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Benefits of Strategic Content Planning</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Efficiency</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Reduce last-minute content creation</li>
                      <li>Batch similar content types</li>
                      <li>Reuse and repurpose materials</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Consistency</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Maintain consistent messaging</li>
                      <li>Align content with sermon themes</li>
                      <li>Coordinate across platforms</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Set Your Content Goals</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Define your ministry objectives</li>
                  <li>Identify your target audiences</li>
                  <li>Determine content platforms (sermons, blog, social media, email)</li>
                  <li>Set frequency goals for each content type</li>
                  <li>Align with church calendar and sermon series</li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 2: Plan Your Calendar</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Use the calendar interface to schedule content across platforms:
            </p>

            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Calendar Features</h4>
                <div className="space-y-4">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Monthly/Weekly Views</h5>
                    <p className="text-sm text-muted-foreground">
                      Switch between monthly and weekly views to plan at different levels of detail.
                    </p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Platform Integration</h5>
                    <p className="text-sm text-muted-foreground">
                      See all content types (sermons, blogs, social posts, emails) in one unified view.
                    </p>
                  </div>
                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Series Planning</h5>
                    <p className="text-sm text-muted-foreground">
                      Plan multi-week sermon series with supporting content across all platforms.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Content Strategy Tips</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Best Practices</h4>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Start with sermons:</strong> Let your sermon series drive other content themes
                  </li>
                  <li>
                    <strong>Repurpose effectively:</strong> Transform sermons into blog posts, social media content, and
                    devotionals
                  </li>
                  <li>
                    <strong>Plan ahead:</strong> Build 4-6 weeks of content in advance
                  </li>
                  <li>
                    <strong>Stay flexible:</strong> Leave room for timely topics and current events
                  </li>
                  <li>
                    <strong>Track engagement:</strong> Monitor what content resonates with your audience
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Build Your Content Strategy</h3>
              <p className="text-muted-foreground mb-4">
                Create a year-round content plan that supports your ministry goals and engages your community.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="content" tab="calendar">
                  <Button type="submit" className="bg-primary text-primary-foreground">Start Planning</Button>
                </SearchControl>
                <Button variant="outline">View Templates</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/sermon-generator-guide" className="text-accent hover:text-accent/80 transition-colors">
                Sermon Generator Guide →
              </Link>
              <SearchControl category="content" tab="blog">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Blog & Article Writing →
                </button>
              </SearchControl>
              <SearchControl category="content" tab="email">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  Email Series Generator →
                </button>
              </SearchControl>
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

