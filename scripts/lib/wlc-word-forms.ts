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

/** Word id -> full surface form, for callers that index by WLC `id`. */
export function loadOrderedWordForms(xml: string): Map<string, string> {
  const forms = new Map<string, string>();
  for (const verse of loadOrderedVerses(xml)) {
    for (const word of verse.words) forms.set(word.wlcId, word.form);
  }
  return forms;
}
