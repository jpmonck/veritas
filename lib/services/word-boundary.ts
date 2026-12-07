/**
 * The word-start rule, shared by the topic path's verse filter and general
 * mode's `search_scripture` read.
 *
 * Both of those reads ask SQL for `%term%`, which is a substring match: `law`
 * is "found" in `sons-in-law` and `grace` in `disgrace`. A row that matches that
 * way is not evidence that the verse is about the term, so a caller that turns
 * hits into evidence filters them here. The one caller that must keep substring
 * semantics — the exact-quote arm, whose rarity ceiling counts
 * `burnt offering` as 269 literal rows and 191 word-start rows — does not use
 * this rule, and neither does the shared read itself.
 *
 * A word start is the beginning of the text or a character immediately before
 * a letter that is **neither a letter nor a hyphen**. That second exclusion is
 * the whole point: `\b` in JavaScript (and in PostgreSQL's `~` boundary, which
 * this deliberately does not use) treats a hyphen as a word boundary, so
 * `law` is "found" in `sons-in-law` and `the law of the Lord` served Genesis
 * 19:14 — a verse about Lot's sons-in-law — beside seven verses that are
 * actually about the Law. A hyphen is part of a word, so a term may only begin
 * where a word begins.
 *
 * The rule is left-hand only, deliberately. Right-hand inflection is a real
 * hit: `kingdom` matching `kingdoms`, `offering` matching `offerings` and
 * `prophet` matching `prophets` all stay, because the term starts at a word
 * start. The cost is that a term inside a hyphenated compound is refused even
 * when the compound is a legitimate spelling (`guilt-offering` does not match
 * `offering`); one such row was measured and accepted, because a hyphen cannot
 * be both part of a word and a boundary. This is the same asymmetry the
 * exact-quote arm's boundary rule documents, applied to the lexical path
 * instead of the quotation path.
 *
 * It tests every occurrence, not just the first: a verse that prints the term
 * once inside a hyphenated compound and once on its own is a hit. The check is
 * case-insensitive and nothing else is folded.
 */
export function termStartsAtWord(text: string, term: string): boolean {
  const haystack = text.toLowerCase()
  const needle = term.toLowerCase()
  if (!needle) return false
  let from = 0
  for (;;) {
    const at = haystack.indexOf(needle, from)
    if (at < 0) return false
    if (at === 0) return true
    const before = haystack[at - 1] ?? ''
    if (!/[a-z]/.test(before) && before !== '-') return true
    from = at + 1
  }
}
