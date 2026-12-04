import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { BookOpen, Clock, TrendingUp } from "lucide-react"
import { AuthorialFingerprintExplorer } from "@/components/authorial-fingerprint-explorer"
import { CommentaryPanel } from "@/components/commentary-panel"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Research Guides — Veritas ex omnia",
  description:
    "Step-by-step methods for grammatical-historical exegesis, historical theology, intertextual analysis, and original-language word studies.",
  path: "/research-guides",
})

interface ResearchGuide {
  title: string
  level: string
  time: string
  description: string
  slug: string
  /** Present only on guides that have a full write-up behind the slug. */
  hasFullContent?: boolean
  content?: {
    introduction: string
    steps: Array<{ title: string; content: string }>
    example?: { passage: string; analysis: string }
  }
}

interface ResearchGuideCategory {
  category: string
  guides: ResearchGuide[]
}

// Annotated so guides without a `content` body stay part of one shape; without
// it the literal array becomes a union and `guide.content` is not accessible.
const guides: ResearchGuideCategory[] = [
  {
    category: "Exegetical Methods",
    guides: [
      {
        title: "Grammatical-Historical Exegesis",
        level: "Intermediate",
        time: "45 min",
        description: "Step-by-step guide to contextual biblical interpretation",
        slug: "grammatical-historical",
        hasFullContent: true,
        content: {
          introduction:
            "Grammatical-historical exegesis is the foundational method of biblical interpretation that seeks to understand the author's intended meaning through analysis of grammar, historical context, and literary structure.",
          steps: [
            {
              title: "Step 1: Establish the Text",
              content:
                "Compare manuscript variations, consult critical editions (NA28, BHS), and note significant textual variants. Example: John 1:18 has two readings—'only begotten God' vs 'only begotten Son'—affecting Christology.",
            },
            {
              title: "Step 2: Analyze Grammar & Syntax",
              content:
                "Parse verbs (tense, voice, mood), identify sentence structure, and note significant particles. Example: Romans 5:1's ἔχομεν (declarative) vs ἔχωμεν (hortatory) affects whether Paul is stating assurance or giving exhortation.",
            },
            {
              title: "Step 3: Historical Context",
              content:
                "Consider original audience, historical events referenced, and cultural practices. Example: 1 Corinthians 8-10's discussion of food sacrificed to idols reflects temple meat market practices.",
            },
            {
              title: "Step 4: Literary Context",
              content:
                "Examine immediate context (paragraph), section context (pericope), and overall book context to understand the passage's place in the author's argument.",
            },
            {
              title: "Step 5: Theological Synthesis",
              content:
                "Connect to broader biblical themes, consider systematic theology implications, and responsibly apply to contemporary context while avoiding anachronism.",
            },
          ],
          example: {
            passage: "Philippians 2:5-11",
            analysis:
              "The Christ Hymn demonstrates high Christology through: 1) Pre-existence ('ἐν μορφῇ θεοῦ'), 2) Kenosis language (emptying), 3) Exaltation theme, and 4) Ethical application as exhortation based on Christ's example.",
          },
        },
      },
      {
        title: "Original Language Word Studies",
        level: "Advanced",
        time: "60 min",
        description: "Master Greek and Hebrew lexical analysis",
        slug: "word-studies",
        hasFullContent: true,
        content: {
          introduction:
            "Word studies unlock the richness of biblical meaning through careful examination of original language terms, their usage across Scripture, and their semantic range.",
          steps: [
            {
              title: "Select the Right Word",
              content:
                "Identify key terms worthy of study—theologically significant words, repeated terms, or words that seem crucial to the author's argument.",
            },
            {
              title: "Examine Lexical Range",
              content:
                "Use authoritative lexicons (BDAG for Greek, HALOT for Hebrew) to understand the full semantic range of the word, not just one definition.",
            },
            {
              title: "Study Contextual Usage",
              content:
                "Examine how the word is used throughout the biblical corpus and in contemporary literature to understand authorial intent.",
            },
            {
              title: "Compare Translations",
              content:
                "Review multiple English translations to see how different translators rendered the term, revealing nuances and interpretive decisions.",
            },
          ],
        },
      },
      {
        title: "Intertextual Analysis",
        level: "Intermediate",
        time: "40 min",
        description: "Tracing OT/NT connections and biblical conversations",
        slug: "intertextual-analysis",
        hasFullContent: true,
        content: {
          introduction:
            "Intertextual analysis reveals how biblical authors quote, allude to, and transform earlier Scriptures, creating rich layers of meaning.",
          steps: [
            {
              title: "Identify References",
              content:
                "Recognize direct quotations, indirect allusions, and thematic echoes between Old and New Testament passages.",
            },
            {
              title: "Examine Citation Methods",
              content:
                "Study how NT authors quote the OT—direct citation, paraphrase, composite citations, or conceptual borrowing.",
            },
            {
              title: "Analyze Transformation",
              content:
                "Determine how the NT author has adapted or reinterpreted the OT text for their new context while maintaining continuity.",
            },
          ],
        },
      },
    ],
  },
  {
    category: "Theological Research",
    guides: [
      {
        title: "Systematic Theology Research",
        level: "Beginner",
        time: "25 min",
        description: "Mapping doctrines across Scripture",
        slug: "systematic",
      },
      {
        title: "Historical Theology Timeline",
        level: "Intermediate",
        time: "50 min",
        description: "Tracing doctrinal development through church history",
        slug: "historical-timeline",
        hasFullContent: true,
      },
      {
        title: "Comparative Theology Analysis",
        level: "Advanced",
        time: "50 min",
        description: "Understanding different theological traditions",
        slug: "comparative",
      },
    ],
  },
  {
    category: "Practical Ministry",
    guides: [
      {
        title: "From Exegesis to Sermon",
        level: "Beginner",
        time: "35 min",
        description: "Turning research into impactful messages",
        slug: "exegesis-to-sermon",
      },
      {
        title: "Small Group Study Preparation",
        level: "Beginner",
        time: "20 min",
        description: "Creating engaging group discussions",
        slug: "small-group",
      },
      {
        title: "Academic Paper Writing",
        level: "Advanced",
        time: "60 min",
        description: "Scholarly research and publication guidance",
        slug: "academic-paper",
      },
    ],
  },
]

export default function ResearchGuidesPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-6xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Research Guides</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Step-by-step methodologies for rigorous theological research and study
          </p>
        </header>

        {guides.map((category) => (
          <section key={category.category} className="mb-16">
            <h2 className="text-3xl font-serif text-foreground mb-8 border-b border-border pb-2">
              {category.category}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {category.guides.map((guide) => (
                <Card key={guide.title} className="hover:shadow-xl transition-shadow flex flex-col">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-4">
                      <span className="bg-accent/20 text-accent px-3 py-1 rounded-full text-sm font-semibold">
                        {guide.level}
                      </span>
                      <span className="text-muted-foreground text-sm flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {guide.time}
                      </span>
                    </div>
                    <CardTitle className="font-serif">{guide.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1 flex flex-col">
                    <p className="text-muted-foreground mb-4 flex-1">{guide.description}</p>
                    {guide.content && (
                      <div className="mb-4 p-3 bg-muted rounded-lg">
                        <p className="text-sm text-muted-foreground mb-2">{guide.content.introduction}</p>
                        {guide.content.example && (
                          <div className="mt-2 pt-2 border-t border-border">
                            <p className="text-xs font-semibold text-accent mb-1">Example: {guide.content.example.passage}</p>
                            <p className="text-xs text-muted-foreground">{guide.content.example.analysis}</p>
                          </div>
                        )}
                      </div>
                    )}
                    {guide.hasFullContent ? (
                      <Link href={`/research-guides/${guide.slug}`} className="w-full">
                        <Button className="w-full mt-auto">Start Guide</Button>
                      </Link>
                    ) : (
                      /*
                       * Five cards name a guide with no page behind it. Linking
                       * them sent the reader to a 404, so the card says plainly
                       * that the write-up does not exist yet instead of
                       * pretending a destination.
                       */
                      <span className="mt-auto flex w-full items-center justify-center rounded-md border border-border bg-muted px-4 py-2 text-sm text-muted-foreground">
                        In preparation
                      </span>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <section className="mb-20">
          <CommentaryPanel
            reference="John 3:16"
            scope="verse"
            allowReferenceSearch
            title="Commentary Dossier"
          />
        </section>

        <Card className="text-center">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4">Can&apos;t Find What You Need?</h3>
            <p className="text-muted-foreground mb-6">
              Suggest new research guides or request specific methodology tutorials.
            </p>
            <Button variant="outline" className="bg-accent/10 border-accent/20 text-accent hover:bg-accent/20" asChild>
              <Link href="/community">Suggest a Guide</Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      <section className="mt-20">
        <AuthorialFingerprintExplorer />
      </section>
    </div>
  )
}
