import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "For Scholars — Veritas ex omnia",
  description:
    "Research acceleration, methodological tools, and collaboration support for academic theologians and biblical scholars.",
  path: "/for-scholars",
})

export default function ForScholarsPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">For Scholars</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Advanced research tools for academic theologians, biblical scholars, and researchers
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">📚</div>
              <CardTitle className="font-serif">Research Acceleration</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>Automated literature review assistance</li>
                <li>Citation and bibliography generation</li>
                <li>Peer review preparation tools</li>
                <li>Conference paper formatting</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">🔬</div>
              <CardTitle className="font-serif">Methodological Tools</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>Advanced statistical analysis of biblical texts</li>
                <li>Textual variant comparison algorithms</li>
                <li>Historical-critical method assistance</li>
                <li>Source criticism automation</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">👥</div>
              <CardTitle className="font-serif">Collaboration</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>Research team coordination tools</li>
                <li>Co-author manuscript management</li>
                <li>Peer networking with specialists</li>
                <li>Grant collaboration matching</li>
              </ul>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="text-4xl mb-4">🎓</div>
              <CardTitle className="font-serif">Publication Support</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-muted-foreground">
                <li>Journal submission formatting</li>
                <li>Abstract and proposal generation</li>
                <li>Peer review response assistant</li>
                <li>Publication impact tracking</li>
              </ul>
            </CardContent>
          </Card>
        </div>

        <Card className="bg-accent/10 border-accent/20">
          <CardContent className="p-8 text-center">
            <h3 className="text-2xl font-serif text-foreground mb-4">Academic Partnerships</h3>
            <p className="text-muted-foreground mb-6">
              We partner with theological institutions to enhance research capabilities and curriculum development.
            </p>
            <Button className="bg-primary text-primary-foreground">Inquire About Partnerships</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

