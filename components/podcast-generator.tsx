"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, Mic, Clock, Copy, Check, Volume2 } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"

export function PodcastGenerator() {
  const [topic, setTopic] = useState("")
  const [duration, setDuration] = useState<"5" | "15" | "30" | "60">("30")
  const [format, setFormat] = useState<"solo" | "interview" | "conversation">("solo")
  const [audience, setAudience] = useState<"general" | "scholars" | "youth" | "children" | "pastors" | "students">("general")
  const [includeShowNotes, setIncludeShowNotes] = useState(true)
  const [generateVoice, setGenerateVoice] = useState(false)
  const [loading, setLoading] = useState(false)
  const [podcast, setPodcast] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generatingAudio, setGeneratingAudio] = useState(false)

  const handleCopy = async (content: string) => {
    if (!content) return
    
    try {
      await navigator.clipboard.writeText(content)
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
    setPodcast(null)

    try {
      const response = await fetch('/api/content/podcast', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          duration,
          format,
          audience,
          includeShowNotes,
          generateVoice,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate podcast script')
      }

      setPodcast(data.podcast)
      
      // Generate audio if voice was requested
      if (generateVoice && data.podcast?.script) {
        setGeneratingAudio(true)
        try {
          const audioResponse = await fetch('/api/voice/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: data.podcast.script,
              type: 'podcast',
            }),
          })
          
          const audioData = await audioResponse.json()
          
          if (audioResponse.ok && audioData.audio) {
            setPodcast((prev: any) => ({
              ...prev,
              audio: audioData.audio,
            }))
          } else {
            console.warn('Audio generation failed:', audioData.error)
          }
        } catch (audioErr) {
          console.warn('Audio generation error:', audioErr)
        } finally {
          setGeneratingAudio(false)
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate podcast script')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Mic className="h-5 w-5" />
            Podcast Script Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Create complete podcast episodes with scripts and show notes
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
                placeholder="e.g., Understanding Grace, The Book of Romans, Prayer and Fasting"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <Label htmlFor="duration" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Duration
                </Label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="5">5 minutes</option>
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="60">60 minutes</option>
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
                  <option value="solo">Solo</option>
                  <option value="interview">Interview</option>
                  <option value="conversation">Conversation</option>
                </select>
              </div>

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

              <div className="flex items-end">
                <div className="flex items-center space-x-2 w-full">
                  <input
                    type="checkbox"
                    id="showNotes"
                    checked={includeShowNotes}
                    onChange={(e) => setIncludeShowNotes(e.target.checked)}
                    disabled={loading}
                    className="h-4 w-4 rounded border-input"
                  />
                  <Label htmlFor="showNotes" className="cursor-pointer text-sm">
                    Include Show Notes
                  </Label>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="generateVoice" className="text-base flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  Generate Audio
                </Label>
                <p className="text-sm text-muted-foreground">
                  Convert script to voice narration (ElevenLabs)
                </p>
              </div>
              <Switch
                id="generateVoice"
                checked={generateVoice}
                onCheckedChange={setGenerateVoice}
                disabled={loading}
              />
            </div>

            <Button type="submit" disabled={loading || !topic.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Podcast Script...
                </>
              ) : (
                <>
                  <Mic className="mr-2 h-4 w-4" />
                  Generate Podcast Script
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

      {podcast && (
        <Tabs defaultValue="script" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="script">Script</TabsTrigger>
            <TabsTrigger value="notes">Show Notes</TabsTrigger>
          </TabsList>

          <TabsContent value="script" className="mt-6">
            {podcast.audio && (
              <Card className="mb-4">
                <CardContent className="pt-6">
                  <div className="space-y-2">
                    <Label className="flex items-center gap-2">
                      <Volume2 className="h-4 w-4" />
                      Audio Version
                    </Label>
                    <audio controls className="w-full" src={podcast.audio}>
                      Your browser does not support the audio element.
                    </audio>
                    {generatingAudio && (
                      <p className="text-xs text-muted-foreground flex items-center gap-2">
                        <Loader2 className="h-3 w-3 animate-spin" />
                        Generating audio...
                      </p>
                    )}
                  </div>
                </CardContent>
              </Card>
            )}
            
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle>Podcast Script</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      {podcast.topic} • {podcast.duration} minutes • {podcast.format} • {podcast.audience}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(podcast.script || podcast.content)}
                    className="flex-shrink-0"
                    title="Copy script"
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
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed whitespace-pre-wrap font-mono text-sm"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(podcast.script) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notes" className="mt-6">
            <Card>
              <CardHeader>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1">
                    <CardTitle>Show Notes</CardTitle>
                    <p className="text-sm text-muted-foreground">
                      Key points, resources, and next steps for listeners
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleCopy(podcast.showNotes || '')}
                    className="flex-shrink-0"
                    title="Copy show notes"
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
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(podcast.showNotes) }}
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

