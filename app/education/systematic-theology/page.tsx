import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Systematic Theology: Understanding God's Truth as a Unified Whole",
  description:
    "A twelve-lesson, self-paced course on how the doctrines of the Christian faith fit together as one coherent system.",
  path: "/education/systematic-theology",
  type: "article",
})

export default function SystematicTheologyCourse() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-12 border-b border-border pb-8">
          <h1 className="text-4xl font-serif text-foreground mb-4">
            Systematic Theology: Understanding God&apos;s Truth as a Unified Whole
          </h1>
          <p className="text-xl text-muted-foreground mb-6">
            Discover how all Christian doctrines connect in a beautiful, coherent system that reveals God&apos;s
            character and purposes
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <span className="bg-accent/20 text-accent px-3 py-1 rounded-full">12 Lessons</span>
            <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">
              Intermediate Level
            </span>
            <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-3 py-1 rounded-full">
              Self-Paced
            </span>
            <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full">
              Comprehensive
            </span>
          </div>
        </header>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">What is Systematic Theology?</h2>
            <p className="text-muted-foreground leading-relaxed">
              Systematic theology is the discipline that seeks to understand and articulate the whole of Christian
              doctrine as a coherent, logical system derived from Scripture. Unlike biblical theology (which studies
              themes historically) or historical theology (which traces doctrinal development), systematic theology asks:
              &quot;What does the whole Bible teach us about any given topic?&quot;
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Key Distinctions</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Biblical Theology</h5>
                      <p className="text-sm text-muted-foreground">Historical development of themes through Scripture</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Systematic Theology</h5>
                      <p className="text-sm text-muted-foreground">Logical organization of all biblical teaching</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground">Historical Theology</h5>
                      <p className="text-sm text-muted-foreground">Development of doctrine through church history</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 1: Prolegomena - Starting Points</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Theological Method</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Every theological system begins with presuppositions about sources and methods:
            </p>

            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Source</th>
                    <th className="border border-border p-2 text-left">Role</th>
                    <th className="border border-border p-2 text-left">Protestant View</th>
                    <th className="border border-border p-2 text-left">Catholic View</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">Scripture</td>
                    <td className="border border-border p-2">Primary authority</td>
                    <td className="border border-border p-2">Sola Scriptura</td>
                    <td className="border border-border p-2">Primacy but not exclusivity</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Tradition</td>
                    <td className="border border-border p-2">Interpretive guide</td>
                    <td className="border border-border p-2">Secondary authority</td>
                    <td className="border border-border p-2">Co-equal with Scripture</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Reason</td>
                    <td className="border border-border p-2">Tool for understanding</td>
                    <td className="border border-border p-2">Servant to Scripture</td>
                    <td className="border border-border p-2">Integrated with faith</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Experience</td>
                    <td className="border border-border p-2">Context for application</td>
                    <td className="border border-border p-2">Testing ground</td>
                    <td className="border border-border p-2">Source of insight</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">The Wesleyan Quadrilateral</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              John Wesley&apos;s method for theological reflection provides a balanced approach:
            </p>

            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">📖</div>
                      <div className="font-semibold text-foreground">Scripture</div>
                      <div className="text-xs text-muted-foreground">Primary source</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">🕰️</div>
                      <div className="font-semibold text-foreground">Tradition</div>
                      <div className="text-xs text-muted-foreground">Historical wisdom</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">💭</div>
                      <div className="font-semibold text-foreground">Reason</div>
                      <div className="text-xs text-muted-foreground">Logical coherence</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl text-accent mb-2">❤️</div>
                      <div className="font-semibold text-foreground">Experience</div>
                      <div className="text-xs text-muted-foreground">Personal and corporate</div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">The Major Doctrinal Categories</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Architecture of Christian Theology</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Systematic theology organizes Christian doctrine into logical categories that build upon one another:
            </p>

            <Card>
              <CardContent className="p-6">
                <div className="space-y-6">
                  <div className="border-l-4 border-purple-500 pl-4">
                    <h4 className="font-semibold text-purple-600 dark:text-purple-400 text-lg mb-2">
                      Theology Proper (Doctrine of God)
                    </h4>
                    <p className="text-muted-foreground text-sm mb-2">
                      The study of God&apos;s existence, attributes, and triune nature
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>God&apos;s attributes (omniscience, omnipotence, omnipresence)</li>
                      <li>The Trinity: one essence, three persons</li>
                      <li>Divine sovereignty and human responsibility</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-blue-500 pl-4">
                    <h4 className="font-semibold text-blue-600 dark:text-blue-400 text-lg mb-2">
                      Christology (Doctrine of Christ)
                    </h4>
                    <p className="text-muted-foreground text-sm mb-2">
                      The study of Jesus Christ&apos;s person and work
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Divinity and humanity of Christ</li>
                      <li>Incarnation and virgin birth</li>
                      <li>Atonement theories and resurrection</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h4 className="font-semibold text-green-600 dark:text-green-400 text-lg mb-2">
                      Pneumatology (Doctrine of the Holy Spirit)
                    </h4>
                    <p className="text-muted-foreground text-sm mb-2">
                      The study of the Holy Spirit&apos;s person and work
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Personhood and deity of the Spirit</li>
                      <li>Spiritual gifts and fruit of the Spirit</li>
                      <li>Role in regeneration and sanctification</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-yellow-500 pl-4">
                    <h4 className="font-semibold text-yellow-600 dark:text-yellow-400 text-lg mb-2">
                      Anthropology (Doctrine of Humanity)
                    </h4>
                    <p className="text-muted-foreground text-sm mb-2">The study of human nature and destiny</p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Image of God and human dignity</li>
                      <li>Original sin and human depravity</li>
                      <li>Body-soul relationship and gender</li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-red-500 pl-4">
                    <h4 className="font-semibold text-red-600 dark:text-red-400 text-lg mb-2">
                      Soteriology (Doctrine of Salvation)
                    </h4>
                    <p className="text-muted-foreground text-sm mb-2">The study of how humans are saved</p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>Election and predestination</li>
                      <li>Justification, sanctification, glorification</li>
                      <li>Means of grace and perseverance</li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Doctrinal Integration: How Everything Fits Together
            </h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Beautiful Coherence of Christian Doctrine</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Systematic theology reveals how doctrines interconnect in a magnificent tapestry:
            </p>

            <Card className="bg-purple-500/10 border-purple-500/20">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-4">
                  Example: The Doctrine of Salvation
                </h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Rooted in Theology Proper</h5>
                      <p className="text-sm text-muted-foreground">
                        Salvation flows from God&apos;s sovereign election and gracious character
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Accomplished in Christology</h5>
                      <p className="text-sm text-muted-foreground">
                        Christ&apos;s atoning work provides the basis for salvation
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Applied through Pneumatology</h5>
                      <p className="text-sm text-muted-foreground">
                        The Holy Spirit regenerates and sanctifies believers
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Necessary because of Anthropology</h5>
                      <p className="text-sm text-muted-foreground">Human sinfulness requires divine rescue</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Practical Value of Systematic Theology</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understanding systematic theology helps us:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Avoid Heresy</h5>
                  <p className="text-sm text-muted-foreground">
                    Recognize when teachings contradict the coherent system of biblical truth
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Grow in Worship</h5>
                  <p className="text-sm text-muted-foreground">
                    Understand God&apos;s character and works more fully, leading to deeper worship
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Improve Teaching</h5>
                  <p className="text-sm text-muted-foreground">
                    Present biblical truth in a coherent, logically organized manner
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Answer Objections</h5>
                  <p className="text-sm text-muted-foreground">
                    Respond thoughtfully to challenges against Christian truth claims
                  </p>
                </CardContent>
              </Card>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Course Progress and Next Steps</h2>
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Your Systematic Theology Journey</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 1: Introduction & Method
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <span className="font-semibold text-foreground">Lesson 2: Theology Proper - The Doctrine of God</span>
                    <span className="text-blue-600 dark:text-blue-400">Next</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 3: Christology - The Person of Christ
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 4: Pneumatology - The Holy Spirit
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 5: Anthropology - Doctrine of Humanity
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-accent/10 border-accent/20 mt-8">
              <CardContent className="p-6">
                <h3 className="text-accent font-semibold mb-4">Continue Your Theological Journey</h3>
                <p className="text-muted-foreground mb-4">
                  Ready to dive deeper into the doctrine of God? Continue to explore God&apos;s attributes, the Trinity,
                  and how understanding God&apos;s nature transforms our worship and life.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button className="bg-primary text-primary-foreground">Continue to Lesson 2</Button>
                  <Button variant="outline">
                    <Link href="/search?category=research&tab=systematic">Systematic Theology Tools</Link>
                  </Button>
                  <Button variant="outline">
                    <Link href="/community">Join Theology Discussion</Link>
                  </Button>
                </div>
              </CardContent>
            </Card>
          </section>
        </article>
      </div>
    </div>
  )
}

