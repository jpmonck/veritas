'use client'

import { useMemo, useRef, useState } from 'react'
import type { CourseId, CourseLetter, ScriptDirection, ScriptFace } from '@/lib/language-courses'
import { scriptClass, scriptLang } from './script'

function shuffle<T>(items: T[], seed: number): T[] {
  const copy = [...items]
  let state = seed || 1
  for (let index = copy.length - 1; index > 0; index -= 1) {
    state = (Math.imul(state, 1664525) + 1013904223) >>> 0
    const swap = state % (index + 1)
    const current = copy[index]
    copy[index] = copy[swap]
    copy[swap] = current
  }
  return copy
}

export function LetterStudio({
  letters,
  direction,
  script,
  language,
}: {
  letters: CourseLetter[]
  direction: ScriptDirection
  script: ScriptFace
  /** The course, which is what distinguishes Aramaic from Hebrew. */
  language: CourseId
}) {
  const face = scriptClass(script)
  // Every glyph, form and example below is original-language text on an English
  // page; the tag comes from the course, not from the font face.
  const lang = scriptLang(language)
  const detailRef = useRef<HTMLElement>(null)
  const [selectedId, setSelectedId] = useState<string | null>(null)
  const [step, setStep] = useState(0)
  const [picked, setPicked] = useState<string | null>(null)
  const [correctCount, setCorrectCount] = useState(0)
  const [round, setRound] = useState(1)
  const order = useMemo(() => shuffle(letters.map((letter) => letter.id), round), [letters, round])
  const finished = step >= letters.length
  const current = letters.find((letter) => letter.id === order[step])
  const selected = letters.find((letter) => letter.id === selectedId)
  const options = useMemo(() => {
    if (!current) return []
    const rest = shuffle(
      letters.filter((letter) => letter.id !== current.id),
      step + 3,
    ).slice(0, 3)
    return shuffle([current, ...rest], step + 11)
  }, [current, letters, step])

  function choose(id: string) {
    if (!current || picked) return
    setPicked(id)
    if (id === current.id) setCorrectCount((count) => count + 1)
  }

  function nextLetter() {
    setPicked(null)
    setStep((value) => value + 1)
  }

  function restart() {
    setPicked(null)
    setStep(0)
    setCorrectCount(0)
    setRound((value) => value + 1)
  }

  function inspect(id: string) {
    setSelectedId(id)
    detailRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' })
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-6 lg:col-start-1 lg:row-start-1" dir={direction}>
        {letters.map((letter) => {
          const active = letter.id === selectedId
          return (
            <button
              key={letter.id}
              type="button"
              onClick={() => inspect(letter.id)}
              aria-pressed={active}
              {...lang}
              className={`${face} rounded-lg border px-2 py-3 text-2xl leading-none transition-colors ${
                active
                  ? 'border-accent bg-accent/10 text-accent'
                  : 'border-border bg-muted/40 text-foreground hover:border-accent/40'
              }`}
            >
              {letter.glyph}
            </button>
          )
        })}
      </div>

      <aside
        ref={detailRef}
        className="scroll-mt-24 rounded-lg border border-border bg-card p-5 lg:sticky lg:top-24 lg:col-start-2 lg:row-start-1"
      >
        {selected ? (
          <div>
            <p className={`${face} text-5xl leading-none text-accent`} {...lang} dir={direction}>
              {selected.forms}
            </p>
            <h2 className="mt-4 font-serif text-2xl text-foreground">{selected.name}</h2>
            <p className="mt-1 text-muted-foreground">{selected.sound}</p>
            {selected.note ? <p className="mt-3 text-sm text-muted-foreground">{selected.note}</p> : null}
            <div className="mt-5 border-t border-border pt-4">
              <p className={`${face} text-3xl text-foreground`} {...lang} dir={direction}>
                {selected.example}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">{selected.exampleSound}</p>
              <p className="text-sm text-foreground">{selected.exampleGloss}</p>
            </div>
          </div>
        ) : (
          <div>
            <h2 className="font-serif text-2xl text-foreground">Choose a letter</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Its name, its sound, and a word from Scripture will appear here.
            </p>
          </div>
        )}
      </aside>

      <section className="rounded-lg border border-border p-5 lg:col-start-1">
          <div className="flex items-baseline justify-between gap-4">
            <h2 className="font-serif text-2xl text-foreground">Name this letter</h2>
            <p className="text-sm text-muted-foreground">
              {finished ? `${correctCount} of ${letters.length}` : `${step + 1} of ${letters.length}`}
            </p>
          </div>
          {finished || !current ? (
            <div className="mt-4">
              <p className="text-foreground">
                You named {correctCount} of {letters.length} in this pass.
              </p>
              <button
                type="button"
                onClick={restart}
                className="mt-4 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground"
              >
                Practice again
              </button>
            </div>
          ) : (
            <div className="mt-4">
              <p className={`${face} text-5xl text-accent`} {...lang}>{current.glyph}</p>
              <div className="mt-4 grid grid-cols-2 gap-2">
                {options.map((option) => {
                  const revealed = picked !== null
                  const correct = option.id === current.id
                  const chosen = option.id === picked
                  let tone = 'border-border hover:border-accent/40'
                  if (revealed && correct) tone = 'border-accent bg-accent/15 text-foreground'
                  else if (revealed && chosen) tone = 'border-destructive/50 bg-destructive/10 text-foreground'
                  return (
                    <button
                      key={option.id}
                      type="button"
                      disabled={revealed}
                      onClick={() => choose(option.id)}
                      className={`rounded-md border px-3 py-2 text-sm ${tone}`}
                    >
                      {option.name}
                    </button>
                  )
                })}
              </div>
              <p className="mt-3 min-h-6 text-sm text-muted-foreground" aria-live="polite">
                {picked ? (picked === current.id ? `Yes. ${current.name}.` : `${current.name}. ${current.sound}.`) : ' '}
              </p>
              {picked ? (
                <button type="button" onClick={nextLetter} className="text-sm text-accent">
                  Next letter
                </button>
              ) : null}
            </div>
          )}
      </section>
    </div>
  )
}
