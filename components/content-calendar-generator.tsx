"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Loader2, Calendar, CheckSquare } from "lucide-react"
import { ScrollArea } from "@/components/ui/scroll-area"
import { renderMarkdown } from "@/lib/utils/markdown"

export function ContentCalendarGenerator() {
  const [period, setPeriod] = useState<"month" | "quarter" | "year">("month")
  const [startDate, setStartDate] = useState(() => {
    const today = new Date()
    return today.toISOString().split('T')[0]
  })
  const [themes, setThemes] = useState("")
  const [includeSermonSeries, setIncludeSermonSeries] = useState(true)
  const [includeSeasonal, setIncludeSeasonal] = useState(true)
  const [loading, setLoading] = useState(false)
  const [calendar, setCalendar] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault()

    setLoading(true)
    setError(null)
    setCalendar(null)

    try {
      const response = await fetch('/api/content/calendar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          period,
          startDate,
          themes: themes.trim() ? themes.split('\n').filter(t => t.trim()) : undefined,
          includeSermonSeries,
          includeSeasonal,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to generate content calendar')
      }

      setCalendar(data.calendar)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to generate content calendar')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 font-serif text-accent">
            <Calendar className="h-5 w-5" />
            Content Calendar Generator
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-2">
            Plan your content strategy for a month, quarter, or entire year with thematic alignment and seasonal planning
          </p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleGenerate} className="space-y-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="period">Planning Period</Label>
                <select
                  id="period"
                  value={period}
                  onChange={(e) => setPeriod(e.target.value as any)}
                  disabled={loading}
                  className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  <option value="month">Month (30 days)</option>
                  <option value="quarter">Quarter (90 days)</option>
                  <option value="year">Year (365 days)</option>
                </select>
              </div>

              <div>
                <Label htmlFor="startDate">Start Date</Label>
                <Input
                  id="startDate"
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  disabled={loading}
                  className="mt-1"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="themes">Optional Themes (one per line)</Label>
              <Textarea
                id="themes"
                value={themes}
                onChange={(e) => setThemes(e.target.value)}
                placeholder="e.g.,&#10;The Power of Prayer&#10;Living with Hope&#10;Understanding Grace"
                disabled={loading}
                className="mt-1 min-h-[100px]"
              />
              <p className="text-xs text-muted-foreground mt-1">
                These themes will be prioritized throughout the calendar
              </p>
            </div>

            <div className="space-y-2">
              <Label>Options</Label>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="sermonSeries"
                  checked={includeSermonSeries}
                  onChange={(e) => setIncludeSermonSeries(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="sermonSeries" className="cursor-pointer">
                  Include sermon series themes
                </Label>
              </div>
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="seasonal"
                  checked={includeSeasonal}
                  onChange={(e) => setIncludeSeasonal(e.target.checked)}
                  disabled={loading}
                  className="h-4 w-4 rounded border-input"
                />
                <Label htmlFor="seasonal" className="cursor-pointer">
                  Align with church calendar seasons (Advent, Lent, etc.)
                </Label>
              </div>
            </div>

            <Button type="submit" disabled={loading} className="w-full">
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Generating Calendar...
                </>
              ) : (
                <>
                  <Calendar className="mr-2 h-4 w-4" />
                  Generate Content Calendar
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

      {calendar && (
        <Card>
          <CardHeader>
            <CardTitle>Content Calendar: {calendar.period}</CardTitle>
            <p className="text-sm text-muted-foreground">
              Starting {new Date(calendar.startDate).toLocaleDateString('en-US', { 
                month: 'long', 
                day: 'numeric', 
                year: 'numeric' 
              })}
            </p>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[700px] pr-4">
              <div className="space-y-4">
                {calendar.calendar.map((entry: any, idx: number) => (
                  <Card key={idx} className="border-l-4 border-l-accent">
                    <CardHeader>
                      <CardTitle className="text-lg">
                        {new Date(entry.date).toLocaleDateString('en-US', { 
                          month: 'long', 
                          day: 'numeric',
                          weekday: 'long'
                        })}
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-2">
                        {entry.suggestedContent.length > 0 && (
                          <div>
                            <p className="font-semibold text-sm mb-1">Suggested Content:</p>
                            <ul className="list-disc list-inside space-y-1 text-sm">
                              {entry.suggestedContent.map((content: string, i: number) => (
                                <li key={i}>{content}</li>
                              ))}
                            </ul>
                          </div>
                        )}
                        {entry.themes.length > 0 && (
                          <div>
                            <p className="font-semibold text-sm mb-1">Themes:</p>
                            <p className="text-sm">{entry.themes.join(', ')}</p>
                          </div>
                        )}
                        {entry.notes && (
                          <div className="mt-2 p-2 bg-muted/50 rounded text-sm">
                            <p className="font-semibold mb-1">Notes:</p>
                            <p>{entry.notes}</p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </ScrollArea>
            {calendar.summary && (
              <div className="mt-6 p-4 bg-accent/10 rounded-lg">
                <p className="font-semibold mb-2">Calendar Summary</p>
                <div
                  className="prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: renderMarkdown(calendar.summary) }}
                />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  )
}

