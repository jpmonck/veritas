"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, Instagram, Twitter, Facebook, Linkedin, Video } from "lucide-react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"

const platformIcons = {
  instagram: Instagram,
  twitter: Twitter,
  facebook: Facebook,
  linkedin: Linkedin,
  tiktok: Video,
}

export function SocialGenerator() {
  const [platform, setPlatform] = useState<"instagram" | "twitter" | "facebook" | "linkedin" | "tiktok">("instagram")
  const [contentType, setContentType] = useState<"verse" | "quote" | "thread" | "story" | "reel">("verse")
  const [passage, setPassage] = useState("")
  const [topic, setTopic] = useState("")
  const [loading, setLoading] = useState(false)
  const [content, setContent] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passage.trim() && !topic.trim()) return

    setLoading(true)
    setError(null)
    setContent(null)

    try {
      const response = await fetch('/api/content/social', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform,
          contentType,
          passage: passage.trim() || undefined,
          topic: topic.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate social content')
      }

      setContent(data.content)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate social content')
    } finally {
      setLoading(false)
    }
  }

  const PlatformIcon = platformIcons[platform]

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <PlatformIcon className="h-5 w-5" />
            Social Media Content Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Create platform-specific content for Instagram, Twitter, Facebook, LinkedIn, and TikTok
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="platform">Platform</Label>
                <select
                  id="platform"
                  value={platform}
                  onChange={(e) => setPlatform(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="instagram">Instagram</option>
                  <option value="twitter">Twitter/X</option>
                  <option value="facebook">Facebook</option>
                  <option value="linkedin">LinkedIn</option>
                  <option value="tiktok">TikTok</option>
                </select>
              </div>

              <div>
                <Label htmlFor="contentType">Content Type</Label>
                <select
                  id="contentType"
                  value={contentType}
                  onChange={(e) => setContentType(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="verse">Verse Image Caption</option>
                  <option value="quote">Quote Card</option>
                  <option value="thread">Twitter Thread</option>
                  <option value="story">Story Sequence</option>
                  <option value="reel">Reel Script</option>
                </select>
              </div>
            </div>

            <Tabs defaultValue="passage" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="passage">By Passage</TabsTrigger>
                <TabsTrigger value="topic">By Topic</TabsTrigger>
              </TabsList>
              
              <TabsContent value="passage" className="space-y-4">
                <div>
                  <Label htmlFor="passage">Bible Passage</Label>
                  <Input
                    id="passage"
                    value={passage}
                    onChange={(e) => {
                      setPassage(e.target.value)
                      setTopic("")
                    }}
                    placeholder="e.g., John 3:16, Psalm 23:1"
                    disabled={loading}
                    className="mt-1"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="topic" className="space-y-4">
                <div>
                  <Label htmlFor="topic">Topic or Theme</Label>
                  <Input
                    id="topic"
                    value={topic}
                    onChange={(e) => {
                      setTopic(e.target.value)
                      setPassage("")
                    }}
                    placeholder="e.g., grace, hope, forgiveness"
                    disabled={loading}
                    className="mt-1"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <Button type="submit" disabled={loading || (!passage.trim() && !topic.trim())} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Content...
                </>
              ) : (
                <>
                  <PlatformIcon className="mr-2 h-4 w-4" />
                  Generate Social Content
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
            <CardTitle className="flex items-center gap-2">
              <PlatformIcon className="h-4 w-4" />
              {platform.charAt(0).toUpperCase() + platform.slice(1)} Content
            </CardTitle>
            <p className="text-sm text-muted-foreground">
              {content.contentType} • {content.passage || content.topic}
            </p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div
                className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(content.text) }}
              />
            </ScrollArea>
            <div className="mt-4 flex gap-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigator.clipboard.writeText(content.text)}
              >
                Copy to Clipboard
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

