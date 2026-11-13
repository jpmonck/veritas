import { z } from 'zod'

import {
  PERSONAL_LEXICON_LANGUAGES,
  PERSONAL_LEXICON_OVERRIDE_FIELDS,
  PERSONAL_LEXICON_ROW_KINDS,
} from '@/lib/services/personal-lexicon'

/**
 * The sparse fields of a phase-2 override, and the ordered senses of a split.
 *
 * These schemas only reject shapes the HTTP layer can reject cheaply (wrong
 * types, absurd sizes). The domain rules — which fields an override may
 * declare, that a declared field needs a value, that a targeted row needs a
 * canonical core key — live once in `planPersonalLexiconUpsert`, so the API and
 * the database agree and a rule cannot drift between the two.
 */
const overrideFields = {
  overriddenFields: z
    .array(z.enum(PERSONAL_LEXICON_OVERRIDE_FIELDS))
    .max(PERSONAL_LEXICON_OVERRIDE_FIELDS.length)
    .nullable()
    .optional(),
  overrideTransliteration: z.string().trim().min(1).max(160).nullable().optional(),
  overridePartOfSpeech: z.string().trim().min(1).max(80).nullable().optional(),
}

const splitSenses = {
  splitSenses: z
    .array(
      z.object({
        gloss: z.string().trim().min(1).max(2000),
        coreSenseIndex: z.number().int().min(0).nullable().optional(),
        coreSenseText: z.string().trim().max(500).nullable().optional(),
      }),
    )
    .max(24)
    .nullable()
    .optional(),
}

const fields = {
  // A create may omit the spelling when it names a core entry by lemma: a
  // targeted override/split is identified by its canonical key, and the route
  // fills the form from the lemma so there is one less field to get wrong.
  surfaceForm: z.string().trim().min(1).max(160).optional(),
  language: z.enum(PERSONAL_LEXICON_LANGUAGES).nullable().optional(),
  strongsNumber: z.string().trim().min(1).max(32).nullable().optional(),
  lemma: z.string().trim().min(1).max(160).nullable().optional(),
  gloss: z.string().trim().min(1).max(2000).nullable().optional(),
  rowKind: z.enum(PERSONAL_LEXICON_ROW_KINDS).optional(),
  suppressedGloss: z.string().trim().min(1).max(2000).nullable().optional(),
  ...overrideFields,
  ...splitSenses,
}

/**
 * Create is a full entry. The same rules are re-checked by the service's pure
 * planner, so an API caller cannot bypass the database CHECK constraints.
 */
export const CreatePersonalLexiconEntrySchema = z
  .object(fields)
  .superRefine((value, ctx) => {
    const rowKind = value.rowKind ?? 'gloss'
    if (!value.surfaceForm && !value.lemma && !value.strongsNumber) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['surfaceForm'],
        message: 'Send the form you are adding or overriding.',
      })
    }
    if (rowKind === 'gloss' && !value.gloss) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['gloss'],
        message: 'An added gloss needs gloss text.',
      })
    }
    if (rowKind === 'suppression' && !value.strongsNumber && !value.lemma) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['strongsNumber'],
        message: 'A suppression needs a Strong\u2019s number and/or lemma.',
      })
    }
    if (rowKind === 'override' && (value.overriddenFields ?? []).length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['overriddenFields'],
        message: 'An override must name at least one field it replaces.',
      })
    }
    if (rowKind === 'split' && (value.splitSenses ?? []).length === 0) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['splitSenses'],
        message: 'A split needs at least one sense.',
      })
    }
  })

/**
 * PATCH is partial; omitted fields keep their stored value. `overriddenFields`
 * is the exception worth knowing: re-declaring the set clears the values of any
 * field that drops out, so a caller can shrink an override without also
 * remembering to null each value.
 */
export const UpdatePersonalLexiconEntrySchema = z
  .object(fields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Send at least one field to update.',
  })

export const PersonalLexiconIdSchema = z.string().uuid()
