'use client'

import { useMemo } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { usePreferredUiLanguage } from '@/hooks/use-preferred-ui-language'
import { useAuth } from '@/contexts/auth-context'
import { Loader2 } from 'lucide-react'

const UI_LANGUAGE_OPTIONS = [
  { code: 'en', label: 'English' },
  { code: 'es', label: 'Español (Spanish)' },
  { code: 'fr', label: 'Français (French)' },
  // Simplified keeps its existing code `zh`, so a stored preference of `zh`
  // continues to select exactly the strings it always did.
  { code: 'zh', label: '简体中文 (Chinese, Simplified)' },
  { code: 'zh-Hant', label: '繁體中文 (Chinese, Traditional)' },
]

export function UiLanguageSettings() {
  const { user } = useAuth()
  const { language, loading, setLanguage, isPersisted } = usePreferredUiLanguage()

  const options = useMemo(() => UI_LANGUAGE_OPTIONS, [])

  return (
    <Card>
      <CardHeader>
        <CardTitle>Interface Language</CardTitle>
        <CardDescription>
          Choose the language we should prioritize when rendering AIV output and UI elements.
          {user ? ' This preference syncs across your devices.' : ' Sign in to sync this preference across devices.'}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex items-center gap-4">
          <div className="min-w-[220px]">
            <Select
              value={language}
              onValueChange={(value) => setLanguage(value)}
              disabled={loading}
            >
              <SelectTrigger className="flex items-center gap-2">
                {loading && <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />}
                <SelectValue placeholder={loading ? 'Loading languages…' : 'Select interface language'} />
              </SelectTrigger>
              <SelectContent>
                {options.map((option) => (
                  <SelectItem key={option.code} value={option.code}>
                    {option.label}
                    {!isPersisted && option.code === language ? ' (this session)' : ''}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {!user && (
            <p className="text-sm text-muted-foreground max-w-md">
              You&apos;re browsing as a guest. We&apos;ll remember this choice in your browser, but sign in to sync it everywhere.
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  )
}

