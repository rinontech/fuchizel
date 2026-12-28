# Fuchizelの開発

不具合の報告はIssueで受け付けます。プルリクエストは、事前にIssueで相談してください。

## 環境

- [Bun](https://bun.com/) 1.4.5（`package.json`の`packageManager`で固定しています）
- Node.js 24.22以上（`svelte-package` 4が求めます）

WindowsのPowerShellでも、macOS・Linuxのシェルでも、同じコマンドで動きます。改行は`.gitattributes`でLFに固定しているので、Gitの`core.autocrlf`の設定は影響しません。

```sh
bun install
bun run dev           # 見本ページ
bun run dev:carbon    # Carbonの部品と並べて確かめるページ（/ と /web_components.html）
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
| `bun run check:styles` | 色の直書きがない |
| `bun run check:contrast` | 文字は4.5:1、枠・フォーカス・寸法線は3:1以上を、明暗とも満たす |
| `bun run check:messages` | 見本ページの辞書に、使っていないキーがない。文言の直書きがない |
| `bun run check:types` | 型の検査（`svelte-check`。警告も失敗にする） |
| `bun run check:package` | `dist/`を作り、`publint --strict`を通す |
| `bun run check:test` | 明暗、画面幅、アクセシビリティ、疑似ロケール、Carbonの部品に当てた色の検査（Playwright） |
| `bun run tokens` | `tokens.json`から`tokens.css`を作る |
| `bun run illustrator` | 元データからIllustrator用の素材を作る |
| `bun pm pack` | `.tgz`にまとめる（先に`bun run package`） |

## 仕組み

- 見た目の正本は`src/css`です。Svelteの部品は`fz-`のクラスとHTMLを出すだけで、独自の見た目を持ちません。別のフレームワークへ広げるときも、CSSには手を入れず、`src/`の下に包みを足します。
- 色と線の太さは、必ずトークンを参照します。色を直接書くと`check:styles`が失敗します。
- 部品は文言を持たず、propsかスロットで受け取ります。見本ページの文言は`src/routes/messages/ja.ts`に置き、`t()`で引きます。`bun run dev`のときだけ出るボタンで疑似ロケールに切り替えると、直書きの取りこぼしと、長い文言での崩れを確かめられます。
- 値を変えるときは`src/css/tokens.json`を直し、`bun run tokens`でCSSを、`bun run illustrator`でIllustrator用の素材を作り直します。値は確定事項なので、`roadmap/specs/`のトークンの版も合わせて改めます。
- 規則は[`docs/design_rules.md`](docs/design_rules.md)にあります。

## 構成

| 場所 | 中身 |
|---|---|
| `src/css/` | 値（`tokens.json`、`tokens.css`）と、部品の見た目 |
| `src/svelte/` | Svelteの部品 |
| `src/routes/` | 見本ページ。配布物には含めない |
| `design/` | 図版の元データと、Illustrator用の素材。npmのパッケージには含めない |
| `scripts/` | 生成と検査のスクリプト |
| `tests/` | Playwrightの検査。`tests/carbon/`は、`src/css/carbon_theme.css`をCarbonの部品で確かめるページ |
| `docs/brand/` | ブランド方針（`roadmap/specs/`の写し） |
| `roadmap/` | 仕様と計画の記録。`specs/`が仕様の最新版 |
