import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("ask-modes")

export default function AskModesGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">Ask: General and Study</h1>
            <p className="text-muted-foreground leading-relaxed">
              Ask answers a question in one of two postures. Both search the same corpus and both are held to the
              passages they actually read; the difference is how much of the working the answer shows you.
            </p>
          </header>

          <section className="mb-8">
            <Card className="mb-6">
              <CardContent className="p-6">
                <h2 className="text-2xl font-serif text-foreground mb-2">General</h2>
                <p className="text-sm text-muted-foreground">
                  The default. A pastoral answer in plain language, shaped by Scripture: what the passage says, why it
                  matters for the question, and one practical next step. It will not show Strong&apos;s numbers, Hebrew
                  or Greek lemmas, or a word list unless you ask about a word. Best for &quot;why does God allow
                  suffering&quot;, &quot;how do I forgive someone who hurt me&quot; or &quot;who is Jesus&quot;.
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h2 className="text-2xl font-serif text-foreground mb-2">Study</h2>
                <p className="text-sm text-muted-foreground mb-3">
                  The evidence-dense posture. Choose one of three approaches underneath it:
                </p>
                <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-2">
                  <li>
                    <strong>Close reading</strong> reads a passage with its key words and cross-references, with the
                    citations shown.
                  </li>
                  <li>
                    <strong>Sermon prep</strong> builds a scaffold for a sermon, Bible study, devotional or pastoral
                    conversation.
                  </li>
                  <li>
                    <strong>Original language</strong> traces a wording to its Greek, Hebrew or Aramaic entry.
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-2xl font-serif text-foreground mb-4">What stays the same</h2>
            <p className="text-muted-foreground leading-relaxed">
              Typing a question and pressing send works the same way in both modes, and your threads are saved to your
              account as before. A stored conversation reopens in the mode it was written in. Changing the style
              starts a new conversation, so the turns already saved keep the meaning they had; the previous thread
              stays in your studies.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              General mode retrieves before it writes. Every reference and quotation in its reply is checked against
              the passages that turn actually read. If something could not be traced, the reply says so beside the
              answer rather than quietly removing it.
            </p>
          </section>

          <section className="mb-8">
            <p>
              <Link href="/study" className="text-accent hover:underline">
                Open Ask
              </Link>
            </p>
          </section>
        </article>
      </div>
    </div>
  )
}
