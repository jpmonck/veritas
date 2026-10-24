import { defineConfig, globalIgnores } from 'eslint/config'
import nextVitals from 'eslint-config-next/core-web-vitals'
import nextTypescript from 'eslint-config-next/typescript'

// Next.js 16 no longer runs a linter inside `next build`, so this flat config is
// the only place the Next.js rule set is applied. `core-web-vitals` carries the
// Next.js, React and React Hooks rules; `typescript` layers typescript-eslint's
// recommended set on top.
const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // 605 pre-existing hits, none of them behaviour: this is typing debt in
      // services and scripts that predates linting. Leaving it at `error` makes
      // every run a wall of red and trains people to ignore the whole report.
      // TypeScript strict mode already rejects an *implicit* `any`; this rule
      // only polices the explicit kind. Burn the existing ones down separately,
      // then turn this back on.
      '@typescript-eslint/no-explicit-any': 'off',

      // 41 hits, all apostrophes and quotation marks in JSX prose. React escapes
      // them to the same text either way, so this is cosmetic and drowns the
      // rules below that do describe real defects.
      'react/no-unescaped-entities': 'off',

      // 6 hits, all in CommonJS entry points: the `.cjs` postinstall script and
      // CLI scripts that run under tsx/Node rather than through the bundler.
      // `require` is the correct form there, not a mistake to fix.
      '@typescript-eslint/no-require-imports': 'off',

      // A one-hit type-shape preference (an empty interface extending another).
      // It is style, not behaviour, so it does not belong in the advisory gate.
      '@typescript-eslint/no-empty-object-type': 'off',
    },
  },
  // `eslint-config-next` ignores these by default, but `defineConfig` replaces
  // rather than merges a later `globalIgnores`, so they are restated here
  // alongside this repository's generated data. Linting build output or data
  // files produces findings nobody can act on.
  //
  // Deliberately NOT disabled: every `react-hooks/*` rule, including the
  // React Compiler rules that fire hardest here (`set-state-in-effect`,
  // `immutability`, `refs`). Those describe real stale-closure, render-phase and
  // cascading-render bugs in a client-heavy reader, which is exactly the signal
  // this gate exists to surface.
  globalIgnores([
    '.next/**',
    'out/**',
    'build/**',
    'next-env.d.ts',
    'public/**',
    'data/**',
    'migration-ledger.sql',
  ]),
])

export default eslintConfig
