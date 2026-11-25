import type { Metadata } from "next"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { SearchControl } from "@/components/search-control"
import { ArrowLeft } from "lucide-react"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Historical Theology Timeline: Tracing Doctrine Through the Centuries",
  description:
    "How Christian doctrine developed, from the early church councils through the Reformation, with a case study on the doctrine of the Trinity.",
  path: "/research-guides/historical-timeline",
  type: "article",
})

export default function HistoricalTimelineGuide() {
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
              Historical Theology Timeline: Tracing Doctrine Through the Centuries
            </h1>
            <Card className="bg-orange-500/10 border-orange-500/20">
              <CardContent className="p-6">
                <p className="text-orange-600 dark:text-orange-400">
                  <strong>Time to complete:</strong> 50 minutes | <strong>Level:</strong> Intermediate |{" "}
                  <strong>Focus:</strong> Doctrinal development
                </p>
              </CardContent>
            </Card>
          </header>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Introduction: Why History Matters for Theology
            </h2>
            <p className="text-muted-foreground leading-relaxed">
              Historical theology studies how Christian doctrine has developed, been formulated, and sometimes been
              contested throughout church history. Understanding this development protects us from chronological snobbery
              (thinking our era has all the answers) and helps us appreciate the richness of the Great Tradition.
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Key Periods of Doctrinal Development</h2>
            <Card className="mb-6">
              <CardHeader className="pb-4">
                <h4 className="font-semibold text-foreground text-lg">The Historical Timeline of Christian Doctrine</h4>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="border-l-4 border-blue-500 pl-4">
                    <h5 className="font-semibold text-blue-600 dark:text-blue-400 text-lg mb-2">
                      Apostolic Era (30-100 AD)
                    </h5>
                    <p className="text-muted-foreground text-sm mb-2">
                      Foundation: New Testament writings and early Christian preaching
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Key Figures:</strong> Apostles, early church fathers
                      </li>
                      <li>
                        <strong>Major Developments:</strong> Christology, relationship to Judaism, canon formation
                        begins
                      </li>
                      <li>
                        <strong>Key Texts:</strong> New Testament writings, Didache, 1 Clement
                      </li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-purple-500 pl-4">
                    <h5 className="font-semibold text-purple-600 dark:text-purple-400 text-lg mb-2">
                      Patristic Era (100-500 AD)
                    </h5>
                    <p className="text-muted-foreground text-sm mb-2">Formation: Doctrines defined against heresies</p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Key Figures:</strong> Augustine, Athanasius, Origen, Chrysostom
                      </li>
                      <li>
                        <strong>Major Developments:</strong> Trinity defined, Christology clarified, canon settled
                      </li>
                      <li>
                        <strong>Key Events:</strong> Councils of Nicaea (325), Constantinople (381), Chalcedon (451)
                      </li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-green-500 pl-4">
                    <h5 className="font-semibold text-green-600 dark:text-green-400 text-lg mb-2">
                      Medieval Era (500-1500 AD)
                    </h5>
                    <p className="text-muted-foreground text-sm mb-2">
                      Synthesis: Integration with philosophy and systematic development
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Key Figures:</strong> Anselm, Aquinas, Bernard of Clairvaux
                      </li>
                      <li>
                        <strong>Major Developments:</strong> Scholasticism, sacramental theology, atonement theories
                      </li>
                      <li>
                        <strong>Key Events:</strong> Great Schism (1054), Crusades, universities founded
                      </li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-red-500 pl-4">
                    <h5 className="font-semibold text-red-600 dark:text-red-400 text-lg mb-2">
                      Reformation Era (1500-1700 AD)
                    </h5>
                    <p className="text-muted-foreground text-sm mb-2">
                      Reformation: Return to Scripture and emphasis on grace
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Key Figures:</strong> Luther, Calvin, Zwingli, Menno Simons
                      </li>
                      <li>
                        <strong>Major Developments:</strong> Justification by faith, authority of Scripture, priesthood
                        of believers
                      </li>
                      <li>
                        <strong>Key Events:</strong> 95 Theses (1517), Council of Trent, Thirty Years&apos; War
                      </li>
                    </ul>
                  </div>

                  <div className="border-l-4 border-yellow-500 pl-4">
                    <h5 className="font-semibold text-yellow-600 dark:text-yellow-400 text-lg mb-2">
                      Modern Era (1700-Present)
                    </h5>
                    <p className="text-muted-foreground text-sm mb-2">
                      Expansion and Challenge: Global spread and engagement with modernity
                    </p>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>Key Figures:</strong> Wesley, Edwards, Barth, Lewis, Bonhoeffer
                      </li>
                      <li>
                        <strong>Major Developments:</strong> Evangelicalism, Pentecostalism, ecumenism, responses to
                        critical scholarship
                      </li>
                      <li>
                        <strong>Key Events:</strong> Great Awakenings, Vatican II, rise of Global South Christianity
                      </li>
                    </ul>
                  </div>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">
              Case Study: The Development of Trinitarian Doctrine
            </h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4">From Biblical Witness to Creedal Formulation</h4>
                <div className="space-y-4">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Biblical Foundation (1st century)</h5>
                      <p className="text-sm text-muted-foreground">
                        New Testament contains Trinitarian patterns but no systematic formulation (Matthew 28:19; 2
                        Corinthians 13:14)
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Early Challenges (2nd-3rd century)</h5>
                      <p className="text-sm text-muted-foreground">
                        Modalism (Sabellius) and subordinationism (Arius) threaten orthodox understanding
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Nicene Definition (325 AD)</h5>
                      <p className="text-sm text-muted-foreground">
                        Council of Nicaea affirms Christ is &quot;of the same substance&quot; (homoousios) with the
                        Father
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Cappadocian Refinement (4th century)</h5>
                      <p className="text-sm text-muted-foreground">
                        Gregory of Nazianzus, Basil, Gregory of Nyssa develop terminology of one essence, three persons
                      </p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <h5 className="font-semibold text-foreground mb-2">Augustinian Synthesis (5th century)</h5>
                      <p className="text-sm text-muted-foreground">
                        Augustine&apos;s <em>On the Trinity</em> provides psychological analogies and emphasizes divine
                        unity
                      </p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Methodology: Tracing Doctrinal Development</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Step 1: Identify the Biblical Foundation</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              What does Scripture actually say about this doctrine? Distinguish between clear teachings and areas of
              legitimate diversity.
            </p>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 2: Study Early Formulations</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              How did the early church fathers understand and express this doctrine? What controversies arose?
            </p>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 3: Analyze Key Controversies</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Most doctrines were defined in response to challenges. Understand both the orthodox response and the
              rejected positions.
            </p>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 4: Trace Development Through History</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              How has understanding of this doctrine evolved? What new insights emerged in different eras?
            </p>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-6">Step 5: Evaluate Contemporary Understanding</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              How do we appropriate this historical development today? What can we learn from the Great Tradition?
            </p>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Practical Exercise: The Doctrine of Salvation</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4">Tracing Soteriology Through History</h4>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-border text-sm">
                    <thead className="bg-muted">
                      <tr>
                        <th className="border border-border p-2 text-left">Era</th>
                        <th className="border border-border p-2 text-left">Primary Emphasis</th>
                        <th className="border border-border p-2 text-left">Key Contributors</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr>
                        <td className="border border-border p-2">Early Church</td>
                        <td className="border border-border p-2">Christ as Victor over death and demons</td>
                        <td className="border border-border p-2">Irenaeus, Origen</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">Patristic</td>
                        <td className="border border-border p-2">Divinization (theosis), ransom theory</td>
                        <td className="border border-border p-2">Athanasius, Gregory of Nyssa</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">Medieval</td>
                        <td className="border border-border p-2">Satisfaction theory, merit</td>
                        <td className="border border-border p-2">Anselm, Aquinas</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">Reformation</td>
                        <td className="border border-border p-2">Penal substitution, justification by faith</td>
                        <td className="border border-border p-2">Luther, Calvin</td>
                      </tr>
                      <tr>
                        <td className="border border-border p-2">Modern</td>
                        <td className="border border-border p-2">Moral influence, Christus Victor revival</td>
                        <td className="border border-border p-2">Abelard, Aulén, contemporary theologians</td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </section>

          <section className="mb-8">
            <h2 className="text-3xl font-serif text-foreground mb-4">Tools for Historical Theology Research</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Primary Sources</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>Early Church Fathers collections (Ante-Nicene, Nicene and Post-Nicene)</li>
                    <li>Creeds and confessions</li>
                    <li>Councils and synods documents</li>
                    <li>Historical theological works</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h5 className="font-semibold text-foreground mb-3">Digital Resources</h5>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>Veritas ex omnia Historical Timeline Tool</li>
                    <li>Christian Classics Ethereal Library</li>
                    <li>Early Church Fathers collections online</li>
                    <li>Academic databases (ATLA, JSTOR)</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </section>

          <Card className="bg-accent/10 border-accent/20 mt-8">
            <CardContent className="p-6">
              <h3 className="text-accent font-semibold mb-4">Explore Church History with Interactive Tools</h3>
              <p className="text-muted-foreground mb-4">
                Use Veritas ex omnia&apos;s historical theology tools to trace the development of any doctrine through
                church history. Start with the doctrine of the Trinity or the development of atonement theories.
              </p>
              <SearchControl category="research" tab="historical">
                <Button type="submit" className="bg-primary text-primary-foreground">Launch Historical Timeline Tool</Button>
              </SearchControl>
            </CardContent>
          </Card>
        </article>
      </div>
    </div>
  )
}

