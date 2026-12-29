// @ts-check
// For more info, see https://github.com/storybookjs/eslint-plugin-storybook#configuration-flat-config-format
import storybook from 'eslint-plugin-storybook';
import eslint from '@eslint/js';
import tseslint from 'typescript-eslint';
import angular from 'angular-eslint';
import importPlugin from 'eslint-plugin-import-x';
import sonarjs from 'eslint-plugin-sonarjs';
import eslintConfigPrettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['coverage/**', 'dist/**', '.angular/**'],
  },
  {
    files: ['**/*.ts'],

    extends: [
      eslint.configs.recommended,

      ...tseslint.configs.recommendedTypeChecked,
      ...tseslint.configs.stylisticTypeChecked,

      ...angular.configs.tsRecommended,
    ],

    plugins: {
      'import-x': importPlugin,
      sonarjs,
    },

    processor: angular.processInlineTemplates,

    languageOptions: {
      parserOptions: {
        projectService: {
          allowDefaultProject: ['playwright.config.ts'],
          defaultProject: 'tsconfig.playwright.json',
        },
      },
    },

    rules: {
      // Angular

      '@angular-eslint/directive-selector': [
        'error',
        {
          type: 'attribute',
          prefix: 'app',
          style: 'camelCase',
        },
      ],

      '@angular-eslint/component-selector': [
        'error',
        {
          type: 'element',
          prefix: ['app', 'rm'],
          style: 'kebab-case',
        },
      ],

      '@angular-eslint/prefer-on-push-component-change-detection': 'error',

      '@angular-eslint/use-lifecycle-interface': 'error',

      '@angular-eslint/no-empty-lifecycle-method': 'error',

      /*      // NgRx

      '@ngrx/no-dispatch-in-effects': 'error',
      '@ngrx/no-multiple-actions-in-effects': 'warn',
      '@ngrx/no-multiple-global-stores': 'error',
      '@ngrx/prefer-action-creator': 'error',
      '@ngrx/avoid-dispatching-multiple-actions-sequentially': 'warn',
      '@ngrx/prefer-concat-latest-from': 'warn',*/

      // TypeScript

      '@typescript-eslint/no-explicit-any': 'warn',

      '@typescript-eslint/no-unsafe-assignment': 'warn',
      '@typescript-eslint/no-unsafe-return': 'warn',
      '@typescript-eslint/no-unsafe-member-access': 'warn',
      '@typescript-eslint/no-unsafe-call': 'warn',
      '@typescript-eslint/no-unsafe-argument': 'warn',

      '@typescript-eslint/no-unnecessary-type-assertion': 'error',

      '@typescript-eslint/no-unnecessary-condition': 'warn',

      '@typescript-eslint/no-floating-promises': 'error',

      '@typescript-eslint/await-thenable': 'error',

      '@typescript-eslint/require-await': 'error',

      '@typescript-eslint/switch-exhaustiveness-check': 'error',

      '@typescript-eslint/no-shadow': 'error',

      '@typescript-eslint/no-unused-vars': [
        'error',
        {
          argsIgnorePattern: '^_',
          varsIgnorePattern: '^_',
          caughtErrorsIgnorePattern: '^_',
        },
      ],

      '@typescript-eslint/consistent-type-imports': [
        'error',
        {
          prefer: 'type-imports',
          fixStyle: 'inline-type-imports',
        },
      ],

      '@typescript-eslint/consistent-type-exports': 'error',

      '@typescript-eslint/prefer-readonly': 'warn',

      '@typescript-eslint/prefer-nullish-coalescing': 'error',

      '@typescript-eslint/prefer-optional-chain': 'error',

      '@typescript-eslint/no-inferrable-types': 'error',

      '@typescript-eslint/no-non-null-assertion': 'warn',

      // Imports

      'sort-imports': [
        'error',
        {
          ignoreCase: true,
          ignoreDeclarationSort: true,
        },
      ],

      'no-duplicate-imports': 'off',

      'import-x/no-cycle': 'error',
      'import-x/no-duplicates': 'error',
      'import-x/no-self-import': 'error',
      'import-x/no-useless-path-segments': 'error',
      'import-x/first': 'error',
      'import-x/newline-after-import': 'error',

      // JavaScript

      'prefer-const': 'error',
      'no-var': 'error',

      eqeqeq: ['error', 'always'],

      curly: ['error', 'all'],

      'object-shorthand': 'error',

      'no-template-curly-in-string': 'error',

      'no-unneeded-ternary': 'error',

      'no-useless-concat': 'error',

      'no-shadow': 'off',

      // Qualité

      complexity: ['warn', 10],

      'max-depth': ['warn', 4],

      'max-lines-per-function': [
        'warn',
        {
          max: 80,
          skipBlankLines: true,
          skipComments: true,
        },
      ],

      'max-params': ['warn', 4],

      // Logs

      'no-console': [
        'warn',
        {
          allow: ['warn', 'error'],
        },
      ],

      // SonarJS

      'sonarjs/no-identical-expressions': 'error',

      'sonarjs/no-all-duplicated-branches': 'error',

      'sonarjs/no-collapsible-if': 'warn',

      'sonarjs/prefer-immediate-return': 'warn',

      'sonarjs/cognitive-complexity': ['warn', 15],
    },
  },

  {
    files: ['**/*.html'],

    extends: [...angular.configs.templateRecommended],
  },

  eslintConfigPrettier,
  storybook.configs['flat/recommended'],
);
