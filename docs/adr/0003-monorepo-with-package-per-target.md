# モノレポにし、対応先ごとにパッケージを分ける

HTML 契約の変更を CSS と全対応先へ 1 つの PR で反映できるよう、このリポジトリを pnpm workspace のモノレポにする。配布は `-css` / `-elements` / `-react` / `-vue` / `-solid` / `-svelte` / `-astro` に分ける。1 パッケージのサブパスで分けると、全フレームワークの依存とビルドが混ざるためである。

React 版も `@zukki30/zukki-design-system` から `@zukki30/zukki-design-system-react` へ改名する。全対応先を同格に扱う方針を名前にも反映するためで、利用側の import の変更が必要になることは承知のうえで、コンポーネントの API は維持したままメジャーバージョンを上げる。
