'use client'

import { useState } from 'react'
import { formatDistanceToNow } from 'date-fns'
import { useRouter } from 'next/navigation'
import { Loader2, RefreshCcw, Trash2 } from 'lucide-react'
import { Button } from '@/components/ui/button'

export interface CachedTranslationRow {
  id: string
  reference: string
  source_language: string
  ui_language: string
  translation_style: string
  generation_mode: string
  usage_count: number | null
  confidence: number | null
  metadata: Record<string, any> | null
  created_at: string | null
  updated_at: string | null
  last_accessed: string | null
}

type PendingState = 'purging' | 'regenerating' | null

interface TranslationCacheTableProps {
  rows: CachedTranslationRow[]
}

function formatTimestamp(value?: string | null) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value
  return formatDistanceToNow(date, { addSuffix: true })
}

export function TranslationCacheTable({ rows }: TranslationCacheTableProps) {
  const router = useRouter()
  const [pending, setPending] = useState<Record<string, PendingState>>({})
  const [message, setMessage] = useState<string | null>(null)
  const [messageVariant, setMessageVariant] = useState<'success' | 'error'>('success')

  const updatePending = (id: string, state: PendingState) => {
    setPending((prev) => ({ ...prev, [id]: state }))
  }

  const handlePurge = async (id: string) => {
    updatePending(id, 'purging')
    setMessage(null)

    try {
      const response = await fetch('/api/admin/translation-cache/purge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      })
      const payload = await response.json().catch(() => ({}))

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || 'Failed to purge cache entry.')
      }

      setMessageVariant('success')
      setMessage('Cache entry deleted successfully.')
      router.refresh()
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to purge cache entry.'
      setMessageVariant('error')
      setMessage(message)
    } finally {
      updatePending(id, null)
    }
  }

  const handleRegenerate = async (row: CachedTranslationRow) => {
    updatePending(row.id, 'regenerating')
    setMessage(null)

    try {
      const response = await fetch('/api/admin/translation-cache/regenerate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id: row.id }),
      })
      const payload = await response.json().catch(() => ({}))

      if (!response.ok || !payload?.success) {
        throw new Error(payload?.error || 'Failed to regenerate translation.')
      }

      setMessageVariant('success')
      setMessage(
        `Translation regenerated for ${payload?.translation?.passage || row.reference}.`,
      )
      router.refresh()
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to regenerate translation.'
      setMessageVariant('error')
      setMessage(message)
    } finally {
      updatePending(row.id, null)
    }
  }

  return (
    <div className="space-y-4">
      {message && (
        <div
          className={`rounded-md border px-4 py-3 text-sm ${
            messageVariant === 'success'
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
              : 'border-red-200 bg-red-50 text-red-700'
          }`}
        >
          {message}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <table className="min-w-full text-sm">
          <thead className="bg-muted/60 text-muted-foreground uppercase text-xs tracking-wide">
            <tr>
              <th className="px-4 py-3 text-left">Passage</th>
              <th className="px-4 py-3 text-left">Languages</th>
              <th className="px-4 py-3 text-left">Style / Mode</th>
              <th className="px-4 py-3 text-left">Usage</th>
              <th className="px-4 py-3 text-left">Confidence</th>
              <th className="px-4 py-3 text-left">Last Accessed</th>
              <th className="px-4 py-3 text-left">Fallback?</th>
              <th className="px-4 py-3 text-left">Actions</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-6 text-center text-muted-foreground">
                  Cache is empty. Trigger a translation to populate this table.
                </td>
              </tr>
            )}
            {rows.map((row) => {
              const metadata = row.metadata || {}
              const fallback = metadata.fallback ? 'Yes' : 'No'
              const confidenceDisplay =
                typeof row.confidence === 'number' ? `${Math.round(row.confidence * 100)}%` : '—'
              const rowPending = pending[row.id]

              return (
                <tr key={row.id} className="border-t border-border/60">
                  <td className="px-4 py-3 font-medium text-accent-foreground">
                    <div>{row.reference}</div>
                    <div className="text-xs text-muted-foreground">
                      Cached {formatTimestamp(row.created_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{row.source_language?.toUpperCase()}</div>
                    <div className="text-xs text-muted-foreground">
                      UI: {row.ui_language?.toUpperCase()}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium capitalize">{row.translation_style}</div>
                    <div className="text-xs text-muted-foreground">
                      Mode: {row.generation_mode || 'auto'}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{row.usage_count ?? 0}</div>
                    <div className="text-xs text-muted-foreground">
                      Updated {formatTimestamp(row.updated_at)}
                    </div>
                  </td>
                  <td className="px-4 py-3">{confidenceDisplay}</td>
                  <td className="px-4 py-3">{formatTimestamp(row.last_accessed)}</td>
                  <td className="px-4 py-3">{fallback}</td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={rowPending !== null}
                        onClick={() => handlePurge(row.id)}
                        className="inline-flex items-center gap-1"
                      >
                        {rowPending === 'purging' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                        Purge
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        disabled={rowPending !== null}
                        onClick={() => handleRegenerate(row)}
                        className="inline-flex items-center gap-1"
                      >
                        {rowPending === 'regenerating' ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <RefreshCcw className="h-4 w-4" />
                        )}
                        Regenerate
                      </Button>
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

