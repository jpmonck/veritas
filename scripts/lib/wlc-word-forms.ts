/**
 * WLC (morphhb) word-form extraction.
 *
 * WLC wraps some letters in nested `<seg>` elements (large letters, small
 * letters, suspended letters) - e.g. the ע of שְׁמַע in Deut 6:4 is
 * `<w lemma="8085" ...>שְׁמַ֖<seg type="x-large">ע</seg></w>`. In the default
 * object mode fast-xml-parser merges the text before and after the segment and
 * exposes the segment as a sibling key, so the letter inside `<seg>` is lost
 * and the word ends up truncated (`שְׁמַ֖` instead of `שְׁמַ֖ע`).
 *
 * Parsing the same bytes in `preserveOrder` mode keeps children in document
 * order, so concatenating their text nodes yields the full word.
 *
 * Both populate-hebrew-occurrences.ts and fix-hebrew-truncated-forms.ts use
 * these helpers so the two can never drift apart again.
 */
import { XMLParser } from 'fast-xml-parser';

export interface OrderedWord {
  wlcId: string;
  form: string;
}

export interface OrderedVerse {
  osisID: string;
  words: OrderedWord[];
}

/** A word with the WLC `lemma` attribute the importer turns into a Strong's number. */
export interface OrderedWordWithLemma extends OrderedWord {
  lemma: string;
  /** The morphhb parsing string on the same `<w>` node, e.g. `HVqp3ms`. */
  morph: string;
}

export interface OrderedVerseWithLemma {
  osisID: string;
  words: OrderedWordWithLemma[];
}

const textOf = (nodes: any[]): string =>
  nodes
    .map((node) =>
      Object.keys(node)
        .filter((key) => key !== ':@')
        .map((key) => {
          if (key === '#text') return String(node[key]);
          const children = node[key];
          return Array.isArray(children) ? textOf(children) : '';
        })
        .join('')
    )
    .join('');

function parseOrdered(xml: string): any[] {
  const parser = new XMLParser({
    ignoreAttributes: false,
    attributeNamePrefix: '',
    preserveOrder: true
  });
  return parser.parse(xml);
}

/**
 * Every `<verse>` in document order, with its direct `<w>` children in
 * document order. `<note>` subtrees are skipped, so the qere reading of a
 * ketiv/qere pair is not mistaken for the words of the verse.
 */
export function loadOrderedVerses(xml: string): OrderedVerse[] {
  const tree = parseOrdered(xml);
  const verses: OrderedVerse[] = [];

  const walk = (nodes: any[]) => {
    for (const node of nodes) {
      for (const key of Object.keys(node)) {
        if (key === ':@' || key === '#text') continue;
        const children = node[key];
        if (!Array.isArray(children)) continue;

        if (key === 'verse') {
          const attrs = node[':@'] || {};
          const words: OrderedWord[] = [];
          for (const child of children) {
            if (!Object.keys(child).includes('w')) continue;
            const wordAttrs = child[':@'] || {};
            const wlcId = wordAttrs.id;
            if (!wlcId) continue;
            words.push({ wlcId: String(wlcId), form: textOf(child.w as any[]) });
          }
          verses.push({ osisID: String(attrs.osisID ?? ''), words });
        }

        walk(children as any[]);
      }
    }
  };

  walk(tree);
  return verses;
}

/**
 * The same walk as `loadOrderedVerses`, but keeps each word's `lemma`
 * attribute. The annotation-recovery tools need the lemma to compare a curated
 * Strong's number with the Strong's number of the positioned token that the
 * pointed form selected. `loadOrderedVerses` cannot gain the field without
 * changing a type four callers already depend on.
 */
export function loadOrderedVerseWords(xml: string): OrderedVerseWithLemma[] {
  const tree = parseOrdered(xml);
  const verses: OrderedVerseWithLemma[] = [];

  const walk = (nodes: any[]) => {
    for (const node of nodes) {
      for (const key of Object.keys(node)) {
        if (key === ':@' || key === '#text') continue;
        const children = node[key];
        if (!Array.isArray(children)) continue;

        if (key === 'verse') {
          const attrs = node[':@'] || {};
          const words: OrderedWordWithLemma[] = [];
          for (const child of children) {
            if (!Object.keys(child).includes('w')) continue;
            const wordAttrs = child[':@'] || {};
            const wlcId = wordAttrs.id;
            if (!wlcId) continue;
            words.push({
              wlcId: String(wlcId),
              form: textOf(child.w as any[]),
              lemma: String(wordAttrs.lemma ?? ''),
              morph: String(wordAttrs.morph ?? ''),
            });
          }
          verses.push({ osisID: String(attrs.osisID ?? ''), words });
        }

        walk(children);
      }
    }
  };

  walk(tree);
  return verses;
}

export interface OrderedVerseReadings {
  osisID: string;
  /** The written text: every direct `<w>` child, including `type="x-ketiv"`. */
  ketiv: string[];
  /**
   * The margin reading, with each ketiv word replaced by its qere. Null when
   * the verse has no ketiv/qere pair. Some course forms deliberately quote the
   * qere (e.g. לְעַבְדָךְ in Daniel 2:4), so the audit must know both readings
   * instead of treating the margin as absent from scripture.
   */
  qere: string[] | null;
}

/**
 * Ketiv and qere readings for every verse, in document order.
 *
 * `loadOrderedVerses` deliberately drops `<note>` subtrees; this variant looks
 * inside a `type="variant"` note for the `x-qere` reading so a quoted qere can
 * still be checked against the source. `<note>` text itself is never treated as
 * scripture.
 */
export function loadOrderedVerseReadings(xml: string): OrderedVerseReadings[] {
  const tree = parseOrdered(xml);
  const verses: OrderedVerseReadings[] = [];

  const walk = (nodes: any[]) => {
    for (const node of nodes) {
      for (const key of Object.keys(node)) {
        if (key === ':@' || key === '#text') continue;
        const children = node[key];
        if (!Array.isArray(children)) continue;

        if (key === 'verse') {
          const attrs = node[':@'] || {};
          const ketiv: string[] = [];
          // The qere sequence starts as the written text, then each margin
          // reading replaces the ketiv word it was attached to. Keeping the two
          // sequences parallel lets the audit check either quotation.
          const qere: string[] = [];
          let hasQere = false;
          for (const child of children) {
            const childKey = Object.keys(child).find((name) => name !== ':@' && name !== '#text');
            if (childKey === 'w') {
              const form = textOf(child.w as any[]);
              ketiv.push(form);
              qere.push(form);
              continue;
            }
            if (childKey !== 'note') continue;
            const noteAttrs = child[':@'] || {};
            if (noteAttrs.type !== 'variant') continue;
            const rdg = findQereReading(child.note as any[]);
            if (!rdg) continue;
            hasQere = true;
            // WLC attaches one qere reading to the word that precedes the note.
            const replacement = rdg.map((word) => textOf(word));
            if (qere.length) qere.pop();
            qere.push(...replacement);
          }
          verses.push({ osisID: String(attrs.osisID ?? ''), ketiv, qere: hasQere ? qere : null });
        }

        walk(children as any[]);
      }
    }
  };

  walk(tree);
  return verses;
}

/** Collect the `<w>` nodes of an `x-qere` reading inside a note. */
function findQereReading(noteChildren: any[]): any[] | null {
  for (const node of noteChildren) {
    const key = Object.keys(node).find((name) => name !== ':@' && name !== '#text');
    if (!key) continue;
    const children = node[key];
    if (!Array.isArray(children)) continue;
    if (key === 'rdg') {
      const attrs = node[':@'] || {};
      if (attrs.type !== 'x-qere') continue;
      return children.filter((child) => Object.keys(child).includes('w')).map((child) => child.w);
    }
    const nested = findQereReading(children);
    if (nested) return nested;
  }
  return null;
}

/** Word id -> full surface form, for callers that index by WLC `id`. */
export function loadOrderedWordForms(xml: string): Map<string, string> {
  const forms = new Map<string, string>();
  for (const verse of loadOrderedVerses(xml)) {
    for (const word of verse.words) forms.set(word.wlcId, word.form);
  }
  return forms;
}
