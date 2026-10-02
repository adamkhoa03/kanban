import js from '@eslint/js';
import prettier from 'eslint-config-prettier/flat';
import betterTailwindcss from 'eslint-plugin-better-tailwindcss';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';
import storybook from 'eslint-plugin-storybook';
import { defineConfig, globalIgnores } from 'eslint/config';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  globalIgnores([
    'dist',
    'storybook-static',
    'playwright-report',
    'test-results',
  ]),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs.flat.recommended,
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      globals: globals.browser,
    },
  },
  {
    // Classes must come from the theme in globals.css, so screens cannot drift from DESIGN.md
    files: ['**/*.{ts,tsx}'],
    extends: [betterTailwindcss.configs.correctness],
    settings: {
      'better-tailwindcss': { entryPoint: 'src/styles/globals.css' },
    },
    rules: {
      'better-tailwindcss/no-restricted-classes': [
        'error',
        {
          restrict: [
            {
              pattern: String.raw`^(?:.*:)?(?:bg|text|border|outline|ring|fill|stroke|shadow|rounded|font|leading|tracking)-\[.*\]$`,
              message: 'Use a design token instead of an arbitrary value.',
            },
          ],
        },
      ],
    },
  },
  {
    // Only the api layer may talk to Supabase, see ARCHITECTURE section 1
    files: ['src/**/*.{ts,tsx}'],
    ignores: ['src/features/*/api/**', 'src/features/realtime/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          patterns: [
            {
              group: ['@/lib/supabase', '**/lib/supabase'],
              message:
                'Import Supabase only from features/*/api or features/realtime.',
            },
          ],
        },
      ],
    },
  },
  storybook.configs['flat/recommended'],
  prettier,
]);
