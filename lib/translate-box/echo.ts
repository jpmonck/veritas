/**
 * "Did the provider send the input back unchanged?"
 *
 * A translation that is byte-identical to the source is not a translation. It
 * asserts "this is the rendering", which is false whenever the provider failed
 * to resolve the input — the concrete report was `shedar mor` → `shedar mor`,
 * presented as a result. This module is the test that answer fails, so the
 * caller can report the echo as what it is instead of dressing it up.
 *
 * The comparison key deliberately ignores everything that cannot change a
 * translation's substance:
 *
 *  - case (`Shedar Mor` is the same text as `shedar mor`);
 *  - combining marks, which folds niqqud (`בְּרֵאשִׁית` → `בראשית`) and Latin
 *    pointing (`š` → `s`). A provider that drops the pointing has not
 *    translated anything;
 *  - punctuation and whitespace (`shedar, mor.` ≡ `shedar mor`).
 *
 * It deliberately does NOT do fuzzy or subsequence matching. A genuine
 * translation may keep a proper name (`David` → `David, le roi`), and a loose
 * rule would flag it as an echo, which would be the same class of error in the
 * opposite direction. Equality of the folded keys is the claim: the reader's
 * letters, in the reader's order, with nothing else added.
 *
 * Pure and dependency-free, so the browser can apply it to a response as well;
 * the server stamps the state, and the client refuses to render an echo as a
 * translation even if it is handed one.
 */
export function boxEchoKey(value: string): string {
  return (value ?? '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]/gu, '')
}

/** True when `output` carries no new letters, digits or order over `input`. */
export function isEchoTranslation(input: string, output: string): boolean {
  const source = boxEchoKey(input)
  const result = boxEchoKey(output)
  if (!source || !result) return false
  return source === result
}
