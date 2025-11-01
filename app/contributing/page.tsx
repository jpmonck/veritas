import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Github, Code, BookOpen, Users, Globe, Heart, Lightbulb } from "lucide-react"

const contributionAreas = [
  {
    area: "Content & Research",
    opportunities: [
      {
        role: "Theological Content Writer",
        commitment: "5-10 hours/month",
        skills: ["Biblical studies", "Writing", "Research"],
        description: "Create research guides, documentation, and educational content",
      },
      {
        role: "Original Language Expert",
        commitment: "Variable",
        skills: ["Greek/Hebrew", "Exegesis", "Teaching"],
        description: "Review and improve language analysis algorithms and content",
      },
      {
        role: "Historical Theology Specialist",
        commitment: "3-5 hours/month",
        skills: ["Church history", "Doctrinal development", "Research"],
        description: "Help expand historical timeline and theological accuracy",
      },
    ],
  },
  {
    area: "Technical Development",
    opportunities: [
      {
        role: "Open Source Developer",
        commitment: "Flexible",
        skills: ["JavaScript/TypeScript", "React", "API development"],
        description: "Contribute to platform features and open source components",
      },
      {
        role: "AI Training Specialist",
        commitment: "2-5 hours/week",
        skills: ["Theology", "Data annotation", "Quality assurance"],
        description: "Help train and improve AI models with theological accuracy",
      },
      {
        role: "UI/UX Designer",
        commitment: "3-8 hours/month",
        skills: ["Design", "User research", "Accessibility"],
        description: "Improve user experience and interface design",
      },
    ],
  },
  {
    area: "Community & Outreach",
    opportunities: [
      {
        role: "Community Moderator",
        commitment: "2-4 hours/week",
        skills: ["Communication", "Theology", "Conflict resolution"],
        description: "Help maintain healthy community discussions and guidelines",
      },
      {
        role: "Translation Team Member",
        commitment: "Variable",
        skills: ["Bilingual", "Theological terms", "Cultural adaptation"],
        description: "Translate platform and content into other languages",
      },
      {
        role: "Campus Ambassador",
        commitment: "1-3 hours/week",
        skills: ["Networking", "Presentation", "Theological education"],
        description: "Represent Veritas ex omnia at seminaries and universities",
      },
    ],
  },
]

export default function ContributingPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Contributing</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Join our mission to build tools that serve the global Church through rigorous scholarship and faithful
            practice
          </p>
        </header>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Why Contribute?</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="text-center p-6">
                <Globe className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Global Impact</h3>
                <p className="text-muted-foreground text-sm">Your work serves pastors, scholars, and students worldwide</p>
              </div>
              <div className="text-center p-6">
                <Users className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Community</h3>
                <p className="text-muted-foreground text-sm">Join a diverse team of theologians and developers</p>
              </div>
              <div className="text-center p-6">
                <Lightbulb className="w-12 h-12 text-accent mx-auto mb-4" />
                <h3 className="font-semibold text-foreground mb-2">Innovation</h3>
                <p className="text-muted-foreground text-sm">Shape the future of theological technology</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {contributionAreas.map((area) => (
          <section key={area.area} className="mb-16">
            <h2 className="text-3xl font-serif text-foreground mb-8 border-b border-border pb-2">
              {area.area}
            </h2>
            <div className="space-y-6">
              {area.opportunities.map((opportunity) => (
                <Card key={opportunity.role} className="hover:shadow-xl transition-shadow">
                  <CardContent className="p-8">
                    <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between">
                      <div className="flex-1">
                        <CardTitle className="text-2xl font-serif mb-3">{opportunity.role}</CardTitle>
                        <p className="text-muted-foreground mb-4">{opportunity.description}</p>
                        <div className="flex flex-wrap gap-2 mb-4">
                          {opportunity.skills.map((skill) => (
                            <span
                              key={skill}
                              className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        <div className="text-accent font-semibold">Time commitment: {opportunity.commitment}</div>
                      </div>
                      <div className="mt-4 lg:mt-0 lg:ml-6">
                        <Button className="bg-primary text-primary-foreground whitespace-nowrap">
                          Express Interest
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4">How to Get Started</h3>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="text-center">
                <div className="bg-card rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-accent font-bold text-xl border-2 border-accent">
                  1
                </div>
                <h4 className="font-semibold text-foreground mb-2">Explore</h4>
                <p className="text-muted-foreground text-sm">Review open opportunities and find your fit</p>
              </div>
              <div className="text-center">
                <div className="bg-card rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-accent font-bold text-xl border-2 border-accent">
                  2
                </div>
                <h4 className="font-semibold text-foreground mb-2">Apply</h4>
                <p className="text-muted-foreground text-sm">Submit your interest and background</p>
              </div>
              <div className="text-center">
                <div className="bg-card rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-accent font-bold text-xl border-2 border-accent">
                  3
                </div>
                <h4 className="font-semibold text-foreground mb-2">Onboard</h4>
                <p className="text-muted-foreground text-sm">Join orientation and training sessions</p>
              </div>
              <div className="text-center">
                <div className="bg-card rounded-full w-12 h-12 flex items-center justify-center mx-auto mb-3 text-accent font-bold text-xl border-2 border-accent">
                  4
                </div>
                <h4 className="font-semibold text-foreground mb-2">Contribute</h4>
                <p className="text-muted-foreground text-sm">Start making an impact with the team</p>
              </div>
            </div>
            <div className="text-center">
              <Button className="bg-primary text-primary-foreground">Join Our Contributor Community</Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
