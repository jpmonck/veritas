"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, FileText, BookOpen, Copy, Check } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"

export function BlogGenerator() {
  const [topic, setTopic] = useState("")
  const [audience, setAudience] = useState<"general" | "scholars" | "youth" | "children" | "pastors" | "students">("general")
  const [length, setLength] = useState<"short" | "medium" | "long" | "comprehensive">("medium")
  const [style, setStyle] = useState<"academic" | "accessible" | "devotional" | "practical">("accessible")
  const [format, setFormat] = useState<"article" | "list" | "qa" | "narrative">("article")
  const [includeScripture, setIncludeScripture] = useState(true)
  const [includeApplication, setIncludeApplication] = useState(true)
  const [loading, setLoading] = useState(false)
  const [blogPost, setBlogPost] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const handleCopy = async () => {
    if (!blogPost?.content) return
    
    try {
      await navigator.clipboard.writeText(blogPost.content)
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
    setBlogPost(null)

    try {
      const response = await fetch('/api/content/blog', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          audience,
          length,
          style,
          format,
          includeScripture,
          includeApplication,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate blog post')
      }

      setBlogPost(data.blogPost)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate blog post')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <FileText className="h-5 w-5" />
            Blog Post Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Create comprehensive theological articles for your blog or website
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="topic">Topic</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., The Doctrine of Grace, Understanding the Trinity, Hope in Suffering"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="audience">Audience</Label>
                <select
                  id="audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="general">General</option>
                  <option value="scholars">Scholars</option>
                  <option value="youth">Youth</option>
                  <option value="children">Children</option>
                  <option value="pastors">Pastors</option>
                  <option value="students">Students</option>
                </select>
              </div>

              <div>
                <Label htmlFor="length">Length</Label>
                <select
                  id="length"
                  value={length}
                  onChange={(e) => setLength(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="short">Short (~800 words)</option>
                  <option value="medium">Medium (~1200 words)</option>
                  <option value="long">Long (~2000 words)</option>
                  <option value="comprehensive">Comprehensive (~3000 words)</option>
                </select>
              </div>

              <div>
                <Label htmlFor="style">Style</Label>
                <select
                  id="style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="academic">Academic</option>
                  <option value="accessible">Accessible</option>
                  <option value="devotional">Devotional</option>
                  <option value="practical">Practical</option>
                </select>
              </div>

              <div>
                <Label htmlFor="format">Format</Label>
                <select
                  id="format"
                  value={format}
                  onChange={(e) => setFormat(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="article">Article</option>
                  <option value="list">List</option>
                  <option value="qa">Q&A</option>
                  <option value="narrative">Narrative</option>
                </select>
              </div>
            </div>

            <div className="flex gap-6">
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="scripture"
                  checked={includeScripture}
                  onChange={(e) => setIncludeScripture(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="scripture" className="cursor-pointer">
                  Include Scripture References
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="application"
                  checked={includeApplication}
                  onChange={(e) => setIncludeApplication(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="application" className="cursor-pointer">
                  Include Practical Application
                </Label>
              </div>
            </div>

            <Button type="submit" disabled={loading || !topic.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Blog Post...
                </>
              ) : (
                <>
                  <BookOpen className="mr-2 h-4 w-4" />
                  Generate Blog Post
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

      {blogPost && (
        <Card>
          <CardHeader>
            <CardTitle>Blog Post</CardTitle>
            <p className="text-sm text-muted-foreground">
              {blogPost.topic} • {blogPost.audience} • {blogPost.length} • {blogPost.wordCount} words
            </p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div
                className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(blogPost.content) }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

