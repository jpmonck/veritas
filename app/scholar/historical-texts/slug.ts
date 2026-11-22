/**
 * URL slugs for the historical-text reader.
 *
 * The implementation lives in `lib/library/paths.ts` because the library shelf
 * links to the same canonical work and section pages. Re-exported here so every
 * existing reader import keeps working and there is only one slug rule.
 */
export { sectionPath, slugify, workPath } from '@/lib/library/paths'
