import { describe, expect, it } from 'vitest';

import { colorOf, contrastRatio, THEMES } from '../../test/contrast';

/**
 * アクセント塗りに載せる白い文字とアイコンが WCAG 2.2 の 1.4.3（4.5:1 以上）を満たすかを、
 * 配布する CSS 変数の実値で検査する。
 *
 * hover は操作しないと現れず、`pnpm test:a11y` では検査されないため、ここで見る。
 *
 * - disabled は 1.4.3 の対象外
 * - warning は濃色（`textOnLight.default`）と対にする
 */
const MINIMUM_RATIO = 4.5;

const WHITE_LABEL_ACCENTS = [
  'primary',
  'secondary',
  'success',
  'failure',
  'info',
  'profile',
  'works',
  'outputs',
] as const;

const FILL_STATES = ['default', 'hover', 'selected'] as const;

describe.each(THEMES)('アクセント塗りの文字（%s）', (theme) => {
  it('textOnAccent は白', () => {
    expect(colorOf('text-on-accent-default', theme)).toBe('#ffffff');
  });

  describe.each(WHITE_LABEL_ACCENTS)('%s', (accent) => {
    it.each(FILL_STATES)('%s に対して 4.5:1 以上', (state) => {
      expect(
        contrastRatio(
          colorOf('text-on-accent-default', theme),
          colorOf(`${accent}-${state}`, theme)
        )
      ).toBeGreaterThanOrEqual(MINIMUM_RATIO);
    });
  });

  it.each(FILL_STATES)('warning の %s は textOnLight に対して 4.5:1 以上', (state) => {
    expect(
      contrastRatio(colorOf('text-on-light-default', theme), colorOf(`warning-${state}`, theme))
    ).toBeGreaterThanOrEqual(MINIMUM_RATIO);
  });

  // Button の default。ラベルと loading の Spinner が同じ色を使う
  it.each(FILL_STATES)('default の %s は textOnLight に対して 4.5:1 以上', (state) => {
    expect(
      contrastRatio(colorOf('text-on-light-default', theme), colorOf(`default-${state}`, theme))
    ).toBeGreaterThanOrEqual(MINIMUM_RATIO);
  });
});
