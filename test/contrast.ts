import variables from '../src/styles/variables.css?inline';

export const THEMES = ['light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** `--color-<name>: light-dark(<light>, <dark>)` から、指定した配色の 16 進表記を取り出す */
export const colorOf = (name: string, theme: Theme): string => {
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

export const contrastRatio = (a: string, b: string): number => {
  const [darker, lighter] = [luminanceOf(a), luminanceOf(b)].sort((x, y) => x - y);

  return (lighter + 0.05) / (darker + 0.05);
};
