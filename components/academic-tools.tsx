"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, GraduationCap, FileText, Copy, Check } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function AcademicTools() {
  const [type, setType] = useState<"abstract" | "proposal" | "commentary" | "paper">("abstract")
  const [topic, setTopic] = useState("")
  const [passage, setPassage] = useState("")
  const [context, setContext] = useState("")
  const [requirements, setRequirements] = useState("")
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!content?.content) return
    
    try {
      await navigator.clipboard.writeText(content.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    setContent(null)

    try {
      const response = await fetch('/api/content/academic', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type,
          topic,
          passage: passage.trim() || undefined,
          context: context.trim() || undefined,
          requirements: requirements.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate academic content')
      }

      setContent(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate academic content')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <GraduationCap className="h-5 w-5" />
            Academic Content Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Generate academic abstracts, research proposals, biblical commentary, or complete papers
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="type">Content Type</Label>
              <select
                id="type"
                value={type}
                onChange={(e) => setType(e.target.value as any)}
                disabled={loading}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
              >
                <option value="abstract">Conference Abstract / Journal Abstract</option>
                <option value="proposal">Research Proposal / Book Proposal</option>
                <option value="commentary">Biblical Commentary</option>
                <option value="paper">Academic Paper</option>
              </select>
            </div>

            <div>
              <Label htmlFor="topic">Topic or Research Question</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., The role of suffering in Pauline theology, The historical development of the doctrine of justification..."
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="passage">Primary Bible Passage (Optional)</Label>
              <Input
                id="passage"
                value={passage}
                onChange={(e) => setPassage(e.target.value)}
                placeholder="e.g., Romans 8:18-30, 2 Corinthians 4:7-18"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="context">Additional Context (Optional)</Label>
              <Textarea
                id="context"
                value={context}
                onChange={(e) => setContext(e.target.value)}
                placeholder="e.g., This is for a conference on Pauline theology, addressing the intersection of suffering and hope..."
                disabled={loading}
                className="mt-1 min-h-[80px]"
              />
            </div>

            <div>
              <Label htmlFor="requirements">Specific Requirements (Optional)</Label>
              <Textarea
                id="requirements"
                value={requirements}
                onChange={(e) => setRequirements(e.target.value)}
                placeholder="e.g., Must engage with N.T. Wright and John Piper, word limit 300 words, include methodology section..."
                disabled={loading}
                className="mt-1 min-h-[80px]"
              />
            </div>

            <Button type="submit" disabled={loading || !topic.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating {type}...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Generate {type.charAt(0).toUpperCase() + type.slice(1)}
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <Card className="border-destructive">
          <CardContent className="pt-6">
            <p className="text-destructive">{error}</p>
          </CardContent>
        </Card>
      )}

      {content && (
        <Card>
          <CardHeader>
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <CardTitle>
                  {type.charAt(0).toUpperCase() + type.slice(1)}: {content.topic}
                </CardTitle>
                <p className="text-sm text-muted-foreground">
                  {type === 'abstract' && 'Ready for submission'}
                  {type === 'proposal' && 'Complete research proposal'}
                  {type === 'commentary' && 'Verse-by-verse commentary'}
                  {type === 'paper' && 'Complete academic paper'}
                </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="flex-shrink-0"
                title="Copy content"
              >
                {copied ? (
                  <>
                    <Check className="h-4 w-4 mr-2" />
                    Copied!
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </>
                )}
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[700px] pr-4">
              <div
                className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(content.content) }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

