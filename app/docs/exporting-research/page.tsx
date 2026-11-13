import type { Metadata } from "next"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { renderMarkdown } from "@/lib/utils/markdown"
import { docsMetadata } from "@/lib/seo"
import fs from 'fs'
import path from 'path'

export const metadata: Metadata = docsMetadata("exporting-research")

export default function ExportingResearchPage() {
  const filePath = path.join(process.cwd(), 'content', 'docs', 'exporting-research.md')
  const content = fs.existsSync(filePath) 
    ? fs.readFileSync(filePath, 'utf-8')
    : '# Exporting Research & Content\n\nDocumentation coming soon...'

  return (
    <div className="min-h-screen bg-background py-12">
      <div className="container mx-auto px-4 max-w-4xl">
        <header className="mb-8">
          <h1 className="text-4xl font-serif text-foreground mb-4">Exporting Research & Content</h1>
          <p className="text-xl text-muted-foreground">
            Learn how to export your research in multiple formats for sharing, publishing, or further study
          </p>
        </header>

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

