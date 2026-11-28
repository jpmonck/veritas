/**
 * Third-party provenance for stored cross-references.
 *
 * `cross_references.source` names where a row came from. The app's own paths
 * write `api_generated` (an AI reply) and `curated` (the small hardcoded
 * fallback). The bulk dataset imported by
 * `scripts/import-openbible-crossrefs.ts` is neither: it is a published,
 * openly licensed compilation, so it is stored as `openbible` and carries its
 * attribution here rather than borrowing a label that would misrepresent it as
 * model output.
 *
 * The dataset is the OpenBible.info cross-reference compilation, which draws
 * primarily on the public-domain Treasury of Scripture Knowledge (see the
 * publisher's page). The publisher licenses its content under CC BY 4.0, so
 * the attribution below is the licence condition, not decoration.
 */
export const OPENBIBLE_CROSS_REFERENCE_SOURCE = {
  /** The exact `cross_references.source` value written for imported rows. */
  id: 'openbible',
  name: 'OpenBible.info cross-reference dataset',
  licence: 'CC BY 4.0',
  licenceUrl: 'https://creativecommons.org/licenses/by/4.0/',
  sourceUrl: 'https://www.openbible.info/labs/cross-references/',
  downloadUrl: 'https://a.openbible.info/data/cross-references.zip',
  attribution:
    'Cross-reference data from OpenBible.info (CC BY 4.0), which draws primarily on the public-domain Treasury of Scripture Knowledge. Rows imported from this dataset are stored with source `openbible` and are not marked verified.',
} as const
