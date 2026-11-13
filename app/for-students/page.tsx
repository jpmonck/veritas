import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "For Students — Veritas ex omnia",
  description:
    "Academic and spiritual-formation tools for seminary and Bible college students: research papers, original-language tutoring, exam prep, and study planning.",
  path: "/for-students",
})

const studentResources = [
  {
    category: "Academic Success",
    resources: [
      {
        name: "Research Paper Assistant",
        description: "From topic selection to final draft with proper citation",
        icon: "📝",
        benefit: "Better grades with less stress",
      },
      {
        name: "Original Language Tutor",
        description: "Learn Greek, Hebrew, Aramaic, and Latin",
        icon: "🏛️",
        benefit: "Master difficult languages faster",
      },
      {
        name: "Theology Exam Prep",
        description: "Generate practice questions and study guides",
        icon: "🎯",
        benefit: "Confident exam performance",
      },
    ],
  },
  {
    category: "Study Tools",
    resources: [
      {
        name: "Concept Mapper",
        description: "Visualize theological concepts and relationships",
        icon: "🕸️",
        benefit: "Understand complex systems",
      },
      {
        name: "Flashcard Generator",
        description: "Create study cards from your research topics",
        icon: "📇",
        benefit: "Efficient memorization",
      },
      {
        name: "Group Study Planner",
        description: "Organize and lead effective study sessions",
        icon: "👥",
        benefit: "Better collaborative learning",
      },
    ],
  },
  {
    category: "Spiritual Growth",
    resources: [
      {
        name: "Personal Devotional Planner",
        description: "Custom daily reading and reflection plans",
        icon: "📖",
        benefit: "Consistent spiritual discipline",
      },
      {
        name: "Ministry Skill Builder",
        description: "Develop preaching and teaching abilities",
        icon: "✝️",
        benefit: "Practical ministry preparation",
      },
      {
        name: "Vocational Discernment",
        description: "Explore calling and ministry directions",
        icon: "🎓",
        benefit: "Clarity for future ministry",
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

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Student Success Package</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center mb-6">
              <div className="p-4">
                <div className="text-2xl text-accent mb-2 font-serif">Free</div>
                <div className="text-muted-foreground text-sm">For Verified Students</div>
              </div>
              <div className="p-4">
                <div className="text-2xl text-accent mb-2 font-serif">All Features</div>
                <div className="text-muted-foreground text-sm">Full Platform Access</div>
              </div>
              <div className="p-4">
                <div className="text-2xl text-accent mb-2 font-serif">Priority Support</div>
                <div className="text-muted-foreground text-sm">Academic Assistance</div>
              </div>
              <div className="p-4">
                <div className="text-2xl text-accent mb-2 font-serif">Mentorship</div>
                <div className="text-muted-foreground text-sm">Faculty Connections</div>
              </div>
            </div>
            <div className="text-center">
              <Button className="bg-primary text-primary-foreground">Apply for Student Access</Button>
            </div>
          </CardContent>
        </Card>

        {studentResources.map((category) => (
          <section key={category.category} className="mb-12">
            <h2 className="text-2xl font-serif text-foreground mb-6">{category.category}</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.resources.map((resource) => (
                <Card key={resource.name} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="text-3xl mb-4">{resource.icon}</div>
                    <CardTitle className="text-xl font-serif">{resource.name}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-muted-foreground mb-4 text-sm">{resource.description}</p>
                    <div className="bg-muted p-3 rounded-lg">
                      <p className="text-accent text-sm font-semibold">{resource.benefit}</p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4">Student Spotlight</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground mb-4">
                    &quot;Using Veritas ex omnia helped me write my best seminary paper yet. The research tools saved
                    me countless hours in the library.&quot;
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-muted rounded-full mr-4 flex items-center justify-center font-semibold text-foreground">
                      JM
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Joshua Miller</p>
                      <p className="text-muted-foreground text-sm">MDiv Student, Divinity University</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <p className="text-muted-foreground mb-4">
                    &quot;The original language tools made learning Greek actually enjoyable. I went from struggling to
                    confident in one semester.&quot;
                  </p>
                  <div className="flex items-center">
                    <div className="w-12 h-12 bg-muted rounded-full mr-4 flex items-center justify-center font-semibold text-foreground">
                      RC
                    </div>
                    <div>
                      <p className="font-semibold text-foreground">Rebecca Chen</p>
                      <p className="text-muted-foreground text-sm">Theology Major, Global Seminary</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
