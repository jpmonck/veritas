"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, AlertTriangle, FileText, Mail, MessageSquare, Heart } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function CrisisResponseGenerator() {
  const [situation, setSituation] = useState("")
  const [biblicalPerspective, setBiblicalPerspective] = useState("")
  const [audience, setAudience] = useState<"general" | "scholars" | "youth" | "children" | "pastors" | "students">("general")
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!situation.trim() || !biblicalPerspective.trim()) return

    setLoading(true)
    setError(null)
    setContent(null)

    try {
      const response = await fetch('/api/content/crisis-response', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          situation,
          biblicalPerspective,
          audience,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate crisis response')
      }

      setContent(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate crisis response')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card className="border-orange-200 bg-orange-50/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <AlertTriangle className="h-5 w-5 text-accent" />
            Crisis Response Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Generate immediate, theologically-grounded content for crisis situations, current events, or difficult circumstances
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="situation">Describe the Situation</Label>
              <Textarea
                id="situation"
                value={situation}
                onChange={(e) => setSituation(e.target.value)}
                placeholder="e.g., Natural disaster in our community, national tragedy, church conflict, personal loss..."
                disabled={loading}
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="perspective">What Biblical Perspective is Needed?</Label>
              <Textarea
                id="perspective"
                value={biblicalPerspective}
                onChange={(e) => setBiblicalPerspective(e.target.value)}
                placeholder="e.g., Comfort in suffering, hope in darkness, God's sovereignty, community support, forgiveness..."
                disabled={loading}
                className="mt-1 min-h-[100px]"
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
                <option value="general">General Congregation</option>
                <option value="pastors">Pastors/Leaders</option>
                <option value="youth">Youth</option>
                <option value="children">Children</option>
                <option value="scholars">Scholarly Community</option>
                <option value="students">Students</option>
              </select>
            </div>

            <Button type="submit" disabled={loading || !situation.trim() || !biblicalPerspective.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Crisis Response...
                </>
              ) : (
                <>
                  <AlertTriangle className="mr-2 h-4 w-4" />
                  Generate Response Content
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
        <Tabs defaultValue="pastoral" className="w-full">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="pastoral">Pastoral Message</TabsTrigger>
            <TabsTrigger value="blog">Blog Post</TabsTrigger>
            <TabsTrigger value="email">Email</TabsTrigger>
            <TabsTrigger value="social">Social</TabsTrigger>
            <TabsTrigger value="prayer">Prayer</TabsTrigger>
          </TabsList>

          <TabsContent value="pastoral" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Pastoral Message</CardTitle>
                <p className="text-sm text-muted-foreground">For Sunday service or video</p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.pastoralMessage) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="blog" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Blog Post</CardTitle>
                <p className="text-sm text-muted-foreground">For website publication</p>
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
                <CardTitle>Email to Congregation</CardTitle>
                <p className="text-sm text-muted-foreground">Newsletter format</p>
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
                <CardTitle>Social Media Post</CardTitle>
                <p className="text-sm text-muted-foreground">Compassionate and appropriate</p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.socialPost) }}
                  />
                </ScrollArea>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-4"
                  onClick={() => navigator.clipboard.writeText(content.socialPost)}
                >
                  Copy to Clipboard
                </Button>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="prayer" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Heart className="h-5 w-5" />
                  Prayer
                </CardTitle>
                <p className="text-sm text-muted-foreground">For public or private use</p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(content.prayer) }}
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

