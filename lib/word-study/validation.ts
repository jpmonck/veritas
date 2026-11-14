import { z } from 'zod'

import { WORD_STUDY_KINDS, WORD_STUDY_LANGUAGES } from './identity'

const longText = (label: string, max: number) =>
  z
    .string()
    .max(max, `${label} is too long.`)
    .nullable()
    .optional()

/**
 * One component of a fused form. `form` may be omitted when a Strong's number
 * names the component; at least one of the two is checked by the identity
 * resolver, which is the single place those domain rules live.
 */
const ComponentSchema = z
  .object({
    form: z.string().max(200).optional(),
    strongsNumber: longText('Strong’s number', 32),
  })
  .strict()

/**
 * `.strict()` matters here. A client may not smuggle a `user_id` (or any other
 * column) into a payload: unknown keys are a 400, not silently ignored. The
 * service always takes the user id from the verified session, never the body.
 */
export const WordStudyWordSchema = z
  .object({
    kind: z.enum(WORD_STUDY_KINDS).optional(),
    language: z.enum(WORD_STUDY_LANGUAGES),
    strongsNumber: longText('Strong’s number', 32),
    surfaceForm: longText('Written form', 200),
    lemma: longText('Lemma', 200),
    transliteration: longText('Transliteration', 200),
    gloss: longText('Gloss', 4000),
    components: z.array(ComponentSchema).max(12).optional(),
  })
  .strict()

export const WordStudyPatchSchema = z
  .object({
    word: WordStudyWordSchema,
    /** Desired state, not a toggle: a retried request cannot flip the star. */
    favourited: z.boolean().optional(),
    /** `null` or empty clears the note; omitted leaves it untouched. */
    note: z.string().max(20000, 'A note is at most 20,000 characters.').nullable().optional(),
  })
  .strict()
  .refine((value) => value.favourited !== undefined || value.note !== undefined, {
    message: 'Send favourited and/or note.',
  })

export const WordStudyDeleteSchema = z
  .object({
    wordKey: z.string().min(1).max(400),
  })
  .strict()

export type WordStudyPatchInput = z.infer<typeof WordStudyPatchSchema>
