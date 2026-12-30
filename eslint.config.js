import eslint from '@eslint/js';
import nextVitals from 'eslint-config-next/core-web-vitals';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

const frontend = ['frontend/**/*.{js,mjs,ts,tsx}'];

const logical = 'LogicalExpression[operator=/^(&&|[|][|])$/]';
const noLongConditions = {
  selector: `:matches(ReturnStatement, IfStatement, ArrowFunctionExpression) > ${logical} > ${logical}`,
  message:
    'Move three or more conditions to a function with one if per condition.',
};

// Only between tags: ternaries are fine for variables, attributes and text.
const noMarkupTernaries = {
  selector:
    ':matches(JSXElement, JSXFragment) > JSXExpressionContainer > ConditionalExpression:matches([consequent.type=/^JSX/], [alternate.type=/^JSX/])',
  message: 'Choose the markup with an if before the return, not a ternary.',
};

export default defineConfig([
  globalIgnores(['**/dist', '**/.next', '**/coverage', '**/next-env.d.ts']),
  eslint.configs.recommended,
  tseslint.configs.recommended,
  {
    rules: {
      curly: ['error', 'all'],
      'no-restricted-syntax': ['error', noLongConditions],
    },
  },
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
        // Repeated because this setting replaces the general one.
        noLongConditions,
        noMarkupTernaries,
        {
          selector:
            ':matches(ClassDeclaration, ClassExpression):matches([superClass.name=/^(Pure)?Component$/], [superClass.property.name=/^(Pure)?Component$/])',
          message: 'Write React components as functions with hooks.',
        },
      ],
    },
  },
]);
