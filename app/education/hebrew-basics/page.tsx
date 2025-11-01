import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react"

export default function HebrewBasicsCourse() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-12 border-b border-border pb-8">
          <h1 className="text-4xl font-serif text-foreground mb-4">Biblical Hebrew: Unlocking the Old Testament</h1>
          <p className="text-xl text-muted-foreground mb-6">
            Discover the beauty and depth of the language God chose for most of Scripture
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <span className="bg-accent/20 text-accent px-3 py-1 rounded-full">10 Lessons</span>
            <span className="bg-blue-500/20 text-blue-600 dark:text-blue-400 px-3 py-1 rounded-full">
              Beginner Level
            </span>
            <span className="bg-green-500/20 text-green-600 dark:text-green-400 px-3 py-1 rounded-full">
              Self-Paced
            </span>
            <span className="bg-purple-500/20 text-purple-600 dark:text-purple-400 px-3 py-1 rounded-full">
              Interactive Exercises
            </span>
          </div>
        </header>

        <article className="prose prose-lg dark:prose-invert max-w-none">
          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Why Study Biblical Hebrew?</h2>
            <p className="text-muted-foreground leading-relaxed">
              Hebrew opens up the Old Testament in ways translations cannot. You&apos;ll discover wordplays, poetic
              structures, and theological nuances that enrich your understanding of God&apos;s Word. About 75% of the Bible
              was originally written in Hebrew, making it essential for serious biblical study.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">What You&apos;ll Achieve</h4>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Read the Hebrew alphabet and basic vocabulary</li>
                  <li>Understand Hebrew verb stems and their theological significance</li>
                  <li>Recognize key theological terms in their original language</li>
                  <li>Appreciate Hebrew poetry and narrative style</li>
                  <li>Conduct basic word studies of important OT concepts</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 1: The Hebrew Alphabet</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Aleph-Bet</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Hebrew reads from right to left and has 22 consonants. Vowels are indicated by marks below, above, or
              within consonants.
            </p>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-serif">First Five Letters</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  {[
                    { letter: "א", name: "Aleph", sound: "Silent consonant" },
                    { letter: "ב", name: "Bet", sound: "b as in boy" },
                    { letter: "ג", name: "Gimel", sound: "g as in go" },
                    { letter: "ד", name: "Dalet", sound: "d as in dog" },
                    { letter: "ה", name: "He", sound: "h as in hat" },
                  ].map((item) => (
                    <div key={item.letter} className="text-center p-3 bg-muted rounded-lg">
                      <div className="text-2xl font-serif text-accent mb-1">{item.letter}</div>
                      <div className="text-sm text-foreground">{item.name}</div>
                      <div className="text-xs text-muted-foreground">{item.sound}</div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3">Special Features of Hebrew</h3>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <strong>Right to left:</strong> Hebrew reads from the right side of the page to the left
              </li>
              <li>
                <strong>No vowels originally:</strong> Vowel points were added by the Masoretes (6th-10th century AD)
              </li>
              <li>
                <strong>Root system:</strong> Most words built from 3-consonant roots
              </li>
              <li>
                <strong>Guttural letters:</strong> א, ה, ח, ע have distinctive throat sounds
              </li>
            </ul>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Interactive Exercise: Letter Recognition</h4>
                <p className="text-muted-foreground mb-4">Practice reading Hebrew from right to left:</p>
                <Card className="bg-background border border-border">
                  <CardContent className="p-4 text-center">
                    <p className="text-2xl font-serif text-foreground mb-4 direction-rtl">
                      בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים
                    </p>
                    <p className="text-sm text-muted-foreground mb-4">
                      (Genesis 1:1 - &quot;In the beginning God created&quot;)
                    </p>
                    <div className="grid grid-cols-3 gap-2">
                      <Button variant="outline" size="sm">
                        Bet
                      </Button>
                      <Button variant="outline" size="sm">
                        Resh
                      </Button>
                      <Button variant="outline" size="sm" className="bg-accent/20">
                        Aleph
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 2: Hebrew Verbs - The Root System</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Three-Letter Root</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Most Hebrew words derive from three-consonant roots that convey core meaning. Different patterns (called
              binyanim) applied to these roots create various verb forms.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Example Root: כ ת ב (K-T-B)</h4>
                <p className="text-muted-foreground mb-4">This root relates to writing:</p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="font-serif text-lg text-foreground">כָּתַב</p>
                      <p className="text-sm text-muted-foreground">he wrote</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="font-serif text-lg text-foreground">מִכְתָּב</p>
                      <p className="text-sm text-muted-foreground">a writing, document</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="font-serif text-lg text-foreground">כְּתוּבָה</p>
                      <p className="text-sm text-muted-foreground">marriage contract</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-3">
                      <p className="font-serif text-lg text-foreground">כָּתֵב</p>
                      <p className="text-sm text-muted-foreground">reporter, writer</p>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">Verb Stems (Binyanim)</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Hebrew has seven major verb stems that modify the basic meaning of the root:
            </p>
            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Stem</th>
                    <th className="border border-border p-2 text-left">Voice</th>
                    <th className="border border-border p-2 text-left">Meaning</th>
                    <th className="border border-border p-2 text-left">Example</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2 font-serif">Qal</td>
                    <td className="border border-border p-2">Simple active</td>
                    <td className="border border-border p-2">Basic meaning</td>
                    <td className="border border-border p-2 font-serif">שָׁמַר - he guarded</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-serif">Niphal</td>
                    <td className="border border-border p-2">Simple passive/reflexive</td>
                    <td className="border border-border p-2">Passive or middle voice</td>
                    <td className="border border-border p-2 font-serif">נִשְׁמַר - he was guarded</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-serif">Piel</td>
                    <td className="border border-border p-2">Intensive active</td>
                    <td className="border border-border p-2">Intensive or causative</td>
                    <td className="border border-border p-2 font-serif">שִׁמֵּר - he carefully guarded</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-serif">Pual</td>
                    <td className="border border-border p-2">Intensive passive</td>
                    <td className="border border-border p-2">Passive of Piel</td>
                    <td className="border border-border p-2 font-serif">שֻׁמַּר - it was carefully guarded</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2 font-serif">Hiphil</td>
                    <td className="border border-border p-2">Causative active</td>
                    <td className="border border-border p-2">Cause someone to do</td>
                    <td className="border border-border p-2 font-serif">הִשְׁמִיר - he caused to guard</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 3: Key Theological Vocabulary</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Covenant Language</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understanding Hebrew vocabulary unlocks central Old Testament themes:
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 my-6">
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">בְּרִית (berit)</h4>
                  <p className="text-muted-foreground">Covenant, binding agreement</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Appears 287 times in OT. Implies a solemn, binding relationship initiated by God.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">חֶסֶד (chesed)</h4>
                  <p className="text-muted-foreground">Lovingkindness, steadfast love</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    God&apos;s covenant loyalty and faithful love. No single English word captures its depth.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">צֶדֶק (tzedek)</h4>
                  <p className="text-muted-foreground">Righteousness, justice</p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Relational faithfulness and right ordering, not just legal status.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h4 className="font-semibold text-foreground mb-3">שָׁלוֹם (shalom)</h4>
                  <p className="text-muted-foreground">Peace, wholeness</p>
                  <p className="text-sm text-muted-foreground mt-2">Complete well-being, not just absence of conflict.</p>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">The Divine Names</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Hebrew uses different names for God that reveal aspects of His character:
            </p>
            <Card className="bg-purple-500/10 border-purple-500/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3">YHWH (יהוה)</h4>
                <p className="text-muted-foreground">
                  The personal, covenant name of God. Often translated &quot;LORD&quot; in English Bibles. Revealed to
                  Moses at the burning bush (Exodus 3:14-15).
                </p>
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3 mt-4">Elohim (אֱלֹהִים)</h4>
                <p className="text-muted-foreground">
                  The generic name for God, emphasizing His power and majesty. Used especially in creation accounts.
                </p>
                <h4 className="text-purple-600 dark:text-purple-400 font-semibold mb-3 mt-4">Adonai (אֲדֹנָי)</h4>
                <p className="text-muted-foreground">
                  &quot;My Lord&quot; - expresses reverence and submission to God&apos;s authority.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Reading Practice: Genesis 1:1</h2>
            <Card className="bg-accent/10 border-accent/20">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-4 text-2xl font-serif direction-rtl">
                  בְּרֵאשִׁ֖ית בָּרָ֣א אֱלֹהִ֑ים
                </h4>
                <p className="text-center text-lg text-foreground mb-4">
                  &quot;In the beginning God created&quot;
                </p>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl font-serif text-accent mb-2 direction-rtl">בְּרֵאשִׁ֖ית</div>
                      <div className="text-sm text-muted-foreground">be-reshit</div>
                      <div className="text-xs text-muted-foreground">&quot;in beginning&quot;</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl font-serif text-accent mb-2 direction-rtl">בָּרָ֣א</div>
                      <div className="text-sm text-muted-foreground">bara</div>
                      <div className="text-xs text-muted-foreground">&quot;he created&quot; (Qal perfect)</div>
                    </CardContent>
                  </Card>
                  <Card className="bg-background">
                    <CardContent className="p-4">
                      <div className="text-2xl font-serif text-accent mb-2 direction-rtl">אֱלֹהִ֑ים</div>
                      <div className="text-sm text-muted-foreground">elohim</div>
                      <div className="text-xs text-muted-foreground">&quot;God&quot;</div>
                    </CardContent>
                  </Card>
                </div>
                <Card className="bg-background mt-4">
                  <CardContent className="p-4">
                    <h5 className="font-semibold text-foreground mb-2">Exegetical Insights:</h5>
                    <ul className="list-disc pl-6 text-sm text-muted-foreground space-y-1">
                      <li>
                        <strong>בָּרָ֣א</strong> is used exclusively of divine creation in the Qal stem
                      </li>
                      <li>
                        <strong>אֱלֹהִ֑ים</strong> is plural in form but singular in meaning (plural of majesty)
                      </li>
                      <li>The absence of definite article with &quot;beginning&quot; may imply absolute beginning</li>
                    </ul>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Course Progress</h2>
            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Your Hebrew Learning Journey</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 1: Alphabet & Basics
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 2: Verb System
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 3: Key Vocabulary
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <span className="font-semibold text-foreground">Lesson 4: Nouns & Syntax</span>
                    <span className="text-blue-600 dark:text-blue-400">Next</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 5: Hebrew Poetry
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-accent/10 border-accent/20 mt-8">
              <CardContent className="p-6">
                <h3 className="text-accent font-semibold mb-4">Continue Your Hebrew Journey</h3>
                <p className="text-muted-foreground mb-4">
                  Ready to dive deeper into Hebrew grammar and begin reading actual biblical texts? Continue to the next
                  lesson to master Hebrew nouns, prepositions, and basic syntax.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button className="bg-primary text-primary-foreground">Continue to Lesson 4</Button>
                  <Button variant="outline">Practice Exercises</Button>
                  <Button variant="outline">
                    <Link href="/community">Join Hebrew Study Group</Link>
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

