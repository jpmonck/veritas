'use client'

import { useState } from 'react'
import type { LessonCheck, ScriptFace } from '@/lib/language-courses'
import { OriginalLanguageText } from '@/components/original-language'
import { scriptClass } from './script'

export function LessonChecks({
  checks,
  script,
}: {
  checks: LessonCheck[]
  script: ScriptFace
}) {
  const [open, setOpen] = useState<number | null>(null)
  const face = scriptClass(script)

  return (
    <section className="mt-10 max-w-2xl">
      <h2 className="font-serif text-2xl text-foreground">Check</h2>
      <ul className="mt-4 divide-y divide-border/60 border-y border-border/60">
        {checks.map((check, index) => {
          const shown = open === index
          return (
            // Keyed by position: scripts/check-lessons.ts only *warns* when two
            // checks in one lesson share a prompt, so the prompt is not a
            // unique key and React would drop one of the two answers.
            <li key={`${check.prompt}-${index}`} className="py-4">
              <p className="text-foreground">
                <OriginalLanguageText text={check.prompt} />
              </p>
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen(shown ? null : index)}
                className="mt-2 text-sm text-accent"
              >
                {shown ? 'Hide the answer' : 'Show the answer'}
              </button>
              {shown ? (
                // The course direction is the direction of the *passage*, not of
                // the answer: most answers are English prose ("Qal. He will
                // see.") with the Hebrew inline, so a fixed dir="rtl" right-
                // aligned those lines and pushed their final period to the left.
                // `auto` takes the direction of the answer's own first strong
                // character, which is right for Hebrew answers and English alike.
                <p className={`${face} mt-2 text-foreground`} dir="auto">
                  <OriginalLanguageText text={check.answer} />
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
