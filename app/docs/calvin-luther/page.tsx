import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"

export const metadata: Metadata = docsMetadata("calvin-luther")

export default function ReformationTheologiansGuide() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <header className="mb-8">
            <div className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h1 className="text-4xl font-serif font-bold text-foreground mb-4">Reformation Theologians</h1>
                  <div className="flex items-center flex-wrap gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                      Theologians: 4 figures profiled
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-blue-500 rounded-full mr-2"></span>
                      Perfect for: Understanding Protestant theology
                    </span>
                    <span className="flex items-center">
                      <span className="w-2 h-2 bg-purple-500 rounded-full mr-2"></span>
                      Historical Context: 16th century Europe
                    </span>
                  </div>
                </div>
              </div>

              <Card className="bg-red-500/10 border-red-500/20">
                <CardContent className="p-6">
                  <p className="text-red-600 dark:text-red-400 text-lg">
                    <strong>Engage with the Reformers:</strong> Experience the theological revolution that reshaped
                    Western Christianity through conversations with Luther, Calvin, Zwingli, and other key figures.
                  </p>
                </CardContent>
              </Card>
            </div>
          </header>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Meet the Reformers</h2>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Card className="bg-red-500/10 border-red-500/20">
                    <CardContent className="p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mr-4">
                          <span className="text-2xl">⚡</span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-red-600 dark:text-red-400 text-xl">
                            Martin Luther
                          </h3>
                          <p className="text-red-600 dark:text-red-400 text-sm">1483-1546 • German Reformation</p>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">
                        Augustinian monk whose 95 Theses sparked the Protestant Reformation. Champion of justification
                        by faith alone.
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Key Works:</span>
                          <span>95 Theses, Bondage of the Will</span>
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Ask About:</span>
                          <span>Justification, Scripture authority, sacraments</span>
                        </div>
                      </div>
                      <SearchControl category="theologians" tab="theologians">
                        <Button type="submit" className="w-full mt-4 bg-red-600 text-white hover:bg-red-700">
                          Chat with Luther
                        </Button>
                      </SearchControl>
                    </CardContent>
                  </Card>

                  <Card className="bg-blue-500/10 border-blue-500/20">
                    <CardContent className="p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-16 h-16 bg-blue-500/20 rounded-full flex items-center justify-center mr-4">
                          <span className="text-2xl">🏔️</span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-blue-600 dark:text-blue-400 text-xl">John Calvin</h3>
                          <p className="text-blue-600 dark:text-blue-400 text-sm">1509-1564 • Geneva Reformer</p>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">
                        Systematic theologian whose Institutes shaped Reformed theology. Emphasized God&apos;s
                        sovereignty and predestination.
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Key Works:</span>
                          <span>Institutes of the Christian Religion</span>
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Ask About:</span>
                          <span>Predestination, sovereignty, church government</span>
                        </div>
                      </div>
                      <SearchControl category="theologians" tab="theologians">
                        <Button type="submit" className="w-full mt-4 bg-blue-600 text-white hover:bg-blue-700">
                          Chat with Calvin
                        </Button>
                      </SearchControl>
                    </CardContent>
                  </Card>

                  <Card className="bg-green-500/10 border-green-500/20">
                    <CardContent className="p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-16 h-16 bg-green-500/20 rounded-full flex items-center justify-center mr-4">
                          <span className="text-2xl">🇨🇭</span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-green-600 dark:text-green-400 text-xl">
                            Ulrich Zwingli
                          </h3>
                          <p className="text-green-600 dark:text-green-400 text-sm">1484-1531 • Swiss Reformation</p>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">
                        Zurich reformer who emphasized Scripture&apos;s sole authority and implemented Reformed worship
                        practices.
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Key Works:</span>
                          <span>67 Articles, Commentary on True Religion</span>
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Ask About:</span>
                          <span>Lord&apos;s Supper, worship reform, civil authority</span>
                        </div>
                      </div>
                      <SearchControl category="theologians" tab="theologians">
                        <Button type="submit" className="w-full mt-4 bg-green-600 text-white hover:bg-green-700">
                          Chat with Zwingli
                        </Button>
                      </SearchControl>
                    </CardContent>
                  </Card>

                  <Card className="bg-purple-500/10 border-purple-500/20">
                    <CardContent className="p-6">
                      <div className="flex items-start mb-4">
                        <div className="w-16 h-16 bg-purple-500/20 rounded-full flex items-center justify-center mr-4">
                          <span className="text-2xl">🏴󠁧󠁢󠁳󠁣󠁴󠁿</span>
                        </div>
                        <div>
                          <h3 className="font-serif font-bold text-purple-600 dark:text-purple-400 text-xl">
                            John Knox
                          </h3>
                          <p className="text-purple-600 dark:text-purple-400 text-sm">1514-1572 • Scottish Reformation</p>
                        </div>
                      </div>
                      <p className="text-muted-foreground text-sm mb-4">
                        Scottish reformer who brought Calvinism to Scotland and championed Presbyterian church
                        government.
                      </p>
                      <div className="space-y-2">
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Key Works:</span>
                          <span>First Blast of the Trumpet, Scots Confession</span>
                        </div>
                        <div className="flex items-center text-xs text-muted-foreground">
                          <span className="font-semibold mr-2">Ask About:</span>
                          <span>Church government, resistance theory, preaching</span>
                        </div>
                      </div>
                      <SearchControl category="theologians" tab="theologians">
                        <Button type="submit" className="w-full mt-4 bg-purple-600 text-white hover:bg-purple-700">
                          Chat with Knox
                        </Button>
                      </SearchControl>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">Sample Conversations</h2>

                <div className="space-y-6">
                  <div className="border-l-4 border-red-500 pl-4">
                    <h3 className="font-semibold text-red-600 dark:text-red-400 mb-3">
                      Ask Luther About Justification
                    </h3>
                    <Card className="bg-red-500/10 border-red-500/20">
                      <CardContent className="p-4">
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground font-semibold">
                            You: &quot;Dr. Luther, how would you explain justification by faith alone to someone who
                            believes good works are necessary for salvation?&quot;
                          </p>
                        </div>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <p className="text-sm text-muted-foreground italic">
                              &quot;The righteousness that saves is not our own, but an alien righteousness—the
                              righteousness of Christ that is imputed to us through faith alone. As I wrote in my
                              commentary on Galatians, this is the truth upon which the church stands or falls...&quot;
                            </p>
                            <p className="text-xs text-red-600 dark:text-red-400 mt-2">
                              — Martin Luther, drawing from Galatians commentary and 95 Theses
                            </p>
                          </CardContent>
                        </Card>
                      </CardContent>
                    </Card>
                  </div>

                  <div className="border-l-4 border-blue-500 pl-4">
                    <h3 className="font-semibold text-blue-600 dark:text-blue-400 mb-3">
                      Ask Calvin About Predestination
                    </h3>
                    <Card className="bg-blue-500/10 border-blue-500/20">
                      <CardContent className="p-4">
                        <div className="mb-3">
                          <p className="text-sm text-muted-foreground font-semibold">
                            You: &quot;Mr. Calvin, how do you reconcile God&apos;s sovereignty in election with human
                            responsibility?&quot;
                          </p>
                        </div>
                        <Card className="bg-background">
                          <CardContent className="p-3">
                            <p className="text-sm text-muted-foreground italic">
                              &quot;The decree of election is indeed mysterious, but we must not seek to know more than
                              God has revealed. In the Institutes, I emphasize that predestination should comfort
                              believers, not lead to speculation. Our duty is to preach the Gospel to all...&quot;
                            </p>
                            <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                              — John Calvin, drawing from Institutes 3.21-24
                            </p>
                          </CardContent>
                        </Card>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <Card className="bg-white dark:bg-card rounded-2xl shadow-sm border border-border p-8 mb-8">
              <CardContent className="p-0">
                <h2 className="text-2xl font-serif font-bold text-foreground mb-6">
                  Reformation Context & Debates
                </h2>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Key Doctrinal Debates</h3>
                    <div className="space-y-3">
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Lord&apos;s Supper Controversy</h4>
                          <p className="text-xs text-muted-foreground">
                            Luther vs. Zwingli on real presence vs. memorial view
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Predestination Discussions</h4>
                          <p className="text-xs text-muted-foreground">
                            Calvin&apos;s development of Augustinian election theology
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="p-4">
                          <h4 className="font-semibold text-foreground text-sm mb-2">Church Government</h4>
                          <p className="text-xs text-muted-foreground">
                            Episcopal vs. Presbyterian vs. Congregational models
                          </p>
                        </CardContent>
                      </Card>
                    </div>
                  </div>

                  <div>
                    <h3 className="font-semibold text-foreground mb-4">Historical Timeline</h3>
                    <div className="space-y-3 text-sm text-muted-foreground">
                      <div className="flex justify-between border-b border-border pb-2">
                        <span>1517</span>
                        <span className="font-semibold">Luther&apos;s 95 Theses</span>
                      </div>
                      <div className="flex justify-between border-b border-border pb-2">
                        <span>1525</span>
                        <span className="font-semibold">Zwingli&apos;s Zurich reforms</span>
                      </div>
                      <div className="flex justify-between border-b border-border pb-2">
                        <span>1536</span>
                        <span className="font-semibold">Calvin&apos;s Institutes published</span>
                      </div>
                      <div className="flex justify-between border-b border-border pb-2">
                        <span>1560</span>
                        <span className="font-semibold">Scottish Reformation</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <Card className="bg-accent/10 border-accent/20 rounded-2xl p-8 text-center">
            <CardContent className="p-0">
              <h2 className="text-2xl font-serif font-bold text-accent mb-4">Engage with the Reformers</h2>
              <p className="text-muted-foreground mb-6">
                Experience the theological passion and biblical insights that transformed Western Christianity. Ask tough
                questions and gain historical perspective.
              </p>
              <div className="flex flex-wrap gap-4 justify-center">
                <SearchControl category="theologians" tab="theologians">
                  <Button type="submit" className="bg-primary text-primary-foreground">Open Reformation Chamber</Button>
                </SearchControl>
                <Link href="/docs/theological-debate">
                  <Button variant="outline">Debate Simulator (planned)</Button>
                </Link>
                <Link href="/community">
                  <Button variant="outline">Join Reformation Studies</Button>
                </Link>
              </div>
            </CardContent>
          </Card>

          <div className="border-t border-border pt-8 mt-8">
            <h3 className="font-semibold text-foreground mb-4">Continue Exploring</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <Link href="/docs/theological-debate" className="text-accent hover:text-accent/80 transition-colors">
                Theological Debate Simulator →
              </Link>
              <Link href="/docs/comparative-theology" className="text-accent hover:text-accent/80 transition-colors">
                Comparative Theology Tools →
              </Link>
              <Link href="/docs/augustine-chat" className="text-accent hover:text-accent/80 transition-colors">
                Augustine Guide →
              </Link>
              <Link href="/docs/historical-timeline" className="text-accent hover:text-accent/80 transition-colors">
                Historical Timeline →
              </Link>
            </div>
          </div>
        </article>
      </div>
    </div>
  )
}

