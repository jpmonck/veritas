import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "For Pastors — Veritas ex omnia",
  description:
    "Sermon preparation, content planning, and congregational care tools for pastors, each with the time it is expected to give back.",
  path: "/for-pastors",
})

const pastorTools = [
  {
    category: "Sermon Preparation",
    tools: [
      {
        name: "Sermon Generator",
        description: "Create full sermons in 15-60 minute formats",
        timeSaved: "5-10 hours/week",
      },
      {
        name: "Illustration Database",
        description: "Find perfect stories and analogies for your messages",
        timeSaved: "2-3 hours/week",
      },
      {
        name: "Exegetical Research",
        description: "Deep original language analysis made accessible",
        timeSaved: "3-4 hours/week",
      },
    ],
  },
  {
    category: "Ministry Management",
    tools: [
      {
        name: "Content Calendar",
        description: "Plan sermons, blogs, and social media in one place",
        timeSaved: "2 hours/week",
      },
      {
        name: "Small Group Resources",
        description: "Generate study guides and discussion questions",
        timeSaved: "1-2 hours/week",
      },
      {
        name: "Crisis Response",
        description: "Quickly create pastoral messages for difficult times",
        timeSaved: "Emergency tool",
      },
    ],
  },
  {
    category: "Congregation Care",
    tools: [
      {
        name: "Devotional Generator",
        description: "Create daily devotionals for your church",
        timeSaved: "1 hour/day",
      },
      {
        name: "Prayer Guide Creator",
        description: "Generate prayer focuses and guides",
        timeSaved: "30 minutes/day",
      },
      {
        name: "Pastoral Counseling",
        description: "Biblical perspectives on common issues",
        timeSaved: "Preparation time",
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
            Tools designed to save time and enhance your ministry while maintaining theological depth
          </p>
        </header>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Reclaim Your Time for Ministry</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              <div className="p-6">
                <div className="text-3xl text-accent mb-2 font-serif">10-15</div>
                <div className="text-muted-foreground font-semibold">Hours Saved Weekly</div>
              </div>
              <div className="p-6">
                <div className="text-3xl text-accent mb-2 font-serif">40-60</div>
                <div className="text-muted-foreground font-semibold">Hours Monthly for Pastoral Care</div>
              </div>
              <div className="p-6">
                <div className="text-3xl text-accent mb-2 font-serif">100%</div>
                <div className="text-muted-foreground font-semibold">Theological Accuracy Maintained</div>
              </div>
            </div>
          </CardContent>
        </Card>

        {pastorTools.map((category) => (
          <section key={category.category} className="mb-12">
            <h2 className="text-2xl font-serif text-foreground mb-6">{category.category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.tools.map((tool) => (
                <Card key={tool.name} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <CardTitle className="text-xl font-serif">{tool.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 text-sm">{tool.description}</p>
                    <div className="flex justify-between items-center">
                      <span className="text-accent text-sm font-semibold">Saves {tool.timeSaved}</span>
                      <Button size="sm" className="bg-primary text-primary-foreground">
                        Try Now
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4 text-center">Pastor Testimonials</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground italic mb-4">
                    &quot;This platform cut my sermon prep time in half while actually improving the depth of my
                    exegesis.&quot;
                  </p>
                  <p className="text-foreground font-semibold">- Pastor Mark Johnson</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground italic mb-4">
                    &quot;Finally, a tool that helps me create meaningful content for my congregation without
                    sacrificing theological integrity.&quot;
                  </p>
                  <p className="text-foreground font-semibold">- Rev. Sarah Williams</p>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
