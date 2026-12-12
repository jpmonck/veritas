import { readFileSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

/**
 * `lib/sermon/options.ts` is imported by a `"use client"` component, so it is
 * part of the browser bundle. Anything it imports — `next/server`, Supabase,
 * `lib/services/*`, even Zod — would be shipped to the reader and could pull a
 * server-only module into the client graph. The module's doc comment says so;
 * this reads the file to keep it true.
 *
 * The sermon form also used to carry its own `<option value="expository">…`
 * literals beside the shared module, which is the second shape of the same
 * duplication: the option values are now mapped from the module, and a literal
 * cannot reappear without failing here.
 */
const MODULE = 'lib/sermon/options.ts'
const COMPONENT = 'components/sermon-generator.tsx'

function source(file: string): string {
  return readFileSync(join(process.cwd(), file), 'utf8')
}

/** Comments removed, so a doc comment may describe a rule without violating it. */
function codeOnly(text: string): string {
  return text
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/^\s*\/\/.*$/gm, '')
}

describe('sermon options stay one pure source', () => {
  it('imports nothing, so the client bundle gains no server code', () => {
    const code = codeOnly(source(MODULE))
    const imports = code.match(/^\s*(?:import|export)\b[^\n]*from\s+['"][^'"]+['"]/gm) ?? []
    const requires = code.match(/\brequire\s*\(/g) ?? []

    expect(
      [...imports, ...requires],
      `${MODULE} must have no imports: it is imported by the "use client" sermon form. Move any helper it needs into the module itself or pass the value in from the caller.`,
    ).toEqual([])
  })

  it('leaves no hardcoded option value in the form', () => {
    const code = codeOnly(source(COMPONENT))
    const literals = code.match(/<option\b[^>]*\svalue="[^"]*"/g) ?? []

    expect(
      literals,
      `${COMPONENT} must render <option> elements by mapping SERMON_DURATIONS / SERMON_STYLES / SERMON_AUDIENCES from ${MODULE}, not by writing value="…" literals: a literal can drift from the list the API accepts and turn a full generation into a 400.`,
    ).toEqual([])
  })
})
