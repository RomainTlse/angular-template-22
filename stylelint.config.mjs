/** @type {import('stylelint').Config} */
export default {
  extends: ['stylelint-config-standard-scss'],

  overrides: [
    {
      files: ['**/*.sass'],
      customSyntax: 'postcss-sass',
    },
  ],

  ignoreFiles: ['node_modules/**', 'dist/**', 'coverage/**'],

  rules: {
    // Autoriser les fichiers de styles vides
    'no-empty-source': null,

    // Directives propres à Tailwind CSS 4.
    'scss/at-rule-no-unknown': [true, { ignoreAtRules: ['theme', 'custom-variant'] }],

    'selector-class-pattern': [
      '^[a-z][a-z0-9]*(?:-[a-z0-9]+)*(?:__[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?(?:--[a-z][a-z0-9]*(?:-[a-z0-9]+)*)?$',
      {
        message: 'Les classes CSS doivent respecter la convention BEM : block__element--modifier.',
      },
    ],
  },
};
