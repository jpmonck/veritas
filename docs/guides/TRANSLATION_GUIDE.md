# Complete Translation Guide

## Overview

Your Veritas ex omnia platform needs comprehensive translation across all pages and components. This guide helps you systematically translate everything.

## Translation Structure

Translations are organized by **namespace** (feature/page area):

- `common.json` - Shared translations (navigation, buttons, etc.)
- `home.json` - Homepage content
- `search.json` - Search interface
- `components.json` - Reusable component text
- `docs.json` - Documentation pages
- `word.json` - Bible reader and word study tools

## Quick Start

### 1. Extract Translation Candidates

Scan your codebase to find hardcoded strings:

```bash
npm run extract:translations
```

This will:
- Scan all `.tsx`, `.ts`, `.jsx` files
- Identify user-facing text
- Generate translation JSON files with suggested keys
- Create a detailed report

### 2. Review Generated Files

Check the generated files in `locales/{en,es,fr,zh}/`:
- Review suggested keys
- Consolidate duplicates
- Organize by feature

### 3. Bulk Translate

For initial translations, use AI translation services:

**Option A: AI Translation API**
- Use DeepSeek/OpenAI to translate JSON files
- Review and refine manually

**Option B: Translation Services**
- Google Translate API
- DeepL API
- Professional translation services

### 4. Use in Components

```tsx
import { useI18n } from '@/components/i18n-provider'

function MyComponent() {
  const { t } = useI18n()
  
  return (
    <div>
      <h1>{t('hero.title', 'Veritas ex omnia')}</h1>
      <p>{t('hero.tagline', 'Uncovering Foundational Truth...')}</p>
    </div>
  )
}
```

### 5. Add Namespace Support (Optional)

For better organization, load specific namespaces:

```tsx
import { useI18n } from '@/components/i18n-provider'
import { loadMessages, type TranslationNamespace } from '@/lib/i18n'

function HomePage() {
  const { locale, t } = useI18n()
  const [homeMessages, setHomeMessages] = useState({})

  useEffect(() => {
    loadMessages(locale, 'home').then(setHomeMessages)
  }, [locale])

  const tHome = (key: string, fallback?: string) => 
    homeMessages[key] ?? fallback ?? key

  return <h1>{tHome('hero.title')}</h1>
}
```

## Translation Workflow

### Step 1: Identify All Content

**Pages to Translate:**
- `/` - Homepage (Hero, Pathways, Testimonials)
- `/search` - Search interface, tabs, results
- `/word/read` - Bible reader
- `/word` - Translation selector
- `/docs/*` - All documentation pages
- `/blog/*` - Blog posts (content)
- `/education/*` - Educational content
- Component text throughout

### Step 2: Extract Strings

Run the extraction script:
```bash
npm run extract:translations
```

Review `translation-report.txt` for:
- File locations
- Suggested translation keys
- Context for each string

### Step 3: Organize Translations

Group related strings:
- **Navigation**: All menu items, breadcrumbs
- **Actions**: Buttons, links, CTAs
- **Feedback**: Success/error messages, loading states
- **Content**: Headings, descriptions, tooltips
- **Forms**: Labels, placeholders, validation

### Step 4: Translate

**Recommended Order:**
1. **Common** - Most frequently used
2. **Components** - Reusable UI elements
3. **Home** - Landing page
4. **Search** - Core functionality
5. **Docs** - Help content
6. **Word** - Bible reader

### Step 5: Replace in Code

Replace hardcoded strings:

```tsx
// Before
<h1>Veritas ex omnia</h1>

// After
<h1>{t('hero.title', 'Veritas ex omnia')}</h1>
```

### Step 6: Test

1. Switch languages in the UI
2. Navigate through all pages
3. Check for missing translations (shows key)
4. Verify formatting (dates, numbers)

## AI-Assisted Translation Script

Create a helper to translate JSON files:

```typescript
// scripts/translate-json.ts
// Translates JSON translation files using DeepSeek API

async function translateJson(sourceFile: string, targetLocale: string) {
  const source = JSON.parse(fs.readFileSync(sourceFile, 'utf-8'))
  const translated: Record<string, string> = {}

  for (const [key, value] of Object.entries(source)) {
    // Use DeepSeek to translate
    const translation = await translateText(value as string, 'en', targetLocale)
    translated[key] = translation
  }

  return translated
}
```

## Translation Quality Checklist

- [ ] All user-facing text translated
- [ ] Technical terms consistently translated
- [ ] Contextual translations (same word, different context)
- [ ] Cultural adaptations (idioms, references)
- [ ] Proper names preserved (Bible books, theologians)
- [ ] Formatting preserved (bold, italic, links)
- [ ] Pluralization handled correctly
- [ ] Gender agreements (for gendered languages)
- [ ] RTL support (if adding Arabic/Hebrew later)

## Special Considerations

### Biblical Terms
- Keep theological terms accurate
- Maintain consistency across translations
- Some terms may need explanation notes

### Technical Terms
- "Exegesis", "Hermeneutics" - may keep in original or translate
- "Strong's Number" - universal, keep as is
- "Semantic Search" - translate concept, not necessarily literally

### Bible References
- Book names: Translate (Genesis → Génesis → 创世记)
- Verse format: Keep consistent (John 3:16 format)

### AI-Generated Content
- Consider translating AI responses at runtime
- Or prompt AI in target language
- Cache translations for performance

## Maintenance

### Adding New Strings
1. Add to English JSON file
2. Translate to all locales
3. Use in component with `t('new.key', 'Fallback')`

### Updating Translations
1. Update English version
2. Update other locales
3. Test in each language

### Missing Translation Detection
```typescript
// Development mode: log missing keys
if (process.env.NODE_ENV === 'development') {
  if (!messages[key] && !fallback) {
    console.warn(`Missing translation: ${key} (${locale})`)
  }
}
```

## Tools & Resources

### Translation Management
- **Crowdin** - Translation management platform
- **Phrase** - TMS with integrations
- **POEditor** - Free for open source

### AI Translation APIs
- **DeepSeek** - Already in your stack
- **DeepL** - High quality
- **Google Translate API**
- **OpenAI** - GPT-4 for nuanced translations

### Quality Assurance
- Test in each language
- Native speaker review
- Theological accuracy review

## Next Steps

1. ✅ Run `npm run extract:translations`
2. 📝 Review generated translation files
3. 🤖 Use AI for bulk initial translation
4. ✏️ Manual review and refinement
5. 🔄 Replace hardcoded strings with `t()` calls
6. 🧪 Test all languages
7. 📚 Document translation workflow for team

The extraction script will give you a comprehensive list of everything that needs translation!

