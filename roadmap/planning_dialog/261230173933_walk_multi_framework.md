# fuchizel 0.2.0 walk

Phase 1〜4は0.1.0で完了した分で、番号を続けるために残している。

## Phase 1: 土台（改行、コマンド、CI）
- [x] W1-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T1-5
  - 実施: Sonnet・medium
- [x] W1-2 【エージェント】`core.autocrlf=true`で取り出し直した写しでも、`bun run check`が通る。PowerShellとGit Bashの両方で、`bun run package`を2回続けて実行できる
  - 推奨: Sonnet・medium以上
  - 依存: T1-1, T1-2, W1-1
  - 写しは作業用のフォルダーに作り、このリポジトリのファイルと履歴には触れない
  - 実施: Sonnet・medium
- [x] W1-3 【エージェント】足した検査が、わざと入れた間違い（値のずれ、色の直書き、コントラスト不足）をそれぞれ見つける
  - 推奨: Sonnet・medium以上
  - 依存: T1-3, T1-4, W1-1
  - 実施: Sonnet・medium
- [x] W1-4 【ユーザー】pushして、WindowsとUbuntuのCIが両方とも通ることを確認する
  - 依存: T1-6

## Phase 2: 見本ページ（S01、S01a）
- [x] W2-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T2-1, T2-4, T2-5
  - 実施: Sonnet・high
- [x] W2-2 【エージェント】見本ページが、S01のモックと構造で一致する（要素の有無と順序、S01aへの変化、明暗の切り替え、文言の辞書キー、対応する部品）
  - 依存: W2-1
  - 画面: S01, S01a
  - 一致。差は、開発時だけの疑似ロケールの切り替えボタンと、見出し「FrameとTitleBlock」を辞書から引くこと（モックは直書き）の2点で、どちらも想定どおり
  - 実施: Sonnet・high
- [x] W2-3 【ユーザー】モックと`bun run dev`の見本ページを並べて、幅1280pxと320px、明暗で見た目を確認する。疑似ロケールに切り替え、`［］`で囲まれていない文言と崩れがないことも見る
  - 依存: W2-1
  - 画面: S01, S01a

## Phase 3: Carbonの確認
- [x] W3-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T3-3
  - 実施: Opus・high
- [x] W3-2 【エージェント】確認用のページで、Carbonの既定の色が残る場所を洗い出し、直したものと、制限として書いたものに漏れがないことを確かめる
  - 依存: T3-4, W3-1
  - 確認用のページでは、通常・ホバー・押した状態・フォーカスと、開いた一覧・カレンダー・Modalの明暗で漏れなし（残るのは注意の記号の黒とModalの後ろの面だけで、制限に記載済み）。ページにない部品の制限の漏れは書き足した
  - 実施: Opus・high
- [x] W3-3 【ユーザー】確認用のページを明暗で開き、Carbonの部品がFuchizelの部品と並んで違和感がないかを見る
  - 依存: W3-1

## Phase 4: 配布とリリース準備
- [x] W4-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T4-5
  - 実施: Sonnet・high
- [x] W4-2 【エージェント】tgzを別の新しいSvelteKitプロジェクトに入れ、READMEの手順どおりに型検査とビルドが通る
  - 依存: T4-4, W4-1
  - Bun 1.4.5、`sv create`のminimal（SvelteKit 3、TypeScript 6）で、READMEのコードをそのまま入れた。Carbonの読み込み順も足して、型検査・ビルド・明暗の表示を確認
  - 実施: Sonnet・high
- [x] W4-3 【エージェント】zipの中身が`design/illustrator/`の並びと一致し、書体9ファイル、OFL、`LICENSE`、`NOTICE`が入っている
  - 推奨: Sonnet・medium以上
  - 依存: T4-1, W4-1
  - 39ファイル。`design/illustrator/`の25ファイルはバイト単位で一致し、ほかは書体9ファイル、OFL 3つ、`LICENSE`、`NOTICE`だけ。書体とOFLのハッシュは`fonts.json`と一致し、展開先で各スクリプトの`lib`の参照先がある
  - 実施: Sonnet・high
- [x] W4-4 【ユーザー】zipを展開し、入っている書体を入れたIllustratorで、`fuchizel_library.jsx`と`fuchizel_templates.jsx`が書体の不足を知らせずに動くことを確認する
  - 依存: W4-3
- [x] W4-5 【ユーザー】READMEを使う人の立場で読み、開発者向けの情報が混ざっていないこと、手順と部品の説明が実物と合うことを確認する
  - 依存: T4-4
- [x] W4-6 【エージェント】公開する前の確認として、ファイルとGitの履歴に、秘密の値や、出すつもりのない個人の情報がないかを調べて報告する
  - 依存: W4-1
  - `dev`の全履歴の版とコミットメッセージ、`.tgz`の中に、秘密の値、ローカルのパス、メールアドレスはなし。コミットの作者情報は、公開中のほかのリポジトリと同じ。名前に関する記述はユーザーに報告した
  - 実施: Sonnet・high
- [x] W4-7 【エージェント】リリース準備を仕上げる。版の表記、CHANGELOG、READMEの一致を確かめ、`timeline.md`にリリース準備 0.1.0の行を足し、コミットメッセージとタグのコマンドを示して停止する
  - 依存: T4-7, W4-2, W4-3, W4-4, W4-5, W4-6
  - 版の表記は0.1.0でそろい、部品の一覧と文書内のリンクも一致。`CHANGELOG.md`の相対リンクを直した。`check`と`.tgz`・`.zip`の作成が通る
  - 実施: Sonnet・high
- [x] W4-8 【ユーザー】`v0.1.0`のタグをpushし、ドラフトに付いた2つのファイルを確かめる。About欄を設定し、リポジトリをpublicに変えてから、ドラフトを公開する
  - 依存: T4-6, W4-7

## Phase 5: 土台（core、配布物、HTMLの見本）
- [x] W5-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T5-5, T5-6
  - 実施: Sonnet・high
  - 結果: `bun run check`が終了コード0（Playwright 47件合格）
- [x] W5-2 【エージェント】`v0.1.0`の部品を取り出した写しで見本を書き出し、期待するHTMLと一致する。違うのは、`TreeNav`の末尾の`/`の見本だけ
  - 推奨: Sonnet・high以上
  - 依存: T5-4, W5-1
  - 写しは作業用のフォルダーに作り、このリポジトリのファイルと履歴には触れない
  - 実施: Sonnet・high
  - 結果: 52件のうち、違うのは`tree_nav_trailing_slash`の1件（末尾の`/`のある現在地に`is-current`と`aria-current`が付く）だけ
- [x] W5-3 【エージェント】`.tgz`を別の新しいSvelteKitプロジェクトに入れ、0.1.0のREADMEのコードを書き換えずに、型検査とビルドが通る
  - 推奨: Sonnet・high以上
  - 依存: T5-3, W5-1
  - 実施: Sonnet・high
  - 結果: 新しいプロジェクト（SvelteKit 3.7.0、Svelte 5.63.1、TypeScript 6.0.3）で、READMEのコード（Carbonの読み込みを含む）をそのまま置き、型検査とビルドが通った。間違った値は型エラーになり、`skipLibCheck: false`でも通る
- [x] W5-4 【エージェント】足した検査が、わざと入れた間違い（HTMLの違い、`aria-describedby`の指す先の違い、`<style>`、配布物の外への参照）をそれぞれ見つける
  - 推奨: Sonnet・medium以上
  - 依存: T5-5, T5-6, W5-1
  - 実施: Sonnet・high
  - 結果: 写しに間違いを入れ、4つとも失敗することを確かめた。HTMLの違い（`Frame`のクラス）は見本の比較、`aria-describedby`の指す先は見本の比較とS01a、`<style>`は`check:styles`、配布物の外への参照は`check:package`
- [x] W5-5 【ユーザー】`dev`をpushして、WindowsとUbuntuのCIが両方とも通ることを確認する
  - 依存: W5-1

## Phase 6: React
- [x] W6-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T6-4
  - 実施: Sonnet・high
- [x] W6-2 【エージェント】Reactのページが、S01のモックと構造で一致する（要素の有無と順序、対応する部品、S01aへの変化）
  - 依存: W6-1
  - 画面: S01, S01a
  - 実施: Sonnet・high
  - メモ: 並べ方だけの`div`を除き、全12節とS01aが一致。見本のページに、S01の題と明暗の切り替えボタンはない（部品の見本の検査用ページのため）
- [x] W6-3 【エージェント】`.tgz`を、React（Vite、TypeScript 6）の新しいプロジェクトに入れ、`docs/usage/react.md`の手順どおりに型検査とビルドが通る。ほかのフレームワークは入れない
  - 依存: T6-5, W6-1
  - 実施: Sonnet・high
  - メモ: TypeScript 6.0.3、Vite 8のreact-tsのひな形で確認。`.tgz`はローカルの0.1.0の版番号のもの
- [x] W6-4 【エージェント】`.tgz`を、Next.js（App Router）の新しいプロジェクトに入れ、サーバー側の部品から14種を読み込んで、型検査、ビルド、表示が通る
  - 依存: T6-5, W6-1
  - 実施: Sonnet・high
  - メモ: Next.js 16.5.3、ひな形のTypeScript 5で確認。本番と開発の両サーバーで14種が表示され、警告なし。`layout.tsx`と入力、現在地のコードは`docs/usage/react.md`の写し
- [x] W6-5 【ユーザー】モックと、`bun run preview:samples`のReactのページを並べて、幅1280pxと320px、明暗で見た目を確認する
  - 依存: W6-1
  - 画面: S01, S01a

## Phase 7: Vue
- [x] W7-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T7-4
  - 実施: Sonnet・high
- [x] W7-2 【エージェント】Vueのページが、S01のモックと構造で一致する（要素の有無と順序、対応する部品、S01aへの変化）
  - 依存: W7-1
  - 画面: S01, S01a
  - 実施: Sonnet・high
  - メモ: 並べ方だけの`div`を除き、全12節とS01aが一致。見本のページに、S01の題と明暗の切り替えボタンはない（部品の見本の検査用ページのため）
- [x] W7-3 【エージェント】`.tgz`を、Vue（Vite、TypeScript 6、`vue-tsc`）の新しいプロジェクトに入れ、`docs/usage/vue.md`の手順どおりに型検査とビルドが通る。セルの行の型が推論される。ほかのフレームワークは入れない
  - 依存: T7-5, W7-1
  - 実施: Sonnet・high
  - メモ: TypeScript 6.0.3、vue-tsc 3.4.5、Vite 8のvue-tsのひな形で確認。`.tgz`はローカルの0.1.0の版番号のもの
- [x] W7-4 【ユーザー】モックと、`bun run preview:samples`のVueのページを並べて、幅1280pxと320px、明暗で見た目を確認する
  - 依存: W7-1
  - 画面: S01, S01a

## Phase 8: Astro
- [x] W8-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T8-3
  - 実施: Sonnet・high
- [x] W8-2 【エージェント】Astroのページが、S01のモックと構造で一致する（要素の有無と順序、対応する部品）
  - 依存: W8-1
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: 並べ方だけの`div`を除き、S01の全12節が一致。違いは、`error`に`id`が必須なので入力欄に付く`id="minutes"`だけ。見本のページに、S01の題と明暗の切り替えボタンはない
- [x] W8-3 【エージェント】`.tgz`を、Astro（TypeScript 6、`@astrojs/check`）の新しいプロジェクトに入れ、`docs/usage/astro.md`の手順どおりに型検査とビルドが通る。ほかのフレームワークは入れない
  - 依存: T8-4, W8-1
  - 実施: Sonnet・high
  - メモ: `create astro`のminimalのひな形に、TypeScript 6.0.3、`@astrojs/check` 0.9.12、Astro 7.5.5で確認。文書のコード7個をそのまま置き、`astro check`は0件、ビルドは6ページで、JavaScriptのファイルはない。`.tgz`はローカルの0.1.0の版番号のもの
- [x] W8-4 【ユーザー】モックと、`bun run preview:samples`のAstroのページを並べて、幅1280pxと320px、明暗で見た目を確認する
  - 依存: W8-1
  - 画面: S01

## Phase 9: Hugo
- [x] W9-1 【エージェント】`bun run check`が通る（Hugoの両方の版を含む）
  - 推奨: Sonnet・low以上
  - 依存: T9-5
  - 実施: Sonnet・high
  - メモ: 手元はPlaywrightのChromiumがないのでEdgeで実行し、`check:*`の8項目を分けて動かした。全て通過（Playwrightは121件）
- [x] W9-2 【エージェント】Hugoのページが、S01のモックと構造で一致する（要素の有無と順序、対応する部品）
  - 依存: W9-1
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: 両方の版で、並べ方だけの`div`を除くと、S01の全12節が一致。違いは、`error`に`id`が必須なので入力欄に付く`id="minutes"`だけ。リンク先はモックが仮の`#`なので比べていない。見本のページに、S01の題と明暗の切り替えボタンはない
- [x] W9-3 【エージェント】新しいHugoのサイトの`themes/`に置き、`docs/usage/hugo.md`の手順どおりに、部品、ショートコード、CSSの結合が動く
  - 依存: T9-6, W9-1
  - 実施: Sonnet・high
  - メモ: `hugo new site`で作った空のサイトに、`dev`の92bea6cを`git clone`で`themes/`へ入れ、文書のコード11個と`md`の例をそのまま置いた（タグはまだないので、`--branch dev`）。両方の版で警告なくビルドでき、部品14種、ショートコード4種（入れ子を含む）、まとめたCSS、書体、下の階層の現在地がブラウザーで効いた。`theme = ["mytheme", "fuchizel"]`でもビルドできた。途中で文書の例の不足を直した（fix）
- [x] W9-4 【ユーザー】モックと、`bun run preview:samples`のHugoのページを並べて、幅1280pxと320px、明暗で見た目を確認する
  - 依存: W9-1
  - 画面: S01
- [x] W9-5 【ユーザー】`dev`をpushして、WindowsとUbuntuのCIが両方とも通ることを確認する
  - 依存: W9-1
- [x] W9-6 【エージェント】新しいHugoのサイトで、pushした`dev`のコミットをGitHubからモジュールとして取得し、`docs/usage/hugo.md`の手順どおりに動く
  - 依存: W9-3, W9-5
  - 中継サーバーに途中の版を残さないように、`GOPROXY=direct`で取得する
  - 実施: Sonnet・high
  - メモ: `GOPROXY=direct`、`GOSUMDB=off`、空のキャッシュで、pushした`dev`の66935c0を`hugo mod get`で取得した（`v0.1.1-0.20261231065810-66935c0e1f13`。タグはまだないので、`@v0.2.0`の代わりにコミットを指定）。両方の版で警告なくビルドでき、ブラウザーでの結果はW9-3と同じ

## Phase 10: 文書とリリース準備（0.2.0）
- [x] W10-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T10-4
  - 実施: Sonnet・high
- [x] W10-2 【エージェント】READMEと`docs/usage/`の、リンク、版、ファイル名、部品とpropsの一覧が、実物と一致する。`docs/usage/svelte.md`の手順が、新しいSvelteKitプロジェクトで通る
  - 依存: T10-1, W10-1
  - 実施: Sonnet・high
  - メモ: `sv` 1.12.1の雛形（SvelteKit 3.2系、TypeScript 6）に、手元で作った`.tgz`を入れて確かめた（リリースのURLはW10-6）。型検査とビルドが通り、開発サーバーとビルド後の両方を、Edgeの明暗で確認した。`.tgz`と`.zip`の名前はREADMEの表と一致
- [x] W10-3 【ユーザー】READMEと`docs/usage/`を使う人の立場で読み、環境を選べること、開発者向けの情報が混ざっていないこと、手順が実物と合うことを確認する
  - 依存: W10-2
- [x] W10-4 【エージェント】リリース準備を仕上げる。版の表記、CHANGELOG、READMEの一致と、`.tgz`・`.zip`の作成を確かめ、`timeline.md`にリリース準備 0.2.0の行を足し、コミットメッセージとタグのコマンドを示して停止する
  - 依存: T10-5, W10-3
  - 実施: Sonnet・high
  - メモ: `bun run check`が通る（Playwright 121件）。CSS、トークン、Illustrator用の素材、READMEの画像は`v0.1.0`から変わらず、CHANGELOGの記述と一致。`.tgz`は138ファイル、`.zip`は39ファイル
- [ ] W10-5 【ユーザー】`main`へ取り込んでpushし、CIが通ってから、`v0.2.0`のタグをpushする。ドラフトの2つのファイルを確かめ、About欄を直してから公開する
  - 依存: W10-4
  - タグをpushした時点で、Hugoモジュールとして取得できるようになる。失敗しても同じタグを付け直さない
- [x] W10-6 【エージェント】公開した`.tgz`のURLと、Hugoモジュールの`v0.2.0`を、`docs/usage/`の手順どおりに取得できる
  - 推奨: Sonnet・medium以上
  - 依存: W10-5
  - 実施: Sonnet・high
  - メモ: 公開したURLの`.tgz`を、5つの使い方の文書の手順で空のプロジェクトに入れ、手元のビルドと一致した。SvelteKitの確認用プロジェクトは、型検査、ビルド、Edgeの表示が通る。Hugoは、モジュールと`themes/`の両方を0.154.0と0.173.2で取得してビルドできた
