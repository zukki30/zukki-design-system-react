import { Children, Fragment, isValidElement, type ReactElement, type ReactNode } from 'react';

/**
 * 子が単一の要素のときだけ、その要素を返す。`cloneElement` で属性を注入する前の判定に使う。
 *
 * 複数の子・テキストと、props を受け取れない Fragment では undefined を返す。
 *
 * Server Component から渡した子は `React.lazy` で包まれて届くことがあり、`isValidElement` を
 * 直接かけると要素とみなされない。`Children.toArray` は lazy を解決するため、必ずこれを通す
 * （未解決なら、React が子を描画するときと同じくサスペンドする）
 */
export const singleElement = <P>(children: ReactNode): ReactElement<P> | undefined => {
  // null や false も 1 件と数える。toArray だけだと `{cond && <a />}` が偽のときに
  // 隣の要素が単一とみなされ、注入の有無が条件で変わってしまう
  if (Children.count(children) !== 1) {
    return undefined;
  }

  const [child] = Children.toArray(children);

  return isValidElement<P>(child) && child.type !== Fragment ? child : undefined;
};
