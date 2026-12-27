# fuchizel 0.1.0 実装計画

対象は、スペックシート（`roadmap/specs/`の`fuchizel_SPEC_v1.md`）の11節「直すこと」だけ。値、部品、Illustratorのスクリプトは完成済みで、作り直さない。作業中に部品のpropsやクラス名、値を変える必要が見つかったら、仕様変更として扱う。

## 1. 全体の構成

依存の向き（値 → CSS → 部品 → 見本ページ）は変えない。今回足すものは、その外側に置く。

```
.gitattributes            改行の固定
.github/workflows/        ci.yml（check.ymlを置き換える）、release.yml
docs/brand/               brand.mdの写し
docs/images/              README用のスクリーンショット
design/illustrator/fonts.json   配布に入れる書体の取得元とハッシュ
scripts/
  build_tokens.ts         既存
  build_illustrator.ts    既存
  build_package.ts        dist/ を作る（rm、cpの代わり）
  build_illustrator_zip.ts  書体を取得し、Illustrator用のzipを作る
  check_specs.ts          specs/ の最新版との照合
  check_styles.ts         色の直書きの検出
  check_contrast.ts       コントラストの計算
  check_messages.ts       辞書の未使用キーと、文言の直書きの検出
src/routes/
  +page.svelte            辞書から文言を引く
  messages/ja.ts          原文の辞書
  i18n.ts                 引く関数、疑似ロケール、ロケールの判定
tests/
  catalog.spec.ts         既存。検査を足す
  carbon/                 Carbonの確認用の小さなページ（配布物にも見本ページにも含めない）
  carbon.spec.ts
```

## 2. コマンド

`package.json`の`scripts`は、WindowsのPowerShellでも、macOS・Linuxのシェルでも、同じ名前で動かす。ファイルの操作はシェルの命令を使わず、`node:fs`で書いたスクリプトに移す。スクリプトは`bun`で動かす。

| コマンド | すること |
|---|---|
| `check` | 下の`check:*`を順に実行する。CIもこれだけを呼ぶ |
| `check:generated` | `tokens.css`とIllustrator用の素材が、元データから作り直したものと一致する（既存） |
| `check:specs` | `src/css/tokens.css`と`docs/brand/fuchizel_brand.md`が、`roadmap/specs/`の最新版と一致する |
| `check:styles` | 色の直書きがない |
| `check:contrast` | スペックシート3節の基準を、明暗とも満たす |
| `check:messages` | 未使用のキーと、文言の直書きがない |
| `check:types` | `svelte-check --fail-on-warnings` |
| `check:package` | `dist/`を作り、`publint --strict`を通す |
| `check:test` | Playwright（S01の表示、axe、疑似ロケール、Carbon） |

- 失敗したときは、ファイル名と行、または組み合わせと比率だけを出す
- `check:specs`は、`fuchizel_tokens_v{n}.css`のうちnが最大のものを選ぶ。1つもなければ失敗にする
- `packageManager`は`bun@1.4.5`（手元の版）にする

## 3. 検査の対象と除外

- **色の直書き**：`src/css/`（`tokens.css`と`tokens.json`を除く）、`src/svelte/`、`src/routes/`で、16進の色、`rgb()`・`hsl()`などの関数、色の名前を探す。`transparent`と`currentColor`は許す。部品に固有の内側の寸法は、スペックシート5節のとおり対象にしない
- **コントラスト**：組み合わせの表をスクリプトに持つ。文字は4.5:1、枠・フォーカス・`dimension-line`は3:1。`border-subtle`は対象にしない。フォーカスの輪は、CSSで実際に接する面（`outline-offset`の外側の背景、または現在地の`selected`）と比べる
- **文言の直書き**：`src/routes/`のマークアップと属性、`src/svelte/`のマークアップで、日本語の文字列を探す。コメント、開発者向けの例外（`OutlineSection`の4段目）、見本のコード（`CodeBlock`に渡す中身）、`Header`などの部品名は除く。「FrameとTitleBlock」のように日本語が混ざる見出しは、辞書に入れる

## 4. CSSの修正

モック（S01）の`components.css`との差は2つだけで、同じ指定を加える。

- `.fz-outline`に`overflow-wrap: anywhere`
- 幅480px以下で、`.fz-figure`の直下の`.fz-title-block`を`position: static`にし、図の下に幅いっぱいで並べる

## 5. 見本ページの国際化

- 辞書はモックの58キーから始める。キーは`catalog.*`（ページ自体の文言）と`sample.*`（見本のデータ）
- `t(key, values)`は、キーと、`{minutes}`のような置き換えの名前を型で確かめる。文は連結しない
- ロケールは`ja`だけ。判定、保持（`localStorage`）、`ja`へのフォールバックの経路を1か所に置き、`<html lang>`へ反映する
- 疑似ロケールは`ja-x-pseudo`。文字列を約35%伸ばして`［］`で囲む。`import.meta.env.DEV`のときだけ切り替えボタンと一緒に組み込み、ビルドした見本ページには残さない
- 書体は`--font-sans`を参照しているので、言語が増えたら`:lang()`で上書きする。今回は足さない
- 入力欄の初期値はロケールに合わせて変える。利用者が書き換えたあとは上書きしない

## 6. Carbonの確認

`carbon_theme.css`は、CarbonのCSS変数をFuchizelの値に差し替える。261227に、次のことを確かめた。

- 使っている33個の変数は、`@carbon/styles` 1.122.0と`carbon-components-svelte` 0.114.15の両方にある
- `carbon-components-svelte`のクラスの接頭辞は`bx--`で、`carbon_theme.css`の`.cds--*`は当たらない。`css/white.css`のように変数を`:root`に置くCSSでは、`:root`の指定が効く。`css/all.css`は`:root[theme=…]`を使い、こちらのほうが優先度が高い
- `:root`で`--cds-background: var(--background)`と書くと、値は`:root`で確定する。`data-theme="dark"`をページの一部に付けても、その中のCarbonの色は変わらない。`[data-theme]`もセレクターに入れる必要がある

確かめる部品は、Fuchizelにないもの（`DatePicker`、`Modal`、`Dropdown`）と、並べて使うもの（`Button`、`TextInput`、`DataTable`）にする。`@carbon/web-components`は、`cds--`の世代の確認として`Button`と`DatePicker`だけを置く。

- 自動検査：明暗、ページの一部だけのダーク、axe、背景・文字・主なボタンの計算後の色がFuchizelの値と一致すること
- 自動検査が通ったあとに、Carbonの既定の青が残る場所を洗い出し、変数で直せるものは直す。変数では直せないものは、`design_rules.md`に制限として書く
- 開発用の依存にだけ足す。使う側に求めるものは増やさない

## 7. CIとリリース

- `ci.yml`：pushとプルリクエストで、`windows-latest`と`ubuntu-latest`の両方で`bun run check`を実行する。Windowsは改行とPowerShellの確認、Ubuntuは配布物を作る環境の確認を兼ねる
- 文書だけの変更では省くが、`roadmap/specs/`と`docs/brand/`の変更では省かない（`check:specs`が読むため）。そのため、`**/*.md`と`docs/**`をまとめて除外せず、パスを個別に並べる
- `release.yml`：`v*`タグで、タグと`package.json`の版の一致を確かめ、`bun run check`を通し、tgzとzipを付けたドラフトを1つ作る。公開はユーザーが行う
- `ci.yml`はコマンドの名前を変えるPhase 1で入れ替える（`check.yml`が動かなくなるため）。`release.yml`は、配布物がそろうPhase 4で作る

## 8. Illustrator用のzip

- 書体は、リポジトリに入れず、作るときに版を固定したURLから1ファイルずつ取得する
  - Outfit（400、500、600、700）：`Outfitio/Outfit-Fonts`のコミット`902773808eb372f70fb34e8946dd1ffe604efc79`の`fonts/ttf/`（リリースがないため）
  - IBM Plex Sans JP（400、500、600、700）：`IBM/plex`のタグ`@ibm/plex-sans-jp@3.0.0`。配布のzipは約317MBあるので、個別のファイルを取る
  - JetBrains Mono（400）：`JetBrains/JetBrainsMono`のタグ`v2.304`
- 取得元、ファイル名、SHA-256を`design/illustrator/fonts.json`に書き、合わなければ失敗にする。各書体のOFLの文面も同じように扱う
- zipの中は`design/illustrator/`の並びを保ち、`fonts/`、`LICENSE`、`NOTICE`を加える。`fonts.json`は入れない
- zipの作り方は、着手するときに、Bun 1.4.5の機能と公式の説明を確かめて決める。足りなければ、小さなライブラリを開発用に1つ足す

## 9. 文書

- `README.md`：使う人向け。入れ方、部品の一覧、明暗の切り替え、Carbonとの組み合わせ、Illustrator用の素材、スクリーンショット
- `CONTRIBUTING.md`：受け付け方針、環境、コマンド、構成（今のREADMEの「仕組み」と「開発」）、リリースの手順
- `CHANGELOG.md`：Keep a Changelog形式。0.1.0から始める

## 10. 危ないところ

- Playwrightのブラウザーは手元に入っていない。`bunx playwright install chromium`を使うか、`PLAYWRIGHT_CHANNEL=msedge`を指定する（後者で、既存の6件が通ることを261227に確かめた）
- 公開範囲を変えるまで、Releasesは組織の外から見えない。READMEの入手方法は、公開した後の状態で書く
- 履歴を含めて公開されるので、公開の前に、名前や個人の情報が入っていないかを確かめる
