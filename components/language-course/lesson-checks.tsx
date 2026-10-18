'use client'

import { useState } from 'react'
import type { LessonCheck, ScriptDirection, ScriptFace } from '@/lib/language-courses'
import { scriptClass } from './script'

export function LessonChecks({
  checks,
  direction,
  script,
}: {
  checks: LessonCheck[]
  direction: ScriptDirection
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
            <li key={check.prompt} className="py-4">
              <p className="text-foreground">{check.prompt}</p>
              <button
                type="button"
                aria-expanded={shown}
                onClick={() => setOpen(shown ? null : index)}
                className="mt-2 text-sm text-accent"
              >
                {shown ? 'Hide the answer' : 'Show the answer'}
              </button>
              {shown ? (
                <p className={`${face} mt-2 text-foreground`} dir={direction}>
                  {check.answer}
                </p>
              ) : null}
            </li>
          )
        })}
      </ul>
    </section>
  )
}
