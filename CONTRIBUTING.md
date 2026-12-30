# Fuchizelの開発

不具合の報告はIssueで受け付けます。プルリクエストは、事前にIssueで相談してください。

## 環境

- [Bun](https://bun.com/) 1.5.0（`package.json`の`packageManager`で固定しています）
- Node.js 24.22以上（`svelte-package` 4が求めます）

WindowsのPowerShellでも、macOS・Linuxのシェルでも、同じコマンドで動きます。改行は`.gitattributes`でLFに固定しているので、Gitの`core.autocrlf`の設定は影響しません。

```sh
bun install
bun run dev           # 見本ページ
bun run dev:carbon    # Carbonの部品と並べて確かめるページ（/ と /web_components.html）
bun run preview:samples    # HTMLの見本のページ（ビルドして、http://localhost:4176 で配る）
```

表示の検査にはPlaywrightのブラウザーを使います。初めて実行する前に入れてください。

```sh
bunx playwright install chromium
```

手元のMicrosoft Edgeで代えるときは、環境変数`PLAYWRIGHT_CHANNEL`に`msedge`を指定します（PowerShellでは`$env:PLAYWRIGHT_CHANNEL = 'msedge'`）。

## コマンド

変更したら、`bun run check`が通ることを確かめてください。CIも、WindowsとUbuntuでこのコマンドだけを実行します。下の`check:*`は個別にも実行できます。

| コマンド | すること |
|---|---|
| `bun run check` | 下の検査を順に実行する |
| `bun run check:generated` | `tokens.css`とIllustrator用の素材が、元データから作り直したものと一致する |
| `bun run check:specs` | `src/css/tokens.css`と`docs/brand/fuchizel_brand.md`が、`roadmap/specs/`の最新版と一致する |
| `bun run check:styles` | 色の直書きがない。部品の中に`<style>`がない |
| `bun run check:contrast` | 文字は4.5:1、枠・フォーカス・寸法線は3:1以上を、明暗とも満たす |
| `bun run check:messages` | 見本ページの辞書に、使っていないキーがない。文言の直書きがない |
| `bun run check:types` | 型の検査。`src/core/`（`tsc`）と、フレームワークごと（Svelteは`svelte-check`。警告も失敗にする）に分ける |
| `bun run check:package` | `dist/`を作り、`publint --strict`を通す。公開口のファイルがあり、JSONと配布物の外への参照が残っていない |
| `bun run check:test` | 明暗、画面幅、アクセシビリティ、疑似ロケール、Carbonの部品に当てた色、HTMLの見本との比較、キーボードの検査（Playwright） |
| `bun run tokens` | `tokens.json`から`tokens.css`を作る |
| `bun run illustrator` | 元データからIllustrator用の素材を作る |
| `bun run package:illustrator` | 書体を取得して、Illustrator用のzipを作る |
| `bun pm pack` | `.tgz`にまとめる（先に`bun run package`） |

## 仕組み

- 見た目の正本は`src/css`です。Svelteの部品は`fz-`のクラスとHTMLを出すだけで、独自の見た目を持ちません。別のフレームワークへ広げるときも、CSSには手を入れず、`src/`の下に包みを足します。
- 型、現在地の判定、階層の規則、記号、開発者向けのエラー文は`src/core/`にまとめ、部品から参照します。検査と配布の対象は`scripts/frameworks.ts`の一覧で決まります。
- 部品が出すHTMLは、`tests/samples/expected/`と一致させます。これは公開済みの0.1.0の出力から作った基準です（例外は、`TreeNav`の末尾の`/`の扱いを直した`tree_nav_trailing_slash`だけ）。検査を通すために`--update-snapshots`で書き換えないでください。
- 色と線の太さは、必ずトークンを参照します。色を直接書くと`check:styles`が失敗します。
- 部品は文言を持たず、propsかスロットで受け取ります。
- 値を変えるときは`src/css/tokens.json`を直し、`bun run tokens`でCSSを、`bun run illustrator`でIllustrator用の素材を作り直します。値は確定事項なので、`roadmap/specs/`のトークンの版も合わせて改めます。
- `design/illustrator/`の`lib/fuchizel_data.jsxinc`、`swatches/`、`svg/`は、`src/css/tokens.json`と`design/figures.json`からの生成物です。直接直さず、`bun run illustrator`で作り直します。
- 規則は[`docs/design_rules.md`](docs/design_rules.md)にあります。

## 見本ページの辞書

辞書を持つのは見本ページだけです。原文は日本語で、`src/routes/messages/ja.ts`が文言の正本です。

- 文言を足すときは、辞書にキーを足して`t('キー')`で引きます。キーは階層をピリオドで区切り、各階層はスネークケースにします。`catalog.*`はページ自体の文言、`sample.*`は見本のデータです。
- 変わる部分は`{name}`の形で書き、`t('キー', { name: 値 })`で渡します。文字列を連結して文を作りません。存在しないキーや、置き換えの名前の誤りは、型の検査が見つけます。
- 開発のときだけ使う文言は`ja_development`に置き、`import.meta.env.DEV`で囲んだ所だけで引きます。
- `bun run dev`で出るボタンで疑似ロケールに切り替えると、直書きの取りこぼしと、長い文言での崩れを確かめられます。
- 言語を足すのは仕様変更です。足すときは、`src/routes/i18n.ts`の`translations`と`locales`に加えます。

## Carbonの確認

`src/css/carbon_theme.css`は、`tests/carbon/`のページで、実物のCarbonの部品に当てて確かめます。`bun run dev:carbon`で開くと、`/`が`carbon-components-svelte`（`bx--`の世代）、`/web_components.html`が`@carbon/web-components`（`cds--`の世代）です。

- 自動検査は`tests/carbon.spec.ts`です。明暗、ページの一部だけのダーク、axe、部品の色を確かめます。
- Carbonの版を上げるときは、`package.json`の版を固定して直し、`bun run check`を通してから、ページを目で確かめます。確かめた版と残る制限は、[`docs/design_rules.md`](docs/design_rules.md)の「IBM Carbonと一緒に使う」を合わせて直します。

## Illustrator用のzip

`bun run package:illustrator`で、`fuchizel_illustrator_{版}.zip`をリポジトリの直下に作ります。中身は`design/illustrator/`（`fonts.json`を除く）、`LICENSE`、`NOTICE`と、`fonts/`の書体と各OFLの文面です。

書体はリポジトリに入れず、`design/illustrator/fonts.json`に書いた版の固定されたURLから取得し、SHA-256が合わなければ失敗します。書体の版を変えるときは、`url`と`sha256`を一緒に直し、Illustratorでスクリプトを実行して、書体の不足が出ないことを確かめてください。

## リリース

1. `package.json`の`version`を上げ、`CHANGELOG.md`に`## [版] - 日付`の節を足します（この節がリリースの説明文になります）。
2. READMEの説明、ファイル名の版、スクリーンショット（`docs/images/`。見本ページの上部を明暗で撮ります）が、今回の内容と合うことを確かめます。
3. `bun run check`と`bun run package:illustrator`が通ることを確かめ、`roadmap/timeline.md`にリリース準備の行を足してコミットします。
4. タグを作ってpushします。

   ```sh
   git tag v0.1.0
   git push origin v0.1.0
   ```

5. `.github/workflows/release.yml`が、タグと版の一致と`bun run check`を確かめ、`.tgz`と`.zip`を付けたドラフトを作ります。
6. GitHub Releasesで2つのファイルを確かめてから、ドラフトを公開します。

## 構成

| 場所 | 中身 |
|---|---|
| `src/css/` | 値（`tokens.json`、`tokens.css`）と、部品の見た目 |
| `src/core/` | フレームワークに依存しない型、判定、値 |
| `src/svelte/` | Svelteの部品 |
| `src/routes/` | 見本ページ。配布物には含めない |
| `design/` | 図版の元データと、Illustrator用の素材。npmのパッケージには含めない |
| `scripts/` | 生成と検査のスクリプト |
| `.github/workflows/` | `ci.yml`（検査）、`release.yml`（ドラフトリリース） |
| `tests/` | Playwrightの検査。`tests/carbon/`は、`src/css/carbon_theme.css`をCarbonの部品で確かめるページ。`tests/samples/`は、HTMLの見本と検査用のページ |
| `docs/brand/` | ブランド方針（`roadmap/specs/`の写し） |
| `docs/images/` | READMEのスクリーンショット |
| `roadmap/` | 仕様と計画の記録。`specs/`が仕様の最新版 |
