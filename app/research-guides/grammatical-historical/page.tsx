import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Grammatical-Historical Exegesis: A Comprehensive Guide",
  description:
    "The foundational exegetical method, step by step: establish the text, analyse the grammar, reconstruct the historical setting, and move from meaning to application.",
  path: "/research-guides/grammatical-historical",
  type: "article",
})

export default function GrammaticalHistoricalGuide() {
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
              Grammatical-Historical Exegesis: A Comprehensive Guide
            </h1>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <p className="text-accent">
                  <strong>Time to complete:</strong> 45 minutes | <strong>Level:</strong> Intermediate
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Introduction</h2>
            <p className="text-muted-foreground leading-relaxed">
              Grammatical-historical exegesis is the foundational method of biblical interpretation that seeks to
              understand the author&apos;s original intended meaning through careful analysis of grammar, historical
              context, and literary structure. This method respects the Bible as both divine revelation and human
              literature.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 1: Establish the Text</h2>
            <h3 className="text-2xl font-serif text-foreground mb-3">Textual Criticism Basics</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Before interpretation begins, we must establish the most reliable text:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <strong>Compare manuscript traditions:</strong> Alexandrian, Western, Byzantine
              </li>
              <li>
                <strong>Consult critical editions:</strong> Nestle-Aland 28 (Greek NT), Biblia Hebraica Stuttgartensia
                (Hebrew OT)
              </li>
              <li>
                <strong>Evaluate significant variants:</strong> Consider both external evidence (manuscript quality) and
                internal evidence (scribal habits, context)
              </li>
            </ul>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Case Study: John 1:18</h4>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>Majority reading:</strong> &quot;μονογενὴς θεὸς&quot; (only begotten God)
                  <br />
                  <strong>Alternative reading:</strong> &quot;μονογενὴς υἱὸς&quot; (only begotten Son)
                  <br />
                  <strong>Significance:</strong> The &quot;God&quot; reading supports a high Christology, emphasizing
                  Jesus&apos; divine nature from eternity.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 2: Grammatical Analysis</h2>
            <h3 className="text-2xl font-serif text-foreground mb-3">Greek Verb System</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understanding Greek verbs is crucial for precise interpretation:
            </p>

            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Tense</th>
                    <th className="border border-border p-2 text-left">Aspect</th>
                    <th className="border border-border p-2 text-left">Significance</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">Aorist</td>
                    <td className="border border-border p-2">Undefined action</td>
                    <td className="border border-border p-2">Simple occurrence, often used for historical narrative</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Present</td>
                    <td className="border border-border p-2">Continuous action</td>
                    <td className="border border-border p-2">Ongoing, repeated, or habitual action</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Perfect</td>
                    <td className="border border-border p-2">Completed action with ongoing results</td>
                    <td className="border border-border p-2">Emphasizes present state resulting from past action</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Example: Romans 5:1</h4>
                <p className="text-muted-foreground leading-relaxed">
                  <strong>Textual issue:</strong> ἔχομεν (present active indicative) vs. ἔχωμεν (present active
                  subjunctive)
                  <br />
                  <strong>Indicative reading:</strong> &quot;Therefore, since we have been justified by faith, we have
                  peace with God...&quot;
                  <br />
                  <strong>Subjunctive reading:</strong> &quot;Therefore, since we have been justified by faith, let us
                  have peace with God...&quot;
                  <br />
                  <strong>Theological significance:</strong> The indicative emphasizes assurance of salvation, while the
                  subjunctive could imply exhortation to maintain peace.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 3: Historical Context Analysis</h2>
            <h3 className="text-2xl font-serif text-foreground mb-3">Reconstructing the Original Situation</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Every biblical text was written to a specific audience in a specific historical context:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">1st Century Corinth</h5>
                  <p className="text-sm text-muted-foreground">
                    Understanding the cosmopolitan, morally complex city of Corinth helps explain Paul&apos;s strong
                    ethical instructions in 1 Corinthians.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Exilic Period</h5>
                  <p className="text-sm text-muted-foreground">
                    The trauma of Babylonian exile provides essential background for understanding Isaiah 40-55&apos;s
                    messages of comfort and hope.
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 4: Literary Context</h2>
            <h3 className="text-2xl font-serif text-foreground mb-3">The Three Contexts Rule</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">Always interpret a passage in its:</p>
            <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
              <li>
                <strong>Immediate context:</strong> The surrounding verses and paragraph
              </li>
              <li>
                <strong>Section context:</strong> The larger literary unit (pericope, chapter)
              </li>
              <li>
                <strong>Book context:</strong> The overall message and purpose of the biblical book
              </li>
            </ol>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Practical Exercise: Philippians 2:5-11</h4>
                <p className="text-muted-foreground mb-4">Let&apos;s apply our method to the Christ Hymn:</p>
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Text:</strong> Well-attested with few significant variants
                  </li>
                  <li>
                    <strong>Grammar:</strong> &quot;ἐν μορφῇ θεοῦ&quot; (in form of God) - indicates pre-existent divinity;
                    &quot;οὐχ ἁρπαγμὸν ἡγήσατο&quot; (did not consider equality something to be grasped); Kenosis
                    (emptying) language in verse 7
                  </li>
                  <li>
                    <strong>Historical:</strong> Early Christian hymn, possibly pre-Pauline, reflecting high Christology
                  </li>
                  <li>
                    <strong>Literary:</strong> Serves as ethical exhortation (v.5) - have the same mindset as Christ
                  </li>
                  <li>
                    <strong>Theological:</strong> Affirms both Christ&apos;s divinity and humanity, his voluntary
                    humiliation and subsequent exaltation
                  </li>
                </ol>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Step 5: Theological Synthesis</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Bring together your findings to understand the passage&apos;s theological message:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>How does this passage contribute to biblical theology?</li>
              <li>What does it reveal about God&apos;s character and actions?</li>
              <li>How does it connect to the person and work of Christ?</li>
              <li>What are the implications for Christian life and practice?</li>
            </ul>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Common Pitfalls to Avoid</h2>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Anachronism:</strong> Reading modern concepts back into ancient texts
                  </li>
                  <li>
                    <strong>Over-allegorization:</strong> Finding symbolic meaning where none was intended
                  </li>
                  <li>
                    <strong>Ignoring genre:</strong> Treating poetry as if it were historical narrative
                  </li>
                  <li>
                    <strong>Proof-texting:</strong> Isolating verses from their context to support doctrinal positions
                  </li>
                  <li>
                    <strong>Lexical fallacies:</strong> Assuming a word&apos;s meaning based on etymology rather than
                    usage
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Recommended Tools</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-3">Original Language Tools</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>BDAG Greek-English Lexicon</li>
                    <li>HALOT Hebrew-Aramaic Lexicon</li>
                    <li>Mounce&apos;s Analytical Lexicon</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-3">Commentary Series</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>New International Commentary (NICOT/NICNT)</li>
                    <li>Word Biblical Commentary</li>
                    <li>Pillar Commentary Series</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Practice?</h3>
              <p className="text-muted-foreground mb-4">
                Try applying this method to Romans 8:28-30. Use the interactive tools in Veritas ex omnia to analyze
                the Greek text, examine the historical context of Paul&apos;s letter to Rome, and trace the theological
                themes of predestination and sanctification.
              </p>
              <SearchControl category="research" tab="exegesis" q="Romans 8:28-30">
                <Button type="submit" className="bg-primary text-primary-foreground">Launch Interactive Exercise</Button>
              </SearchControl>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  )
}

