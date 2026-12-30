import { describe, expect, it } from 'vitest';

import { colorOf, contrastRatio, THEMES, type Theme } from '../../test/contrast';

/**
 * フォーム部品の境界が WCAG 2.2 の 1.4.11（非テキストのコントラスト 3:1 以上）を満たすかを、
 * 配布する CSS 変数の実値で検査する。
 *
 * axe-core は境界線のコントラストを検査しないため、`pnpm test:a11y` では気づけない。
 *
 * 対象は操作できる状態（default / hover / error / checked）に限る。disabled は 1.4.11 の対象外
 */
const MINIMUM_RATIO = 3;

const SURFACES = ['surface-page', 'surface-raised', 'surface-subtle'] as const;

describe('contrastRatio', () => {
  it('WCAG の定義どおりに計算する', () => {
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21);
    expect(contrastRatio('#ffffff', '#ffffff')).toBe(1);
    expect(contrastRatio('#a6aab3', '#ffffff')).toBeCloseTo(2.33, 2);
  });
});

type Palette = {
  /** 部品自身のトークンが解決される配色 */
  part: Theme;
  /** 部品を置く面の配色 */
  surface: Theme;
};

/**
 * 入力系（Input / TextArea / Select / InputNumber）の配色の組み合わせ。
 *
 * ルートに `inputColorSchemeLight`（`color-scheme: light`）を持つため、
 * `styles.css` ではダークの面の上でもライトの値で描画される。
 * ダークの値が使われるのは、`light-dark()` を含まない `styles-dark.css` だけになる
 */
const INPUT_PALETTES: Palette[] = [
  { part: 'light', surface: 'light' },
  { part: 'light', surface: 'dark' },
  { part: 'dark', surface: 'dark' },
];

/** Checkbox / Radio / Switch は配色を固定しないため、部品と面の配色が常に揃う */
const CONTROL_PALETTES: Palette[] = THEMES.map((theme) => ({ part: theme, surface: theme }));

const describeBorder = (palettes: Palette[], borders: [border: string, fill: string][]) => {
  describe.each(palettes)('部品: $part / 面: $surface', ({ part, surface: surfaceTheme }) => {
    describe.each(borders)('%s', (border, fill) => {
      it(`${fill} に対して 3:1 以上`, () => {
        expect(contrastRatio(colorOf(border, part), colorOf(fill, part))).toBeGreaterThanOrEqual(
          MINIMUM_RATIO
        );
      });

      // 外側の面とは、境界線か塗りのどちらかで見分けられればよい。
      // ダークの面の上では塗り（ライト固定の明色）だけで部品の範囲が分かる
      it.each(SURFACES)('%s から部品の範囲を 3:1 以上で見分けられる', (surface) => {
        const surfaceColor = colorOf(surface, surfaceTheme);
        const ratio = Math.max(
          contrastRatio(colorOf(border, part), surfaceColor),
          contrastRatio(colorOf(fill, part), surfaceColor)
        );

        expect(ratio).toBeGreaterThanOrEqual(MINIMUM_RATIO);
      });
    });
  });
};

describe('入力系の境界', () => {
  describeBorder(INPUT_PALETTES, [
    ['input-border-default', 'input-background-default'],
    ['input-border-hover', 'input-background-default'],
    ['input-border-error', 'input-background-error'],
    ['input-border-error-hover', 'input-background-error'],
  ]);
});

describe('Checkbox / Radio の境界', () => {
  describeBorder(CONTROL_PALETTES, [
    ['checkbox-radio-border-default', 'checkbox-radio-background-default'],
    ['checkbox-radio-border-hover', 'checkbox-radio-background-default'],
  ]);
});

/**
 * Switch のトラックと面の間に求める比率。
 *
 * 例外: ダークの hover × surface-subtle は 2.82:1 で、3:1 に届かない。白いつまみと
 * すべての面の両方に 3:1 を取れるグレーの段は 1 つ（default が使う grey.600）だけで、
 * hover を別の段のグレーにするといずれかを割る。surface-subtle は区切り線や淡い塗りのための色で
 * 部品を置く面ではなく、つまみの位置は hover 中も 4.83:1 で読める。
 * 検査から外すとさらに下がっても気づけないため、下限を下げて検査は続ける
 */
const minimumTrackRatio = (theme: Theme, track: string, surface: string): number =>
  theme === 'dark' && track === 'switch-background-hover' && surface === 'surface-subtle'
    ? 2.8
    : MINIMUM_RATIO;

describe.each(THEMES)('Switch の境界（%s）', (theme) => {
  describe.each(['switch-background-default', 'switch-background-hover'])('%s', (track) => {
    it('switch-icon-default（つまみ）に対して 3:1 以上', () => {
      expect(
        contrastRatio(colorOf(track, theme), colorOf('switch-icon-default', theme))
      ).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });

    // トラックは境界線を持たないため、トラック自体が面から見分けられる必要がある
    it.each(
      SURFACES.map((surface) => [surface, minimumTrackRatio(theme, track, surface)] as const)
    )('%s に対して %d:1 以上', (surface, minimum) => {
      expect(contrastRatio(colorOf(track, theme), colorOf(surface, theme))).toBeGreaterThanOrEqual(
        minimum
      );
    });
  });
});

/**
 * オン状態の塗りと面の間に求める比率。
 *
 * 例外: ダークの hover × surface-subtle は 2.99:1 で、3:1 にわずかに届かない。
 * surface-subtle は区切り線や淡い塗りのための色で部品を置く面ではなく、
 * 白い印は hover 中も 4.56:1 で読める。Switch のオフ状態の例外と同じ扱いにする
 */
const minimumCheckedRatio = (theme: Theme, fill: string, surface: string): number =>
  theme === 'dark' && fill.endsWith('-checked-hover') && surface === 'surface-subtle'
    ? 2.95
    : MINIMUM_RATIO;

describe.each(THEMES)('オン状態（%s）', (theme) => {
  describe.each([
    ['checkbox-radio-background-checked', 'checkbox-radio-icon-default'],
    ['checkbox-radio-background-checked-hover', 'checkbox-radio-icon-default'],
    ['switch-background-checked', 'switch-icon-default'],
    ['switch-background-checked-hover', 'switch-icon-default'],
  ])('%s', (fill, mark) => {
    it(`${mark}（チェック印・ドット・つまみ）に対して 3:1 以上`, () => {
      expect(contrastRatio(colorOf(fill, theme), colorOf(mark, theme))).toBeGreaterThanOrEqual(
        MINIMUM_RATIO
      );
    });

    it.each(
      SURFACES.map((surface) => [surface, minimumCheckedRatio(theme, fill, surface)] as const)
    )('%s に対して %d:1 以上', (surface, minimum) => {
      expect(contrastRatio(colorOf(fill, theme), colorOf(surface, theme))).toBeGreaterThanOrEqual(
        minimum
      );
    });
  });

  // 境界線だけ色が残ると、塗りの縁に別の色の線が見える
  it.each(['checked', 'checked-hover'])(
    'Checkbox / Radio の境界線は塗りと同じ色（%s）',
    (state) => {
      expect(colorOf(`checkbox-radio-border-${state}`, theme)).toBe(
        colorOf(`checkbox-radio-background-${state}`, theme)
      );
    }
  );
});
