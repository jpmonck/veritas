'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Label } from '@/components/ui/label'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Loader2, Mail, Clock, BookOpen, CheckCircle2, AlertCircle } from 'lucide-react'
import { useAuth } from '@/contexts/auth-context'

interface Subscription {
  id?: string
  user_id: string
  email: string
  enabled: boolean
  preferred_time: string
  timezone: string
  preferred_translation: string
  preferred_length: 'short' | 'medium' | 'long'
  preferred_style: 'reflective' | 'practical' | 'devotional' | 'scholarly'
  last_sent_at?: string
  created_at?: string
  updated_at?: string
}

// Timezone display labels
const TIMEZONE_LABELS: Record<string, string> = {
  'America/New_York': 'Eastern Time (ET)',
  'America/Chicago': 'Central Time (CT)',
  'America/Denver': 'Mountain Time (MT)',
  'America/Phoenix': 'Arizona Time (MST)',
  'America/Los_Angeles': 'Pacific Time (PT)',
  'America/Anchorage': 'Alaska Time (AKT)',
  'Pacific/Honolulu': 'Hawaii Time (HST)',
  'America/Toronto': 'Toronto (ET)',
  'America/Vancouver': 'Vancouver (PT)',
  'America/Mexico_City': 'Mexico City (CST)',
  'America/Sao_Paulo': 'São Paulo (BRT)',
  'Europe/London': 'London (GMT/BST)',
  'Europe/Paris': 'Paris (CET/CEST)',
  'Europe/Berlin': 'Berlin (CET/CEST)',
  'Europe/Rome': 'Rome (CET/CEST)',
  'Europe/Madrid': 'Madrid (CET/CEST)',
  'Europe/Amsterdam': 'Amsterdam (CET/CEST)',
  'Europe/Moscow': 'Moscow (MSK)',
  'Asia/Dubai': 'Dubai (GST)',
  'Asia/Kolkata': 'Mumbai (IST)',
  'Asia/Shanghai': 'Shanghai (CST)',
  'Asia/Hong_Kong': 'Hong Kong (HKT)',
  'Asia/Tokyo': 'Tokyo (JST)',
  'Asia/Seoul': 'Seoul (KST)',
  'Asia/Singapore': 'Singapore (SGT)',
  'Australia/Sydney': 'Sydney (AEST/AEDT)',
  'Australia/Melbourne': 'Melbourne (AEST/AEDT)',
  'Pacific/Auckland': 'Auckland (NZST/NZDT)',
}

// Translation display labels
const TRANSLATION_LABELS: Record<string, string> = {
  'ESV': 'ESV (English Standard Version)',
  'KJV': 'KJV (King James Version)',
  'NIV': 'NIV (New International Version)',
  'NASB': 'NASB (New American Standard Bible)',
}

// Length display labels
const LENGTH_LABELS: Record<string, string> = {
  'short': 'Short (2-3 minutes)',
  'medium': 'Medium (5-7 minutes)',
  'long': 'Long (10+ minutes)',
}

// Style display labels
const STYLE_LABELS: Record<string, string> = {
  'reflective': 'Reflective - Meditative and contemplative',
  'practical': 'Practical - Action-oriented and concrete',
  'devotional': 'Devotional - Warm and personal',
  'scholarly': 'Scholarly - Theological depth',
}

export function DevotionalSettings() {
  const { user, loading: authLoading } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [subscription, setSubscription] = useState<Subscription | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState(false)

  // Form state
  const [enabled, setEnabled] = useState(false)
  const [email, setEmail] = useState('')
  const [preferredTime, setPreferredTime] = useState('08:00')
  const [timezone, setTimezone] = useState('America/New_York')
  const [translation, setTranslation] = useState('ESV')
  const [length, setLength] = useState<'short' | 'medium' | 'long'>('medium')
  const [style, setStyle] = useState<'reflective' | 'practical' | 'devotional' | 'scholarly'>('devotional')

  async function loadSubscription() {
    if (!user) return

    try {
      // No `setLoading(true)` here: the initial state is already `true`, and a
      // synchronous state write on the effect's path is exactly what the React
      // compiler lint forbids. A later call still shows the last-loaded values
      // until the fetch resolves, which is harmless for a settings form.
      setError(null)
      
      const response = await fetch('/api/devotional/subscribe')
      
      if (!response.ok) {
        // If 404 or 500, it might just mean no subscription exists yet
        if (response.status === 404 || response.status === 500) {
          // No subscription yet - this is fine, initialize with defaults
          setEmail(user.email || '')
          setLoading(false)
          return
        }
        
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.error || 'Failed to load subscription')
      }

      const data = await response.json()
      
      if (data.success && data.subscription) {
        const sub = data.subscription
        setSubscription(sub)
        setEnabled(sub.enabled)
        setEmail(sub.email || user.email || '')
        setPreferredTime(sub.preferred_time?.substring(0, 5) || '08:00') // Extract HH:MM from TIME
        setTimezone(sub.timezone || 'America/New_York')
        setTranslation(sub.preferred_translation || 'ESV')
        setLength(sub.preferred_length || 'medium')
        setStyle(sub.preferred_style || 'devotional')
      } else {
        setEmail(user.email || '')
        const browserZone = Intl.DateTimeFormat().resolvedOptions().timeZone
        if (browserZone) setTimezone(browserZone)
      }
    } catch (error: any) {
      console.error('Error loading subscription:', error)
      // Don't show error if it's just "no subscription exists"
      if (!error.message?.includes('404') && !error.message?.includes('PGRST116')) {
        setError(error.message || 'Failed to load subscription settings')
      }
      // Still initialize with defaults
      setEmail(user.email || '')
    } finally {
      setLoading(false)
    }
  }

  // Declared after `loadSubscription` on purpose: the React compiler lint
  // rejects referencing the function from an effect that appears above it.
  useEffect(() => {
    // Wait for the session to resolve before fetching, so a signed-in reader is
    // not treated as a guest for the one render before `user` arrives.
    if (authLoading || !user) return

    // A network read has to write loading/error/data somewhere, and the rule's
    // alternative ("derive it during render") cannot express a fetch.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadSubscription()
  }, [user, authLoading])

  const handleSave = async () => {
    if (!user) return

    try {
      setSaving(true)
      setError(null)
      setSuccess(false)

      const response = await fetch('/api/devotional/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email || user.email,
          enabled,
          preferred_time: `${preferredTime}:00`, // Convert to TIME format
          timezone,
          preferred_translation: translation,
          preferred_length: length,
          preferred_style: style,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Failed to save subscription')
      }

      setSubscription(data.subscription)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: any) {
      console.error('Error saving subscription:', error)
      setError(error.message || 'Failed to save subscription')
    } finally {
      setSaving(false)
    }
  }

  const handleUnsubscribe = async () => {
    if (!user) return

    try {
      setSaving(true)
      setError(null)

      const response = await fetch('/api/devotional/subscribe', {
        method: 'DELETE',
      })

      if (!response.ok) {
        throw new Error('Failed to unsubscribe')
      }

      setEnabled(false)
      setSubscription(null)
      setSuccess(true)
      setTimeout(() => setSuccess(false), 3000)
    } catch (error: any) {
      console.error('Error unsubscribing:', error)
      setError(error.message || 'Failed to unsubscribe')
    } finally {
      setSaving(false)
    }
  }

  // `loading` starts true and only describes a subscription read that can
  // happen. With no session there is nothing to read, so waiting would spin
  // forever — which is exactly what /settings did for guests, hiding the
  // sign-in card below.
  const awaitingSubscription = authLoading || (loading && Boolean(user))

  if (awaitingSubscription) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <Loader2 className="h-8 w-8 animate-spin mx-auto text-accent mb-4" />
            <p className="text-muted-foreground">Loading subscription settings...</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (!user) {
    return (
      <Card>
        <CardContent className="py-12">
          <div className="text-center">
            <AlertCircle className="h-8 w-8 mx-auto text-muted-foreground mb-4" />
            <p className="text-muted-foreground">Please sign in to manage your devotional subscription</p>
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 font-serif text-accent">
          <Mail className="h-5 w-5" />
          Daily Devotional Subscription
        </CardTitle>
        <CardDescription>
          Receive daily devotionals in your inbox at your preferred time
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {error && (
          <div className="bg-destructive/10 border border-destructive/20 rounded-lg p-4 flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-destructive mt-0.5" />
            <div>
              <p className="text-sm font-medium text-destructive">Error</p>
              <p className="text-sm text-destructive/80">{error}</p>
            </div>
          </div>
        )}

        {success && (
          <div className="bg-green-500/10 border border-green-500/20 rounded-lg p-4 flex items-start gap-3">
            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5" />
            <div>
              <p className="text-sm font-medium text-green-600">Settings saved!</p>
              <p className="text-sm text-green-600/80">Your devotional preferences have been updated.</p>
            </div>
          </div>
        )}

        {/* Enable/Disable Toggle */}
        <div className="flex items-center justify-between p-4 border rounded-lg">
          <div className="space-y-0.5">
            <Label htmlFor="enabled" className="text-base">Enable Daily Devotionals</Label>
            <p className="text-sm text-muted-foreground">
              Receive personalized devotionals every day
            </p>
          </div>
          <Switch
            id="enabled"
            checked={enabled}
            onCheckedChange={setEnabled}
            disabled={saving}
          />
        </div>

        {enabled && (
          <div className="space-y-4 pt-4 border-t">
            {/* Email */}
            <div className="space-y-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={user.email || 'your@email.com'}
                disabled={saving}
              />
              <p className="text-xs text-muted-foreground">
                Devotionals will be sent to this address
              </p>
            </div>

            {/* Preferred Time */}
            <div className="space-y-2">
              <Label htmlFor="time" className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                Preferred Time
              </Label>
              <div className="flex items-center gap-4">
                <Input
                  id="time"
                  type="time"
                  value={preferredTime}
                  onChange={(e) => setPreferredTime(e.target.value)}
                  disabled={saving}
                  className="w-32"
                />
                <Select value={timezone} onValueChange={setTimezone} disabled={saving}>
                  <SelectTrigger className="w-64">
                    <SelectValue placeholder="Select timezone" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="America/New_York">Eastern Time (ET)</SelectItem>
                    <SelectItem value="America/Chicago">Central Time (CT)</SelectItem>
                    <SelectItem value="America/Denver">Mountain Time (MT)</SelectItem>
                    <SelectItem value="America/Phoenix">Arizona Time (MST)</SelectItem>
                    <SelectItem value="America/Los_Angeles">Pacific Time (PT)</SelectItem>
                    <SelectItem value="America/Anchorage">Alaska Time (AKT)</SelectItem>
                    <SelectItem value="Pacific/Honolulu">Hawaii Time (HST)</SelectItem>
                    <SelectItem value="America/Toronto">Toronto (ET)</SelectItem>
                    <SelectItem value="America/Vancouver">Vancouver (PT)</SelectItem>
                    <SelectItem value="America/Mexico_City">Mexico City (CST)</SelectItem>
                    <SelectItem value="America/Sao_Paulo">São Paulo (BRT)</SelectItem>
                    <SelectItem value="Europe/London">London (GMT/BST)</SelectItem>
                    <SelectItem value="Europe/Paris">Paris (CET/CEST)</SelectItem>
                    <SelectItem value="Europe/Berlin">Berlin (CET/CEST)</SelectItem>
                    <SelectItem value="Europe/Rome">Rome (CET/CEST)</SelectItem>
                    <SelectItem value="Europe/Madrid">Madrid (CET/CEST)</SelectItem>
                    <SelectItem value="Europe/Amsterdam">Amsterdam (CET/CEST)</SelectItem>
                    <SelectItem value="Europe/Moscow">Moscow (MSK)</SelectItem>
                    <SelectItem value="Asia/Dubai">Dubai (GST)</SelectItem>
                    <SelectItem value="Asia/Kolkata">Mumbai (IST)</SelectItem>
                    <SelectItem value="Asia/Shanghai">Shanghai (CST)</SelectItem>
                    <SelectItem value="Asia/Hong_Kong">Hong Kong (HKT)</SelectItem>
                    <SelectItem value="Asia/Tokyo">Tokyo (JST)</SelectItem>
                    <SelectItem value="Asia/Seoul">Seoul (KST)</SelectItem>
                    <SelectItem value="Asia/Singapore">Singapore (SGT)</SelectItem>
                    <SelectItem value="Australia/Perth">Perth (AWST)</SelectItem>
                    <SelectItem value="Australia/Adelaide">Adelaide (ACST/ACDT)</SelectItem>
                    <SelectItem value="Australia/Brisbane">Brisbane (AEST)</SelectItem>
                    <SelectItem value="Australia/Sydney">Sydney (AEST/AEDT)</SelectItem>
                    <SelectItem value="Australia/Melbourne">Melbourne (AEST/AEDT)</SelectItem>
                    <SelectItem value="Pacific/Auckland">Auckland (NZST/NZDT)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <p className="text-xs text-muted-foreground">
                Sent during the hour you choose, in this timezone.
              </p>
            </div>

            {/* Translation */}
            <div className="space-y-2">
              <Label htmlFor="translation" className="flex items-center gap-2">
                <BookOpen className="h-4 w-4" />
                Preferred Translation
              </Label>
              <Select value={translation} onValueChange={(v) => setTranslation(v)} disabled={saving}>
                <SelectTrigger id="translation">
                  <SelectValue placeholder="Select translation" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="ESV">ESV (English Standard Version)</SelectItem>
                  <SelectItem value="KJV">KJV (King James Version)</SelectItem>
                  <SelectItem value="NIV">NIV (New International Version)</SelectItem>
                  <SelectItem value="NASB">NASB (New American Standard Bible)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Length */}
            <div className="space-y-2">
              <Label htmlFor="length">Devotional Length</Label>
              <Select value={length} onValueChange={(v: any) => setLength(v)} disabled={saving}>
                <SelectTrigger id="length">
                  <SelectValue placeholder="Select length" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short (2-3 minutes)</SelectItem>
                  <SelectItem value="medium">Medium (5-7 minutes)</SelectItem>
                  <SelectItem value="long">Long (10+ minutes)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Style */}
            <div className="space-y-2">
              <Label htmlFor="style">Devotional Style</Label>
              <Select value={style} onValueChange={(v: any) => setStyle(v)} disabled={saving}>
                <SelectTrigger id="style">
                  <SelectValue placeholder="Select style" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="reflective">Reflective - Meditative and contemplative</SelectItem>
                  <SelectItem value="practical">Practical - Action-oriented and concrete</SelectItem>
                  <SelectItem value="devotional">Devotional - Warm and personal</SelectItem>
                  <SelectItem value="scholarly">Scholarly - Theological depth</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Last Sent Info */}
            {subscription?.last_sent_at && (
              <div className="bg-muted/50 rounded-lg p-3 text-sm">
                <p className="text-muted-foreground">
                  Last devotional sent: {new Date(subscription.last_sent_at).toLocaleDateString('en-US', {
                    weekday: 'long',
                    year: 'numeric',
                    month: 'long',
                    day: 'numeric',
                  })}
                </p>
              </div>
            )}
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-4 border-t">
          <Button
            onClick={handleSave}
            disabled={saving || !enabled || !email}
            className="flex-1"
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Save Preferences
              </>
            )}
          </Button>
          {subscription && enabled && (
            <Button
              variant="outline"
              onClick={handleUnsubscribe}
              disabled={saving}
            >
              Unsubscribe
            </Button>
          )}
        </div>

        {subscription && (
          <div className="text-xs text-muted-foreground pt-2 border-t">
            <p>Your subscription is {subscription.enabled ? 'active' : 'paused'}</p>
            <p>You'll receive daily devotionals at your preferred settings.</p>
          </div>
        )}
      </CardContent>
    </Card>
  )
}

