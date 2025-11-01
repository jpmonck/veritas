"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Loader2, Mail, BookOpen } from "lucide-react"
import { renderMarkdown } from "@/lib/utils/markdown"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function EmailSeriesGenerator() {
  const [topic, setTopic] = useState("")
  const [numberOfEmails, setNumberOfEmails] = useState(7)
  const [seriesType, setSeriesType] = useState<"devotional" | "welcome" | "teaching" | "seasonal">("devotional")
  const [audience, setAudience] = useState<"general" | "scholars" | "youth" | "children" | "pastors" | "students">("general")
  const [loading, setLoading] = useState(false)
  const [series, setSeries] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!topic.trim()) return

    setLoading(true)
    setError(null)
    setSeries(null)

    try {
      const response = await fetch('/api/content/email-series', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          numberOfEmails,
          seriesType,
          audience,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate email series')
      }

      setSeries(data.series)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate email series')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Mail className="h-5 w-5" />
            Email Series Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Create complete email courses: 7-day devotionals, welcome series, teaching courses, or seasonal campaigns
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div>
              <Label htmlFor="topic">Topic or Theme</Label>
              <Input
                id="topic"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                placeholder="e.g., Walking with God, Understanding Prayer, New to Christianity"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="seriesType">Series Type</Label>
                <select
                  id="seriesType"
                  value={seriesType}
                  onChange={(e) => setSeriesType(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="devotional">Devotional (7-day)</option>
                  <option value="welcome">Welcome Series (30-day)</option>
                  <option value="teaching">Teaching Course</option>
                  <option value="seasonal">Seasonal (Advent/Lent)</option>
                </select>
              </div>

              <div>
                <Label htmlFor="numberOfEmails">Number of Emails</Label>
                <Input
                  id="numberOfEmails"
                  type="number"
                  min={3}
                  max={30}
                  value={numberOfEmails}
                  onChange={(e) => setNumberOfEmails(parseInt(e.target.value) || 7)}
                  disabled={loading}
                  className="mt-1"
                />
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
            </div>

            <Button type="submit" disabled={loading || !topic.trim()} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Email Series...
                </>
              ) : (
                <>
                  <BookOpen className="mr-2 h-4 w-4" />
                  Generate Email Series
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

      {series && (
        <Card>
          <CardHeader>
            <CardTitle>Email Series: {series.topic}</CardTitle>
            <p className="text-sm text-muted-foreground">
              {series.seriesType} • {series.numberOfEmails} emails • {series.audience}
            </p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[700px] pr-4">
              <div className="space-y-6">
                {series.emails.map((email: any, idx: number) => (
                  <Card key={idx} className="border-l-4 border-l-accent">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Email {email.day}: {email.subject}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(email.content) }}
                      />
                      <div className="mt-4 pt-4 border-t">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => navigator.clipboard.writeText(`Subject: ${email.subject}\n\n${email.content}`)}
                        >
                          Copy Email {email.day}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
          </CardContent>
        </Card>
      )}
    </div>
  )
}

