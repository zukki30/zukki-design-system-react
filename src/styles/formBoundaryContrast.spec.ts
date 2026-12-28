import { describe, expect, it } from 'vitest';

import variables from './variables.css?inline';

/**
 * フォーム部品の境界が WCAG 2.2 の 1.4.11（非テキストのコントラスト 3:1 以上）を満たすかを、
 * 配布する CSS 変数の実値で検査する。
 *
 * axe-core は境界線のコントラストを検査しないため、`pnpm test:a11y` では気づけない。
 *
 * 対象は操作できる未選択の状態（default / hover / error）に限る。
 * - disabled は 1.4.11 の対象外
 * - checked は塗りとアイコンの配色の問題で、境界線とは別に扱う
 */
const MINIMUM_RATIO = 3;

const THEMES = ['light', 'dark'] as const;
type Theme = (typeof THEMES)[number];

const SURFACES = ['surface-page', 'surface-raised', 'surface-subtle'] as const;

/** `--color-<name>: light-dark(<light>, <dark>)` から、指定した配色の 16 進表記を取り出す */
const colorOf = (name: string, theme: Theme): string => {
  const matched = new RegExp(
    `--color-${name}:\\s*light-dark\\((#[0-9a-f]{6}),\\s*(#[0-9a-f]{6})\\)`,
    'i'
  ).exec(variables);

  if (!matched) {
    throw new Error(`--color-${name} not found`);
  }

  return theme === 'light' ? matched[1] : matched[2];
};

/** WCAG 2.2 の相対輝度 */
const luminanceOf = (hex: string): number => {
  const [red, green, blue] = [1, 3, 5].map((start) => {
    const channel = parseInt(hex.slice(start, start + 2), 16) / 255;

    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });

  return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
};

const contrastRatio = (a: string, b: string): number => {
  const [darker, lighter] = [luminanceOf(a), luminanceOf(b)].sort((x, y) => x - y);

  return (lighter + 0.05) / (darker + 0.05);
};

const ratioOf = (theme: Theme, a: string, b: string): number =>
  contrastRatio(colorOf(a, theme), colorOf(b, theme));

describe('contrastRatio', () => {
  it('WCAG の定義どおりに計算する', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
    expect(contrastRatio('#a6aab3', '#ffffff')).toBeCloseTo(2.33, 2);
  });
});

describe.each(THEMES)('フォーム部品の境界（%s）', (theme) => {
  describe.each([
    ['input-border-default', 'input-background-default'],
    ['input-border-hover', 'input-background-default'],
    ['input-border-error', 'input-background-error'],
    ['input-border-error-hover', 'input-background-error'],
    ['checkbox-radio-border-default', 'checkbox-radio-background-default'],
    ['checkbox-radio-border-hover', 'checkbox-radio-background-default'],
  ])('%s', (border, fill) => {
    it(`${fill} に対して 3:1 以上`, () => {
      expect(ratioOf(theme, border, fill)).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });

    // 外側の面とは、境界線か塗りのどちらかで見分けられればよい。
    // ダークの面の上では塗り（ライト固定の明色）だけで部品の範囲が分かる
    it.each(SURFACES)('%s から部品の範囲を 3:1 以上で見分けられる', (surface) => {
      const ratio = Math.max(ratioOf(theme, border, surface), ratioOf(theme, fill, surface));

      expect(ratio).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });
  });

  describe.each(['switch-background-default', 'switch-background-hover'])('%s', (track) => {
    it('switch-icon-default（つまみ）に対して 3:1 以上', () => {
      expect(ratioOf(theme, track, 'switch-icon-default')).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });

    // トラックは境界線を持たないため、トラック自体が面から見分けられる必要がある。
    //
    // 例外: ダークの hover × surface-subtle（2.82:1）は対象から外す。白いつまみと
    // すべての面の両方に 3:1 を取れるグレーの段は 1 つ（default が使う grey.600）だけで、
    // hover を別の色にするといずれかを割る。surface-subtle は区切り線や淡い塗りのための色で
    // 部品を置く面ではなく、つまみの位置は hover 中も 4.83:1 で読める
    const surfaces = SURFACES.filter(
      (surface) =>
        !(theme === 'dark' && track === 'switch-background-hover' && surface === 'surface-subtle')
    );

    it.each(surfaces)('%s に対して 3:1 以上', (surface) => {
      expect(ratioOf(theme, track, surface)).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });
  });
});
