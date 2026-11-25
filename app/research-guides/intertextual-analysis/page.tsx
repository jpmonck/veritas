import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Intertextual Analysis: Tracing Biblical Conversations",
  description:
    "How later biblical texts quote, echo, and transform earlier ones, with a five-step method for tracing an intertextual relationship.",
  path: "/research-guides/intertextual-analysis",
  type: "article",
})

export default function IntertextualAnalysisGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link
          href="/research-guides"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Research Guides
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">
              Intertextual Analysis: Tracing Biblical Conversations
            </h1>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <p className="text-purple-600 dark:text-purple-400">
                  <strong>Time to complete:</strong> 40 minutes | <strong>Level:</strong> Intermediate |{" "}
                  <strong>Focus:</strong> OT/NT connections
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Introduction: The Bible in Conversation with Itself
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Intertextual analysis examines how biblical texts reference, echo, and transform earlier biblical texts.
              The New Testament writers were immersed in the Hebrew Scriptures and constantly engaged in what Richard
              Hays calls &quot;echoes of Scripture&quot; - subtle but significant connections that enrich theological
              meaning.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Types of Intertextual Relationships</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Direct Quotation</h4>
                  <p className="text-sm text-muted-foreground">
                    Formal citations with introductory formulas like &quot;it is written&quot; or &quot;as the Scripture
                    says.&quot;
                  </p>
                  <div className="bg-muted p-3 rounded mt-2">
                    <p className="text-xs font-serif">Romans 3:10-18 strings together multiple OT quotes</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Allusion</h4>
                  <p className="text-sm text-muted-foreground">
                    Subtle references that assume reader familiarity with the source text.
                  </p>
                  <div className="bg-muted p-3 rounded mt-2">
                    <p className="text-xs font-serif">John 1:14 alludes to Exodus 40:34-35 without direct citation</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Echo</h4>
                  <p className="text-sm text-muted-foreground">
                    Faint verbal parallels that evoke broader themes or patterns.
                  </p>
                  <div className="bg-muted p-3 rounded mt-2">
                    <p className="text-xs font-serif">Revelation&apos;s dragon echoes Leviathan from Job and Psalms</p>
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">Typology</h4>
                  <p className="text-sm text-muted-foreground">
                    Historical patterns where OT persons/events prefigure NT realities.
                  </p>
                  <div className="bg-muted p-3 rounded mt-2">
                    <p className="text-xs font-serif">Adam as type of Christ (Romans 5:14)</p>
                  </div>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Methodology: 5-Step Intertextual Analysis
            </h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Identify Potential Connections</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Look for verbal parallels, thematic links, and conceptual similarities:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <strong>Verbal parallels:</strong> Shared vocabulary, phrases, or syntax
              </li>
              <li>
                <strong>Thematic links:</strong> Similar subjects, motifs, or patterns
              </li>
              <li>
                <strong>Conceptual similarities:</strong> Shared ideas or theological concepts
              </li>
            </ul>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Case Study: Matthew&apos;s Use of Hosea</h4>
                <p className="text-muted-foreground mb-2">
                  <strong>Matthew 2:15:</strong> &quot;Out of Egypt I called my son&quot;
                </p>
                <p className="text-muted-foreground mb-2">
                  <strong>Hosea 11:1:</strong> &quot;When Israel was a child, I loved him, and out of Egypt I called my
                  son&quot;
                </p>
                <p className="text-muted-foreground">
                  <strong>Analysis:</strong> Matthew takes Hosea&apos;s historical reference to Exodus and applies it
                  typologically to Jesus, showing Jesus as the true Israel.
                </p>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 2: Examine the Original Context</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understand the source text in its original setting:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>What did this text mean in its original context?</li>
              <li>How was it understood in Second Temple Judaism?</li>
              <li>What interpretive traditions existed around this text?</li>
            </ul>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 3: Analyze the New Context</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              How is the text being used in its new setting?
            </p>
            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Use Type</th>
                    <th className="border border-border p-2 text-left">Description</th>
                    <th className="border border-border p-2 text-left">Example</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">Continuity</td>
                    <td className="border border-border p-2">Maintains original meaning</td>
                    <td className="border border-border p-2">Ethical commands from Torah</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Transformation</td>
                    <td className="border border-border p-2">Gives new meaning</td>
                    <td className="border border-border p-2">Hosea 11:1 in Matthew 2:15</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Fulfillment</td>
                    <td className="border border-border p-2">Sees completion in Christ</td>
                    <td className="border border-border p-2">Messianic prophecies</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 4: Consider the Hermeneutical Move</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              What interpretive method is the biblical author using?
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Common NT Hermeneutical Approaches</h4>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Pesher interpretation:</strong> &quot;This is that&quot; fulfillment (Acts 2:16)
                  </li>
                  <li>
                    <strong>Midrashic techniques:</strong> Word associations and textual linkages
                  </li>
                  <li>
                    <strong>Typological reading:</strong> Patterns that find fulfillment in Christ
                  </li>
                  <li>
                    <strong>Actualization:</strong> Applying past texts to present situations
                  </li>
                </ul>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 5: Synthesize Theological Significance</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              What does this intertextual connection reveal about:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>God&apos;s unified redemptive plan?</li>
              <li>Christological understanding?</li>
              <li>Continuity and discontinuity between testaments?</li>
              <li>The nature of biblical inspiration?</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Case Study: Isaiah in Romans</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Romans 10:16-21 - Paul&apos;s Use of Isaiah</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Isaiah 53:1 in Romans 10:16</h5>
                      <p className="text-sm text-muted-foreground">
                        &quot;Lord, who has believed our message?&quot; Paul uses Isaiah&apos;s lament about Israel&apos;s
                        unbelief to explain Jewish rejection of the gospel.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Isaiah 65:1-2 in Romans 10:20-21</h5>
                      <p className="text-sm text-muted-foreground">
                        Paul reverses the order of Isaiah&apos;s verses to show God&apos;s grace to Gentiles and
                        Israel&apos;s stubbornness.
                      </p>
                    </CardContent>
                  </Card>
                </div>
                <p className="mt-4 text-accent">
                  <strong>Theological Insight:</strong> Paul demonstrates that Jewish rejection of Jesus fulfills
                  Scripture, while Gentile inclusion reveals God&apos;s surprising mercy.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Tools for Intertextual Research</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Digital Tools</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>Veritas ex omnia Cross-Reference Mapper</li>
                    <li>Bible software with intertextual databases</li>
                    <li>TLG and other ancient literature databases</li>
                    <li>Septuagint comparison tools</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Print Resources</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>Hays, <em>Echoes of Scripture in the Letters of Paul</em></li>
                    <li>Beale & Carson, <em>Commentary on the NT Use of the OT</em></li>
                    <li>Instone-Brewer, <em>Techniques and Assumptions in Jewish Exegesis</em></li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Common Pitfalls to Avoid</h2>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Over-reading connections:</strong> Finding meaning in coincidental verbal parallels
                  </li>
                  <li>
                    <strong>Ignoring context:</strong> Not considering the original meaning of source texts
                  </li>
                  <li>
                    <strong>Modern assumptions:</strong> Projecting contemporary interpretive methods onto ancient authors
                  </li>
                  <li>
                    <strong>Isolating references:</strong> Failing to see patterns of usage across a book or author
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Practice Intertextual Analysis</h3>
              <p className="text-muted-foreground mb-4">
                Use Veritas ex omnia&apos;s intertextual tools to trace how the book of Hebrews uses the Old Testament.
                Start with Hebrews 1:5-14 and identify the multiple Old Testament citations and their significance.
              </p>
              <SearchControl category="research" tab="crossrefs" q="Hebrews 1:5-14">
                <Button type="submit" className="bg-primary text-primary-foreground">Launch Intertextual Analysis Tool</Button>
              </SearchControl>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  )
}

