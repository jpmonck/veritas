"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Book, Clock, Users, Copy, Check, Volume2 } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"

export function SermonGenerator() {
  const [passage, setPassage] = useState("")
  const [duration, setDuration] = useState<"15" | "30" | "45" | "60">("30")
  const [style, setStyle] = useState<"expository" | "topical" | "narrative" | "thematic">("expository")
  const [audience, setAudience] = useState<"general" | "youth" | "children" | "scholars">("general")
  const [includeIllustrations, setIncludeIllustrations] = useState(true)
  const [includeApplication, setIncludeApplication] = useState(true)
  const [personalAnecdotes, setPersonalAnecdotes] = useState("")
  const [generateVoice, setGenerateVoice] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sermon, setSermon] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generatingAudio, setGeneratingAudio] = useState(false)

  const handleCopy = async () => {
    if (!sermon?.content) return
    
    try {
      // Extract plain text from HTML if needed, or use raw content
      const textToCopy = sermon.content
      await navigator.clipboard.writeText(textToCopy)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passage.trim()) return

    setLoading(true)
    setError(null)
    setSermon(null)

    try {
      const response = await fetch('/api/sermon/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passage,
          duration,
          style,
          audience,
          includeIllustrations,
          includeApplication,
          personalAnecdotes: personalAnecdotes.trim() || undefined,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate sermon')
      }

      setSermon(data.sermon)
      
      // Generate audio if voice was requested
      if (generateVoice && data.sermon?.content) {
        setGeneratingAudio(true)
        try {
          // Extract plain text from markdown for audio generation
          const textContent = data.sermon.content.replace(/[#*`]/g, '').replace(/\n+/g, ' ').trim()
          
          const audioResponse = await fetch('/api/voice/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: textContent,
              type: 'sermon',
            }),
          })
          
          const audioData = await audioResponse.json()
          
          if (audioResponse.ok && audioData.audio) {
            setSermon((prev: any) => ({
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
      setError(err instanceof Error ? err.message : 'Failed to generate sermon')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Book className="h-5 w-5" />
            AI Sermon Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="passage">Bible Passage</Label>
              <Input
                id="passage"
                value={passage}
                onChange={(e) => setPassage(e.target.value)}
                placeholder="e.g., John 3:16, Romans 8:28, Psalm 23"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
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
                  <option value="15">15 minutes</option>
                  <option value="30">30 minutes</option>
                  <option value="45">45 minutes</option>
                  <option value="60">60 minutes</option>
                </select>
              </div>

              <div>
                <Label htmlFor="style">Sermon Style</Label>
                <select
                  id="style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="expository">Expository</option>
                  <option value="topical">Topical</option>
                  <option value="narrative">Narrative</option>
                  <option value="thematic">Thematic</option>
                </select>
              </div>

              <div>
                <Label htmlFor="audience" className="flex items-center gap-2">
                  <Users className="h-4 w-4" />
                  Audience
                </Label>
                <select
                  id="audience"
                  value={audience}
                  onChange={(e) => setAudience(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="general">General</option>
                  <option value="youth">Youth</option>
                  <option value="children">Children</option>
                  <option value="scholars">Scholars</option>
                </select>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex gap-6">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="illustrations"
                    checked={includeIllustrations}
                    onCheckedChange={(checked) => setIncludeIllustrations(checked === true)}
                    disabled={loading}
                  />
                  <Label htmlFor="illustrations" className="cursor-pointer">
                    Include Illustrations
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="application"
                    checked={includeApplication}
                    onCheckedChange={(checked) => setIncludeApplication(checked === true)}
                    disabled={loading}
                  />
                  <Label htmlFor="application" className="cursor-pointer">
                    Include Application Points
                  </Label>
                </div>
              </div>

              <div>
                <Label htmlFor="anecdotes">Personal Anecdotes (Optional)</Label>
                <Textarea
                  id="anecdotes"
                  value={personalAnecdotes}
                  onChange={(e) => setPersonalAnecdotes(e.target.value)}
                  placeholder="Share personal stories, experiences, or illustrations you'd like woven into the sermon... (e.g., 'A time when I struggled with forgiveness...', 'I remember when my grandmother...')"
                  disabled={loading}
                  className="mt-1 min-h-[100px]"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  These will be naturally integrated throughout the sermon where appropriate
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="generateVoice" className="text-base flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  Generate Audio
                </Label>
                <p className="text-sm text-muted-foreground">
                  Convert sermon to voice narration (ElevenLabs)
                </p>
              </div>
              <Switch
                id="generateVoice"
                checked={generateVoice}
                onCheckedChange={setGenerateVoice}
                disabled={loading}
              />
            </div>

            <Button type="submit" disabled={loading || !passage.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Sermon...
                </>
              ) : (
                'Generate Sermon'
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

      {sermon && (
        <>
          {sermon.audio && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4" />
                    Audio Version
                  </Label>
                  <audio controls className="w-full" src={sermon.audio}>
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
                  <CardTitle>Sermon: {sermon.passage}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {sermon.duration} minutes • {sermon.style} • {sermon.audience}
              {sermon.targetWordCount && sermon.actualWordCount && (
                <span className="ml-4 text-xs">
                  Words: {sermon.actualWordCount.toLocaleString()} / {sermon.targetWordCount.toLocaleString()} target
                  {sermon.actualWordCount < sermon.targetWordCount * 0.8 && (
                    <span className="text-orange-600 ml-2">⚠️ Below target</span>
                  )}
                  {sermon.actualWordCount >= sermon.targetWordCount * 0.8 && sermon.actualWordCount <= sermon.targetWordCount * 1.2 && (
                    <span className="text-green-600 ml-2">✓ On target</span>
                  )}
                </span>
              )}
            </p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="flex-shrink-0"
                title="Copy sermon content"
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
            {sermon.mainPoint && (
              <div className="mt-4 p-4 bg-accent/10 border-l-4 border-accent rounded">
                <p className="font-semibold text-sm text-muted-foreground mb-1">Main Point (Big Idea):</p>
                <p className="font-serif text-lg">{sermon.mainPoint}</p>
              </div>
            )}
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[600px] pr-4">
              <div
                className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                dangerouslySetInnerHTML={{ __html: renderMarkdown(sermon.content) }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
        </>
      )}
    </div>
  )
}

