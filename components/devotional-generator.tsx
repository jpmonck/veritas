"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, BookOpen, Heart, Copy, Check, Volume2 } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Switch } from "@/components/ui/switch"

export function DevotionalGenerator() {
  const [passage, setPassage] = useState("")
  const [topic, setTopic] = useState("")
  const [length, setLength] = useState<"short" | "medium" | "long">("medium")
  const [style, setStyle] = useState<"reflective" | "practical" | "devotional" | "scholarly">("reflective")
  const [generateVoice, setGenerateVoice] = useState(false)
  const [loading, setLoading] = useState(false)
  const [devotional, setDevotional] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generatingAudio, setGeneratingAudio] = useState(false)

  const handleCopy = async () => {
    if (!devotional?.content) return
    
    try {
      await navigator.clipboard.writeText(devotional.content)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!passage.trim() && !topic.trim()) return

    setLoading(true)
    setError(null)
    setDevotional(null)

    try {
      const response = await fetch('/api/devotional/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passage: passage.trim() || undefined,
          topic: topic.trim() || undefined,
          length,
          style,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate devotional')
      }

      setDevotional(data.devotional)
      
      // Generate audio if voice was requested
      if (generateVoice && data.devotional?.content) {
        setGeneratingAudio(true)
        try {
          const audioResponse = await fetch('/api/voice/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: data.devotional.content,
              type: 'devotional',
            }),
          })
          
          const audioData = await audioResponse.json()
          
          if (audioResponse.ok && audioData.audio) {
            setDevotional((prev: any) => ({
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
      setError(err instanceof Error ? err.message : 'Failed to generate devotional')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Heart className="h-5 w-5" />
            Daily Devotional Generator
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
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
                    placeholder="e.g., John 3:16, Psalm 23:1-6"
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
                    placeholder="e.g., grace, forgiveness, hope, peace"
                    disabled={loading}
                    className="mt-1"
                  />
                </div>
              </TabsContent>
            </Tabs>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="length">Length</Label>
                <select
                  id="length"
                  value={length}
                  onChange={(e) => setLength(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="short">Short (Quick Read)</option>
                  <option value="medium">Medium (Standard)</option>
                  <option value="long">Long (Extended)</option>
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
                  <option value="reflective">Reflective</option>
                  <option value="practical">Practical</option>
                  <option value="devotional">Devotional</option>
                  <option value="scholarly">Scholarly</option>
                </select>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 border rounded-lg">
              <div className="space-y-0.5">
                <Label htmlFor="generateVoice" className="text-base flex items-center gap-2">
                  <Volume2 className="h-4 w-4" />
                  Generate Audio
                </Label>
                <p className="text-sm text-muted-foreground">
                  Convert devotional to voice narration (ElevenLabs)
                </p>
              </div>
              <Switch
                id="generateVoice"
                checked={generateVoice}
                onCheckedChange={setGenerateVoice}
                disabled={loading}
              />
            </div>

            <Button type="submit" disabled={loading || (!passage.trim() && !topic.trim())} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Devotional...
                </>
              ) : (
                <>
                  <BookOpen className="mr-2 h-4 w-4" />
                  Generate Devotional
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

      {devotional && (
        <>
          {devotional.audio && (
            <Card>
              <CardContent className="pt-6">
                <div className="space-y-2">
                  <Label className="flex items-center gap-2">
                    <Volume2 className="h-4 w-4" />
                    Audio Version
                  </Label>
                  <audio controls className="w-full" src={devotional.audio}>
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
                  <CardTitle>Daily Devotional</CardTitle>
                  <p className="text-sm text-muted-foreground">
                    {devotional.passage || devotional.topic} • {devotional.length} • {devotional.style}
                  </p>
                </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCopy}
                className="flex-shrink-0"
                title="Copy devotional"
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
                dangerouslySetInnerHTML={{ __html: renderMarkdown(devotional.content) }}
              />
            </ScrollArea>
          </CardContent>
        </Card>
        </>
      )}
    </div>
  )
}

