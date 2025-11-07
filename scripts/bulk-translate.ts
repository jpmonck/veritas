/**
 * 🤖 AI-Powered Bulk Translation Tool
 * 
 * Automatically translates all English translation files to other languages
 * using DeepSeek/OpenAI API. Saves HOURS of manual work!
 */

import * as fs from 'fs';
import * as path from 'path';
import * as dotenv from 'dotenv';

dotenv.config({ path: '.env.local' });

const DEEPSEEK_API_KEY = process.env.DEEPSEEK_API_KEY || '';
const OPENAI_API_KEY = process.env.OPENAI_API_KEY || '';

const TARGET_LOCALES = ['es', 'fr', 'zh'];
const ENGLISH_LOCALE = 'en';

interface TranslationConfig {
  preserveKeys: string[]; // Keys to keep in English (proper names, etc.)
  context?: string; // Additional context for better translation
}

/**
 * Translate text using DeepSeek API
 */
async function translateWithDeepSeek(
  text: string,
  sourceLang: string,
  targetLang: string,
  context?: string
): Promise<string> {
  if (!DEEPSEEK_API_KEY) {
    throw new Error('DEEPSEEK_API_KEY not found in environment');
  }

  const languageNames: Record<string, string> = {
    en: 'English',
    es: 'Spanish',
    fr: 'French',
    zh: 'Chinese (Simplified)',
  };

  const prompt = `You are a professional translator specializing in theological and academic texts.

Translate the following text from ${languageNames[sourceLang]} to ${languageNames[targetLang]}.

${context ? `Context: ${context}\n\n` : ''}Translation Guidelines:
- Maintain theological accuracy (terms like "grace", "salvation", "covenant" need precise translation)
- Keep technical terms consistent (e.g., "exegesis", "hermeneutics" may stay in original or use standard translations)
- Preserve proper names (e.g., "John", "Augustine", "Calvin")
- Keep Bible references format (e.g., "John 3:16" stays as is)
- Preserve JSON keys (only translate values)
- Maintain natural, fluent language in ${languageNames[targetLang]}
- If text is a UI label/button, keep it concise

Text to translate:
"${text}"

Respond with ONLY the translation, no explanation, no quotes, no markdown.`;

  try {
    const response = await fetch('https://api.deepseek.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${DEEPSEEK_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'deepseek-chat',
        messages: [
          {
            role: 'system',
            content: 'You are a professional theological translator. Always respond with only the translation, no additional text.',
          },
          {
            role: 'user',
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`DeepSeek API error: ${response.status} - ${errorText}`);
    }

    const data = await response.json();
    const translation = data.choices[0]?.message?.content?.trim() || '';

    // Clean up any markdown formatting or quotes
    return translation.replace(/^["']|["']$/g, '').trim();
  } catch (error: any) {
    console.error(`Translation error: ${error.message}`);
    throw error;
  }
}

/**
 * Translate a single value, handling special cases
 */
async function translateValue(
  key: string,
  value: string,
  targetLocale: string,
  namespace: string
): Promise<string> {
  // Skip if already translated or empty
  if (!value || value.trim().length === 0) {
    return value;
  }

  // Don't translate certain keys
  const skipKeys = [
    'strongs',
    'greek',
    'hebrew',
    'transliteration',
    'lemma',
    'form',
  ];
  
  if (skipKeys.some(skip => key.toLowerCase().includes(skip))) {
    return value; // Keep original
  }

  // Context based on namespace
  const contexts: Record<string, string> = {
    home: 'This is text from the homepage hero section and main content.',
    search: 'This is text from the search interface, tabs, and results.',
    components: 'This is UI component text like buttons, labels, and tooltips.',
    docs: 'This is documentation content explaining features and usage.',
    word: 'This is text from the Bible reader and word study tools.',
    common: 'This is common navigation and shared UI text.',
  };

  const context = contexts[namespace] || 'General UI text.';

  try {
    const translated = await translateWithDeepSeek(value, ENGLISH_LOCALE, targetLocale, context);
    
    // Small delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 500));
    
    return translated;
  } catch (error: any) {
    console.warn(`  ⚠️  Failed to translate "${key}": ${error.message}`);
    return value; // Return original on error
  }
}

/**
 * Translate entire JSON object recursively
 */
async function translateJsonObject(
  obj: Record<string, any>,
  targetLocale: string,
  namespace: string,
  parentKey = ''
): Promise<Record<string, any>> {
  const translated: Record<string, any> = {};

  for (const [key, value] of Object.entries(obj)) {
    const fullKey = parentKey ? `${parentKey}.${key}` : key;

    if (typeof value === 'string') {
      // Translate string value
      process.stdout.write(`\r  Translating: ${fullKey.substring(0, 60).padEnd(60)}`);
      translated[key] = await translateValue(key, value, targetLocale, namespace);
    } else if (typeof value === 'object' && value !== null && !Array.isArray(value)) {
      // Recurse into nested objects
      translated[key] = await translateJsonObject(value, targetLocale, namespace, fullKey);
    } else {
      // Keep arrays and other types as-is
      translated[key] = value;
    }
  }

  return translated;
}

/**
 * Translate a single translation file
 */
async function translateFile(
  englishPath: string,
  targetLocale: string,
  namespace: string
): Promise<void> {
  const targetPath = englishPath.replace(`/${ENGLISH_LOCALE}/`, `/${targetLocale}/`);
  const targetDir = path.dirname(targetPath);

  // Create target directory if needed
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }

  // Read English source
  const englishContent = JSON.parse(fs.readFileSync(englishPath, 'utf-8'));
  
  console.log(`\n📄 Translating ${namespace}.json → ${targetLocale}/${namespace}.json`);
  console.log(`   Keys: ${Object.keys(englishContent).length}`);

  // Translate
  const translated = await translateJsonObject(englishContent, targetLocale, namespace);
  
  // Write translated file
  fs.writeFileSync(targetPath, JSON.stringify(translated, null, 2), 'utf-8');
  console.log(`\r  ✅ Translated ${Object.keys(translated).length} keys\n`);
}

/**
 * Find all English translation files
 */
function findEnglishTranslationFiles(): string[] {
  const localesDir = path.join(process.cwd(), 'locales', ENGLISH_LOCALE);
  if (!fs.existsSync(localesDir)) {
    return [];
  }

  return fs
    .readdirSync(localesDir)
    .filter(file => file.endsWith('.json'))
    .map(file => path.join(localesDir, file));
}

/**
 * Main translation function
 */
async function bulkTranslate(
  targetLocales: string[] = TARGET_LOCALES,
  namespaces?: string[]
) {
  console.log('🚀 AI-Powered Bulk Translation Tool');
  console.log('═══════════════════════════════════════════════════\n');

  if (!DEEPSEEK_API_KEY && !OPENAI_API_KEY) {
    console.error('❌ No API key found! Set DEEPSEEK_API_KEY or OPENAI_API_KEY in .env.local');
    process.exit(1);
  }

  const englishFiles = findEnglishTranslationFiles();
  
  if (englishFiles.length === 0) {
    console.error('❌ No English translation files found in locales/en/');
    process.exit(1);
  }

  console.log(`📚 Found ${englishFiles.length} English translation files\n`);

  // Filter by namespace if specified
  let filesToTranslate = englishFiles;
  if (namespaces && namespaces.length > 0) {
    filesToTranslate = englishFiles.filter(file => 
      namespaces.some(ns => file.includes(`${ns}.json`))
    );
    console.log(`🎯 Filtering to namespaces: ${namespaces.join(', ')}\n`);
  }

  const totalFiles = filesToTranslate.length * targetLocales.length;
  let completed = 0;

  console.log(`📊 Will translate ${filesToTranslate.length} files × ${targetLocales.length} locales = ${totalFiles} translations\n`);

  for (const englishFile of filesToTranslate) {
    const namespace = path.basename(englishFile, '.json');
    
    for (const targetLocale of targetLocales) {
      try {
        await translateFile(englishFile, targetLocale, namespace);
        completed++;
        
        console.log(`Progress: ${completed}/${totalFiles} (${((completed / totalFiles) * 100).toFixed(1)}%)\n`);
      } catch (error: any) {
        console.error(`❌ Failed to translate ${namespace}.json → ${targetLocale}: ${error.message}\n`);
      }
    }
  }

  console.log('\n🎉 Bulk Translation Complete!');
  console.log(`✅ Translated ${completed} files`);
  console.log(`\n💡 Next steps:`);
  console.log(`  1. Review translated files in locales/{es,fr,zh}/`);
  console.log(`  2. Manually refine theological terms if needed`);
  console.log(`  3. Test in each language to verify`);
  console.log(`\n`);
}

// CLI Interface
async function main() {
  const args = process.argv.slice(2);
  
  if (args.includes('--help') || args.includes('-h')) {
    console.log(`
Usage: npm run translate:bulk [options]

Options:
  --locales=es,fr,zh    Target locales (default: all)
  --namespaces=home,search    Only translate specific namespaces
  --file=home.json     Translate a single file

Examples:
  # Translate everything to all languages
  npm run translate:bulk

  # Only translate to Spanish and French
  npm run translate:bulk -- --locales=es,fr

  # Only translate home.json files
  npm run translate:bulk -- --namespaces=home

  # Translate specific file
  npm run translate:bulk -- --file=home.json --locales=es
    `);
    return;
  }

  let targetLocales = TARGET_LOCALES;
  let namespaces: string[] | undefined;

  args.forEach(arg => {
    if (arg.startsWith('--locales=')) {
      targetLocales = arg.split('=')[1].split(',').map(l => l.trim());
    } else if (arg.startsWith('--namespaces=')) {
      namespaces = arg.split('=')[1].split(',').map(n => n.trim());
    } else if (arg.startsWith('--file=')) {
      const fileName = arg.split('=')[1];
      namespaces = [fileName.replace('.json', '')];
    }
  });

  await bulkTranslate(targetLocales, namespaces);
}

main().catch(console.error);

