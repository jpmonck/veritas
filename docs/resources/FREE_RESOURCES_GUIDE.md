# Free Theological Resources Integration Guide

## Complete List of Free APIs & Data Sources

### 1. Scripture & Translation APIs

#### Bible API (bible-api.com)
\`\`\`typescript
// Free, no API key required
const response = await fetch('https://bible-api.com/john+1:1?translation=kjv')
const data = await response.json()
// Returns: { reference, verses, text, translation_id, translation_name, translation_note }
\`\`\`
**Features**: Multiple translations, verse lookup, chapter retrieval  
**Rate Limit**: Generous, suitable for personal use  
**Documentation**: https://bible-api.com

#### ESV API
\`\`\`typescript
// Free with attribution
const response = await fetch('https://api.esv.org/v3/passage/text/?q=John1:1', {
  headers: { 'Authorization': `Token ${ESV_API_KEY}` }
})
\`\`\`
**Features**: ESV translation, passage formatting options  
**Rate Limit**: 100 requests/day (free tier)  
**Documentation**: https://api.esv.org

#### Sword API (sword-api.global.bible)
\`\`\`typescript
// Free Bible translations and original languages
const response = await fetch('https://sword-api.global.bible/api/v1/modules/texts/ESV2016/books/John/chapters/1/verses/1')
\`\`\`
**Features**: Multiple Bible versions, original languages, commentaries  
**Rate Limit**: Unknown, but seems generous  
**Documentation**: https://sword-api.global.bible

### 2. Original Language & Lexical Resources

#### STEP Bible API
\`\`\`typescript
// Free Greek/Hebrew parsing
const response = await fetch('https://www.stepbible.org/api/verse?ref=John.1.1&lang=eng')
\`\`\`
**Features**: 
- Greek and Hebrew text
- Morphological parsing
- Lexical definitions
- Strong's numbers
- Interlinear display

**Example Response Structure**:
\`\`\`json
{
  "words": [
    {
      "text": "Ἐν",
      "language": "greek",
      "transliteration": "En",
      "parsing": {
        "morphology": "preposition",
        "case": "dative"
      },
      "strongs": "G1722",
      "definition": "in, on, at, by, with"
    }
  ]
}
\`\`\`

#### Bible Hub API
\`\`\`typescript
// Free interlinear and cross-references
const response = await fetch('https://biblehub.com/interlinear/john/1-1.htm')
// Scrape or use their data
\`\`\`
**Features**: Interlinear text, cross-references, parallel passages

#### Unfolding Word (unfoldingword.org)
\`\`\`typescript
// Original language resources
const response = await fetch('https://git.door43.org/unfoldingWord/el-x-koine_ugnt/raw/master/content/john/01.json')
\`\`\`
**Features**: 
- Greek New Testament (UGNT)
- Hebrew Old Testament (UHNT)
- Parsing data
- Translation notes

### 3. Cross-Reference & Study Tools

#### Open Bible cross-references (imported)
`api.openbible.info` answers `NXDOMAIN` (measured 2026-11-28), so the old
per-request API is gone. The published dataset behind it,
https://a.openbible.info/data/cross-references.zip (CC BY 4.0), is imported
into `cross_references` by `scripts/import-openbible-crossrefs.ts`; read the
table instead (see `docs/OPENBIBLE-CROSSREFS.md`).

#### Blue Letter Bible Scraper
\`\`\`typescript
// Historical usage (be respectful of ToS)
// Provides: Strong's numbers, lexicons, commentaries, cross-references
\`\`\`

### 4. Commentary & Historical Resources

#### CCEL (Christian Classics Ethereal Library)
\`\`\`typescript
// Public domain commentaries
const response = await fetch('https://www.ccel.org/ccel/spurgeon/sermons')
// Massive collection of free theological texts
\`\`\`

**Available Resources**:
- Early Church Fathers (Ante-Nicene, Nicene, Post-Nicene)
- Reformation era writings
- Puritan writings
- Historical commentaries

**Access Pattern**:
\`\`\`typescript
// Many texts available as plain text or HTML
// Can be integrated into vector database for RAG
\`\`\`

#### Project Gutenberg
\`\`\`typescript
// Public domain theological works
// https://www.gutenberg.org
// Over 70,000 free ebooks including classic theological works
\`\`\`

### 5. Scholarly & Academic Resources

#### arXiv API (for theology-related papers)
\`\`\`typescript
const response = await fetch('https://export.arxiv.org/api/query?search_query=all:"biblical+exegesis"&max_results=10')
\`\`\`
**Features**: Academic papers on biblical studies, theology

#### Google Books API
\`\`\`typescript
// Free tier for book metadata and excerpts
const response = await fetch(`https://www.googleapis.com/books/v1/volumes?q=${encodeURIComponent('biblical exegesis')}`)
\`\`\`
**Features**: Book search, previews, metadata

---

## Implementation Service Layer

### Unified Bible Data Service

\`\`\`typescript
// lib/services/bible-data-service.ts
import { z } from 'zod';

const VerseSchema = z.object({
  reference: z.string(),
  text: z.string(),
  version: z.string(),
  language: z.enum(['english', 'greek', 'hebrew', 'aramaic']),
});

const OriginalLanguageWordSchema = z.object({
  text: z.string(),
  transliteration: z.string(),
  language: z.enum(['greek', 'hebrew', 'aramaic']),
  parsing: z.object({
    tense: z.string().optional(),
    voice: z.string().optional(),
    mood: z.string().optional(),
    case: z.string().optional(),
    gender: z.string().optional(),
    number: z.string().optional(),
    person: z.string().optional(),
  }).optional(),
  strongsNumber: z.string().optional(),
  definition: z.string(),
});

export class UnifiedBibleDataService {
  private cache = new Map<string, any>();
  
  async getVerse(reference: string, version: string = 'ESV') {
    const cacheKey = `${reference}-${version}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    // Try multiple sources for resilience
    const sources = [
      () => this.fetchFromBibleAPI(reference, version),
      () => this.fetchFromESV(reference),
      () => this.fetchFromSwordAPI(reference, version),
    ];

    for (const source of sources) {
      try {
        const result = await source();
        if (result) {
          this.cache.set(cacheKey, result);
          return VerseSchema.parse(result);
        }
      } catch (error) {
        console.warn(`Source failed, trying next:`, error);
        continue;
      }
    }

    throw new Error(`Unable to fetch verse ${reference} from any source`);
  }

  private async fetchFromBibleAPI(reference: string, version: string) {
    const formattedRef = reference.replace(/ /g, '+');
    const response = await fetch(`https://bible-api.com/${formattedRef}?translation=${version}`);
    if (!response.ok) return null;
    
    const data = await response.json();
    return {
      reference: data.reference,
      text: data.text,
      version: data.translation_name,
      language: 'english',
    };
  }

  private async fetchFromESV(reference: string) {
    // ESV API implementation
    const apiKey = process.env.ESV_API_KEY;
    if (!apiKey) return null;

    const response = await fetch(
      `https://api.esv.org/v3/passage/text/?q=${encodeURIComponent(reference)}&include-passage-references=false`,
      { headers: { 'Authorization': `Token ${apiKey}` } }
    );
    
    if (!response.ok) return null;
    const data = await response.json();
    return {
      reference,
      text: data.passages[0]?.trim() || '',
      version: 'ESV',
      language: 'english',
    };
  }

  private async fetchFromSwordAPI(reference: string, version: string) {
    // Parse reference to book/chapter/verse
    const parsed = this.parseReference(reference);
    if (!parsed) return null;

    const url = `https://sword-api.global.bible/api/v1/modules/texts/${version}/books/${parsed.book}/chapters/${parsed.chapter}/verses/${parsed.verse}`;
    const response = await fetch(url);
    
    if (!response.ok) return null;
    const data = await response.json();
    return {
      reference,
      text: data.text,
      version,
      language: 'english',
    };
  }

  async getOriginalLanguageData(reference: string): Promise<OriginalLanguageWordSchema[]> {
    const cacheKey = `orig-${reference}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey);
    }

    try {
      // Try STEP Bible first
      const stepData = await this.fetchFromSTEP(reference);
      if (stepData) {
        this.cache.set(cacheKey, stepData);
        return stepData.map(word => OriginalLanguageWordSchema.parse(word));
      }

      // Fallback to Unfolding Word
      const uwData = await this.fetchFromUnfoldingWord(reference);
      if (uwData) {
        this.cache.set(cacheKey, uwData);
        return uwData.map(word => OriginalLanguageWordSchema.parse(word));
      }

      return [];
    } catch (error) {
      console.error('Error fetching original language data:', error);
      return [];
    }
  }

  private async fetchFromSTEP(reference: string) {
    // Parse reference format
    const stepRef = this.convertToSTEPFormat(reference);
    const response = await fetch(`https://www.stepbible.org/api/verse?ref=${stepRef}`);
    
    if (!response.ok) return null;
    const data = await response.json();
    
    // Transform STEP format to our schema
    return data.words?.map((word: any) => ({
      text: word.original || word.text,
      transliteration: word.transliteration,
      language: word.language === 'Hebrew' ? 'hebrew' : 'greek',
      parsing: word.parsing,
      strongsNumber: word.strongs,
      definition: word.definition,
    })) || [];
  }

  private async fetchFromUnfoldingWord(reference: string) {
    const parsed = this.parseReference(reference);
    if (!parsed) return null;

    // UGNT for NT, UHNT for OT
    const module = parsed.book.match(/^(Gen|Ex|Lev|Num|Deut|Josh|Judg|Ruth|1Sam|2Sam|1Kgs|2Kgs|1Chr|2Chr|Ezra|Neh|Esth|Job|Ps|Prov|Eccl|Song|Isa|Jer|Lam|Ezek|Dan|Hos|Joel|Amos|Obad|Jonah|Mic|Nah|Hab|Zeph|Hag|Zech|Mal)/) 
      ? 'UHNT' : 'UGNT';

    try {
      const response = await fetch(
        `https://git.door43.org/unfoldingWord/${module.toLowerCase()}/raw/master/content/${parsed.book.toLowerCase()}/${String(parsed.chapter).padStart(2, '0')}.json`
      );
      
      if (!response.ok) return null;
      const data = await response.json();
      
      // Extract verse data
      const verse = data[parsed.chapter]?.[parsed.verse];
      if (!verse) return null;

      return verse.words?.map((word: any) => ({
        text: word.text,
        transliteration: word.transliteration || '',
        language: module === 'UHNT' ? 'hebrew' : 'greek',
        parsing: word.morphology,
        strongsNumber: word.strongs,
        definition: word.lexical,
      })) || [];
    } catch (error) {
      return null;
    }
  }

  async getCrossReferences(reference: string) {
    try {
      // The Open Bible dataset is imported into the table; the old
      // api.openbible.info host is NXDOMAIN (measured 2026-11-28).
      // `supabase` is the server-side service-role client.
      const { data } = await supabase
        .from('cross_references')
        .select('target_reference, connection_type, source')
        .eq('source_reference', reference)
        .limit(6);
      return (data ?? []).map((ref) => ({
        reference: ref.target_reference,
        text: '',
        connectionType: ref.connection_type || 'thematic',
      }));
    } catch (error) {
      return [];
    }
  }

  private parseReference(ref: string): { book: string; chapter: number; verse: number } | null {
    // Simple parser - can be enhanced
    const match = ref.match(/^(\d?\s?\w+)\s+(\d+):(\d+)$/);
    if (!match) return null;

    return {
      book: match[1].replace(/\s+/g, ''),
      chapter: parseInt(match[2]),
      verse: parseInt(match[3]),
    };
  }

  private convertToSTEPFormat(ref: string): string {
    // Convert "John 1:1" to "John.1.1"
    return ref.replace(/\s+/g, '.').replace(/:/g, '.');
  }
}
\`\`\`

---

## Free Commentary Integration

### CCEL Integration Strategy

\`\`\`typescript
// lib/services/ccel-service.ts
export class CCELService {
  // CCEL doesn't have an API, but we can:
  // 1. Download and index their texts
  // 2. Use web scraping (respectfully, check robots.txt)
  // 3. Pre-process and store in vector database

  async getCommentarySnippet(author: string, reference: string) {
    // Search pre-indexed CCEL database
    // Or query vector DB with semantic search
  }

  // Pre-processing script (run once to build database)
  async indexCCELCommentaries() {
    // Download key commentaries
    // Parse and chunk
    // Store in vector database
    // Makes future lookups fast
  }
}
\`\`\`

### Public Domain Commentary Database

Create a curated database of public domain quotes:

\`\`\`typescript
// lib/data/public-domain-commentaries.ts
export const publicDomainCommentaries = [
  {
    author: 'Augustine of Hippo',
    work: 'Tractates on the Gospel of John',
    quotes: [
      {
        reference: 'John 1:1',
        text: 'In the beginning was the Word...',
        source: 'https://www.ccel.org/...',
      },
    ],
  },
  // More entries...
];
\`\`\`

---

## Rate Limiting & Caching Strategy

\`\`\`typescript
// lib/utils/rate-limiter.ts
export class RateLimiter {
  private requests = new Map<string, number[]>();
  
  canMakeRequest(service: string, limit: number, windowMs: number): boolean {
    const now = Date.now();
    const serviceRequests = this.requests.get(service) || [];
    
    // Remove old requests outside window
    const recentRequests = serviceRequests.filter(time => now - time < windowMs);
    
    if (recentRequests.length >= limit) {
      return false;
    }
    
    recentRequests.push(now);
    this.requests.set(service, recentRequests);
    return true;
  }
}

// Usage
const limiter = new RateLimiter();
if (limiter.canMakeRequest('bible-api', 100, 60000)) { // 100 per minute
  // Make request
}
\`\`\`

---

## Error Handling & Fallbacks

\`\`\`typescript
// lib/utils/resilient-fetch.ts
export async function resilientFetch<T>(
  sources: Array<() => Promise<T>>,
  fallback: T
): Promise<T> {
  for (const source of sources) {
    try {
      const result = await source();
      if (result) return result;
    } catch (error) {
      console.warn('Source failed:', error);
      continue;
    }
  }
  
  console.warn('All sources failed, using fallback');
  return fallback;
}

// Usage
const verse = await resilientFetch(
  [
    () => bibleAPI.getVerse(reference),
    () => esvAPI.getVerse(reference),
    () => swordAPI.getVerse(reference),
  ],
  { reference, text: 'Verse not available', version: 'N/A' }
);
\`\`\`

---

## Environment Variables Setup

\`\`\`bash
# .env.local
# Free/Basic APIs (some require keys, most don't)
ESV_API_KEY=your_key_if_using_esv

# Optional: For enhanced features
DEEPSEEK_API_KEY=your_deepseek_key
ANTHROPIC_API_KEY=your_claude_backup_key

# Note: Most Bible APIs are free and don't require keys!
\`\`\`

---

## Cost-Effective Architecture

### Tier 1: 100% Free
- Bible API
- STEP Bible
- Open Bible cross-references
- CCEL public domain texts

### Tier 2: Low Cost
- DeepSeek ($0.14 per 1M tokens - very affordable)
- ESV API (free tier sufficient for many uses)

### Tier 3: Optional Premium
- Anthropic Claude (backup for complex analysis)
- Vector database hosting (for RAG)

**Monthly Cost Estimate**: $5-20 for significant usage with DeepSeek

---

## Data Source Priority Matrix

| Source | Primary Use | Reliability | Speed | Cost |
|--------|------------|------------|-------|------|
| Bible API | Verse lookup | High | Fast | Free |
| STEP Bible | Original languages | High | Medium | Free |
| ESV API | Quality translation | Medium | Fast | Free tier |
| Sword API | Multiple versions | Medium | Medium | Free |
| Open Bible | Cross-refs | High | Fast | Free |
| CCEL | Commentaries | High | Medium | Free (indexed) |

**Strategy**: Always try free sources first, fallback gracefully.

---

This architecture leverages entirely free resources with affordable AI enhancement, making deep exegetical research accessible without expensive API costs!
