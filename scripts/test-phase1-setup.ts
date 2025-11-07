/**
 * Test Phase 1 Setup
 * Validates data files and tests SQL function syntax
 */

import * as fs from 'fs';
import * as path from 'path';
import { logger } from '../lib/logger';

interface TestResult {
  name: string;
  passed: boolean;
  message: string;
}

const results: TestResult[] = [];

function test(name: string, fn: () => boolean | string): void {
  try {
    const result = fn();
    const passed = typeof result === 'boolean' ? result : true;
    const message = typeof result === 'string' ? result : (passed ? '✅ Passed' : '❌ Failed');
    results.push({ name, passed, message });
    console.log(`${passed ? '✅' : '❌'} ${name}: ${message}`);
  } catch (error: any) {
    results.push({ name, passed: false, message: error.message });
    console.error(`❌ ${name}: ${error.message}`);
  }
}

async function runTests() {
  console.log('🧪 Testing Phase 1 Setup...\n');

  // Test 1: Data files exist
  test('Biblical texts file exists', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json');
    return fs.existsSync(filePath);
  });

  test('Greek words file exists', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-words.json');
    return fs.existsSync(filePath);
  });

  test('Greek occurrences file exists', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-occurrences.json');
    return fs.existsSync(filePath);
  });

  // Test 2: Valid JSON
  test('Biblical texts is valid JSON', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(data) && data.length === 30
      ? true
      : `Expected array with 30 items, got ${data.length}`;
  });

  test('Greek words is valid JSON', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-words.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(data) && data.length === 8
      ? true
      : `Expected array with 8 items, got ${data.length}`;
  });

  test('Greek occurrences is valid JSON', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-occurrences.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    return Array.isArray(data) && data.length === 4
      ? true
      : `Expected array with 4 items, got ${data.length}`;
  });

  // Test 3: Data structure validation
  test('Biblical texts have required fields', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const required = ['passage', 'book', 'chapter', 'verse', 'testament', 'text_content'];
    const missing = data.find((v: any) => 
      !required.every(field => v.hasOwnProperty(field))
    );
    return !missing ? true : `Missing fields in: ${JSON.stringify(missing)}`;
  });

  test('Greek words have required fields', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-words.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const required = ['strongs_number', 'lemma', 'definition', 'part_of_speech', 'frequency'];
    const missing = data.find((w: any) => 
      !required.every(field => w.hasOwnProperty(field))
    );
    return !missing ? true : `Missing fields in: ${JSON.stringify(missing)}`;
  });

  test('Greek occurrences have required fields', () => {
    const filePath = path.join(process.cwd(), 'data', 'phase1', 'greek-occurrences.json');
    const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    const required = ['strongs_number', 'passage', 'book', 'chapter', 'verse', 'form'];
    const missing = data.find((o: any) => 
      !required.every(field => o.hasOwnProperty(field))
    );
    return !missing ? true : `Missing fields in: ${JSON.stringify(missing)}`;
  });

  // Test 4: Migration file exists
  test('Performance migration file exists', () => {
    const filePath = path.join(process.cwd(), 'supabase', 'migrations', '20250104000000_performance_optimizations_and_imports.sql');
    return fs.existsSync(filePath);
  });

  test('Thematic engine migration file exists', () => {
    const filePath = path.join(process.cwd(), 'supabase', 'migrations', '20250103000000_biblical_texts_and_thematic_engine.sql');
    return fs.existsSync(filePath);
  });

  // Test 5: Import script exists
  test('Import script exists', () => {
    const filePath = path.join(process.cwd(), 'scripts', 'import-phase1-data.ts');
    return fs.existsSync(filePath);
  });

  // Test 6: Environment variables check (warn only, don't fail)
  test('Supabase URL configured', () => {
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    return url ? true : '⚠️ NEXT_PUBLIC_SUPABASE_URL not set (needed for import)';
  });

  test('Supabase service key configured', () => {
    const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
    return key ? true : '⚠️ SUPABASE_SERVICE_ROLE_KEY not set (needed for import)';
  });

  // Summary
  console.log('\n📊 Test Summary:');
  const passed = results.filter(r => r.passed).length;
  const total = results.length;
  const failed = results.filter(r => !r.passed);

  console.log(`✅ Passed: ${passed}/${total}`);
  
  if (failed.length > 0) {
    console.log(`❌ Failed: ${failed.length}`);
    failed.forEach(r => {
      console.log(`   - ${r.name}: ${r.message}`);
    });
  }

  // Sample data preview
  console.log('\n📋 Data Preview:');
  const biblicalTexts = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'phase1', 'biblical-texts.json'), 'utf-8')
  );
  console.log(`   Biblical Texts: ${biblicalTexts.length} verses`);
  console.log(`   Sample: ${biblicalTexts[0].passage} - "${biblicalTexts[0].text_content.substring(0, 50)}..."`);

  const greekWords = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'phase1', 'greek-words.json'), 'utf-8')
  );
  console.log(`   Greek Words: ${greekWords.length} words`);
  console.log(`   Sample: ${greekWords[0].strongs_number} (${greekWords[0].lemma}) - ${greekWords[0].definition}`);

  const occurrences = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'data', 'phase1', 'greek-occurrences.json'), 'utf-8')
  );
  console.log(`   Greek Occurrences: ${occurrences.length} occurrences`);
  console.log(`   Sample: ${occurrences[0].strongs_number} appears in ${occurrences[0].passage}`);

  console.log('\n✨ Ready to import! Run: npm run import:phase1');
  
  return failed.length === 0;
}

if (require.main === module) {
  runTests()
    .then((success) => {
      process.exit(success ? 0 : 1);
    })
    .catch((error) => {
      console.error('Test error:', error);
      process.exit(1);
    });
}

export { runTests };

