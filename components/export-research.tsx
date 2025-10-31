'use client'

import { useState } from 'react'
import { Button } from '@/components/ui/button'
import { Download, FileText, File, Loader2, Copy } from 'lucide-react'

interface ExportData {
  query?: string
  verse?: string
  analysis?: string
  lexicalData?: any
  crossRefs?: any[]
  [key: string]: any
}

interface Props {
  data: ExportData
  title?: string
}

export function ExportResearch({ data, title = 'Research Results' }: Props) {
  const [exporting, setExporting] = useState<string | null>(null)

  const exportAsMarkdown = () => {
    setExporting('markdown')
    try {
      let markdown = `# ${title}\n\n`
      markdown += `Generated on: ${new Date().toLocaleString()}\n\n`

      if (data.query) {
        markdown += `## Query\n\n${data.query}\n\n`
      }

      if (data.verse) {
        markdown += `## Verse\n\n${data.verse}\n\n`
      }

      if (data.analysis) {
        markdown += `## Analysis\n\n${data.analysis}\n\n`
      }

      if (data.lexicalData) {
        markdown += `## Lexical Data\n\n`
        markdown += `**Word**: ${data.lexicalData.word}\n\n`
        markdown += `**Original Language**: ${data.lexicalData.originalLanguage}\n\n`
        markdown += `**Transliteration**: ${data.lexicalData.transliteration}\n\n`
        markdown += `**Definition**: ${data.lexicalData.definition}\n\n`
      }

      if (data.crossRefs && data.crossRefs.length > 0) {
        markdown += `## Cross-References\n\n`
        data.crossRefs.forEach((ref: any) => {
          markdown += `### ${ref.reference}\n\n`
          markdown += `${ref.text}\n\n`
          markdown += `*Type: ${ref.connectionType}*\n\n`
        })
      }

      // Create blob and download
      const blob = new Blob([markdown], { type: 'text/markdown' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${title.replace(/\s+/g, '-').toLowerCase()}-${Date.now()}.md`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } catch (error) {
      console.error('Export error:', error)
    } finally {
      setExporting(null)
    }
  }

  const copyToClipboard = () => {
    setExporting('copy')
    try {
      let text = `${title}\n\n`
      text += `Generated on: ${new Date().toLocaleString()}\n\n`

      if (data.query) {
        text += `Query: ${data.query}\n\n`
      }

      if (data.verse) {
        text += `Verse: ${data.verse}\n\n`
      }

      if (data.analysis) {
        text += `Analysis:\n${data.analysis}\n\n`
      }

      navigator.clipboard.writeText(text).then(() => {
        alert('Copied to clipboard!')
      })
    } catch (error) {
      console.error('Copy error:', error)
    } finally {
      setExporting(null)
    }
  }

  return (
    <div className="flex gap-2">
      <Button
        variant="outline"
        size="sm"
        onClick={exportAsMarkdown}
        disabled={!!exporting}
      >
        {exporting === 'markdown' ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Exporting...
          </>
        ) : (
          <>
            <FileText className="h-4 w-4 mr-2" />
            Export Markdown
          </>
        )}
      </Button>
      <Button
        variant="outline"
        size="sm"
        onClick={copyToClipboard}
        disabled={!!exporting}
      >
        {exporting === 'copy' ? (
          <>
            <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            Copying...
          </>
        ) : (
          <>
            <Copy className="h-4 w-4 mr-2" />
            Copy
          </>
        )}
      </Button>
    </div>
  )
}
