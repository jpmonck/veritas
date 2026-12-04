import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Original Language Word Studies: From Beginner to Expert",
  description:
    "A seven-step word-study method: identify the word, establish its semantic range, read it in context, and avoid the common fallacies.",
  path: "/research-guides/word-studies",
  type: "article",
})

export default function WordStudiesGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/research-guides" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Research Guides
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">
              Original Language Word Studies: From Beginner to Expert
            </h1>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <p className="text-accent">
                  <strong>Time to complete:</strong> 60 minutes | <strong>Level:</strong> Advanced
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Why Word Studies Matter</h2>
            <p className="text-muted-foreground leading-relaxed">
              Words are the building blocks of meaning. In biblical studies, understanding the original languages
              unlocks nuances and depths that translations often cannot fully capture. A proper word study goes beyond
              simple definition to explore semantic range, contextual usage, and theological significance.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">The Word Study Method: 7 Steps</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Identify the Target Word</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Choose words that are:</p>
            <ul className="space-y-2 text-muted-foreground">
              <li>Theologically significant (e.g., δόξα, πίστις, χάρις)</li>
              <li>Repeated frequently in the passage or book</li>
              <li>Difficult to translate into a single English equivalent</li>
              <li>Central to the passage&apos;s argument</li>
            </ul>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 2: Examine Lexical Data</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Consult authoritative lexicons:</p>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Case Study: Λόγος (Logos) in John 1:1</h4>
                <p className="text-muted-foreground leading-relaxed mb-3">
                  <strong>BDAG Definition:</strong>
                </p>
                <ol className="list-decimal pl-6 space-y-1 text-muted-foreground">
                  <li>Word, statement, declaration</li>
                  <li>Reason, computation, account</li>
                  <li>The independent personified expression of God</li>
                </ol>
                <p className="text-muted-foreground mt-3">
                  <strong>Semantic Range:</strong> From simple &quot;word&quot; to complex philosophical concept of divine
                  reason
                </p>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 3: Analyze Usage Patterns</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">How is the word used throughout:</p>
            <ul className="space-y-2 text-muted-foreground">
              <li>The same book?</li>
              <li>The same author?</li>
              <li>The same testament?</li>
              <li>The entire Bible?</li>
            </ul>

            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Word</th>
                    <th className="border border-border p-2 text-left">Frequency in NT</th>
                    <th className="border border-border p-2 text-left">Key Usages</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">ἀγάπη (agapē)</td>
                    <td className="border border-border p-2">116x</td>
                    <td className="border border-border p-2">Divine love, Christian love, love feast</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">χάρις (charis)</td>
                    <td className="border border-border p-2">157x</td>
                    <td className="border border-border p-2">Grace, favor, gratitude, spiritual gift</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">πίστις (pistis)</td>
                    <td className="border border-border p-2">243x</td>
                    <td className="border border-border p-2">Faith, faithfulness, trust, belief</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 4: Study Word Group and Cognates</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Examine related words to understand semantic domains:
            </p>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">The Salvation Word Group (Greek)</h4>
                <ul className="space-y-2 text-muted-foreground">
                  <li>
                    <strong>σώζω (sōzō):</strong> to save, rescue, heal
                  </li>
                  <li>
                    <strong>σωτηρία (sōtēria):</strong> salvation, deliverance
                  </li>
                  <li>
                    <strong>σωτήρ (sōtēr):</strong> savior, deliverer
                  </li>
                  <li>
                    <strong>σωτήριος (sōtērios):</strong> saving, bringing salvation
                  </li>
                </ul>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 5: Examine Septuagint Usage</h3>
            <p className="text-muted-foreground leading-relaxed">
              The Greek translation of the Hebrew Bible (LXX) often informs New Testament word usage:
            </p>
            <p className="text-muted-foreground leading-relaxed mt-2">
              <strong>Example:</strong> The Greek word ἐκκλησία (church) translates the Hebrew קהל (qahal) in the LXX,
              connecting the NT concept of church with the OT concept of God&apos;s assembled people.
            </p>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 6: Consider Cultural and Historical Background</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Words carry cultural baggage:</p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Greek Philosophical Terms</h5>
                  <p className="text-sm text-muted-foreground">
                    Words like λόγος, ψυχή, and σοφία had rich philosophical meanings that informed their biblical usage.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Hebrew Cultic Terms</h5>
                  <p className="text-sm text-muted-foreground">
                    Terms like כָּבוֹד (glory), בְּרִית (covenant), and זֶבַח (sacrifice) carry OT worship connotations.
                  </p>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Step 7: Synthesize and Apply</h3>
            <p className="text-muted-foreground leading-relaxed">
              Bring together all your findings to understand the word&apos;s meaning in your specific passage.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Common Word Study Fallacies</h2>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <h4 className="text-destructive font-semibold mb-3">Avoid These Mistakes:</h4>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Etymological Fallacy:</strong> Assuming a word&apos;s meaning comes from its root components
                  </li>
                  <li>
                    <strong>Illegitimate Totality Transfer:</strong> Loading all possible meanings into one occurrence
                  </li>
                  <li>
                    <strong>Anachronistic Definition:</strong> Using later meanings to interpret earlier texts
                  </li>
                  <li>
                    <strong>Over-specification:</strong> Finding more precision than the author intended
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Tools and Resources</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-4">Digital Tools</h5>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>TLG (Thesaurus Linguae Graecae) - Comprehensive Greek literature</li>
                    <li>BibleWorks/Logos - Original language software</li>
                    <li>Perseus Digital Library - Greek texts and tools</li>
                    <li>Veritas ex omnia Word Study Module</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-4">Print Resources</h5>
                  <ul className="space-y-2 text-muted-foreground">
                    <li>TDNT (Theological Dictionary of the NT) - Advanced theological word studies</li>
                    <li>NIDOTTE (OT equivalent) - Comprehensive OT word studies</li>
                    <li>New International Dictionary of NT Theology</li>
                    <li>Exegetical Dictionary of the NT</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Practical Exercise: Study &quot;Δικαιοσύνη&quot; (Righteousness)
            </h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <p className="text-muted-foreground mb-4">Using Romans 3:21-26 as your primary text:</p>
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Look up δικαιοσύνη in BDAG and LSJ</li>
                  <li>Trace its usage through Romans (especially chapters 1-4)</li>
                  <li>Examine its Hebrew equivalent (צדק) in the OT</li>
                  <li>Study the word group: δίκαιος, δικαιόω, δικαίωμα, δικαίωσις</li>
                  <li>Consider the Jewish and Greco-Roman background of the concept</li>
                  <li>Synthesize: What does &quot;righteousness of God&quot; mean in Romans 3:21-22?</li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Interactive Word Study Tool</h3>
              <p className="text-muted-foreground mb-4">
                Use Veritas ex omnia&apos;s advanced word study features to accelerate your research:
              </p>
              <ul className="list-disc pl-6 space-y-2 text-muted-foreground mb-4">
                <li>Automated semantic domain analysis</li>
                <li>Cross-reference mapping by word usage</li>
                <li>Historical usage timeline visualization</li>
                <li>Theological concept connection mapping</li>
              </ul>
              <SearchControl category="research" tab="results">
                <Button type="submit" className="bg-primary text-primary-foreground">Launch Word Study Tool</Button>
              </SearchControl>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  )
}

