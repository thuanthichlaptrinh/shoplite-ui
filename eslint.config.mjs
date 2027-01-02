import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { ignores: ['**/build/**', '**/.react-router/**', '**/.turbo/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  reactHooks.configs.flat.recommended,
  {
    languageOptions: { globals: { ...globals.browser, ...globals.node } },
    rules: {
      'no-restricted-imports': [
        'error',
        { patterns: [{ group: ['**/packages/*', '@repo/*/*'], message: 'Import from @repo/<package>.' }] },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "JSXAttribute[name.name='style']", message: 'Use Tailwind, props or theme tokens.' },
        {
          selector:
            ':matches(Program, ExportNamedDeclaration) > VariableDeclaration > VariableDeclarator > :matches(ObjectExpression, ArrayExpression) CallExpression[callee.name=/^translate/]:not(:function *)',
          message: 'Translate while rendering: a text kept in a constant stays in the old language.',
        },
        {
          selector:
            "Property[key.name=/^on(Success|Error|Settled)$/] > ArrowFunctionExpression > CallExpression[callee.object.name='message']",
          message:
            'Use { }: antd messages are promises that end when they disappear, and the mutation would wait for it.',
        },
        {
          selector: "JSXAttribute[name.name='className'] > JSXExpressionContainer > TemplateLiteral",
          message: 'Join class names with cn() from @repo/shared.',
        },
      ],
    },
  },
  {
    files: ['apps/*/app/**/*.{ts,tsx}'],
    ignores: ['apps/*/app/api/http-api.ts'],
    rules: {
      'no-restricted-globals': ['error', { name: 'fetch', message: 'Call the API through app/api.' }],
    },
  },
  {
    files: ['apps/*/app/**/*.{ts,tsx}'],
    ignores: ['apps/*/app/api/**', 'apps/*/app/mocks/**'],
    rules: {
      'no-restricted-imports': [
        'error',
        {
          paths: [
            {
              name: 'antd',
              importNames: ['Button', 'Modal', 'Table'],
              message: 'Use CompButton, CompModal or CompTable of @repo/ui.',
            },
          ],
          patterns: [
            { group: ['**/packages/*', '@repo/*/*'], message: 'Import from @repo/<package>.' },
            { group: ['@/mocks/*'], message: 'Only app/api may read sample data.' },
          ],
        },
      ],
    },
  },
  prettier,
);
