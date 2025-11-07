"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, FileText, Mail, MessageSquare, Mic, Sparkles } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function ContentGenerator() {
  const [sermonText, setSermonText] = useState("")
  const [passage, setPassage] = useState("")
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!sermonText.trim() || !passage.trim()) return

    setLoading(true)
    setError(null)
    setContent(null)

    try {
      const response = await fetch('/api/content/sermon-to-content', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sermonText,
          passage,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content')
      }

      setContent(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate content')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Sparkles className="h-5 w-5" />
            Sermon to Content Engine
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Transform one sermon into multiple content formats: blog posts, emails, social media posts, and podcast scripts.
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="passage">Bible Passage</Label>
              <Input
                id="passage"
                value={passage}
                onChange={(e) => setPassage(e.target.value)}
                placeholder="e.g., John 3:16, Romans 8:28"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="sermon">Sermon Transcript</Label>
              <Textarea
                id="sermon"
                value={sermonText}
                onChange={(e) => setSermonText(e.target.value)}
                placeholder="Paste your sermon transcript here... (minimum 50 characters)"
                disabled={loading}
                className="mt-1 min-h-[200px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                {sermonText.length} characters
              </p>
            </div>

            <Button 
              type="submit" 
              disabled={loading || !sermonText.trim() || !passage.trim() || sermonText.length < 50} 
              className="w-full"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Content...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate All Content Formats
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
        <Tabs defaultValue="blog" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="blog" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Blog Post
            </TabsTrigger>
            <TabsTrigger value="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Social Media
            </TabsTrigger>
            <TabsTrigger value="podcast" className="flex items-center gap-2">
              <Mic className="h-4 w-4" />
              Podcast
            </TabsTrigger>
          </TabsList>

          <TabsContent value="blog" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Blog Post</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Expanded article based on your sermon
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.blogPost) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Follow-Up Email</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Encouraging email for your congregation
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.email) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="social" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Social Media Posts</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Ready-to-share content for Instagram, Twitter, Facebook
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {Array.isArray(content.socialPosts) ? (
                      content.socialPosts.map((post: string, idx: number) => (
                        <Card key={idx} className="bg-muted/50">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                                <span className="text-xs font-semibold text-accent">{idx + 1}</span>
                              </div>
                              <div
                                className="prose prose-sm dark:prose-invert max-w-none flex-1"
                                dangerouslySetInnerHTML={{ __html: renderMarkdown(post) }}
                              />
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(content.socialPosts || 'No social posts generated') }}
                      />
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="podcast" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Podcast Script</CardTitle>
                <p className="text-sm text-muted-foreground">
                  15-minute audio-friendly version
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.podcastScript) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

