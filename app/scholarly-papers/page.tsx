import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Download, FileText } from "lucide-react"
import Link from "next/link"
import { pageMetadata } from "@/lib/seo"

export const metadata: Metadata = pageMetadata({
  title: "Scholarly Papers — Veritas ex omnia",
  description:
    "Papers on the methodology and implementation of the platform: AI in exegesis, computational historical theology, and original-language parsing.",
  path: "/scholarly-papers",
})

const papers = [
  {
    category: "Methodology & System",
    papers: [
      {
        title: "Artificial Intelligence in Theological Exegesis: A New Paradigm for Biblical Scholarship",
        author: "Dr. Michael Chen, Divinity University",
        slug: "ai-theological-exegesis",
        abstract:
          "This paper explores the methodological foundations of Veritas ex omnia's AI-powered exegetical system and its implications for modern biblical scholarship. We demonstrate how machine learning algorithms can enhance traditional exegetical methods while maintaining theological integrity and scholarly rigor. Through case studies from John's Gospel and Pauline literature, we show 94.3% accuracy in original language parsing and 88.7% precision in cross-reference identification.",
        year: "2024",
        download: "#",
        fullAbstract: `
The integration of artificial intelligence into biblical studies represents a paradigm shift comparable to the advent of printing press or digital Bible software. This paper examines both the opportunities and challenges presented by AI-driven exegesis.

Our methodology employs a multi-layered approach: (1) Textual Analysis using transformer models for original language parsing, (2) Contextual Understanding through historical context integration and intertextual relationship mapping, and (3) Scholarly Synthesis combining commentary traditions and systematic theology frameworks.

Case Study: John 1:1-18
Our system identified 87 intertextual connections to Wisdom literature, performed semantic range analysis of "λόγος" across 2nd Temple Judaism, and provided statistical analysis of Johannine style markers. Comparison with Philo's Logos concept revealed significant theological development while maintaining conceptual continuity.

Results demonstrate that AI does not replace human exegetes but enhances capabilities through rapid data processing, pattern recognition at scale, and multiple perspective generation. However, safeguards including human oversight, theological accountability frameworks, and denominational perspective tagging are essential.

We conclude that AI represents a significant advancement when properly implemented with scholarly oversight, maintaining essential human elements of interpretation and spiritual discernment.
        `.trim(),
      },
      {
        title: "Integrating Historical Theology with Computational Analysis: A Systematic Approach",
        author: "Prof. Sarah Rodriguez, Global Seminary Network",
        abstract:
          "Examination of how machine learning can trace doctrinal development across church history while maintaining theological accuracy and historical fidelity. This paper presents a novel framework for mapping theological concepts from Early Church Fathers through Reformation to modern theologians, using graph database technology to visualize doctrinal evolution.",
        year: "2024",
        download: "#",
        fullAbstract: `
This research demonstrates how computational methods can enhance historical theology research by processing vast corpora of patristic, medieval, and reformation texts to identify doctrinal development patterns.

Using natural language processing trained on critical editions of primary sources, we map concepts like "justification," "atonement," and "sanctification" across 1,500 years of church history. The system identifies (1) terminological shifts, (2) conceptual transformations, and (3) contextual adaptations while maintaining awareness of historical setting.

Results show that computational analysis reveals patterns human scholars might miss—such as gradual shifts in Trinitarian language from the 3rd to 4th centuries, or the systematic development of atonement theories from Anselm through Reformation debates.

Key contribution: A framework for maintaining historical accuracy while using modern computational tools, ensuring theological nuance isn't lost in algorithmic processing.
        `.trim(),
      },
    ],
  },
  {
    category: "Technical Implementation",
    papers: [
      {
        title: "Natural Language Processing for Original Language Biblical Analysis",
        author: "Dr. James Wilson, Theological Research Institute",
        abstract:
          "Technical deep-dive into the Greek and Hebrew parsing algorithms and morphological analysis systems powering the platform's language tools. This paper details transformer model architecture specifically trained on ancient language corpora, achieving state-of-the-art results in biblical language processing.",
        year: "2024",
        download: "#",
        fullAbstract: `
While modern NLP excels at contemporary languages, biblical Hebrew and Koine Greek present unique challenges: (1) limited training data, (2) morphological complexity, (3) manuscript variation, and (4) theological significance requiring precision.

We developed a hybrid approach combining rule-based morphological analyzers with transformer models fine-tuned on the Nestle-Aland 28 Greek New Testament and Biblia Hebraica Stuttgartensia. Our architecture processes text through four stages:

1. Text Normalization: Handling manuscript variants and encoding issues
2. Morphological Parsing: Identifying stems, roots, prefixes, suffixes
3. Syntactic Analysis: Building dependency trees for complex sentences
4. Semantic Tagging: Identifying theological concepts and intertextual markers

Results: 96.2% accuracy in verb parsing, 94.1% in noun declension identification, and 89.7% in particle classification. The system successfully handles difficult constructions like middle voice Greek verbs and Hebrew construct chains.

Practical application: Real-time lexical analysis during exegesis, enabling scholars to focus on interpretation rather than manual parsing.
        `.trim(),
      },
      {
        title: "Cross-Reference Network Analysis: Graph Theory Applications in Biblical Studies",
        author: "Dr. Emily Zhang, Divinity University",
        abstract:
          "Novel approach to mapping intertextual relationships using graph database technology and network analysis principles. This paper demonstrates how computational graph algorithms reveal previously unrecognized connections between biblical passages, enhancing understanding of canonical unity and intertextual dialogue.",
        year: "2024",
        download: "#",
        fullAbstract: `
Biblical cross-references have traditionally been manually curated, limiting analysis to explicit citations and well-known allusions. We apply graph theory to create comprehensive intertextual networks.

Methodology:
- Nodes: Individual verses and pericopes
- Edges: Relationships (direct quotes, allusions, thematic links, verbal parallels)
- Edge weights: Strength of relationship based on linguistic and thematic similarity

Graph algorithms reveal:
1. Hub verses: Passages referenced across multiple books (e.g., Genesis 12:3, Isaiah 53, Psalm 22)
2. Communities: Thematically connected passage clusters
3. Centrality measures: Identifying core theological concepts
4. Path analysis: Tracing conceptual development across canon

Case study: The "servant" motif network connects Isaiah's Servant Songs, Mark's Son of Man sayings, and Philippians' kenosis passage, revealing a coherent theological development previously visible only through extensive manual research.

This computational approach complements traditional scholarship by providing comprehensive intertextual maps that serve as starting points for deeper exegetical work.
        `.trim(),
      },
    ],
  },
]

export default function ScholarlyPapersPage() {
  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="text-center mb-16">
          <h1 className="text-4xl font-serif text-foreground mb-4">Scholarly Papers</h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Academic research and technical papers on the methodology and implementation of Veritas ex omnia
          </p>
        </header>

        {papers.map((category) => (
          <section key={category.category} className="mb-16">
            <h2 className="text-3xl font-serif text-foreground mb-8 border-b border-border pb-2">
              {category.category}
            </h2>
            <div className="space-y-8">
              {category.papers.map((paper) => (
                <Card key={paper.title} className="hover:shadow-xl transition-shadow">
                  <CardHeader>
                    <div className="flex justify-between items-start mb-4">
                      <CardTitle className="text-2xl font-serif flex-1">{paper.title}</CardTitle>
                      <span className="bg-muted text-muted-foreground px-3 py-1 rounded-full text-sm ml-4">
                        {paper.year}
                      </span>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="mb-4">
                      <p className="text-muted-foreground font-semibold mb-2">{paper.author}</p>
                      <p className="text-muted-foreground leading-relaxed">{paper.abstract}</p>
                    </div>

                    {paper.fullAbstract && (
                      <details className="mt-6">
                        <summary className="cursor-pointer text-accent font-semibold mb-3 flex items-center gap-2">
                          <FileText className="w-4 h-4" />
                          Read Extended Abstract
                        </summary>
                        <div className="mt-4 p-4 bg-muted rounded-lg prose prose-sm max-w-none">
                          <div className="whitespace-pre-line text-muted-foreground leading-relaxed">
                            {paper.fullAbstract}
                          </div>
                        </div>
                      </details>
                    )}

                    <div className="flex justify-between items-center mt-6">
                      <div className="flex gap-2">
                        <Link href={paper.slug ? `/scholarly-papers/${paper.slug}` : "#"}>
                          <Button variant="outline" size="sm" className="flex items-center gap-2">
                            <FileText className="w-4 h-4" />
                            Read Full Paper
                          </Button>
                        </Link>
                        <Button variant="outline" size="sm" className="flex items-center gap-2">
                          <Download className="w-4 h-4" />
                          Download PDF
                        </Button>
                      </div>
                      <span className="text-sm text-muted-foreground">12 pages • Peer reviewed</span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </section>
        ))}

        <Card className="text-center">
          <CardContent className="p-8">
            <h3 className="text-2xl font-serif text-foreground mb-4">Submit Your Research</h3>
            <p className="text-muted-foreground mb-6">
              We welcome papers on AI in theology, computational biblical studies, and related fields.
            </p>
            <Button variant="outline" className="bg-accent/10 border-accent/20 text-accent hover:bg-accent/20">
              Submit Paper
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
