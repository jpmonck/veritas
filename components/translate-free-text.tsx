'use client'

import { useState } from 'react'
import { Loader2 } from 'lucide-react'
import { useI18n } from '@/components/i18n-provider'
import { TRANSLATE_TARGET_LANGUAGES, translationTarget } from '@/lib/bible/translation-targets'

/**
 * Free text translation, MODERN languages only.
 *
 * The biblical path is a verse reference, because the source must be the stored
 * attested text. This box exists for the ordinary use of a translate feature —
 * and it is fenced on the server (`validateFreeTextRequest`) as well as here: a
 * user can type Hebrew into a box that says "English", so the script check runs
 * on the text, not on the selector.
 *
 * Whatever comes back is labelled machine-generated. There is no code path here
 * that can render the model's words as a published edition.
 */
export function TranslateFreeText() {
  const { t } = useI18n()
  const [text, setText] = useState('')
  const [sourceLanguage, setSourceLanguage] = useState<string>('en')
  const [targetLanguage, setTargetLanguage] = useState<string>('zh-Hant')
  const [translation, setTranslation] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  const languages = TRANSLATE_TARGET_LANGUAGES.map((language) => ({
    code: language,
    label: translationTarget(language)?.nativeLabel ?? language,
  }))

  async function submit(event: React.FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError(null)
    setTranslation(null)
    try {
      const response = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sourceLanguage, targetLanguage }),
      })
      const payload = await response.json().catch(() => null)
      if (!response.ok || !payload?.success) {
        // A missing provider key arrives here as 503 plus a reason; saying so is
        // the honest outcome. No English is substituted for the request.
        setError(payload?.error ?? t('translate.freeText.error', 'The translation could not be produced.'))
        return
      }
      setTranslation(payload.translation as string)
    } catch {
      setError(t('translate.freeText.error', 'The translation could not be produced.'))
    } finally {
      setBusy(false)
    }
  }

  return (
    <section className="mt-12 rounded-xl border border-gray-200 bg-white p-6">
      <h2 className="mb-1 font-serif text-2xl font-bold text-gray-900">
        {t('translate.freeText.title', 'Translate modern text')}
      </h2>
      <p className="mb-4 text-sm text-gray-600">
        {t(
          'translate.freeText.hint',
          'Modern languages only. Hebrew, Aramaic or Greek text is refused here: this surface will not generate Scripture. Use a verse reference for biblical text.',
        )}
      </p>

      <form onSubmit={submit} className="space-y-3">
        <textarea
          value={text}
          onChange={(event) => setText(event.target.value)}
          rows={4}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm"
          placeholder={t('translate.freeText.placeholder', 'Type a sentence…')}
        />
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-gray-700">{t('translate.form.source', 'Source')}</span>
            <select
              value={sourceLanguage}
              onChange={(event) => setSourceLanguage(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2"
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              ))}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm">
            <span className="font-semibold text-gray-700">{t('translate.form.target', 'Into')}</span>
            <select
              value={targetLanguage}
              onChange={(event) => setTargetLanguage(event.target.value)}
              className="rounded-lg border border-gray-300 px-3 py-2"
            >
              {languages.map((language) => (
                <option key={language.code} value={language.code}>
                  {language.label}
                </option>
              ))}
            </select>
          </label>
          <button
            type="submit"
            disabled={busy || text.trim().length === 0}
            className="inline-flex items-center gap-2 rounded-lg bg-burgundy px-4 py-2 font-semibold text-white hover:bg-burgundy/90 disabled:opacity-50"
          >
            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
            {busy
              ? t('translate.freeText.working', 'Translating…')
              : t('translate.freeText.submit', 'Translate')}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 rounded border border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-900">
          {error}
        </p>
      )}

      {translation && (
        <div className="mt-4">
          <p className="text-base leading-relaxed text-gray-900">{translation}</p>
          <p className="mt-2 rounded border border-purple-300 bg-purple-50 px-3 py-2 text-xs font-semibold text-purple-900">
            {t(
              'translate.freeText.resultLabel',
              'Machine-generated. Not a published edition.',
            )}
          </p>
        </div>
      )}
    </section>
  )
}
