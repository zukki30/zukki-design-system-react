/**
 * 綴りを誤ったまま公開していた CSS 変数（`seleted`）と、正しい名前（`selected`）の対応。
 *
 * 旧名は非推奨。公開 API のため、互換用の別名として残している。
 * 次のメジャー版で、この一覧と別名の出力をまとめて削除する（#195）。
 *
 * 公開済みの 11 個だけを列挙する。`*-selected` から機械的に導くと、
 * これから足すトークンにまで誤った綴りの別名が付いてしまう
 */
export const DEPRECATED_VARIABLES = {
  '--color-text-on-link-seleted': '--color-text-on-link-selected',
  '--color-primary-seleted': '--color-primary-selected',
  '--color-secondary-seleted': '--color-secondary-selected',
  '--color-success-seleted': '--color-success-selected',
  '--color-failure-seleted': '--color-failure-selected',
  '--color-warning-seleted': '--color-warning-selected',
  '--color-info-seleted': '--color-info-selected',
  '--color-profile-seleted': '--color-profile-selected',
  '--color-works-seleted': '--color-works-selected',
  '--color-outputs-seleted': '--color-outputs-selected',
  '--color-default-seleted': '--color-default-selected',
} as const satisfies Record<string, string>;

/** CSS が宣言しているカスタムプロパティを、名前から値への対応として読む。コメントの中は数えない */
export const readDeclarations = (css: string): Map<string, string> =>
  new Map(
    [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/(--[a-zA-Z0-9-]+)\s*:\s*([^;}]*)/g)].map(
      ([, name, value]) => [name, value.trim()]
    )
  );

/**
 * 旧名の別名が崩れている箇所を返す。空なら、すべての旧名が正しい新名を指している。
 *
 * 指す先の新名が宣言されていることまで見る。宣言が無いと、別名は無効値になり
 * 色が黙って消える
 */
export const findBrokenAliases = (css: string): string[] => {
  const declarations = readDeclarations(css);

  return Object.entries(DEPRECATED_VARIABLES)
    .filter(
      ([deprecated, current]) =>
        declarations.get(deprecated) !== `var(${current})` || !declarations.has(current)
    )
    .map(([deprecated]) => deprecated);
};

/**
 * 旧名を新名への別名として宣言する CSS を、変数定義の末尾に足す。
 *
 * 新名が無いときは例外にする。Figma 側の綴りが直らないまま再エクスポートすると
 * 旧名のトークンに戻るため、その場で気づけるようにしている
 */
export const appendDeprecatedVariables = (variables: string): string => {
  const declarations = readDeclarations(variables);
  const missing = Object.values(DEPRECATED_VARIABLES).filter((name) => !declarations.has(name));

  if (missing.length > 0) {
    throw new Error(
      `別名の指す先の CSS 変数が無い: ${missing.join(', ')}。` +
        'figma/tokens.json の綴りが seleted に戻っていないか確認すること'
    );
  }

  const aliases = Object.entries(DEPRECATED_VARIABLES).map(
    ([deprecated, current]) => `  ${deprecated}: var(${current});`
  );

  return [
    variables,
    '  /* 非推奨: 綴りを誤った旧名。selected の変数を使うこと。次のメジャー版で削除する */',
    ...aliases,
  ].join('\n');
};
