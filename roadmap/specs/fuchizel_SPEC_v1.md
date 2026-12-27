# fuchizel スペックシート

> **既存の実装がある**：このリポジトリには、claude.aiで作った動く実装がすでに入っている。作り直さず、この文書とのずれだけを直す。今あるものと直すことは「11. 既存の実装との差分」にまとめた。imple・tasks・walkは、完成済みの部分を作る項目を設けず、差分と検証を対象にする。

## 1. 目的と想定用途

- RinonTECHのサイト、アプリ、文書、告知画像の見た目をそろえるデザインシステム「Fuchizel（フチゼル）」。値、CSS、部品、Illustrator用の素材を1つのリポジトリで管理する
- おもな使い手は自分。いちばん使うSvelte（SvelteKit）から始め、ほかのフレームワークへ広げられるようにする
- 公開し、ほかの人も使えるようにする。`RinonTECH`の名前、ロゴ、キャラクターは含めない

## 2. 機能要件

### 値とCSS

- 色、文字、余白、線の値を、`tokens.json`の1か所で直せる
- `tokens.json`から、CSSとIllustrator用の素材を、コマンド1つずつで作り直せる
- CSSだけを読み込み、フレームワークなしで部品の見た目を使える
- `data-theme`で、ページ全体や一部の範囲の明暗を切り替えられる（S01）
- 実在のCarbonの部品に、`carbon_theme.css`でFuchizelの色を当てられる。`data-theme`を付けた範囲でも、明暗がそろう（0.1.0で、実際のCarbonの部品で確かめる）

### Svelteの部品（S01、S01a）

- 次の部品を`@rinontech/fuchizel/svelte`から読み込める：`Frame`、`TitleBlock`、`Outline`と`OutlineSection`、`Button`、`TextInput`、`Header`、`TreeNav`、`DataTable`、`Notice`、`CodeBlock`、`Figure`、`AppIcon`、`CaptionPanel`
- `Button`は、`href`を渡すとリンクになる
- `TextInput`は、`error`を渡すと直し方を表示して入力欄と結び付け、直すと消える（S01a）
- `Header`は、同じページと、その下の階層にいるときを区別して現在地を示せる
- `Outline`は、入れ子の深さから見出しの番号と字下げを決められる。4段目はエラーにする
- `DataTable`は、列の定義と行の配列から表を作り、セルの中身を差し替えられる
- `Figure`と`AppIcon`の線は、`fz-joint`でつなぎ目を円で埋められる

### 見本ページ（S01、S01a）

- すべての部品を1ページで見比べられる
- 明暗と、日本語・疑似ロケールを切り替えられる。疑似ロケールは開発時だけ出す

### Illustrator用の素材

- 色、文字スタイル、線の見本、図版のシンボルをまとめた書類を作れる
- バナー、スライド、A4文書、キャプションパネル、アプリアイコンのひな形を、明暗を選んで作れる
- 選んだ物に、表題欄、寸法線、線の種類を付けられる
- 色見本（`.ase`）と図版のSVGを、スクリプトを使わずに読み込める
- 書体が足りないときは、別の書体で描いたうえで、足りない名前を知らせる

## 3. 非機能要件

- **アクセシビリティ**：文字と背景はWCAG AA（4.5:1）、枠とフォーカスは3:1以上を、明暗とも満たす。すべての操作をキーボードでできる。`border-subtle`は、字下げの案内線にだけ使う装飾で、階層は太さと字下げでも伝わるため、3:1の対象にしない。`dimension-line`は、`background`と`layer-01`・`layer-02`の上だけで使う（図版の色面の上の線は`figure-line`）
- **幅**：320pxから崩れない。表とコードは、その中だけを横に送る
- **国際化**：モード1。初版は日本語のみ、原文は日本語。部品は文言を持たず、すべてpropsかスロットで受け取る。辞書を持つのは見本ページだけにする
- **独立性**：CSSは外部の書体やCDNを読み込まない。書体は使う側が用意する
- **生成物の一致**：`tokens.css`、`.ase`、SVG、スクリプト用データは、元データから作り直したものとバイト単位で一致する。改行の設定（autocrlf）の影響を受けない
- **既知の制限**：Illustratorは和文と半角英数の間に空きを入れるため、コードの文字は「文字組み」を「なし」にする。グラフィックスタイルはスクリプトから作れない。README（Illustrator）に書く

## 4. 技術スタック

既定（ofuchi_rin.md、tech_defaults）のアプリの構成ではなく、部品の配布に合わせて選んだ。下の版は、261227時点のnpmの最新版（Playwrightとaxeを含む）。

| 層 | 採用 | 理由 |
|---|---|---|
| 部品 | Svelte 5（開発は5.63.0。使う側は5.40以上） | いちばん使う構成。`createContext`が5.40以降のため |
| 見本ページ | SvelteKit 3.7.0＋`adapter-static` 4.0.2、Vite 8.4.6 | 部品を実際に使う環境と同じ。設定は`vite.config.ts`に書く |
| 配布物の作成 | `@sveltejs/package` 4.0.1、`publint` 0.3.25 | 型つきの部品を作る標準の道具 |
| 言語 | TypeScript 7.1.2、`svelte-check` 4.8.2 | `.svelte`の型検査に`@sveltejs/ts-content-mapper`を使う |
| 検査 | Playwright 1.66.1、`@axe-core/playwright` 4.14.1 | 表示崩れとアクセシビリティを実物で確かめる |
| パッケージ管理 | Bun。Node.js 24.22以上も要る（261227時点では、手元のBun 1.4.5だけでも検査が通る。CIには入れる） | 既定はBun。`svelte-package` 4がNode.js 24.22以上を求めるため併用する |
| Carbonの確認（開発時だけ） | `carbon-components-svelte` 0.114.15、`@carbon/web-components` 2.70.0 | 前者はSvelteで使うCarbon、後者は`cds--`の世代の確認用。配布物には含めない |
| Illustrator | ExtendScript（ES3、UTF-8 BOM付き） | Illustrator 31.0.1で動作を確認済み |
| i18n | 見本ページだけの、型つきのTypeScriptの辞書と小さな関数 | 1ページ、1言語の開発用の画面なので、ライブラリは入れない |

- **lint**：`typescript-eslint` 8.77.0はTypeScript 6.1未満だけに対応し、TypeScript 7では使えない。初版は`svelte-check --fail-on-warnings`と、色の直書きを探すスクリプトで代える（9節）
- ライブラリの版はパッケージ管理の範囲で固定し、使う側に求めるのはSvelteだけにする

## 5. アーキテクチャ概要

依存は、値 → CSS → 部品の一方向だけにする。

- **値（`src/css/tokens.json`）**：色、書体、文字の型、余白の段階、線の太さの元
- **CSS（`src/css/`）**：見た目の正本。`fz-`のクラスと決まったHTMLの形を定める。色と線の太さは必ずトークンを参照する。部品に固有の内側の寸法だけは、ここに直接書いてよい。フレームワークを知らない
- **部品（`src/svelte/`）**：クラスとHTML、属性、状態だけを受け持つ薄い包み。独自の`<style>`と色や寸法の直書きを持たない。別のフレームワークは`src/`の下に並べて足し、CSSには手を入れない
- **見本ページ（`src/routes/`）**：部品を使う側の1つ。配布物に含めない
- **図版の元データ（`design/figures.json`）**：SVGとIllustratorのシンボルの元
- **生成（`scripts/`）**：元データから各形式を作る。`--check`で差を検出する
- **Illustrator（`design/illustrator/`）**：共通処理（`lib/fuchizel_core.jsxinc`）と、目的ごとの短いスクリプト

## 6. デザインシステム

このリポジトリ自体がデザインシステムなので、独自実装とする。既存の候補では、製図風の枠と表題欄、太さと字下げの階層、角丸なしの形を表せないため。余白の段階と部品の作りはIBM Carbonを参考にし、コードは含まない。

同梱するデザインアセット：

- `fuchizel_mock_S01.html`：画面構成と、部品の見た目・状態の正本
- `fuchizel_tokens.css`：値の正本
- `fuchizel_brand.md`：方向性

**値の正本の扱い**：`specs/`の`tokens.css`を確定した値とする。実装での元は`src/css/tokens.json`で、そこから作った`src/css/tokens.css`が`specs/`の最新版と一致することをcheckコマンドで確かめる。

### 画面ID一覧

| 画面ID | 画面名 |
|---|---|
| S01 | 部品の見本 |
| S01a | TextInputのエラーを直したあと |

### 原則

- 基準幅は1280pxと320px。部品の規則は`docs/design_rules.md`に従う
- アプリアイコンは作らない。Apple環境は対象にしない

### コンポーネント方針

すべて独自に作る。日付選択のような複雑な部品は作らず、使う側がCarbonの部品に`carbon_theme.css`を当てて使う。

### 確定事項（変更禁止）

- 独自実装とすること、値、S01の構成と状態
- 部品の名前とprops、`fz-`のクラス名、パッケージの公開口（`/svelte`、`/css/*`）

### 委任事項

- 部品の内部の書き方、見本ページの辞書のキー、検査の構成、CIの書き方
- モックは参照用。上部の帯は見本ページの切り替えボタンに置き換えてよい

## 7. 配布・公開方法

- バージョニングはSemVer。初回は`0.1.0`。値、CSS、部品、Illustrator用の素材で同じ版を使う
- `v*`タグのpushで検査を通し、GitHub Releasesのドラフトに次の2つを付ける
  - `rinontech-fuchizel-{版}.tgz`：npm形式のパッケージ
  - `fuchizel_illustrator_{版}.zip`：Illustrator用の素材、ライセンス、使う太さの書体（Outfit、IBM Plex Sans JP、JetBrains Mono）と各書体のOFLの文面
- 書体のファイルはリポジトリに入れず、版を固定して配布物を作るときに取得する
- ライセンスはApache License 2.0。`NOTICE`に、RinonTECHの名前、ロゴ、キャラクターが対象外であることを書く

## 8. スコープ外（0.1.0）

- Astro、Vue、Hugo用の包みと、Web Components（メニュー、ダイアログ、タブ）
- Slide、BannerのSvelteの部品（画像として書き出すものなので、Illustratorのひな形で扱う）
- 英語と中国語の見本ページ
- Figma用のデータ
- npmへの公開（実際のプロジェクトで1つ使い、propsの名前が落ち着いてから決める）
- 見本ページの公開。Fuchizelの紹介を含めたランディングページは、別プロジェクト・別リポジトリで作り、Cloudflare Pagesで公開する

## 9. 未決定項目

次の3つは0.1.0の計画に影響しないため、後回しにする。

- **npmへの公開**：`@rinontech`のorgが取れるかは未確認
- **lint**：`typescript-eslint`がTypeScript 7に対応するまで待つ
- **ランディングページ**：別プロジェクトの企画で決める

261227のプロジェクト・スタートで決めたこと：

- **公開範囲**：非公開で始め、`Fuchizel`の商標の調査を済ませて、0.1.0のリリースのときに公開する
- **見本ページ**：このリポジトリでは公開しない（8節）
- **`carbon_theme.css`**：0.1.0で、実際のCarbonの部品を使って確かめる

## 10. リポジトリと識別子

- 表示名：Fuchizel（日本語の文で最初に出すときは「フチゼル」を添える）
- プロジェクト名：`fuchizel`
- リポジトリ：https://github.com/rinontech/fuchizel （RinonTECH名義）
- 公開範囲：private。0.1.0のリリースのときにpublicへ変える（変更はユーザーが行う）
- パッケージ名：`@rinontech/fuchizel`
- アプリではないため、`com.rinontech.*`の識別子は使わない

## 11. 既存の実装との差分

### すでにあり、確認済みのもの

- 値、CSS、部品13種、見本ページ、生成スクリプト2本、Illustratorのスクリプト5本、`LICENSE`、`NOTICE`、`docs/design_rules.md`
- 型検査、`publint`、明暗×幅320・1280pxの表示とaxeの検査、別のSvelteKitプロジェクトでの読み込みとビルド
- Illustrator 31.0.1（Windows）で、全スクリプトの動作と3書体での描画

### 直すこと

| 対象 | 今 | あるべき形 |
|---|---|---|
| `components.css` | 幅320pxで長い語が`CaptionPanel`と`Outline`からはみ出す | `.fz-outline`の中で語を折り返す（S01） |
| `components.css` | 狭い画面で`Figure`の表題欄が図に重なる | 480px以下では、表題欄を図の下に並べる（S01） |
| 見本ページの文言 | 直書き | 辞書から引き、疑似ロケールに切り替えられる |
| checkコマンド | 生成物の照合と型検査だけ | 配布物の作成、`publint`、Playwright、`specs/`との値の照合、色と文言の直書きの検査、コントラストの計算を含める |
| 生成物の改行 | 設定なし。Windowsのautocrlfで照合が失敗しうる | `.gitattributes`でLFに固定し、`.ase`はバイナリとする |
| `package.json` | `packageManager`がない。`node`で直接動かす。`package`が`rm`や`cp`に頼る | Bunの版を固定し、WindowsのPowerShellでも同じコマンドで動く |
| CI | `check.yml`のみ | `sonar_spectra`と同じ形の`ci.yml`と`release.yml`。OSはWindowsとUbuntu。checkコマンドが読む`roadmap/specs/`の変更では、CIを省かない |
| 文書 | 開発者向けの説明がREADMEにある | READMEは使う人向けにし、開発の説明は`CONTRIBUTING.md`へ移す。`CHANGELOG.md`を足す |
| `carbon_theme.css` | 変数名の照合だけ。`data-theme`をページの一部に付けると、Carbonの色が切り替わらない | 実際のCarbonの部品で、明暗とコントラストを確かめて直す |
| `docs/design_rules.md` | `Header`の現在地の説明が、実装の`page`と`true`の区別と合わない。`dimension-line`を使える面が書かれていない | 実装と3節に合わせる |
| 計画の記録 | なし | `roadmap/`を作り、`brand.md`を`docs/brand/`へ写す |
