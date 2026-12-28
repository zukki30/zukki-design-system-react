import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

/**
 * フォントの値は Figma からの再エクスポートで上書きされ、読み込む URL は複数の
 * ファイルに手で書いている。どちらもずれたままビルドが通り、別のフォントで
 * 表示されるだけなので、ここで揃っていることを見る。
 *
 * tokens.json ではなく生成後の CSS を見るのは、利用側に届くのがこちらだからである。
 */
const read = (path: string) => readFileSync(join(import.meta.dirname, '..', path), 'utf8');

const GENERATED_CSS = [
  'src/styles/variables.css',
  'src/styles/variables-light-only.css',
  'src/styles/variables-dark-only.css',
];

// 読み込み方法を書いているファイルと、その中に現れる URL の数
const FONT_URL_SOURCES: [path: string, count: number][] = [
  ['README.md', 2],
  ['.storybook/preview-head.html', 1],
  ['docs/agent-guide.template.md', 1],
];

const FONT_FAMILY_VARIABLES = ['default', 'mintyo', 'number'];

const declarationsOf = (css: string, prefix: string) =>
  new Map(
    [...css.matchAll(new RegExp(`--${prefix}-([\\w-]+):\\s*([^;]+);`, 'g'))].map(
      ([, name, value]) => [name, value.trim()] as const
    )
  );

describe.each(GENERATED_CSS)('%s のフォント', (path) => {
  const families = declarationsOf(read(path), 'font-family');

  it('検査対象の変数がそろっている', () => {
    expect([...families.keys()].sort()).toEqual(FONT_FAMILY_VARIABLES);
  });

  // 総称を引用符で囲むと、その名前のフォントを探すだけになり代替として働かない
  it.each(FONT_FAMILY_VARIABLES)(
    '--font-family-%s は引用符付きの書体名のあとに、引用符なしの総称を持つ',
    (name) => {
      expect(families.get(name)).toMatch(/^(?:(['"])[^'",]+\1, )+(?:sans-serif|serif)$/);
    }
  );
});

describe('Google Fonts の URL', () => {
  const css = read(GENERATED_CSS[0]);
  const weights = [...declarationsOf(css, 'font-weight').values()].sort().join(';');
  const expected = [...declarationsOf(css, 'font-family').values()]
    .map((value) => value.split(',')[0].replace(/['"]/g, ''))
    .map((family) => `${family}:wght@${weights}`)
    .sort();

  it.each(FONT_URL_SOURCES)('%s はトークンと同じ書体と太さを読み込む', (path, count) => {
    const urls = read(path).match(/https:\/\/fonts\.googleapis\.com\/css2[^"')\s]*/g) ?? [];

    expect(urls).toHaveLength(count);

    for (const url of urls) {
      const { searchParams } = new URL(url);

      expect(searchParams.getAll('family').sort()).toEqual(expected);
      expect(searchParams.get('display')).toBe('swap');
    }
  });
});
