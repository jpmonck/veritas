/**
 * Extract Translation Keys Script
 * 
 * This script helps identify hardcoded strings in your codebase
 * that should be translated.
 */

import * as fs from 'fs';
import * as path from 'path';

interface TranslationCandidate {
  file: string;
  line: number;
  text: string;
  context: string;
  suggestedKey: string;
}

const translationCandidates: TranslationCandidate[] = [];

// Patterns to find user-facing text
const patterns = [
  // JSX text content
  />\s*([A-Z][^{<>]*?)\s*</g,
  // String literals in JSX props
  /(?:placeholder|title|aria-label|alt)="([^"]+)"/g,
  // Template literals with user-facing text
  /`([A-Z][^`]*?)`/g,
];

function extractFromFile(filePath: string, content: string) {
  const lines = content.split('\n');
  
  lines.forEach((line, index) => {
    // Skip comments and imports
    if (line.trim().startsWith('//') || line.trim().startsWith('import') || line.trim().startsWith('export')) {
      return;
    }

    // Find text in JSX
    const jsxTextMatch = line.match(/>\s*([A-Z][^<>{}]{5,})\s*</);
    if (jsxTextMatch) {
      const text = jsxTextMatch[1].trim();
      if (text.length > 3 && !text.includes('className') && !text.includes('http')) {
        const suggestedKey = text.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
        translationCandidates.push({
          file: filePath,
          line: index + 1,
          text,
          context: line.trim(),
          suggestedKey: `text.${suggestedKey}`,
        });
      }
    }

    // Find props with user-facing text
    const propMatches = line.matchAll(/(placeholder|title|aria-label|alt)="([^"]+)"/g);
    for (const match of propMatches) {
      const text = match[2];
      if (text.length > 3) {
        const suggestedKey = text.toLowerCase().replace(/[^a-z0-9]+/g, '.').replace(/^\.|\.$/g, '');
        translationCandidates.push({
          file: filePath,
          line: index + 1,
          text,
          context: line.trim(),
          suggestedKey: `${match[1]}.${suggestedKey}`,
        });
      }
    }
  });
}

function scanDirectory(dir: string, extensions = ['.tsx', '.ts', '.jsx', '.js']) {
  const files = fs.readdirSync(dir);

  for (const file of files) {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);

    if (stat.isDirectory()) {
      // Skip node_modules and build directories
      if (!file.startsWith('.') && file !== 'node_modules' && file !== '.next') {
        scanDirectory(filePath, extensions);
      }
    } else if (extensions.some(ext => file.endsWith(ext))) {
      try {
        const content = fs.readFileSync(filePath, 'utf-8');
        extractFromFile(filePath, content);
      } catch (error) {
        console.warn(`Error reading ${filePath}:`, error);
      }
    }
  }
}

function generateTranslationFile(candidates: TranslationCandidate[], locale: string, namespace: string) {
  const translations: Record<string, string> = {};
  
  candidates.forEach(candidate => {
    if (!translations[candidate.suggestedKey]) {
      translations[candidate.suggestedKey] = candidate.text;
    }
  });

  const outputDir = path.join(process.cwd(), 'locales', locale);
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  const outputPath = path.join(outputDir, `${namespace}.json`);
  fs.writeFileSync(outputPath, JSON.stringify(translations, null, 2), 'utf-8');
  
  return outputPath;
}

async function main() {
  console.log('🔍 Scanning codebase for translation candidates...\n');

  const appDir = path.join(process.cwd(), 'app');
  const componentsDir = path.join(process.cwd(), 'components');

  if (fs.existsSync(appDir)) {
    console.log('📁 Scanning app directory...');
    scanDirectory(appDir);
  }

  if (fs.existsSync(componentsDir)) {
    console.log('📁 Scanning components directory...');
    scanDirectory(componentsDir);
  }

  console.log(`\n✅ Found ${translationCandidates.length} potential translation strings\n`);

  // Group by namespace (based on file location)
  const byNamespace: Record<string, TranslationCandidate[]> = {
    home: [],
    search: [],
    components: [],
    docs: [],
  };

  translationCandidates.forEach(candidate => {
    if (candidate.file.includes('app/page.tsx') || candidate.file.includes('hero-section')) {
      byNamespace.home.push(candidate);
    } else if (candidate.file.includes('app/search')) {
      byNamespace.search.push(candidate);
    } else if (candidate.file.includes('components')) {
      byNamespace.components.push(candidate);
    } else if (candidate.file.includes('app/docs')) {
      byNamespace.docs.push(candidate);
    } else {
      byNamespace.components.push(candidate);
    }
  });

  // Generate report
  console.log('📊 Translation Candidates by Namespace:\n');
  Object.entries(byNamespace).forEach(([namespace, candidates]) => {
    console.log(`  ${namespace}: ${candidates.length} strings`);
  });

  // Generate JSON files for each locale
  const locales = ['en', 'es', 'fr', 'zh'];
  
  console.log('\n📝 Generating translation templates...\n');
  
  for (const locale of locales) {
    for (const [namespace, candidates] of Object.entries(byNamespace)) {
      if (candidates.length > 0) {
        const outputPath = generateTranslationFile(candidates, locale, namespace);
        console.log(`  ✅ ${locale}/${namespace}.json (${candidates.length} keys)`);
      }
    }
  }

  // Generate detailed report
  const reportPath = path.join(process.cwd(), 'translation-report.txt');
  const report = translationCandidates
    .map(c => `${c.file}:${c.line}\n  Text: "${c.text}"\n  Suggested Key: ${c.suggestedKey}\n  Context: ${c.context}\n`)
    .join('\n');
  
  fs.writeFileSync(reportPath, report, 'utf-8');
  console.log(`\n📄 Detailed report saved to: translation-report.txt`);
  console.log(`\n💡 Next steps:`);
  console.log(`  1. Review the generated JSON files in locales/`);
  console.log(`  2. Use AI translation services for bulk translation`);
  console.log(`  3. Review and refine translations manually`);
  console.log(`  4. Replace hardcoded strings with t('key') calls\n`);
}

main().catch(console.error);

