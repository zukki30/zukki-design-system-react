import { describe, expect, it } from 'vitest';

import { colorOf, contrastRatio, THEMES } from '../../test/contrast';

/**
 * 入力欄のプレースホルダーが WCAG 2.2 の 1.4.3（4.5:1 以上）を満たすかを、
 * 配布する CSS 変数の実値で検査する。
 *
 * ダークの値が使われるのは `styles-dark.css` だけで（入力系はライト固定のため）、
 * ストーリーの検査では通らない。どの部品がどの変数を使うかはストーリー側で確かめる
 */
describe.each(THEMES)('プレースホルダー（%s）', (theme) => {
  it.each([
    ['text-on-light-placeholder', 'input-background-default'],
    ['text-on-light-subtle', 'input-background-error'],
  ])('%s は %s に対して 4.5:1 以上', (text, background) => {
    expect(contrastRatio(colorOf(text, theme), colorOf(background, theme))).toBeGreaterThanOrEqual(
      4.5
    );
  });
});
