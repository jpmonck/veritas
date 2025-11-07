'use client'

import { DevotionalSettings } from '@/components/devotional-settings'
import { UiLanguageSettings } from '@/components/ui-language-settings'

export default function SettingsPage() {
  return (
    <main className="min-h-screen bg-background py-12 px-4">
      <div className="max-w-4xl mx-auto space-y-8">
        <div>
          <h1 className="text-4xl font-serif font-light text-accent mb-2">Settings</h1>
          <p className="text-muted-foreground">
            Manage your account preferences and subscriptions
          </p>
        </div>

        <UiLanguageSettings />
        <DevotionalSettings />
      </div>
    </main>
  )
}

