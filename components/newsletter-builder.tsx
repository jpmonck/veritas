"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Mail, FileText } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { renderMarkdown } from "@/lib/utils/markdown"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"

export function NewsletterBuilder() {
  const [month, setMonth] = useState(() => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June', 
                   'July', 'August', 'September', 'October', 'November', 'December']
    return months[new Date().getMonth()]
  })
  const [year, setYear] = useState(new Date().getFullYear())
  const [sermonSeries, setSermonSeries] = useState("")
  const [events, setEvents] = useState("")
  const [themes, setThemes] = useState("")
  const [includeDevotional, setIncludeDevotional] = useState(true)
  const [loading, setLoading] = useState(false)
  const [newsletter, setNewsletter] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)
    setError(null)
    setNewsletter(null)

    try {
      const response = await fetch('/api/content/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          month,
          year,
          sermonSeries: sermonSeries.trim() || undefined,
          events: events.trim() ? events.split('\n').filter(e => e.trim()) : undefined,
          themes: themes.trim() ? themes.split('\n').filter(t => t.trim()) : undefined,
          includeDevotional,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate newsletter')
      }

      setNewsletter(data.newsletter)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate newsletter')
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
            Church Newsletter Builder
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Generate a complete monthly newsletter with articles, events, devotionals, and pastoral messages
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="month">Month</Label>
                <select
                  id="month"
                  value={month}
                  onChange={(e) => setMonth(e.target.value)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {['January', 'February', 'March', 'April', 'May', 'June', 
                    'July', 'August', 'September', 'October', 'November', 'December'].map(m => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              <div>
                <Label htmlFor="year">Year</Label>
                <Input
                  id="year"
                  type="number"
                  value={year}
                  onChange={(e) => setYear(parseInt(e.target.value) || new Date().getFullYear())}
                  disabled={loading}
                  className="mt-1"
                  min={2020}
                  max={2100}
                />
              </div>
            </div>

            <div>
              <Label htmlFor="sermonSeries">Current Sermon Series (Optional)</Label>
              <Input
                id="sermonSeries"
                value={sermonSeries}
                onChange={(e) => setSermonSeries(e.target.value)}
                placeholder="e.g., The Power of Prayer - Week 3"
                disabled={loading}
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="events">Upcoming Events (one per line, optional)</Label>
              <Textarea
                id="events"
                value={events}
                onChange={(e) => setEvents(e.target.value)}
                placeholder="e.g.,&#10;Dec 24 - Christmas Eve Service, 7 PM&#10;Dec 25 - Christmas Day Service, 10 AM&#10;Jan 1 - New Year Prayer Meeting"
                disabled={loading}
                className="mt-1 min-h-[100px]"
              />
            </div>

            <div>
              <Label htmlFor="themes">Monthly Themes (one per line, optional)</Label>
              <Textarea
                id="themes"
                value={themes}
                onChange={(e) => setThemes(e.target.value)}
                placeholder="e.g.,&#10;Hope and Advent&#10;Community and Fellowship&#10;Serving Others"
                disabled={loading}
                className="mt-1 min-h-[80px]"
              />
            </div>

            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="devotional"
                checked={includeDevotional}
                onChange={(e) => setIncludeDevotional(e.target.checked)}
                disabled={loading}
                className="h-4 w-4 rounded border-input"
              />
              <Label htmlFor="devotional" className="cursor-pointer">
                Include monthly devotional
              </Label>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Newsletter...
                </>
              ) : (
                <>
                  <FileText className="mr-2 h-4 w-4" />
                  Generate Newsletter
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

      {newsletter && (
        <Tabs defaultValue="welcome" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="welcome">Welcome</TabsTrigger>
            <TabsTrigger value="sermon">Sermon Series</TabsTrigger>
            <TabsTrigger value="articles">Articles</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
          </TabsList>

          <TabsContent value="welcome" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>{newsletter.header}</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(newsletter.welcomeMessage) }}
                  />
                  {newsletter.devotional && (
                    <div className="mt-6 p-4 bg-accent/10 rounded-lg">
                      <h3 className="font-semibold mb-2">Monthly Devotional</h3>
                      <div
                        className="prose prose-sm dark:prose-invert max-w-none"
                        dangerouslySetInnerHTML={{ __html: renderMarkdown(newsletter.devotional) }}
                      />
                    </div>
                  )}
                  <div className="mt-6 p-4 border-t">
                    <div
                      className="prose prose-sm dark:prose-invert max-w-none"
                      dangerouslySetInnerHTML={{ __html: renderMarkdown(newsletter.closing) }}
                    />
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sermon" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Current Sermon Series</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div
                    className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                    dangerouslySetInnerHTML={{ __html: renderMarkdown(newsletter.sermonSeries) }}
                  />
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="articles" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Newsletter Articles</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-6">
                    {newsletter.articles.map((article: any, idx: number) => (
                      <Card key={idx} className="border-l-4 border-l-accent">
                        <CardHeader>
                          <CardTitle className="text-lg">{article.title}</CardTitle>
                          {article.author && (
                            <p className="text-sm text-muted-foreground">By {article.author}</p>
                          )}
                        </CardHeader>
                        <CardContent>
                          <div
                            className="prose prose-sm dark:prose-invert max-w-none leading-relaxed"
                            dangerouslySetInnerHTML={{ __html: renderMarkdown(article.content) }}
                          />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="events" className="mt-6">
            <Card>
              <CardHeader>
                <CardTitle>Upcoming Events</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[600px] pr-4">
                  <div className="space-y-4">
                    {newsletter.events.map((event: any, idx: number) => (
                      <Card key={idx} className="bg-muted/50">
                        <CardContent className="p-4">
                          <div className="flex items-start gap-4">
                            <div className="flex-shrink-0 w-20 text-sm font-semibold text-accent">
                              {event.date}
                            </div>
                            <div className="flex-1">
                              <h3 className="font-semibold mb-1">{event.title}</h3>
                              <p className="text-sm text-muted-foreground">{event.description}</p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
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

