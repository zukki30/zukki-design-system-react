import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

import { readDeclarations } from './deprecated-variables';
import { ROOT } from './sources';

/**
 * `variables.css` と配色固定版 2 つが、同じ変数を同じ値で持つかを検査する。
 *
 * 3 ファイルは手で編集するため、1 つだけ直しても気づけない。ずれると、
 * 利用側が `styles.css` と `styles-light.css` のどちらを読むかで見た目が変わる
 */
const read = (fileName: string) =>
  readDeclarations(readFileSync(join(ROOT, 'src', 'styles', fileName), 'utf8'));

/** `light-dark(<ライト>, <ダーク>)` を分ける。`rgba(0, 0, 0, 0.1)` の中のカンマでは区切らない */
const LIGHT_DARK = /^light-dark\(((?:[^(),]|\([^()]*\))+),\s*((?:[^(),]|\([^()]*\))+)\)$/;

const resolve = (value: string, theme: 'light' | 'dark'): string => {
  const matched = LIGHT_DARK.exec(value);

  if (!matched) {
    return value;
  }

  return theme === 'light' ? matched[1] : matched[2];
};

describe('resolve', () => {
  it.each([
    ['light-dark(#fff, #000)', '#fff', '#000'],
    [
      'light-dark(rgba(0, 0, 0, 0.1), rgba(255, 255, 255, 0.1))',
      'rgba(0, 0, 0, 0.1)',
      'rgba(255, 255, 255, 0.1)',
    ],
    ['12px', '12px', '12px'],
  ])('%s を配色ごとの値に解決する', (value, light, dark) => {
    expect(resolve(value, 'light')).toBe(light);
    expect(resolve(value, 'dark')).toBe(dark);
  });
});

describe.each(['light', 'dark'] as const)('variables-%s-only.css', (theme) => {
  it('variables.css と同じ変数を、その配色の値で持つ', () => {
    const expected = [...read('variables.css')].map(([name, value]) => [
      name,
      resolve(value, theme),
    ]);

    expect(Object.fromEntries(read(`variables-${theme}-only.css`))).toEqual(
      Object.fromEntries(expected)
    );
  });
});

// opacity は 1 を超える値を 1 に丸めるため、百分率の数字（50 など）を入れると黙って不透明になる
describe('--opacity-*', () => {
  it.each([
    ['--opacity-0', '0'],
    ['--opacity-25', '0.25'],
    ['--opacity-50', '0.5'],
    ['--opacity-75', '0.75'],
    ['--opacity-100', '1'],
  ])('%s は %s', (name, value) => {
    expect(read('variables.css').get(name)).toBe(value);
  });
});
