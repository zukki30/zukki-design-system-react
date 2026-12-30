import { contrastRatio } from './contrast';

const toHex = (color: string): string => {
  const channels = /^rgb\((\d+), (\d+), (\d+)\)$/.exec(color)?.slice(1);

  if (!channels) {
    throw new Error(`不透明な rgb() ではない: ${color}`);
  }

  return `#${channels.map((channel) => Number(channel).toString(16).padStart(2, '0')).join('')}`;
};

/**
 * 描画されたプレースホルダーと、それが載る面の比率を測る。
 *
 * jsdom は `::placeholder` の計算値を返さないため、実ブラウザで動く test:a11y 側で使う。
 * 面の色を持つのは部品のルートで、TextArea では field 自身がルートになる
 */
export const placeholderContrastOf = (field: Element, root: Element): number =>
  contrastRatio(
    toHex(getComputedStyle(field, '::placeholder').color),
    toHex(getComputedStyle(root).backgroundColor)
  );
