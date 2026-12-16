export default {
  branches: ['main'],

  tagFormat: 'v${version}',

  plugins: [
    [
      '@semantic-release/commit-analyzer',
      {
        preset: 'conventionalcommits',
        releaseRules: [
          { breaking: true, release: 'major' },
          { type: 'feat', release: 'minor' },
          { type: 'fix', release: 'patch' },
          { type: 'perf', release: 'patch' },
        ],
      },
    ],

    [
      '@semantic-release/release-notes-generator',
      {
        preset: 'angular',
        linkCompare: false,
        linkReferences: false,
        parserOpts: {
          referenceActions: [],
          issuePrefixes: [],
        },
        writerOpts: {
          commitsSort: ['scope', 'subject'],
        },
      },
    ],

    [
      '@semantic-release/github',
      {
        successComment: false,
        failComment: false,
      },
    ],
  ],
};
