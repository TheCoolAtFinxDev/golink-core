import base from '../../eslint.config.mjs';

export default [
  ...base,
  {
    // The generated Prisma client is committed build output, not source.
    ignores: ['generated/**', 'dist/**', 'out-tsc/**', 'test-output/**'],
  },
  {
    files: ['**/*.ts', '**/*.js'],
    rules: {
      '@nx/enforce-module-boundaries': [
        'error',
        {
          enforceBuildableLibDependency: true,
          allow: [
            '^.*/eslint(\\.base)?\\.config\\.[cm]?[jt]s$',
            '^\\.\\.(/\\.\\.)*/generated/prisma$',
          ],
          depConstraints: [
            {
              sourceTag: '*',
              onlyDependOnLibsWithTags: ['*'],
            },
          ],
        },
      ],
    },
  },
];
