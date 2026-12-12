/**
 * The sermon settings the generator offers and the API accepts.
 *
 * This module is the single source of truth for the three lists. It used to be
 * four copies — the route's Zod enums, the client's validator arrays and the
 * client's hardcoded `<option>` elements (twice: value and label) — so a style
 * added to one copy and not another either hid a feature or rejected a
 * generation the reader had already filled in.
 *
 * It depends on nothing on purpose. `components/sermon-generator.tsx` is a
 * `"use client"` component and pulls this module in directly, so anything
 * reached from here would be bundled for the browser. Keep it free of
 * `next/server`, Supabase and `lib/services/*`; depending on Zod here would
 * also move validation into the client bundle.
 */

/**
 * One setting: the value sent to the API and the label shown to the reader.
 *
 * A single `{ value, label }` row is deliberate. Two parallel arrays (one of
 * values, one of labels) can be edited out of step and produce a `<option>`
 * whose value and text disagree; one row cannot.
 */
export interface SermonOption<Value extends string = string> {
  readonly value: Value
  readonly label: string
}

export const SERMON_DURATIONS = [
  { value: '15', label: '15 minutes' },
  { value: '30', label: '30 minutes' },
  { value: '45', label: '45 minutes' },
  { value: '60', label: '60 minutes' },
] as const

export const SERMON_STYLES = [
  { value: 'expository', label: 'Expository' },
  { value: 'topical', label: 'Topical' },
  { value: 'narrative', label: 'Narrative' },
  { value: 'thematic', label: 'Thematic' },
] as const

export const SERMON_AUDIENCES = [
  { value: 'general', label: 'General' },
  { value: 'youth', label: 'Youth' },
  { value: 'children', label: 'Children' },
  { value: 'scholars', label: 'Scholars' },
] as const

/**
 * The accepted values of a list, as a tuple of literals.
 *
 * The type is derived from the array itself, so adding a row above adds its
 * value here with no second edit. `Array.prototype.map` widens to `string[]`,
 * which `z.enum` cannot consume, so the homomorphic mapped type below keeps
 * the tuple's shape and this helper is the one place that assertion lives.
 */
function optionValues<const T extends readonly { readonly value: string }[]>(
  options: T,
): { [K in keyof T]: T[K]['value'] } {
  return options.map((option) => option.value) as { [K in keyof T]: T[K]['value'] }
}

/** `['15', '30', '45', '60']`, derived from `SERMON_DURATIONS`. */
export const SERMON_DURATION_VALUES = optionValues(SERMON_DURATIONS)
/** `['expository', 'topical', 'narrative', 'thematic']`, derived from `SERMON_STYLES`. */
export const SERMON_STYLE_VALUES = optionValues(SERMON_STYLES)
/** `['general', 'youth', 'children', 'scholars']`, derived from `SERMON_AUDIENCES`. */
export const SERMON_AUDIENCE_VALUES = optionValues(SERMON_AUDIENCES)

export type SermonDuration = (typeof SERMON_DURATIONS)[number]['value']
export type SermonStyle = (typeof SERMON_STYLES)[number]['value']
export type SermonAudience = (typeof SERMON_AUDIENCES)[number]['value']

/**
 * The defaults both the schema and the form start from. The annotations make a
 * default that is not one of the offered values a type error rather than a
 * parser that silently rewrites the reader's choice.
 */
export const SERMON_DEFAULT_DURATION: SermonDuration = '30'
export const SERMON_DEFAULT_STYLE: SermonStyle = 'expository'
export const SERMON_DEFAULT_AUDIENCE: SermonAudience = 'general'
