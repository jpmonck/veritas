import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("augustine-chat")

export default function AugustineChatGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <h1 className="text-4xl font-serif text-foreground mb-4">Conversing with Augustine: Wisdom from Hippo</h1>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <p className="text-purple-600 dark:text-purple-400">
                  <strong>Theological Giant:</strong> Bishop of Hippo (354-430 AD) | <strong>Specialties:</strong> Grace,
                  Trinity, Church, Time
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Meet Augustine of Hippo</h2>
            <p className="text-muted-foreground leading-relaxed">
              Augustine was one of the most influential theologians in Western Christianity. His writings shaped
              doctrines of grace, original sin, just war, and the Trinity. Our AI Augustine is trained on his extensive
              writings, including <em>Confessions</em>, <em>City of God</em>, and his numerous sermons and letters.
            </p>

            <Card className="mt-6">
              <CardContent className="p-6">
                <h4 className="font-semibold text-foreground mb-4">Augustine&apos;s Key Contributions</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Major Works</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <em>Confessions</em> - Spiritual autobiography
                      </li>
                      <li>
                        <em>City of God</em> - Theology of history
                      </li>
                      <li>
                        <em>On the Trinity</em> - Classic Trinitarian theology
                      </li>
                      <li>
                        <em>On Christian Doctrine</em> - Biblical interpretation
                      </li>
                    </ul>
                  </div>
                  <div>
                    <h5 className="font-semibold text-foreground mb-2">Key Doctrines</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Original sin and human nature</li>
                      <li>Sovereign grace and predestination</li>
                      <li>Church as means of grace</li>
                      <li>Trinitarian relationships</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Starting a Conversation with Augustine</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Accessing the Chat</h3>
            <Card className="bg-muted">
              <CardContent className="p-6">
                <ol className="list-decimal pl-6 space-y-2 text-muted-foreground">
                  <li>Go to the <strong>Theologians</strong> menu in the top navigation</li>
                  <li>Select <strong>Augustine</strong> from the list of available theologians</li>
                  <li>The chat interface will open with Augustine&apos;s greeting</li>
                  <li>Begin your conversation by asking a question</li>
                </ol>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Sample Conversation Starters</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Here are effective ways to begin discussions with Augustine:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 my-6">
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Doctrinal Questions</h5>
                  <p className="text-sm text-muted-foreground">
                    &quot;Augustine, how would you explain the relationship between God&apos;s sovereignty and human free
                    will?&quot;
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Pastoral Issues</h5>
                  <p className="text-sm text-muted-foreground">
                    &quot;What counsel would you give someone struggling with habitual sin?&quot;
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Biblical Interpretation</h5>
                  <p className="text-sm text-muted-foreground">
                    &quot;How do you understand Paul&apos;s teaching on predestination in Romans 9?&quot;
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4">
                  <h5 className="font-semibold text-foreground mb-2">Personal Reflection</h5>
                  <p className="text-sm text-muted-foreground">
                    &quot;What insights from your own conversion experience in the garden are most relevant today?&quot;
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Augustine&apos;s Specialties: Best Topics to Discuss
            </h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4">Augustine&apos;s Areas of Expertise</h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Grace and Predestination</h5>
                      <p className="text-sm text-muted-foreground">
                        Discuss his debates with Pelagius and his mature doctrine of sovereign grace. Ask about &quot;the
                        gift of perseverance&quot; and how grace operates in the Christian life.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Trinitarian Theology</h5>
                      <p className="text-sm text-muted-foreground">
                        Explore his psychological analogies for the Trinity and his emphasis on the unity of divine
                        essence while maintaining distinction of persons.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Church and Sacraments</h5>
                      <p className="text-sm text-muted-foreground">
                        Discuss his views on the Church as the vehicle of grace, the importance of baptism, and his
                        debates with Donatists about sacramental efficacy.
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Time and Eternity</h5>
                      <p className="text-sm text-muted-foreground">
                        Explore his famous discussion of time in <em>Confessions</em> Book 11 and how God relates to
                        temporal creation.
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Advanced Conversation Techniques</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Asking Follow-up Questions</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Augustine&apos;s responses often contain rich material for deeper exploration. Try these follow-up
              approaches:
            </p>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Deepening the Dialogue</h4>
                <div className="space-y-3">
                  <div className="flex items-start">
                    <span className="bg-accent/20 text-accent px-2 py-1 rounded text-sm mr-3 mt-1">1</span>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Request elaboration:</strong> &quot;Could you expand on what you mean by &apos;ordered
                        love&apos; and how it relates to sin?&quot;
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="bg-accent/20 text-accent px-2 py-1 rounded text-sm mr-3 mt-1">2</span>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Ask for application:</strong> &quot;How would you apply your understanding of the two
                        cities to contemporary political engagement?&quot;
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start">
                    <span className="bg-accent/20 text-accent px-2 py-1 rounded text-sm mr-3 mt-1">3</span>
                    <div>
                      <p className="text-sm text-muted-foreground">
                        <strong>Request biblical support:</strong> &quot;What Scripture passages most shaped your doctrine
                        of original sin?&quot;
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Challenging Augustine</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              You can respectfully challenge Augustine&apos;s positions to explore alternative viewpoints:
            </p>
            <Card className="border-l-4 border-destructive bg-destructive/10">
              <CardContent className="p-6">
                <h4 className="text-destructive font-semibold mb-3">Respectful Engagement with Difficult Topics</h4>
                <div className="space-y-3">
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong>Question:</strong> &quot;Some later Reformers understood your doctrine of predestination
                        differently than you intended. How would you respond to Calvin&apos;s interpretation of your
                        work?&quot;
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong>Question:</strong> &quot;Your teachings on sexual ethics have been criticized as overly
                        negative. How would you defend your view of marriage and celibacy?&quot;
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="text-sm text-muted-foreground">
                        <strong>Question:</strong> &quot;Some modern theologians question your interpretation of Genesis
                        1-3 as historical. How do you respond to non-literal readings of creation?&quot;
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Practical Examples</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Case Study: Discussing Romans 7</h3>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Sample Dialogue on Spiritual Struggle</h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Your Question</h5>
                      <p className="text-muted-foreground">
                        &quot;Augustine, in Romans 7 Paul describes a struggle with sin that seems intense even for a
                        believer. How do you understand this passage in light of your own spiritual journey?&quot;
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Augustine&apos;s Likely Response</h5>
                      <p className="text-muted-foreground italic">
                        &quot;Ah, the profound struggle of which the Apostle speaks! In my own experience, which I
                        recounted in <em>Confessions</em>, I knew well this warfare between the law of my mind and the
                        law of sin in my members. Even after grace had begun its work in me, the remnants of concupiscence
                        remained...&quot;
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Follow-up Question</h5>
                      <p className="text-muted-foreground">
                        &quot;So you see Romans 7 as describing the Christian&apos;s ongoing struggle rather than
                        pre-conversion experience? How does this relate to your doctrine of perseverance?&quot;
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Integration with Other Tools</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Augustine conversations work best when integrated with other Veritas ex omnia features:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With Research Tools</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Copy/paste exegetical findings into your questions</li>
                    <li>Ask Augustine about difficult Greek or Hebrew constructions</li>
                    <li>Get his perspective on historical context questions</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">With Content Generation</h5>
                  <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                    <li>Incorporate Augustine&apos;s insights into sermons</li>
                    <li>Use his quotes in blog posts or articles</li>
                    <li>Develop study questions based on his responses</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Tips for Best Results</h2>
            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3">
                  Maximizing Your Augustine Conversations
                </h4>
                <ul className="list-disc pl-6 text-muted-foreground space-y-2">
                  <li>
                    <strong>Be specific:</strong> Reference particular works or doctrines for more precise answers
                  </li>
                  <li>
                    <strong>Provide context:</strong> Mention if you&apos;re preparing a sermon, writing a paper, or
                    personal study
                  </li>
                  <li>
                    <strong>Use theological terms:</strong> Augustine understands precise theological language
                  </li>
                  <li>
                    <strong>Save important exchanges:</strong> Bookmark or export valuable conversations
                  </li>
                  <li>
                    <strong>Compare perspectives:</strong> Discuss the same topic with other theologians for balanced
                    understanding
                  </li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Begin Your Conversation with the Bishop of Hippo</h3>
              <p className="text-muted-foreground mb-4">
                Augustine&apos;s wisdom spans doctrine, spirituality, and practical Christian living. Whether
                you&apos;re wrestling with deep theological questions or seeking pastoral wisdom, his insights remain
                remarkably relevant sixteen centuries later.
              </p>
              <div className="flex flex-wrap gap-4">
                <SearchControl category="theologians" tab="theologians">
                  <Button type="submit" className="bg-primary text-primary-foreground">Start Chatting with Augustine</Button>
                </SearchControl>
                <Button variant="outline">View Sample Conversations</Button>
                <Button variant="outline">Compare with Other Theologians</Button>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Related Guides</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/research-guides/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                Historical Theology Timeline →
              </Link>
              <SearchControl category="theologians" tab="theologians">
                <button type="submit" className="text-left text-accent hover:text-accent/80 transition-colors">
                  All AI Theologians →
                </button>
              </SearchControl>
              <Link href="/docs/user-interface" className="text-accent hover:text-accent/80 transition-colors">
                User Interface Tour →
              </Link>
              <Link href="/documentation" className="text-accent hover:text-accent/80 transition-colors">
                Full Documentation →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

