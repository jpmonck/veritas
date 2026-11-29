import { defineConfig } from 'vitest/config'
import tsconfigPaths from 'vite-tsconfig-paths'

/**
 * Unit tests for pure logic and configuration.
 *
 * Everything here runs offline: no database, no API keys and no network. One
 * file reads a corpus from disk — tests/bible/textus-receptus.test.ts derives
 * the Textus Receptus verses from TAGNT in data/stepbible/, and skips with a
 * message when it is absent (the corpus is gitignored and ~30 MB; restore it
 * with `npx tsx scripts/extract-textus-receptus.ts --check`). CI restores that
 * directory for the test job, so the tests run there.
 * A few modules (commentary-context-builder, fast-greek-translation) read
 * NEXT_PUBLIC_SUPABASE_* at import time, so those names are set to an address
 * that refuses instantly and to placeholder keys. `tests/setup.ts` additionally
 * replaces global fetch with a function that throws, so a test that accidentally
 * reaches for the network fails instead of hanging.
 *
 * `vite-tsconfig-paths` resolves `@/...` from tsconfig.json, so the tests use
 * the same import specifiers as the application. tsconfig.json itself is left
 * untouched; its include pattern already covers these files, so
 * `npm run typecheck` checks them too.
 */
export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    environment: 'node',
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/setup.ts'],
    restoreMocks: true,
    env: {
      NODE_ENV: 'test',
      LOG_LEVEL: 'silent',
      NEXT_PUBLIC_SUPABASE_URL: 'http://127.0.0.1:1',
      NEXT_PUBLIC_SUPABASE_ANON_KEY: 'test-anon-key',
      SUPABASE_URL: 'http://127.0.0.1:1',
      SUPABASE_SERVICE_ROLE_KEY: 'test-service-role-key',
      DEEPSEEK_API_KEY: '',
    },
  },
})
