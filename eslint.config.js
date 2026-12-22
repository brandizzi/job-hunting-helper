import eslint from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const frontend = ['frontend/**/*.{js,mjs,ts,tsx}'];

export default defineConfig([
  globalIgnores(['**/dist', '**/.next', '**/coverage', '**/next-env.d.ts']),
  eslint.configs.recommended,
  tseslint.configs.recommended,
  {
    files: frontend,
    extends: [nextVitals],
    settings: { next: { rootDir: 'frontend' } },
  },
  {
    files: ['frontend/src/**/*.{ts,tsx}'],
    rules: {
      // Components are functions, never classes (TRD 6.1).
      'no-restricted-syntax': [
        'error',
        {
          selector:
            ':matches(ClassDeclaration, ClassExpression):matches([superClass.name=/^(Pure)?Component$/], [superClass.property.name=/^(Pure)?Component$/])',
          message: 'Write React components as functions with hooks.',
        },
      ],
    },
  },
]);
