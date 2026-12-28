import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

import {
  appendDeprecatedVariables,
  DEPRECATED_VARIABLES,
  findBrokenAliases,
  readDeclarations,
} from './deprecated-variables';

const NAMES = Object.entries(DEPRECATED_VARIABLES);

const currentVariables = Object.values(DEPRECATED_VARIABLES)
  .map((name) => `  ${name}: #000000;`)
  .join('\n');

describe('DEPRECATED_VARIABLES', () => {
  it('公開済みの 11 個を持つ', () => {
    expect(NAMES).toHaveLength(11);
  });

  it.each(NAMES)('%s は綴りだけを直した %s に対応する', (deprecated, current) => {
    expect(current).toBe(deprecated.replace(/-seleted$/, '-selected'));
    expect(current).not.toBe(deprecated);
  });
});

describe('readDeclarations', () => {
  it('圧縮の有無によらず名前と値を読む', () => {
    expect([...readDeclarations(':root{--a:#fff;--b:var(--a)}')]).toEqual([
      ['--a', '#fff'],
      ['--b', 'var(--a)'],
    ]);
    expect([...readDeclarations(':root {\n  --a: light-dark(#fff, #000);\n}')]).toEqual([
      ['--a', 'light-dark(#fff, #000)'],
    ]);
  });
});

describe('appendDeprecatedVariables', () => {
  it('元の変数を残したまま、旧名を新名への別名として足す', () => {
    const result = appendDeprecatedVariables(currentVariables);

    expect(result.startsWith(currentVariables)).toBe(true);
    expect(findBrokenAliases(result)).toEqual([]);
  });

  it('新名の変数が無いときは例外を投げる', () => {
    const reverted = currentVariables.replace(
      '--color-primary-selected',
      '--color-primary-seleted'
    );

    expect(() => appendDeprecatedVariables(reverted)).toThrow('--color-primary-selected');
  });
});

describe('findBrokenAliases', () => {
  const valid = appendDeprecatedVariables(currentVariables);

  it.each([
    ['旧名が無い', '  --color-primary-seleted: var(--color-primary-selected);', ''],
    ['別の変数を指す', 'var(--color-primary-selected)', 'var(--color-primary-hover)'],
    ['指す先が宣言されていない', '  --color-primary-selected: #000000;', ''],
  ])('%s ときに旧名を返す', (_, from, to) => {
    expect(valid).toContain(from);
    expect(findBrokenAliases(valid.replace(from, to))).toEqual(['--color-primary-seleted']);
  });
});

// 配布 CSS（dist）の側は、ビルドが要るため scripts/verify-dist.ts で同じ検査をする
describe.each(['variables.css', 'variables-light-only.css', 'variables-dark-only.css'])(
  '生成物 %s',
  (fileName) => {
    const css = readFileSync(`src/styles/${fileName}`, 'utf8');

    it('旧名がすべて新名を指している', () => {
      expect(findBrokenAliases(css)).toEqual([]);
    });

    it('一覧に無い seleted の変数が残っていない', () => {
      const misspelled = [...readDeclarations(css).keys()].filter((name) =>
        name.includes('seleted')
      );

      expect(misspelled.sort()).toEqual(Object.keys(DEPRECATED_VARIABLES).sort());
    });
  }
);
