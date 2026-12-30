import astro from 'eslint-plugin-astro'
import ts from 'typescript-eslint'
import js from '@eslint/js'
const rules = {
  ...js.configs.recommended.rules,
  'no-undef': 'off',
  'no-unused-vars': 'off',
  'no-empty': ['error', { allowEmptyCatch: true }],
}
export default [
  { files: ['**/*.{mjs,js}'], rules },
  { files: ['**/*.ts'], languageOptions: { parser: ts.parser }, rules: { ...rules, 'no-redeclare': 'off' } },
  ...astro.configs.recommended,
  { files: ['**/*.astro'], languageOptions: { parserOptions: { parser: ts.parser } } },
]
