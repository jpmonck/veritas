"use client"

import { useCallback, useEffect, useState } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Loader2, Book, Clock, Users, Copy, Check, Volume2, Sparkles, ListChecks, CalendarDays, Headphones } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Switch } from "@/components/ui/switch"
import {
  SERMON_AUDIENCES,
  SERMON_AUDIENCE_VALUES,
  SERMON_DEFAULT_AUDIENCE,
  SERMON_DEFAULT_DURATION,
  SERMON_DEFAULT_STYLE,
  SERMON_DURATIONS,
  SERMON_DURATION_VALUES,
  SERMON_STYLES,
  SERMON_STYLE_VALUES,
  type SermonAudience,
  type SermonDuration,
  type SermonStyle,
} from "@/lib/sermon/options"

type SupportedLanguage = "greek" | "hebrew" | "aramaic"

interface OutlinePoint {
  title?: string
  summary?: string
  scriptureSupport?: string[]
}

interface SermonOutline {
  title?: string
  introduction?: string
  points?: OutlinePoint[]
  applications?: string[]
  conclusion?: string
}

interface CongregationalHandout {
  summary?: string
  keyTakeaways?: string[]
  memoryVerse?: string
  reflectionQuestions?: string[]
}

interface DiscussionGuide {
  focus?: string
  icebreaker?: string
  discussionQuestions?: string[]
  prayerFocus?: string
}

interface LexicalHighlight {
  strongsNumber?: string | null
  lemma?: string | null
  word: string
  language: SupportedLanguage
  definition?: string | null
  transliteration?: string | null
  semanticDomains?: string[]
  clauseDomains?: string[]
  frequency?: number
}

interface LexicalIntegration {
  strongsNumber?: string
  lemma?: string
  language?: string
  usage?: string
}

interface ConceptFocus {
  term: string
  matchedDomains: string[]
  languages: Array<{
    language: SupportedLanguage
    highlight: string
    keyPassages: string[]
  }>
  summaryBlock: string
}

interface GeneratedSermon {
  id?: string
  passage: string
  duration: string
  style: string
  audience: string
  mainPoint: string
  manuscript: string
  outline?: SermonOutline | null
  congregationalHandout?: CongregationalHandout | null
  discussionGuide?: DiscussionGuide | null
  lexicalHighlights?: LexicalHighlight[]
  lexicalIntegrations?: LexicalIntegration[]
  conceptFocus?: ConceptFocus | null
  targetWordCount?: number
  actualWordCount?: number
  audio?: string
  audioContentHash?: string
}

interface RecentSermon {
  id: string
  passage: string
  duration: string
  style: string
  audience: string
  main_point: string | null
  created_at: string
  audio_url: string | null
  audio_content_hash: string | null
}

const formatSermonDate = (value: string) => {
  try {
    return new Date(value).toLocaleString('en-US', {
      dateStyle: "medium",
      timeStyle: "short",
    })
  } catch {
    return value
  }
}

// The accepted values come from `lib/sermon/options.ts` — the same module the
// route builds its Zod enums from — so a value stored on an older sermon is
// re-selected only if the form still offers it.

const toDuration = (value: string): SermonDuration =>
  (SERMON_DURATION_VALUES as readonly string[]).includes(value)
    ? (value as SermonDuration)
    : SERMON_DEFAULT_DURATION

const toStyle = (value: string): SermonStyle =>
  (SERMON_STYLE_VALUES as readonly string[]).includes(value)
    ? (value as SermonStyle)
    : SERMON_DEFAULT_STYLE

const toAudience = (value: string): SermonAudience =>
  (SERMON_AUDIENCE_VALUES as readonly string[]).includes(value)
    ? (value as SermonAudience)
    : SERMON_DEFAULT_AUDIENCE

export function SermonGenerator() {
  const [passage, setPassage] = useState("")
  const [duration, setDuration] = useState<SermonDuration>(SERMON_DEFAULT_DURATION)
  const [style, setStyle] = useState<SermonStyle>(SERMON_DEFAULT_STYLE)
  const [audience, setAudience] = useState<SermonAudience>(SERMON_DEFAULT_AUDIENCE)
  const [includeIllustrations, setIncludeIllustrations] = useState(true)
  const [includeApplication, setIncludeApplication] = useState(true)
  const [personalAnecdotes, setPersonalAnecdotes] = useState("")
  const [generateVoice, setGenerateVoice] = useState(false)
  const [loading, setLoading] = useState(false)
  const [sermon, setSermon] = useState<GeneratedSermon | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)
  const [generatingAudio, setGeneratingAudio] = useState(false)
  const [recentSermons, setRecentSermons] = useState<RecentSermon[]>([])
  const [recentLoading, setRecentLoading] = useState(false)
  const [recentError, setRecentError] = useState<string | null>(null)

  const hasSupplementaryContent = Boolean(
    sermon &&
      (
        sermon.outline ||
        sermon.congregationalHandout ||
        sermon.discussionGuide ||
        (sermon.lexicalHighlights && sermon.lexicalHighlights.length > 0) ||
        (sermon.lexicalIntegrations && sermon.lexicalIntegrations.length > 0)
      )
  )

  const fetchRecentSermons = useCallback(async () => {
    try {
      setRecentLoading(true)
      setRecentError(null)

      const response = await fetch('/api/sermons/recent')

      if (response.status === 401) {
        setRecentSermons([])
        setRecentError('Sign in to view your recent sermons.')
        setRecentLoading(false)
        return
      }

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to load recent sermons')
      }

      const sermons: RecentSermon[] = (data.sermons || []).map((item: any) => ({
        id: item.id,
        passage: item.passage,
        duration: item.duration,
        style: item.style,
        audience: item.audience,
        main_point: item.main_point,
        created_at: item.created_at,
        audio_url: item.audio_url,
        audio_content_hash: item.audio_content_hash,
      }))

      setRecentSermons(sermons)
    } catch (err: any) {
      console.error('Recent sermons load error:', err)
      setRecentError(err.message || 'Unable to load recent sermons')
    } finally {
      setRecentLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchRecentSermons()
  }, [fetchRecentSermons])

  const handleCopy = async () => {
    if (!sermon?.manuscript) return
    
    try {
      // Extract plain text from HTML if needed, or use raw content
      const textToCopy = sermon.manuscript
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
      fetchRecentSermons().catch(() => {})
      
      // Generate audio if voice was requested
      if (generateVoice && data.sermon?.manuscript) {
        setGeneratingAudio(true)
        try {
          // Extract plain text from markdown for audio generation
          const textContent = data.sermon.manuscript.replace(/[#*`]/g, '').replace(/\n+/g, ' ').trim()
          
          const audioResponse = await fetch('/api/voice/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              text: textContent,
              type: 'sermon',
              sermonRunId: data.sermon?.id,
            }),
          })
          
          const audioData = await audioResponse.json()
          
          if (audioResponse.ok && (audioData.audioUrl || audioData.audio)) {
            setSermon((prev) => {
              if (!prev) return prev
              return {
                ...prev,
                audio: audioData.audioUrl || audioData.audio,
                audioContentHash: audioData.audioContentHash ?? prev.audioContentHash,
              }
            })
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

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="duration" className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Duration
                </Label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(e.target.value as SermonDuration)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SERMON_DURATIONS.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="style">Sermon Style</Label>
                <select
                  id="style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value as SermonStyle)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SERMON_STYLES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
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
                  onChange={(e) => setAudience(e.target.value as SermonAudience)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {SERMON_AUDIENCES.map((option) => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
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
                  Words: {sermon.actualWordCount.toLocaleString('en-US')} / {sermon.targetWordCount.toLocaleString('en-US')} target
                  {sermon.actualWordCount < sermon.targetWordCount * 0.9 && (
                    <span className="text-orange-600 ml-2">⚠️ Below target (need {Math.round(sermon.targetWordCount * 0.9)}-{Math.round(sermon.targetWordCount * 1.1)})</span>
                  )}
                  {sermon.actualWordCount >= sermon.targetWordCount * 0.9 && sermon.actualWordCount <= sermon.targetWordCount * 1.1 && (
                    <span className="text-green-600 ml-2">✓ Within target range</span>
                  )}
                  {sermon.actualWordCount > sermon.targetWordCount * 1.1 && (
                    <span className="text-orange-600 ml-2">⚠️ Above target (target: {Math.round(sermon.targetWordCount * 0.9)}-{Math.round(sermon.targetWordCount * 1.1)})</span>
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
                dangerouslySetInnerHTML={{ __html: renderMarkdown(sermon.manuscript) }}
              />
            </ScrollArea>
          </CardContent>
        </Card>

        {hasSupplementaryContent && (
          <div className="grid gap-6 md:grid-cols-2">
            {sermon.outline && (
              <Card className="border-primary/20">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ListChecks className="h-4 w-4 text-primary" />
                    Sermon Outline
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {sermon.outline.title && <p className="font-semibold text-lg">{sermon.outline.title}</p>}
                  {sermon.outline.introduction && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Introduction</p>
                      <p className="mt-1 leading-relaxed">{sermon.outline.introduction}</p>
                    </div>
                  )}
                  {sermon.outline.points && sermon.outline.points.length > 0 && (
                    <div className="space-y-3">
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Main Movements</p>
                      {sermon.outline.points.map((point, idx) => (
                        <div key={idx} className="rounded-md border border-border/60 bg-muted/40 p-3 space-y-2">
                          <p className="font-semibold text-sm">
                            {idx + 1}. {point.title}
                          </p>
                          {point.summary && <p className="text-muted-foreground leading-relaxed">{point.summary}</p>}
                          {point.scriptureSupport && point.scriptureSupport.length > 0 && (
                            <div className="text-xs text-muted-foreground">
                              <span className="font-semibold">Scripture:</span> {point.scriptureSupport.join("; ")}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                  {sermon.outline.applications && sermon.outline.applications.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Application</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                        {sermon.outline.applications.map((application, idx) => (
                          <li key={idx}>{application}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {sermon.outline.conclusion && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Conclusion</p>
                      <p className="mt-1 leading-relaxed">{sermon.outline.conclusion}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {sermon.congregationalHandout && (
              <Card className="border-secondary/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Book className="h-4 w-4 text-secondary" />
                    Congregational Handout
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {sermon.congregationalHandout.summary && <p className="leading-relaxed">{sermon.congregationalHandout.summary}</p>}
                  {sermon.congregationalHandout.keyTakeaways && sermon.congregationalHandout.keyTakeaways.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Key Takeaways</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                        {sermon.congregationalHandout.keyTakeaways.map((takeaway, idx) => (
                          <li key={idx}>{takeaway}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {sermon.congregationalHandout.memoryVerse && (
                    <div className="rounded-md border border-border/60 bg-muted/30 p-3">
                      <p className="text-xs uppercase tracking-wide text-muted-foreground mb-1">Memory Verse</p>
                      <p className="font-serif">{sermon.congregationalHandout.memoryVerse}</p>
                    </div>
                  )}
                  {sermon.congregationalHandout.reflectionQuestions && sermon.congregationalHandout.reflectionQuestions.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Reflection Questions</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                        {sermon.congregationalHandout.reflectionQuestions.map((question, idx) => (
                          <li key={idx}>{question}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {sermon.discussionGuide && (
              <Card className="border-accent/30">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-4 w-4 text-accent" />
                    Small Group Discussion Guide
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  {sermon.discussionGuide.focus && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Focus</p>
                      <p className="mt-1 leading-relaxed">{sermon.discussionGuide.focus}</p>
                    </div>
                  )}
                  {sermon.discussionGuide.icebreaker && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Icebreaker</p>
                      <p className="mt-1 leading-relaxed">{sermon.discussionGuide.icebreaker}</p>
                    </div>
                  )}
                  {sermon.discussionGuide.discussionQuestions && sermon.discussionGuide.discussionQuestions.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Discussion Questions</p>
                      <ul className="mt-2 list-disc space-y-1 pl-5 text-muted-foreground">
                        {sermon.discussionGuide.discussionQuestions.map((question, idx) => (
                          <li key={idx}>{question}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                  {sermon.discussionGuide.prayerFocus && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs">Prayer Focus</p>
                      <p className="mt-1 leading-relaxed">{sermon.discussionGuide.prayerFocus}</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}

            {(sermon.lexicalHighlights?.length || sermon.lexicalIntegrations?.length) && (
              <Card className="md:col-span-2 border-border/60">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-[#f8e6a6]" />
                    Lexical & Discourse Intelligence
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 text-sm">
                  {sermon.conceptFocus && (
                  <div className="rounded-md border border-[#e6cc83] bg-[#fbf6e6] p-3">
                    <p className="font-semibold text-[#8f6b16]">Concept Focus: {sermon.conceptFocus.term}</p>
                      {sermon.conceptFocus.matchedDomains.length > 0 && (
                      <p className="text-xs text-[#d4af37] mt-1">
                          Matched Domains: {sermon.conceptFocus.matchedDomains.join(", ")}
                        </p>
                      )}
                      {sermon.conceptFocus.summaryBlock && (
                      <pre className="mt-2 whitespace-pre-wrap text-xs font-mono text-[#8f6b16]">
                          {sermon.conceptFocus.summaryBlock}
                        </pre>
                      )}
                    </div>
                  )}

                  {sermon.lexicalHighlights && sermon.lexicalHighlights.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs mb-2">
                        Passage Key Terms
                      </p>
                      <div className="grid gap-3 md:grid-cols-2">
                        {sermon.lexicalHighlights.map((highlight, idx) => (
                          <div key={idx} className="rounded-md border border-border/50 bg-muted/20 p-3 space-y-1">
                            <div className="flex items-center justify-between text-xs text-muted-foreground">
                              <span className="uppercase tracking-wide">{highlight.language}</span>
                              {highlight.strongsNumber && <span className="font-mono">{highlight.strongsNumber}</span>}
                            </div>
                            <p className="font-semibold text-sm">
                              {highlight.word}
                              {highlight.transliteration && (
                                <span className="ml-2 text-xs uppercase tracking-wide text-muted-foreground">
                                  {highlight.transliteration}
                                </span>
                              )}
                            </p>
                            {highlight.definition && <p className="text-sm text-muted-foreground">{highlight.definition}</p>}
                            {highlight.semanticDomains && highlight.semanticDomains.length > 0 && (
                              <p className="text-xs text-muted-foreground">
                                Domains: {highlight.semanticDomains.join(", ")}
                              </p>
                            )}
                            {highlight.clauseDomains && highlight.clauseDomains.length > 0 && (
                              <p className="text-xs text-muted-foreground">
                                Clause Roles: {highlight.clauseDomains.join(", ")}
                              </p>
                            )}
                            {typeof highlight.frequency === "number" && (
                              <p className="text-xs text-muted-foreground">Frequency: {highlight.frequency}×</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {sermon.lexicalIntegrations && sermon.lexicalIntegrations.length > 0 && (
                    <div>
                      <p className="font-semibold text-muted-foreground uppercase tracking-wide text-xs mb-2">
                        Translation Integrations
                      </p>
                      <ul className="space-y-2">
                        {sermon.lexicalIntegrations.map((integration, idx) => (
                          <li key={idx} className="rounded-md border border-border/40 bg-background px-3 py-2 shadow-sm">
                            <p className="text-sm font-medium">
                              {integration.lemma}
                              {integration.strongsNumber && (
                                <span className="ml-2 font-mono text-xs text-muted-foreground">
                                  {integration.strongsNumber}
                                </span>
                              )}
                            </p>
                            <p className="text-xs uppercase tracking-wide text-muted-foreground">
                              {integration.language}
                            </p>
                            {integration.usage && (
                              <p className="text-sm text-muted-foreground mt-1">{integration.usage}</p>
                            )}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        )}
        </>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-start justify-between gap-4">
            <div>
              <CardTitle className="flex items-center gap-2 font-serif text-accent">
                <CalendarDays className="h-4 w-4" />
                Recent Sermons
              </CardTitle>
              <CardDescription>
                Access your latest manuscripts and audio in one place.
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {recentLoading ? (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" />
              Loading your recent sermons...
            </div>
          ) : recentError ? (
            <p className="text-sm text-muted-foreground">{recentError}</p>
          ) : recentSermons.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              Sermons you generate will appear here for quick access.
            </p>
          ) : (
            <div className="space-y-4">
              {recentSermons.map((item) => (
                <div
                  key={item.id}
                  className="rounded-lg border border-border/60 bg-card/50 p-4 shadow-sm"
                >
                  <div className="flex flex-col gap-3 md:flex-row md:items-start md:justify-between">
                    <div className="space-y-1">
                      <p className="flex items-center gap-2 text-xs uppercase tracking-wide text-muted-foreground">
                        <CalendarDays className="h-3 w-3" />
                        {formatSermonDate(item.created_at)}
                      </p>
                      <p className="text-lg font-semibold text-foreground">{item.passage}</p>
                      {item.main_point && (
                        <p className="text-sm text-muted-foreground">{item.main_point}</p>
                      )}
                      <p className="text-xs text-muted-foreground">
                        {item.duration} minutes • {item.style} • {item.audience}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 self-start">
                      {item.audio_url && (
                        <Button asChild variant="outline" size="sm">
                          <a href={item.audio_url} target="_blank" rel="noopener noreferrer">
                            <Headphones className="mr-2 h-4 w-4" />
                            Listen
                          </a>
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => {
                          setPassage(item.passage)
                          setDuration(toDuration(item.duration))
                          setStyle(toStyle(item.style))
                          setAudience(toAudience(item.audience))
                        }}
                      >
                        Load
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}

