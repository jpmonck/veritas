import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("research-methodology")

export default function ResearchMethodologyGuide() {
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
              Research Methodology: Scholarly Approach to Theological Study
            </h1>
            <Card className="bg-blue-500/10 border-blue-500/20">
              <CardContent className="p-6">
                <p className="text-blue-600 dark:text-blue-400">
                  <strong>Academic Foundation:</strong> Research methods and best practices | <strong>Perfect for:</strong>{" "}
                  Students, scholars, serious Bible students
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Academic Excellence in Theological Research
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              This guide outlines the scholarly methodologies underpinning Veritas ex omnia&apos;s research tools,
              helping you conduct rigorous, academically sound theological research. Whether you&apos;re writing a paper,
              preparing a sermon, or conducting personal study, these methods ensure your work meets the highest standards
              of theological scholarship.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Core Research Principles</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Scholarly Rigor</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Primary source engagement</li>
                      <li>Critical evaluation of sources</li>
                      <li>Recognition of interpretive frameworks</li>
                      <li>Honest engagement with diverse perspectives</li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Theological Integrity</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Respect for biblical authority</li>
                      <li>Engagement with church tradition</li>
                      <li>Recognition of theological diversity</li>
                      <li>Commitment to truth-seeking</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Research Methods</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Grammatical-Historical Method</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The foundation of biblical interpretation, focusing on understanding the author&apos;s intended meaning:
            </p>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-3">Key Components</h4>
                <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Textual Analysis:</strong> Establish the most reliable text through textual criticism
                  </li>
                  <li>
                    <strong>Grammatical Analysis:</strong> Understand syntax, morphology, and linguistic features
                  </li>
                  <li>
                    <strong>Historical Context:</strong> Reconstruct the original situation and audience
                  </li>
                  <li>
                    <strong>Literary Context:</strong> Interpret passages within their immediate and broader contexts
                  </li>
                  <li>
                    <strong>Theological Synthesis:</strong> Integrate findings into broader theological understanding
                  </li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Historical-Critical Method</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Examines the historical development and composition of biblical texts:
            </p>
            <Card>
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-3">Approaches</h4>
                <div className="space-y-3">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400">Source Criticism</h5>
                    <p className="text-sm text-muted-foreground">
                      Identifying and analyzing the sources behind biblical texts
                    </p>
                  </div>
                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400">Form Criticism</h5>
                    <p className="text-sm text-muted-foreground">
                      Analyzing the genres and forms of biblical literature
                    </p>
                  </div>
                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400">Redaction Criticism</h5>
                    <p className="text-sm text-muted-foreground">
                      Examining how editors shaped and organized source materials
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Best Practices</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Research Workflow</h4>
                <ol className="list-decimal pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Define your question:</strong> Clearly articulate what you&apos;re seeking to understand
                  </li>
                  <li>
                    <strong>Gather primary sources:</strong> Start with the biblical text and original language analysis
                  </li>
                  <li>
                    <strong>Consult secondary sources:</strong> Engage commentaries, scholarly articles, and historical
                    works
                  </li>
                  <li>
                    <strong>Analyze critically:</strong> Evaluate arguments, consider counterarguments, and assess evidence
                  </li>
                  <li>
                    <strong>Synthesize findings:</strong> Integrate insights into a coherent understanding
                  </li>
                  <li>
                    <strong>Document thoroughly:</strong> Cite sources properly and acknowledge limitations
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Master Theological Research Methods</h3>
              <p className="text-muted-foreground mb-4">
                Learn to conduct research with academic rigor while maintaining theological integrity and practical
                applicability.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link href="/research-guides/grammatical-historical">
                  <Button className="bg-primary text-primary-foreground">Study Research Methods</Button>
                </Link>
                <Link href="/docs/exegesis-lab">
                  <Button variant="outline">View Academic Standards</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Resources</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/research-guides/grammatical-historical" className="text-accent hover:text-accent/80 transition-colors">
                Grammatical-Historical Guide →
              </Link>
              <Link href="/docs/exegesis-lab" className="text-accent hover:text-accent/80 transition-colors">
                Exegesis Lab Guide →
              </Link>
              <Link href="/docs/original-language-analysis" className="text-accent hover:text-accent/80 transition-colors">
                Original Language Analysis →
              </Link>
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

