'use client'

import { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Button } from '@/components/ui/button'
import { Loader2, Volume2 } from 'lucide-react'
import { VOICE_OPTIONS, DEFAULT_VOICE_ID } from '@/lib/constants/voice-options'

export function VoicePreferenceSettings() {
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [selectedVoice, setSelectedVoice] = useState(DEFAULT_VOICE_ID)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  useEffect(() => {
    loadPreference()
  }, [])

  const loadPreference = async () => {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch('/api/profile/voice')
      if (response.status === 401) {
        // Not signed in – silently ignore
        setLoading(false)
        return
      }

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to load voice preference')
      }

      if (data.voiceId) {
        setSelectedVoice(data.voiceId)
      }
    } catch (err: any) {
      console.error('Voice preference load error:', err)
      setError(err.message || 'Unable to load preferred voice')
    } finally {
      setLoading(false)
    }
  }

  const handleSave = async () => {
    try {
      setSaving(true)
      setError(null)
      setSuccess(false)

      const response = await fetch('/api/profile/voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ voiceId: selectedVoice }),
      })

      const data = await response.json()
      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to save voice preference')
      }

      setSuccess(true)
      setTimeout(() => setSuccess(false), 2500)
    } catch (err: any) {
      console.error('Voice preference save error:', err)
      setError(err.message || 'Unable to save preferred voice')
    } finally {
      setSaving(false)
    }
  }

  const voiceLabel = VOICE_OPTIONS.find((voice) => voice.id === selectedVoice)?.label

  return (
    <Card>
      <CardHeader className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <CardTitle className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-accent" />
            Voice Preference
          </CardTitle>
          <CardDescription>
            Choose the narration style you want for generated sermons and devotionals.
          </CardDescription>
        </div>
        {voiceLabel && (
          <span className="text-xs text-muted-foreground uppercase tracking-wide">
            Current: {voiceLabel}
          </span>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {error && (
          <p className="rounded-md border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Narration Style</label>
          <Select
            value={selectedVoice}
            onValueChange={setSelectedVoice}
            disabled={loading || saving}
          >
            <SelectTrigger className="w-full md:w-[320px]">
              <SelectValue placeholder="Select a voice" />
            </SelectTrigger>
            <SelectContent>
              {VOICE_OPTIONS.map((voice) => (
                <SelectItem key={voice.id} value={voice.id}>
                  <div className="flex flex-col">
                    <span className="font-medium">{voice.label}</span>
                    <span className="text-xs text-muted-foreground">{voice.description}</span>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="flex items-center gap-3">
          <Button onClick={handleSave} disabled={loading || saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Preference'
            )}
          </Button>
          {success && (
            <span className="text-xs font-medium text-emerald-600">Saved!</span>
          )}
        </div>
      </CardContent>
    </Card>
  )
}


