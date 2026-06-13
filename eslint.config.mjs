import coreWebVitals from 'eslint-config-next/core-web-vitals';
import typescript from 'eslint-config-next/typescript';
import prettier from 'eslint-config-prettier';

const eslintConfig = [
  {
    // ビルド成果物・生成物は lint 対象外(旧 `next lint` のデフォルト除外に相当)
    ignores: [
      '.next/**',
      '.worktrees/**',
      'out/**',
      'build/**',
      'dist/**',
      'coverage/**',
      'next-env.d.ts',
    ],
  },
  // next 16 では eslint-config-next がフラット設定を直接エクスポートするため、
  // FlatCompat ではなくそのまま展開する
  ...coreWebVitals,
  ...typescript,
  prettier,
  {
    // CommonJS の設定ファイル(next.config.js 等)では require を許可する
    files: ['**/*.config.js', '**/*.config.cjs'],
    languageOptions: { sourceType: 'commonjs' },
    rules: { '@typescript-eslint/no-require-imports': 'off' },
  },
  {
    rules: {
      // 型安全を強化
      '@typescript-eslint/no-unused-vars': [
        'error',
        { argsIgnorePattern: '^_', varsIgnorePattern: '^_' },
      ],
      '@typescript-eslint/consistent-type-imports': ['error', { prefer: 'type-imports' }],
      // React Hooks ルール
      'react-hooks/exhaustive-deps': 'error',
    },
  },
];

export default eslintConfig;
