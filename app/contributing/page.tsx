import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { BookOpen, Github, Heart } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Contributing — Veritas ex omnia",
  description:
    "How to contribute to Veritas: code, data, and the open-source terms the project is released under.",
  path: "/contributing",
})

const ways = [
  {
    title: "Use it",
    icon: Heart,
    text: "Read Scripture with it, and offer it to your church. You do not need permission.",
  },
  {
    title: "Run it",
    icon: BookOpen,
    text: "Clone the repository, add your own keys, and host a copy for the people you serve.",
  },
  {
    title: "Change it",
    icon: Github,
    text: "Fix what is wrong, or add what your community needs, and open a pull request.",
  },
]

export default function ContributingPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Contributing</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Veritas is open source, for the glory of God. Anyone may use it to serve his kingdom.
          </p>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
          {ways.map((way) => (
            <Card key={way.title}>
              <CardHeader>
                <way.icon className="w-8 h-8 text-accent mb-2" />
                <CardTitle className="font-serif text-xl">{way.title}</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground text-sm">{way.text}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card className="mb-12">
          <CardHeader>
            <CardTitle className="font-serif text-2xl">The license</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <p>
              The code is MIT. You may use it, change it, and share it, including in a church or a school, without
              asking first.
            </p>
            <p>
              English translations loaded from a publisher, including the ESV, stay under that publisher&apos;s
              copyright. An API key displays the text in your install. It does not let you republish the text. The same
              is true of lexicons that are still under copyright. Public-domain sources, including the Clementine
              Vulgate, may be included.
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="font-serif text-2xl">Offer a change</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-muted-foreground">
            <ol className="list-decimal pl-5 space-y-2">
              <li>Fork the repository and clone your fork.</li>
              <li>Make the change on a branch.</li>
              <li>Open a pull request and say what it is for.</li>
            </ol>
            <p>Do not commit secrets, or copyrighted Bible text and lexicons.</p>
            <Button asChild>
              <a href="https://github.com/jpmonck/veritas">View the source</a>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
