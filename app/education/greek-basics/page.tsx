import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, CheckCircle2, Lock } from "lucide-react"

export default function GreekBasicsCourse() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-12 border-b border-border pb-8">
          <h1 className="text-4xl font-serif text-foreground mb-4">Biblical Greek: Foundations</h1>
          <p className="text-xl text-muted-foreground mb-6">
            A comprehensive introduction to Koine Greek for biblical studies
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-sm">
            <span className="bg-accent/20 text-accent px-3 py-1 rounded-full">8 Lessons</span>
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
            <h2 className="text-3xl font-serif text-foreground mb-4">Course Overview</h2>
            <p className="text-muted-foreground leading-relaxed">
              This course provides a solid foundation in Koine Greek, the common Greek of the New Testament era.
              You&apos;ll learn to read and understand the Greek New Testament, conduct basic word studies, and appreciate
              the nuances that translations often miss.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Learning Objectives</h4>
                <ul className="list-disc pl-6 space-y-2 text-muted-foreground">
                  <li>Master the Greek alphabet and pronunciation</li>
                  <li>Understand basic Greek grammar and syntax</li>
                  <li>Build a foundational vocabulary of 150+ words</li>
                  <li>Read and translate simple New Testament passages</li>
                  <li>Conduct basic word studies using original language tools</li>
                </ul>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 1: The Greek Alphabet</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Learning the Letters</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              The Greek alphabet has 24 letters. Many will look familiar, as our English alphabet derives from Greek
              through Latin.
            </p>

            <Card className="mb-6">
              <CardHeader>
                <CardTitle className="text-lg font-serif">Greek Alphabet Table</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {[
                    { letter: "Α α", name: "Alpha", sound: "a as in father" },
                    { letter: "Β β", name: "Beta", sound: "b as in boy" },
                    { letter: "Γ γ", name: "Gamma", sound: "g as in go" },
                    { letter: "Δ δ", name: "Delta", sound: "d as in dog" },
                    { letter: "Ε ε", name: "Epsilon", sound: "e as in met" },
                    { letter: "Ζ ζ", name: "Zeta", sound: "z as in zoo" },
                    { letter: "Η η", name: "Eta", sound: "ē as in they" },
                    { letter: "Θ θ", name: "Theta", sound: "th as in thing" },
                    { letter: "Ι ι", name: "Iota", sound: "i as in machine" },
                    { letter: "Κ κ", name: "Kappa", sound: "k as in king" },
                    { letter: "Λ λ", name: "Lambda", sound: "l as in love" },
                    { letter: "Μ μ", name: "Mu", sound: "m as in mother" },
                    { letter: "Ν ν", name: "Nu", sound: "n as in never" },
                    { letter: "Ξ ξ", name: "Xi", sound: "x as in axe" },
                    { letter: "Ο ο", name: "Omicron", sound: "o as in not" },
                    { letter: "Π π", name: "Pi", sound: "p as in paper" },
                    { letter: "Ρ ρ", name: "Rho", sound: "r as in red" },
                    { letter: "Σ σ/ς", name: "Sigma", sound: "s as in sun" },
                    { letter: "Τ τ", name: "Tau", sound: "t as in top" },
                    { letter: "Υ υ", name: "Upsilon", sound: "u as in rule" },
                    { letter: "Φ φ", name: "Phi", sound: "ph as in phone" },
                    { letter: "Χ χ", name: "Chi", sound: "ch as in loch" },
                    { letter: "Ψ ψ", name: "Psi", sound: "ps as in lapse" },
                    { letter: "Ω ω", name: "Omega", sound: "ō as in go" },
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

            <h3 className="text-2xl font-serif text-foreground mb-3">Pronunciation Practice</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Koine Greek pronunciation follows these basic rules:
            </p>
            <ul className="space-y-2 text-muted-foreground">
              <li>
                <strong>Gamma</strong> before κ, γ, χ, ξ is pronounced like &quot;ng&quot; in sing
              </li>
              <li>
                <strong>Diphthongs</strong> combine vowel sounds (αι, ει, οι, αυ, ευ, ου)
              </li>
              <li>
                <strong>Breathing marks</strong> indicate initial vowel sounds (rough or smooth)
              </li>
            </ul>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Interactive Exercise: Letter Recognition</h4>
                <p className="text-muted-foreground mb-4">
                  Practice identifying Greek letters with this interactive quiz:
                </p>
                <Card className="bg-background border border-border">
                  <CardContent className="p-4">
                    <p className="text-center text-lg font-serif text-foreground mb-4">
                      What letter is this? <span className="text-2xl text-accent">Λ</span>
                    </p>
                    <div className="grid grid-cols-2 gap-2">
                      <Button variant="outline" size="sm">
                        Alpha
                      </Button>
                      <Button variant="outline" size="sm">
                        Beta
                      </Button>
                      <Button variant="outline" size="sm" className="bg-accent/20">
                        Lambda
                      </Button>
                      <Button variant="outline" size="sm">
                        Delta
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 2: Nouns and Cases</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Case System</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Greek uses case endings to show a noun&apos;s function in a sentence. There are five cases:
            </p>

            <div className="overflow-x-auto my-6">
              <table className="w-full border-collapse border border-border">
                <thead className="bg-muted">
                  <tr>
                    <th className="border border-border p-2 text-left">Case</th>
                    <th className="border border-border p-2 text-left">Function</th>
                    <th className="border border-border p-2 text-left">Example (λόγος)</th>
                    <th className="border border-border p-2 text-left">Translation</th>
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td className="border border-border p-2">Nominative</td>
                    <td className="border border-border p-2">Subject</td>
                    <td className="border border-border p-2 font-serif">λόγος</td>
                    <td className="border border-border p-2">the word (as subject)</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Genitive</td>
                    <td className="border border-border p-2">Possession</td>
                    <td className="border border-border p-2 font-serif">λόγου</td>
                    <td className="border border-border p-2">of the word</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Dative</td>
                    <td className="border border-border p-2">Indirect Object</td>
                    <td className="border border-border p-2 font-serif">λόγῳ</td>
                    <td className="border border-border p-2">to/for the word</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Accusative</td>
                    <td className="border border-border p-2">Direct Object</td>
                    <td className="border border-border p-2 font-serif">λόγον</td>
                    <td className="border border-border p-2">the word (as object)</td>
                  </tr>
                  <tr>
                    <td className="border border-border p-2">Vocative</td>
                    <td className="border border-border p-2">Direct Address</td>
                    <td className="border border-border p-2 font-serif">λόγε</td>
                    <td className="border border-border p-2">O word!</td>
                  </tr>
                </tbody>
              </table>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3 mt-8">First Declension Nouns</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              First declension nouns are typically feminine and end in -α or -η in the nominative singular.
            </p>

            <Card className="bg-accent/10 border-accent/20 mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Practice: John 1:1</h4>
                <p className="font-serif text-xl text-center text-foreground mb-4">Ἐν ἀρχῇ ἦν ὁ λόγος</p>
                <p className="text-muted-foreground mb-2">Let&apos;s break this down:</p>
                <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
                  <li>
                    <strong>Ἐν ἀρχῇ</strong> - &quot;In beginning&quot; (dative case showing time when)
                  </li>
                  <li>
                    <strong>ἦν</strong> - &quot;was&quot; (imperfect tense of εἰμί)
                  </li>
                  <li>
                    <strong>ὁ λόγος</strong> - &quot;the word&quot; (nominative case, subject)
                  </li>
                </ul>
                <p className="mt-3 font-semibold text-foreground">Translation: &quot;In the beginning was the Word.&quot;</p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Lesson 3: Greek Verbs - The Heart of the Matter</h2>

            <h3 className="text-2xl font-serif text-foreground mb-3">Verb Aspects</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Greek verbs emphasize aspect (kind of action) rather than time (when action occurs):
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-6">
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl text-accent mb-2">Present</div>
                  <div className="text-sm text-muted-foreground">Continuous action</div>
                  <div className="text-xs text-muted-foreground mt-2">λέγω - I am saying</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl text-accent mb-2">Aorist</div>
                  <div className="text-sm text-muted-foreground">Simple action</div>
                  <div className="text-xs text-muted-foreground mt-2">εἶπον - I said</div>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-4 text-center">
                  <div className="text-2xl text-accent mb-2">Perfect</div>
                  <div className="text-sm text-muted-foreground">Completed with results</div>
                  <div className="text-xs text-muted-foreground mt-2">λέλυκα - I have loosed</div>
                </CardContent>
              </Card>
            </div>

            <h3 className="text-2xl font-serif text-foreground mb-3">The Importance of Aspect in Exegesis</h3>
            <p className="text-muted-foreground leading-relaxed mb-4">
              Understanding verb aspect can reveal important theological insights:
            </p>

            <Card className="bg-muted mt-6">
              <CardContent className="p-6">
                <h4 className="text-accent font-semibold mb-3">Example: John 3:16</h4>
                <p className="font-serif text-lg text-center mb-2">οὕτως γὰρ ἠγάπησεν ὁ θεὸς τὸν κόσμον</p>
                <p className="text-muted-foreground mb-2">
                  <strong>ἠγάπησεν</strong> - aorist tense of ἀγαπάω
                </p>
                <ul className="list-disc pl-6 space-y-1 text-muted-foreground">
                  <li>Aorist aspect indicates a specific, completed action</li>
                  <li>Emphasizes the definite, historical nature of God&apos;s love demonstrated in Christ</li>
                  <li>Contrasts with present tense which would indicate ongoing loving</li>
                </ul>
                <p className="mt-3 font-semibold text-foreground">
                  The aorist highlights the decisive, once-for-all demonstration of God&apos;s love in sending Jesus.
                </p>
              </CardContent>
            </Card>
          </section>

          <section className="mb-12">
            <h2 className="text-3xl font-serif text-foreground mb-4">Course Progress and Next Steps</h2>

            <Card>
              <CardHeader>
                <CardTitle className="font-serif">Your Learning Path</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 1: Alphabet
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-accent/10 rounded-lg border border-accent/20">
                    <span className="font-semibold text-foreground flex items-center gap-2">
                      <CheckCircle2 className="w-5 h-5 text-accent" />
                      Lesson 2: Nouns & Cases
                    </span>
                    <span className="text-accent">Completed</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-blue-500/10 rounded-lg border border-blue-500/20">
                    <span className="font-semibold text-foreground">Lesson 3: Verbs & Aspect</span>
                    <span className="text-blue-600 dark:text-blue-400">In Progress</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 4: Prepositions & Particles
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                  <div className="flex items-center justify-between p-3 bg-muted rounded-lg border border-border">
                    <span className="font-semibold text-muted-foreground flex items-center gap-2">
                      <Lock className="w-5 h-5" />
                      Lesson 5: Sentence Structure
                    </span>
                    <span className="text-muted-foreground">Locked</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-accent/10 border-accent/20 mt-8">
              <CardContent className="p-6">
                <h3 className="text-accent font-semibold mb-4">Continue Your Greek Journey</h3>
                <p className="text-muted-foreground mb-4">
                  Ready to move to the next lesson? Continue building your Greek skills with our interactive exercises
                  and real New Testament passages.
                </p>
                <div className="flex flex-wrap gap-4">
                  <Button className="bg-primary text-primary-foreground">Continue to Lesson 4</Button>
                  <Button variant="outline">Practice Exercises</Button>
                  <Button variant="outline">
                    <Link href="/community">Join Greek Study Group</Link>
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

