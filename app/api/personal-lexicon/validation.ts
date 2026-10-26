import { z } from 'zod'

import {
  PERSONAL_LEXICON_LANGUAGES,
  PERSONAL_LEXICON_ROW_KINDS,
} from '@/lib/services/personal-lexicon'

const fields = {
  surfaceForm: z.string().trim().min(1).max(160),
  language: z.enum(PERSONAL_LEXICON_LANGUAGES).nullable().optional(),
  strongsNumber: z.string().trim().min(1).max(32).nullable().optional(),
  lemma: z.string().trim().min(1).max(160).nullable().optional(),
  gloss: z.string().trim().min(1).max(2000).nullable().optional(),
  rowKind: z.enum(PERSONAL_LEXICON_ROW_KINDS).optional(),
  suppressedGloss: z.string().trim().min(1).max(2000).nullable().optional(),
}

/**
 * Create is a full entry. The same rules are re-checked by the service's pure
 * planner, so an API caller cannot bypass the database CHECK constraints.
 */
export const CreatePersonalLexiconEntrySchema = z
  .object(fields)
  .superRefine((value, ctx) => {
    const rowKind = value.rowKind ?? 'gloss'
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
  })

/** PATCH is partial; omitted fields keep their stored value. */
export const UpdatePersonalLexiconEntrySchema = z
  .object(fields)
  .partial()
  .refine((value) => Object.keys(value).length > 0, {
    message: 'Send at least one field to update.',
  })

export const PersonalLexiconIdSchema = z.string().uuid()
