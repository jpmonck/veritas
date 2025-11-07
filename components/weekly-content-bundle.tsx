"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, Sparkles, FileText, Mail, MessageSquare } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function WeeklyContentBundle() {
  const [theme, setTheme] = useState("")
  const [passage, setPassage] = useState("")
  const [audience, setAudience] = useState<"general" | "scholars" | "youth" | "children" | "pastors" | "students">("general")
  const [loading, setLoading] = useState(false)
  const [bundle, setBundle] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!theme.trim()) return

    setLoading(true)
    setError(null)
    setBundle(null)

    try {
      const response = await fetch('/api/content/weekly-bundle', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme,
          passage: passage.trim() || undefined,
          audience,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate weekly bundle')
      }

      setBundle(data.bundle)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate weekly bundle')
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
            Weekly Content Bundle Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Generate a complete week's worth of content: blog post, email newsletter, and 5 social media posts - all on one theme
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="theme">Theme or Topic</Label>
              <Input
                id="theme"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g., The Power of Prayer, Living with Hope, Understanding Grace"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="passage">Optional Bible Passage</Label>
              <Input
                id="passage"
                value={passage}
                onChange={(e) => setPassage(e.target.value)}
                placeholder="e.g., Romans 8:28, Psalm 23 (leave blank if theme-based)"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="audience">Target Audience</Label>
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

            <Button type="submit" disabled={loading || !theme.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Weekly Bundle...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 h-4 w-4" />
                  Generate Weekly Bundle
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

      {bundle && (
        <Tabs defaultValue="blog" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="blog" className="flex items-center gap-2">
              <FileText className="h-4 w-4" />
              Blog Post
            </TabsTrigger>
            <TabsTrigger value="email" className="flex items-center gap-2">
              <Mail className="h-4 w-4" />
              Email Newsletter
            </TabsTrigger>
            <TabsTrigger value="social" className="flex items-center gap-2">
              <MessageSquare className="h-4 w-4" />
              Social Posts (5)
            </TabsTrigger>
          </TabsList>

          <TabsContent value="blog" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Blog Post</CardTitle>
                <p className="text-sm text-muted-foreground">
                  {bundle.theme} • {bundle.audience}
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(bundle.blogPost) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="email" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Email Newsletter</CardTitle>
                <p className="text-sm text-muted-foreground">
                  Ready to send to your congregation
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(bundle.email) }}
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
                  5 ready-to-share posts for Instagram, Twitter, Facebook, LinkedIn
                </p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {Array.isArray(bundle.socialPosts) ? (
                      bundle.socialPosts.map((post: string, idx: number) => (
                        <Card key={idx} className="bg-muted/50">
                          <CardContent className="p-4">
                            <div className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-8 h-8 rounded-full bg-accent/10 flex items-center justify-center">
                                <span className="text-xs font-semibold text-accent">{idx + 1}</span>
                              </div>
                              <div className="flex-1">
                                <div
                                  className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                                  dangerouslySetInnerHTML={{ __html: renderMarkdown(post) }}
                                />
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  className="mt-2"
                                  onClick={() => navigator.clipboard.writeText(post)}
                                >
                                  Copy
                                </Button>
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))
                    ) : (
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(bundle.socialPosts || 'No posts generated') }}
                      />
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      )}
    </div>
  )
}

