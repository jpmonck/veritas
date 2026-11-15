'use client'

import { useEffect, useMemo, useState } from 'react'
import { AlertCircle, BookOpen, Loader2, RefreshCcw, ShieldAlert, ShieldCheck, Sparkles, Star } from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Textarea } from '@/components/ui/textarea'
import type { CommentaryDraft } from '@/lib/types/commentary'
import type { CommentaryQualityReport } from '@/lib/types/commentary-quality'
import type { ContentAdaptationResult, DevotionalAdaptation, NewsletterAdaptation, SermonAdaptation, SocialAdaptation } from '@/lib/types/content-adaptation'
import { useI18n } from '@/components/i18n-provider'
import { formatMessage } from '@/lib/bible/edition-copy'

type PanelTranslate = (key: string, fallback?: string) => string

/** "Sermon adaptation unavailable." — the kind comes from the catalogue too. */
function formatUnavailable(t: PanelTranslate, kindKey: string, kind: string): string {
  return formatMessage(t('commentary.unavailable', '{kind} adaptation unavailable.'), {
    kind: t(kindKey, kind),
  })
}

interface CommentaryPanelProps {
  reference: string | null
  scope?: 'verse' | 'pericope'
  allowReferenceSearch?: boolean
  /** Overrides the localised default heading; passed already-translated. */
  title?: string
  autoTrigger?: boolean
  disabled?: boolean
}

interface CommentaryState {
  data: CommentaryDraft | null
  quality: CommentaryQualityReport | null
}

export function CommentaryPanel({
  reference,
  scope = 'pericope',
  allowReferenceSearch = false,
  title,
  autoTrigger = false,
  disabled = false,
}: CommentaryPanelProps) {
  /**
   * Every string in this panel's frame comes from the catalogue. The generated
   * commentary body is model prose in its own language and is rendered as it
   * arrives; only the controls, headings and statuses are localised.
   */
  const { t } = useI18n()
  const heading = title ?? t('commentary.title', 'Automated Commentary')
  const [manualReference, setManualReference] = useState(reference ?? '')
  const [state, setState] = useState<CommentaryState>({
    data: null,
    quality: null,
  })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lastReference, setLastReference] = useState<string | null>(null)
  const [adaptations, setAdaptations] = useState<ContentAdaptationResult | null>(null)
  const [adaptLoading, setAdaptLoading] = useState(false)
  const [adaptError, setAdaptError] = useState<string | null>(null)
  const [commentaryId, setCommentaryId] = useState<string | null>(null)
  const [feedbackRating, setFeedbackRating] = useState<number | null>(null)
  const [feedbackNotes, setFeedbackNotes] = useState('')
  const [feedbackSubmitting, setFeedbackSubmitting] = useState(false)
  const [feedbackError, setFeedbackError] = useState<string | null>(null)
  const [feedbackSuccess, setFeedbackSuccess] = useState<string | null>(null)
  const [ratingSummary, setRatingSummary] = useState<{ average: number; count: number } | null>(null)

  const effectiveReference = useMemo(() => {
    if (allowReferenceSearch) {
      return manualReference.trim() || reference?.trim() || ''
    }

    return reference?.trim() || ''
  }, [allowReferenceSearch, manualReference, reference])

  const commentary = state.data
  const quality = state.quality

  useEffect(() => {
    if (!allowReferenceSearch) {
      setManualReference(reference ?? '')
      setState({
        data: null,
        quality: null,
      })
      setError(null)
      setLastReference(null)
      setAdaptations(null)
      setAdaptError(null)
      setFeedbackRating(null)
      setFeedbackNotes('')
      setFeedbackError(null)
      setFeedbackSuccess(null)
      setCommentaryId(null)
      setRatingSummary(null)
    }
  }, [allowReferenceSearch, reference])

  useEffect(() => {
    if (autoTrigger && effectiveReference && effectiveReference !== lastReference && !loading) {
      void handleGenerate({ force: false })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [autoTrigger, effectiveReference])

  useEffect(() => {
    if (!effectiveReference || !commentary) {
      setRatingSummary(null)
      return
    }

    let cancelled = false
    const loadSummary = async () => {
      try {
        const response = await fetch(
          `/api/commentary/feedback?passage=${encodeURIComponent(effectiveReference)}`,
        )
        const payload = await response.json().catch(() => ({}))
        if (!response.ok || !payload?.success) {
          throw new Error(
            payload?.error || t('commentary.feedback.error.submit', 'Failed to load feedback summary.'),
          )
        }
        if (!cancelled) {
          setRatingSummary({
            average: typeof payload.averageRating === 'number' ? payload.averageRating : 0,
            count: typeof payload.ratingCount === 'number' ? payload.ratingCount : 0,
          })
        }
      } catch (error) {
        if (!cancelled) {
          setRatingSummary(null)
        }
      }
    }
    void loadSummary()

    return () => {
      cancelled = true
    }
  }, [effectiveReference, commentary])

  const handleGenerate = async ({ force }: { force: boolean }) => {
    if (!effectiveReference) {
      setError(t('commentary.error.reference', 'Provide a valid verse reference.'))
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(
        `/api/commentary/${encodeURIComponent(effectiveReference)}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            traditions: [],
            force,
          }),
        },
      )

      const payload = await response.json().catch(() => ({}))

      if (!response.ok || !payload?.success || !payload.commentary) {
        throw new Error(
          payload?.error || t('commentary.error.generate', 'Failed to generate commentary.'),
        )
      }

      setState({
        data: payload.commentary ?? null,
        quality: payload.quality ?? null,
      })
      setLastReference(effectiveReference)
      setAdaptations(null)
      setAdaptError(null)
      setFeedbackRating(null)
      setFeedbackNotes('')
      setFeedbackError(null)
      setFeedbackSuccess(null)
      const generatedId = `commentary-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`
      setCommentaryId(generatedId)
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t('commentary.error.generateGeneric', 'Unable to generate commentary at this time.')
      setError(message)
    } finally {
      setLoading(false)
    }
  }

  const handleAdapt = async () => {
    if (!effectiveReference) {
      setAdaptError(
        t('commentary.error.referenceFirst', 'Provide a valid verse reference first.'),
      )
      return
    }

    setAdaptLoading(true)
    setAdaptError(null)

    try {
      const response = await fetch('/api/content/adapt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          passage: effectiveReference,
          includeQuality: false,
        }),
      })

      const payload = await response.json().catch(() => ({}))

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.error ||
            t('commentary.error.adapt', 'Failed to generate content adaptations.'),
        )
      }

      setAdaptations(payload.adaptations ?? null)
      if (payload.adaptations?.warnings?.length) {
        setAdaptError(payload.adaptations.warnings.join(' '))
      }
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : t('commentary.error.adaptGeneric', 'Unable to generate adaptations at this time.')
      setAdaptError(message)
    } finally {
      setAdaptLoading(false)
    }
  }

  const handleSubmitFeedback = async () => {
    if (!commentary || !effectiveReference || !commentaryId) {
      setFeedbackError(
        t(
          'commentary.feedback.error.generateFirst',
          'Generate commentary before leaving feedback.',
        ),
      )
      return
    }
    if (!feedbackRating) {
      setFeedbackError(t('commentary.feedback.error.rating', 'Please select a rating.'))
      return
    }

    setFeedbackSubmitting(true)
    setFeedbackError(null)
    setFeedbackSuccess(null)

    try {
      const response = await fetch('/api/commentary/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          commentaryId,
          passage: effectiveReference,
          generationDate: new Date().toISOString(),
          rating: feedbackRating,
          notes: feedbackNotes.trim() || undefined,
          userContext: {
            source: 'commentary-panel',
            timestamp: new Date().toISOString(),
          },
        }),
      })

      const payload = await response.json().catch(() => ({}))
      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.error || t('commentary.feedback.error.submit', 'Failed to submit feedback.'),
        )
      }

      setFeedbackSuccess(t('commentary.feedback.thankYou', 'Thank you for your feedback!'))
    } catch (error) {
      setFeedbackError(
        error instanceof Error
          ? error.message
          : t('commentary.feedback.error.generic', 'Unable to record feedback right now.'),
      )
    } finally {
      setFeedbackSubmitting(false)
    }
  }

  const disabledMessage = disabled
    ? t(
        'commentary.disabled.loading',
        'Load the passage above before generating commentary.',
      )
    : effectiveReference
    ? null
    : t('commentary.disabled.none', 'Choose a verse reference to request commentary.')

  return (
    <Card className="w-full shadow-sm">
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2 text-2xl font-serif text-foreground">
            <Sparkles className="h-5 w-5 text-purple-500" />
            {heading}
          </CardTitle>
          <p className="text-sm text-muted-foreground mt-1">
            {t(
              'commentary.subtitle',
              'Structured synthesis of lexical, discourse, historical, and theological intelligence.',
            )}
          </p>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {allowReferenceSearch && (
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium text-muted-foreground">
              {t('commentary.reference.label', 'Reference (e.g., John 3:16 or Ephesians 2:1-10)')}
            </label>
            <input
              value={manualReference}
              onChange={(event) => setManualReference(event.target.value)}
              className="w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-purple-400"
              placeholder={t('commentary.reference.placeholder', 'Enter passage reference')}
            />
          </div>
        )}

        <div className="rounded-md border border-dashed border-border/60 bg-muted/40 p-4">
          <div className="flex flex-wrap items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="h-4 w-4 text-purple-500" />
            <span className="font-semibold text-foreground">
              {effectiveReference || t('commentary.none', 'No reference selected')}
            </span>
            <Separator orientation="vertical" className="hidden sm:block h-4" />
            <span className="capitalize">
              {t(`commentary.scope.${scope}`, `${scope} scope`)}
            </span>
            {ratingSummary && ratingSummary.count > 0 && (
              <>
                <Separator orientation="vertical" className="hidden sm:block h-4" />
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  {renderStaticStars(ratingSummary.average)}
                  <span>
                    {ratingSummary.average.toFixed(1)} ({ratingSummary.count})
                  </span>
                </span>
              </>
            )}
          </div>
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            <AlertCircle className="h-4 w-4 mt-0.5" />
            <p>{error}</p>
          </div>
        )}

        {disabledMessage && !commentary && (
          <p className="text-sm text-muted-foreground">{disabledMessage}</p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            disabled={loading || !effectiveReference || disabled}
            onClick={() => handleGenerate({ force: false })}
            className="inline-flex items-center gap-2"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
            {loading
              ? t('commentary.generating', 'Generating...')
              : t('commentary.generate', 'Generate Commentary')}
          </Button>
          {commentary && (
            <Button
              variant="outline"
              disabled={loading || !effectiveReference}
              onClick={() => handleGenerate({ force: true })}
              className="inline-flex items-center gap-2"
            >
              <RefreshCcw className="h-4 w-4" />
              {t('commentary.rerun', 'Re-run with Fresh Context')}
            </Button>
          )}
          {commentary && (
            <Button
              variant="secondary"
              disabled={adaptLoading}
              onClick={() => void handleAdapt()}
              className="inline-flex items-center gap-2"
            >
              {adaptLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Sparkles className="h-4 w-4" />
              )}
              {adaptLoading
                ? t('commentary.adapting', 'Adapting...')
                : t('commentary.suite', 'Generate Content Suite')}
            </Button>
          )}
        </div>

        {commentary && (
          <div className="space-y-6">
            <section>
              <h3 className="text-xl font-serif text-foreground mb-2">
                {t('commentary.section.pastoral', 'Pastoral Commentary')}
              </h3>
              <div className="space-y-3 text-sm leading-relaxed text-muted-foreground">
                {commentary.pastoralCommentary
                  .split(/\n\s*\n/)
                  .map((paragraph, index) => (
                    <p key={index}>{paragraph.trim()}</p>
                  ))}
              </div>
            </section>

            <section className="space-y-4">
              <h3 className="text-xl font-serif text-foreground">
                {t('commentary.section.scholarly', 'Scholarly Notes')}
              </h3>
              <div className="grid gap-4 md:grid-cols-2">
                {renderNoteColumn(
                  t('commentary.notes.lexical', 'Lexical Focus'),
                  commentary.scholarlyNotes.lexical,
                  t,
                )}
                {renderNoteColumn(
                  t('commentary.notes.discourse', 'Discourse Dynamics'),
                  commentary.scholarlyNotes.discourse,
                  t,
                )}
                {renderNoteColumn(
                  t('commentary.notes.theological', 'Theological Moves'),
                  commentary.scholarlyNotes.theological,
                  t,
                )}
                {renderNoteColumn(
                  t('commentary.notes.historical', 'Historical Insights'),
                  commentary.scholarlyNotes.historical,
                  t,
                )}
              </div>
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="h-5 w-5 text-emerald-500" />
                <h3 className="text-xl font-serif text-foreground">
                  {t('commentary.applications', 'Application Capsules')}
                </h3>
              </div>
              {commentary.applications.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t(
                    'commentary.applications.none',
                    'No applications generated. Consider re-running with fresh context.',
                  )}
                </p>
              ) : (
                <div className="grid gap-4 md:grid-cols-3">
                  {commentary.applications.map((app, index) => (
                    <div
                      key={`${app.audience}-${index}`}
                      className="rounded-md border border-border/60 bg-background p-4 shadow-sm"
                    >
                      <Badge variant="outline" className="mb-2 uppercase tracking-wide text-xs">
                        {app.audience}
                      </Badge>
                      <p className="text-sm font-semibold text-foreground">{app.focus}</p>
                      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
                        {app.guidance}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-purple-500" />
                <h3 className="text-xl font-serif text-foreground">
                  {t('commentary.citations', 'Citation Map')}
                </h3>
              </div>
              {commentary.citations.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  {t('commentary.citations.none', 'No citations were provided in this run.')}
                </p>
              ) : (
                <ul className="space-y-2 text-sm text-muted-foreground">
                  {commentary.citations.map((citation, index) => (
                    <li key={`${citation.reference}-${index}`} className="flex flex-col">
                      <span className="font-medium text-foreground">{citation.reference}</span>
                      {citation.category && (
                        <span className="text-xs uppercase tracking-wide text-muted-foreground/80">
                          {citation.category}
                        </span>
                      )}
                      {citation.note && (
                        <span className="text-xs text-muted-foreground mt-1">{citation.note}</span>
                      )}
                    </li>
                  ))}
                </ul>
              )}
            </section>

            {(commentary.risks?.length ?? 0) > 0 && (
              <section className="glass-gold space-y-2 rounded-md p-4 text-[#71521b]">
                <div className="flex items-center gap-2">
                  <ShieldAlert className="h-5 w-5 text-[#f6dda3]" />
                  <h4 className="text-lg font-semibold">
                    {t('commentary.risks', 'Risks & Cautions')}
                  </h4>
                </div>
                <ul className="list-disc pl-5 text-sm space-y-1">
                  {commentary.risks!.map((risk, index) => (
                    <li key={index}>{risk}</li>
                  ))}
                </ul>
              </section>
            )}

            {quality && (
              <section className="space-y-3 rounded-md border border-border/60 bg-muted/40 p-4">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-emerald-600" />
                  <h3 className="text-xl font-serif text-foreground">
                    {t('commentary.quality', 'Quality Assessment')}
                  </h3>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{quality.summary}</p>
                <div className="flex flex-wrap gap-2">
                  <Badge variant="outline" className="bg-background">
                    {t('commentary.metric.doctrinal', 'Doctrinal Accuracy')}:{' '}
                    {Math.round(quality.scores.doctrinalAccuracy)}%
                  </Badge>
                  <Badge variant="outline" className="bg-background">
                    {t('commentary.metric.historical', 'Historical Depth')}:{' '}
                    {Math.round(quality.scores.historicalDepth)}%
                  </Badge>
                  <Badge variant="outline" className="bg-background">
                    {t('commentary.metric.pastoral', 'Pastoral Utility')}:{' '}
                    {Math.round(quality.scores.pastoralUtility)}%
                  </Badge>
                  <Badge variant="outline" className="bg-background">
                    {t('commentary.metric.clarity', 'Clarity')}:{' '}
                    {Math.round(quality.scores.clarity)}%
                  </Badge>
                </div>
                {(quality.risks.length > 0 || quality.actionItems.length > 0) && (
                  <div className="grid gap-4 md:grid-cols-2">
                    {quality.risks.length > 0 && (
                      <div className="glass-gold rounded-md p-3 text-sm text-[#71521b] space-y-2">
                        <div className="flex items-center gap-2 font-semibold">
                          <ShieldAlert className="h-4 w-4 text-[#f6dda3]" />
                          {t('commentary.risks.short', 'Risks')}
                        </div>
                        <ul className="list-disc pl-4 space-y-1">
                          {quality.risks.map((risk, idx) => (
                            <li key={`risk-${idx}`}>{risk}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {quality.actionItems.length > 0 && (
                      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900 space-y-2">
                        <div className="flex items-center gap-2 font-semibold text-emerald-800">
                          <Sparkles className="h-4 w-4" />
                          {t('commentary.actions', 'Action Items')}
                        </div>
                        <ul className="list-disc pl-4 space-y-1">
                          {quality.actionItems.map((item, idx) => (
                            <li key={`action-${idx}`}>{item}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}
              </section>
            )}

            {(adaptError || adaptations || adaptLoading) && (
              <section className="space-y-3 rounded-md border border-border/60 bg-background p-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-purple-500" />
                    <h3 className="text-xl font-serif text-foreground">
                      {t('commentary.adaptations', 'Content Adaptations')}
                    </h3>
                  </div>
                  {adaptLoading && (
                    <Badge variant="outline" className="bg-purple-50 text-purple-700">
                      {t('commentary.adaptations.generating', 'Generating…')}
                    </Badge>
                  )}
                </div>
                {adaptError && (
                  <div className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                    <AlertCircle className="h-4 w-4 mt-0.5" />
                    <p>{adaptError}</p>
                  </div>
                )}
                {adaptations && (
                  <Tabs defaultValue={adaptations.sermon ? 'sermon' : adaptations.devotional ? 'devotional' : adaptations.social ? 'social' : 'newsletter'}>
                    <TabsList className="flex flex-wrap gap-2">
                      <TabsTrigger value="sermon" disabled={!adaptations.sermon}>
                        {t('commentary.tab.sermon', 'Sermon')}
                      </TabsTrigger>
                      <TabsTrigger value="devotional" disabled={!adaptations.devotional}>
                        {t('commentary.tab.devotional', 'Devotional')}
                      </TabsTrigger>
                      <TabsTrigger value="social" disabled={!adaptations.social}>
                        {t('commentary.tab.social', 'Social')}
                      </TabsTrigger>
                      <TabsTrigger value="newsletter" disabled={!adaptations.newsletter}>
                        {t('commentary.tab.newsletter', 'Newsletter')}
                      </TabsTrigger>
                    </TabsList>
                    <TabsContent value="sermon">
                      {adaptations.sermon ? renderSermonAdaptation(adaptations.sermon, t) : (
                        <p className="text-sm text-muted-foreground">
                          {formatUnavailable(t, 'commentary.tab.sermon', 'Sermon')}
                        </p>
                      )}
                    </TabsContent>
                    <TabsContent value="devotional">
                      {adaptations.devotional ? renderDevotionalAdaptation(adaptations.devotional, t) : (
                        <p className="text-sm text-muted-foreground">
                          {formatUnavailable(t, 'commentary.tab.devotional', 'Devotional')}
                        </p>
                      )}
                    </TabsContent>
                    <TabsContent value="social">
                      {adaptations.social ? renderSocialAdaptation(adaptations.social, t) : (
                        <p className="text-sm text-muted-foreground">
                          {formatUnavailable(t, 'commentary.tab.social', 'Social')}
                        </p>
                      )}
                    </TabsContent>
                    <TabsContent value="newsletter">
                      {adaptations.newsletter ? renderNewsletterAdaptation(adaptations.newsletter, t) : (
                        <p className="text-sm text-muted-foreground">
                          {formatUnavailable(t, 'commentary.tab.newsletter', 'Newsletter')}
                        </p>
                      )}
                    </TabsContent>
                  </Tabs>
                )}
              </section>
            )}

            <section className="space-y-3 rounded-md border border-border/60 bg-background p-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-[#d4af37]" />
                <h3 className="text-xl font-serif text-foreground">
                  {t('commentary.feedback.title', 'Was this helpful?')}
                </h3>
              </div>
              <p className="text-sm text-muted-foreground">
                {t(
                  'commentary.feedback.prompt',
                  'Rate the commentary to help refine future runs. Feedback informs debate critiques and adaptation upgrades.',
                )}
              </p>
              <div className="flex flex-wrap items-start gap-3">
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((value) => {
                    const active = feedbackRating !== null && value <= feedbackRating
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => setFeedbackRating(value)}
                        className={`inline-flex h-8 w-8 items-center justify-center rounded-full transition ${
                          active
                            ? 'glass-gold-sphere golden-text'
                            : 'border border-border bg-background text-muted-foreground hover:border-[#d4af37]'
                        }`}
                        aria-label={
                          value > 1
                            ? formatMessage(t('commentary.feedback.ratePlural', 'Rate {count} stars'), {
                                count: value,
                              })
                            : formatMessage(t('commentary.feedback.rate', 'Rate {count} star'), {
                                count: value,
                              })
                        }
                      >
                        <Star className={`h-4 w-4 ${active ? 'text-[#f8e6a6]' : 'text-current'}`} />
                      </button>
                    )
                  })}
                </div>
                <Textarea
                  value={feedbackNotes}
                  onChange={(event) => setFeedbackNotes(event.target.value)}
                  placeholder={t(
                    'commentary.feedback.placeholder',
                    'Optional notes or suggestions...',
                  )}
                  className="min-h-[80px] flex-1"
                />
                <Button
                  onClick={() => void handleSubmitFeedback()}
                  disabled={feedbackSubmitting || !!feedbackSuccess}
                >
                  {feedbackSubmitting
                    ? t('commentary.feedback.submitting', 'Submitting…')
                    : feedbackSuccess
                      ? t('commentary.feedback.submitted', 'Submitted')
                      : t('commentary.feedback.submit', 'Submit')}
                </Button>
              </div>
              {feedbackError && (
                <p className="text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle className="h-4 w-4" />
                  {feedbackError}
                </p>
              )}
              {feedbackSuccess && (
                <p className="text-sm text-emerald-600 flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4" />
                  {feedbackSuccess}
                </p>
              )}
            </section>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

function renderNoteColumn(title: string, notes: string[], t: PanelTranslate) {
  if (!notes || notes.length === 0) {
    return (
      <div className="rounded-md border border-dashed border-border/60 bg-background/60 p-4">
        <p className="text-sm font-semibold text-muted-foreground mb-1">{title}</p>
        <p className="text-xs text-muted-foreground">
          {t('commentary.notes.none', 'No notes provided.')}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-md border border-border/60 bg-background p-4 shadow-sm">
      <p className="text-sm font-semibold text-foreground mb-2">{title}</p>
      <ul className="space-y-1 text-xs text-muted-foreground">
        {notes.map((note, index) => (
          <li key={`${title}-${index}`} className="leading-relaxed">
            {note}
          </li>
        ))}
      </ul>
    </div>
  )
}

function renderSermonAdaptation(sermon: SermonAdaptation, t: PanelTranslate) {
  return (
    <div className="space-y-4 rounded-md border border-border/60 bg-background p-4">
      <div>
        <h4 className="text-lg font-serif text-foreground">{sermon.title}</h4>
        <p className="text-sm text-muted-foreground mt-1">
          {t('commentary.sermon.bigIdea', 'Big Idea')}: {sermon.bigIdea}
        </p>
      </div>
      <div className="space-y-3">
        {sermon.outline.map((item, idx) => (
          <div key={`outline-${idx}`} className="rounded border border-border/40 bg-muted/30 p-3">
            <p className="font-semibold text-foreground">{item.heading}</p>
            <p className="text-xs text-muted-foreground uppercase tracking-wide">
              {t('commentary.sermon.scriptures', 'Scriptures')}: {item.scripture.join(', ')}
            </p>
            <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{item.summary}</p>
            <p className="mt-1 text-sm text-foreground font-medium">
              {t('commentary.sermon.application', 'Application')}: {item.application}
            </p>
          </div>
        ))}
      </div>
      <div className="rounded-md border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-900">
        <span className="font-semibold text-emerald-800">
          {t('commentary.sermon.call', 'Call to Action')}:
        </span>{' '}
        {sermon.callToAction}
      </div>
      <div className="rounded-md border border-purple-200 bg-purple-50 p-3 text-sm text-purple-900">
        <span className="font-semibold text-purple-800">
          {t('commentary.sermon.prayer', 'Closing Prayer')}:
        </span>{' '}
        {sermon.closingPrayer}
      </div>
    </div>
  )
}

function renderDevotionalAdaptation(devotional: DevotionalAdaptation, t: PanelTranslate) {
  return (
    <div className="space-y-3 rounded-md border border-border/60 bg-background p-4">
      <div>
        <h4 className="text-lg font-serif text-foreground">{devotional.title}</h4>
        <p className="text-xs uppercase tracking-wide text-muted-foreground">
          {t('commentary.devotional.passage', 'Passage')}: {devotional.passage}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-muted-foreground whitespace-pre-wrap">
        {devotional.reflection}
      </p>
      <div className="rounded-md border border-purple-200 bg-purple-50 p-3 text-sm text-purple-900">
        <span className="font-semibold text-purple-800">
          {t('commentary.devotional.prayer', 'Prayer')}:
        </span>{' '}
        {devotional.prayer}
      </div>
      {devotional.nextSteps.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-foreground">
            {t('commentary.devotional.nextSteps', 'Next Steps')}
          </p>
          <ul className="mt-2 list-disc pl-5 text-sm text-muted-foreground space-y-1">
            {devotional.nextSteps.map((step, idx) => (
              <li key={`next-step-${idx}`}>{step}</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function renderSocialAdaptation(social: SocialAdaptation, t: PanelTranslate) {
  return (
    <div className="space-y-3 rounded-md border border-border/60 bg-background p-4">
      <div>
        <p className="text-sm font-semibold text-foreground">Twitter</p>
        <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">{social.twitter}</p>
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">
          {t('commentary.social.thread', 'Thread Highlights')}
        </p>
        <ul className="mt-1 list-disc pl-5 text-sm text-muted-foreground space-y-1">
          {social.threads.map((item, idx) => (
            <li key={`thread-${idx}`}>{item}</li>
          ))}
        </ul>
      </div>
      <div>
        <p className="text-sm font-semibold text-foreground">
          {t('commentary.social.instagram', 'Instagram Caption')}
        </p>
        <p className="mt-1 text-sm text-muted-foreground whitespace-pre-wrap">{social.instagramCaption.text}</p>
        <p className="mt-2 text-sm text-foreground font-medium">
          {t('commentary.social.cta', 'CTA')}: {social.instagramCaption.cta}
        </p>
        <p className="mt-1 text-xs uppercase tracking-wide text-muted-foreground">
          #{social.instagramCaption.hashtags.join(' #')}
        </p>
      </div>
    </div>
  )
}

function renderNewsletterAdaptation(newsletter: NewsletterAdaptation, t: PanelTranslate) {
  return (
    <div className="space-y-4 rounded-md border border-border/60 bg-background p-4">
      <div>
        <h4 className="text-lg font-serif text-foreground">{newsletter.subject}</h4>
        <p className="text-xs text-muted-foreground uppercase tracking-wide">
          {t('commentary.newsletter.preview', 'Preview')}: {newsletter.previewText}
        </p>
      </div>
      <div className="space-y-3">
        {newsletter.sections.map((section, idx) => (
          <div key={`newsletter-section-${idx}`} className="space-y-1">
            <p className="text-sm font-semibold text-foreground">{section.heading}</p>
            <p className="text-sm text-muted-foreground leading-relaxed whitespace-pre-wrap">
              {section.content}
            </p>
          </div>
        ))}
      </div>
      {newsletter.resources.length > 0 && (
        <div>
          <p className="text-sm font-semibold text-foreground mb-2">
            {t('commentary.newsletter.resources', 'Resources')}
          </p>
          <ul className="text-sm text-muted-foreground space-y-1">
            {newsletter.resources.map((resource, idx) => (
              <li key={`resource-${idx}`}>
                <a
                  href={resource.url}
                  target="_blank"
                  rel="noreferrer"
                  className="text-purple-600 underline hover:text-purple-700"
                >
                  {resource.title}
                </a>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}

function renderStaticStars(average: number) {
  const rounded = Math.round(average)
  return (
    <span className="flex items-center">
      {Array.from({ length: 5 }).map((_, index) => {
        const active = index < rounded
        return (
          <Star
            key={`static-star-${index}`}
            className={`h-3 w-3 ${active ? 'text-[#d4af37]' : 'text-border'}`}
          />
        )
      })}
    </span>
  )
}
