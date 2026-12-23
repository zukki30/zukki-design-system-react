# 素の HTML と Astro では、パーツ間の値を利用側が明示する

React などでは context がステップの採番や `id` の配線を自動で行うが、Astro と素の HTML には同等の仕組みがない。カスタム要素が読み込み後に補う方式は採らず、`<StepsItem number={2} status="current">` や `id="email"` のように利用側が明示する。書く量は増えるが、ラベルと入力欄の関連付けやステップ番号が JS の実行前から正しく、a11y が JS に依存しない。カスタム要素を使うのは `Dialog` / `Tooltip` / `InputNumber` / `Checkbox` の `indeterminate` に限る。
