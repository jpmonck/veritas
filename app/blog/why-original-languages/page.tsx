import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Why Original Languages Matter: Beyond Translation Limitations",
  description:
    "What translation filters out, using John 21:15–17 as the case study, and what a reader gains from the Greek and Hebrew behind the English.",
  path: "/blog/why-original-languages",
  type: "article",
})

export default function WhyOriginalLanguagesPost() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-3xl">
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Blog
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="border-b border-border pb-8 mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">
              Why Original Languages Matter: Beyond Translation Limitations
            </h1>
            <div className="flex flex-wrap gap-4 text-muted-foreground text-sm">
              <span>By Dr. Michael Chen</span>
              <span>January 15, 2024</span>
              <span>8 min read</span>
              <span>Categories: Biblical Studies, Hermeneutics</span>
            </div>
          </header>

          <p className="text-xl text-muted-foreground mb-8 leading-relaxed">
            When we read the Bible in translation, we&apos;re experiencing God&apos;s Word through a filter. While modern
            translations are excellent, studying the original languages unlocks dimensions of meaning that even the best
            translations cannot fully capture.
          </p>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">The Translation Challenge</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              All translation involves interpretation. Consider the famous example of John 21:15-17, where Jesus asks
              Peter, &quot;Do you love me?&quot; three times. In English, we see one word for &quot;love,&quot; but the
              Greek uses two different words:
            </p>

            <Card className="bg-muted">
              <CardContent className="p-6">
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-border text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="border border-border p-2 text-left">Verse</th>
                        <th className="border border-border p-2 text-left">Jesus&apos; Question</th>
                        <th className="border border-border p-2 text-left">Peter&apos;s Response</th>
                        <th className="border border-border p-2 text-left">Significance</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-border p-2">John 21:15</td>
                        <td className="border border-border p-2 font-serif">ἀγαπάω (agapaō)</td>
                        <td className="border border-border p-2 font-serif">φιλέω (phileō)</td>
                        <td className="border border-border p-2">Divine love vs. friendship love</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">John 21:16</td>
                        <td className="border border-border p-2 font-serif">ἀγαπάω (agapaō)</td>
                        <td className="border border-border p-2 font-serif">φιλέω (phileō)</td>
                        <td className="border border-border p-2">Peter&apos;s humility</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">John 21:17</td>
                        <td className="border border-border p-2 font-serif">φιλέω (phileō)</td>
                        <td className="border border-border p-2 font-serif">φιλέω (phileō)</td>
                        <td className="border border-border p-2">Jesus meets Peter where he is</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>

            <p className="text-muted-foreground leading-relaxed mt-4">
              This subtle dialogue, rich with theological and pastoral significance, is completely lost in English
              translation. The original Greek reveals a beautiful progression from Jesus calling Peter to divine love
              (agapē) to Jesus accepting Peter&apos;s brotherly love (philia).
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Wordplays and Poetic Devices</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Hebrew in particular is rich with wordplays that don&apos;t survive translation. In Genesis 2:7, we read:
            </p>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <p className="font-serif text-xl text-center text-foreground mb-2 direction-rtl">
                  וַיִּיצֶר יְהוָה אֱלֹהִים אֶת־הָאָדָם עָפָר מִן־הָאֲדָמָה
                </p>
                <p className="text-center text-muted-foreground">
                  &quot;Then the LORD God formed the man from the dust of the ground.&quot;
                </p>
              </CardContent>
            </Card>

            <p className="text-muted-foreground leading-relaxed mt-4">
              Here we see the beautiful wordplay between <strong>אָדָם (adam - man)</strong> and{" "}
              <strong>אֲדָמָה (adamah - ground)</strong>. This connection between humanity and the earth is fundamental
              to biblical anthropology but is invisible in English.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Theological Precision</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Original languages help us avoid theological confusion. Consider the important distinction in Greek between:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-2">Δικαιοσύνη</h4>
                  <p className="text-muted-foreground">Righteousness (noun)</p>
                  <p className="text-sm text-muted-foreground mt-2">The state of being right with God</p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-2">Δικαίωσις</h4>
                  <p className="text-muted-foreground">Justification (noun)</p>
                  <p className="text-sm text-muted-foreground mt-2">The act of being declared righteous</p>
                </CardContent>
              </Card>
            </div>

            <p className="text-muted-foreground leading-relaxed">
              While related, these concepts are distinct in Greek but often conflated in English theological discussion.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Practical Benefits for Every Believer</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You don&apos;t need to become a Greek or Hebrew scholar to benefit from original language study:
            </p>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>
                    <strong>Enhanced Bible study:</strong> Use tools to examine key words in their original context
                  </li>
                  <li>
                    <strong>Deeper worship:</strong> Understand the richness of biblical terms like &quot;grace,&quot;
                    &quot;mercy,&quot; and &quot;covenant&quot;
                  </li>
                  <li>
                    <strong>Better teaching:</strong> Share insights that enrich others&apos; understanding of Scripture
                  </li>
                  <li>
                    <strong>Doctrinal clarity:</strong> Avoid misunderstandings that arise from translation limitations
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Getting Started with Original Languages</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Thanks to modern tools like Veritas ex omnia, you can access original language insights without years of
              language study:
            </p>

            <ol className="space-y-2 text-muted-foreground">
              <li>
                <strong>Start with key terms:</strong> Focus on important theological words in passages you&apos;re
                studying
              </li>
              <li>
                <strong>Use interlinear tools:</strong> See the original text alongside your translation
              </li>
              <li>
                <strong>Study word usage:</strong> Examine how the same word is used throughout Scripture
              </li>
              <li>
                <strong>Consult multiple translations:</strong> Compare how different versions handle difficult phrases
              </li>
            </ol>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Ready to Dive Deeper?</h3>
              <p className="text-muted-foreground mb-4">
                Use Veritas ex omnia&apos;s original language tools to explore the Greek and Hebrew behind your favorite
                Bible passages. Start with Romans 3:21-26 and examine the rich vocabulary of justification and
                redemption.
              </p>
              <SearchControl category="research" tab="exegesis" q="Romans 3:21-26">
                <Button type="submit" className="bg-primary text-primary-foreground">Launch Original Language Tools</Button>
              </SearchControl>
            </CardContent>
          </Card>

          <footer className="border-t border-border pt-8 mt-8">
            <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
              <span>
                Tags: original languages, Greek, Hebrew, Bible translation, hermeneutics
              </span>
            </div>
          </footer>
        </article>
      </div>
    </div>
  )
}

