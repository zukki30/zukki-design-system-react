# docs

このディレクトリの案内です。作業の規約（コマンド・コーディング規約・テスト・PR）は、ルートの [`AGENTS.md`](../AGENTS.md) が唯一の正です。

| 知りたいこと | 読むもの |
| --- | --- |
| 何を優先し、何を作らないか | [`PRODUCT.md`](./PRODUCT.md) |
| 見た目・操作・API の設計基準 | [`DESIGN.md`](./DESIGN.md) |
| 何をどこまで守るか、脆弱性の報告方法 | [`SECURITY.md`](./SECURITY.md) |
| 過去の機能がなぜその形になったか | [`specs/`](./specs)（1 機能 1 ディレクトリ） |
| 利用側のエージェントに配るガイドの原稿 | [`agent-guide.template.md`](./agent-guide.template.md) |
| 初期レビューから起こした改善の着手順（#5〜#23） | [`component-review-roadmap.md`](./component-review-roadmap.md) |

## specs の構成

複数の案を比べる必要がある変更は、実装の前に `specs/<機能名>/` を作ります。1 か所の修正で済むものには要りません。

| ファイル | 書くこと |
| --- | --- |
| `requirements.md` | 背景、決定済みの方針、要件、スコープ外 |
| `design.md` | 設計と、採らなかった案の理由 |
| `implementation-plan.md` | 作業の順序と確認方法 |
| `results.md` | 実施結果と、計画から変えた点 |

specs は決めた時点の記録です。現在の規約と食い違うときは `AGENTS.md` を優先します。
