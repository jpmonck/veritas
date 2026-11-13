import type { Metadata } from "next"
import { Card, CardContent } from "@/components/ui/card"
import { renderMarkdown } from "@/lib/utils/markdown"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { docsMetadata } from "@/lib/seo"
import fs from 'fs'

export const metadata: Metadata = docsMetadata("word-studies-semantic-analysis")
import path from 'path'

export default function WordStudiesSemanticAnalysisPage() {
  const filePath = path.join(process.cwd(), 'content', 'docs', 'word-studies-semantic-analysis.md')
  const content = fs.existsSync(filePath) 
    ? fs.readFileSync(filePath, 'utf-8')
    : '# Word Studies & Semantic Analysis\n\nDocumentation coming soon...'

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <Link href="/documentation" className="inline-flex items-center gap-2 text-muted-foreground hover:text-accent mb-8">
          <ArrowLeft className="w-4 h-4" />
          Back to Documentation
        </Link>

        <Card>
          <CardContent className="p-8">
            <div
              className="prose prose-lg dark:prose-invert max-w-none"
              dangerouslySetInnerHTML={{ __html: renderMarkdown(content) }}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  )
}

