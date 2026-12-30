# fuchizel スペックシート

> **改訂版**：`fuchizel_SPEC_v1.md`（0.1.0、公開済み）をもとに、使える環境を広げる。
>
> - **0.2.0**：React、Vue、Astro、Hugo用の部品を足す
> - **0.3.0**：Figma用のプラグインを足す
> - 値、CSS、Svelteの部品、Illustrator用の素材、S01の画面は変えない。デザインアセット3つの中身もv1と同じ
>
> 動く実装がすでにある。作り直さず、「11. 既存の実装との差分」を対象にする。

## 1. 名称、目的と想定用途

- 名称：フチゼル（日本語）／Fuchizel（英語）／Fuchizel（中国語。漢字の名前は9節）
- RinonTECHのサイト、アプリ、文書、告知画像の見た目をそろえるデザインシステム。値、CSS、部品、デザインツール用の素材を1つのリポジトリで管理する
- 今回の目的は、作るものに合わせてフレームワークを選んでも、同じ見た目と同じ使い方になること。おもな使い手は自分で、公開してほかの人も使えるようにする
- 想定：デスクトップアプリ（React、Vue、Svelte）、サイト（Astro、Hugo、SvelteKit、Next.js）、画面案や告知画像（Figma、Illustrator）
- `RinonTECH`の名前、ロゴ、キャラクターは含めない

## 2. 機能要件

### 変えないもの（0.1.0のまま）

値とCSS、`@rinontech/fuchizel/svelte`の部品、Carbonの色の差し替え、見本ページ（S01、S01a）、Illustrator用の素材。0.1.0を使っている側は、何も書き換えずに0.2.0へ上げられる。

例外は1つだけ：Svelteの`TreeNav`も、現在地を比べるときに末尾の`/`の違いを無視するように直す（`Header`は0.1.0から無視している）。今選択中になる項目の結果は変わらない。

### 4つのフレームワークに共通（0.2.0、S01、S01a）

- Svelteと同じ14種の部品を使える：`Frame`、`TitleBlock`、`Outline`、`OutlineSection`、`Button`、`TextInput`、`Header`、`TreeNav`、`DataTable`、`Notice`、`CodeBlock`、`Figure`、`AppIcon`、`CaptionPanel`
- 部品とpropsの名前はSvelteとそろえる。違いは、下の表と、各フレームワークの習慣（Reactの`className`など）だけにする
- 同じ内容を渡すと、どのフレームワークでも同じHTML（要素、`fz-`のクラス、`aria-*`、文言）になる
- 使わないフレームワークを入れなくても、使うものだけで動く
- HTMLの属性を渡せる範囲は、Svelteの0.1.0と同じにする。`DataTable`、`CodeBlock`、`Figure`は`class`だけ、`AppIcon`は`class`も含めて受け取らない。残りの10種は、どの属性も渡せる
- `Header`と`TreeNav`の現在地は、末尾の`/`の違いを無視して比べる
- `OutlineSection`の4段目はエラーにする。Hugoではビルドを止める

| 違う所 | React | Vue | Astro | Hugo |
|---|---|---|---|---|
| 読み込み | `/react` | `/vue` | `/astro` | `partial "fuchizel/frame.html"` |
| 中身 | `children` | 既定のスロット | 既定のスロット | `with partial`で囲む |
| `TextInput`の値 | `value`＋`onChange`、または`defaultValue` | `v-model` | `value`（静的） | `value`（静的） |
| 階層の深さ | 入れ子から決まる | 入れ子から決まる | `level`で渡す | `level`で渡す |
| セルの差し替え | `cell={(row, column) => …}` | `#cell="{ row, column }"` | 既定のスロットに関数を1つ | 整えた値を行に入れて渡す |
| `DataTable`の行の鍵と値 | `rowKey`、`Column.value`に関数を渡す | 同左 | 同左 | `rowKey`に項目の名前（文字列）を渡す。`Column.value`は使えず、整えた値を行に入れる |
| 現在地 | パスを`current`に渡す | 同左 | `Astro.url.pathname` | `.RelPermalink` |

- AstroとHugoには、親から子へ深さを伝える仕組みがない。`OutlineSection`に`level`（1〜3）を必ず渡し、見出しの番号を変えるときは`firstHeading`も渡す
- AstroとHugoの`TextInput`は、`error`を渡すときに`id`を必須にする（説明文と結び付けるIDを自動で作れないため）。入力に応じてエラーを消す動き（S01a）は使う側で書く

### React

- `ref`は14種すべてで受け取り、一番外側の要素を指す（`TextInput`は`<input>`）。HTMLの属性は、共通の範囲でそのまま渡せる
- Next.jsのApp Routerで、サーバー側の部品からも読み込める。`'use client'`は、状態やコンテキストを使う部品だけに付ける

### Vue

- 属性、イベント、`class`を、共通の範囲で、対象の要素へそのまま渡せる。`TextInput`では、`class`以外を`<input>`に渡す
- `DataTable`のセルで、行の型が推論される

### Astro

- ブラウザーで動くJavaScriptを1つも出さない

### Hugo

- このリポジトリをHugoモジュールとして読み込める。`themes/`に置いても使える
- 部品（partial）に加え、記事のMarkdownから`Frame`、`Notice`、`Figure`、`CaptionPanel`をショートコードで使える
- CSSを`assets/fuchizel/`から取り出し、Hugoの機能で結合や圧縮ができる
- 属性は`attrs`に辞書で渡せる（共通の範囲）
- ショートコードの`titleBlock`と`details`は、`|`で区切った文字列で渡す（例：`titleBlock="決め方の手引き|4 / 18"`）。ショートコードの引数には並びを渡せないため

### Figma用のプラグイン（0.3.0）

コマンドは次の4つ。どれも、開いているファイルだけを変える。

- **ライブラリを作る**：色・余白・線の変数、文字スタイル、部品、図版を、開いているファイルに作る。もう一度動かすと、同じ名前のものを更新し、増やさない。使う側が足したものには触れない
- **ひな形を作る**：バナー、スライド、A4文書、キャプションパネル、アプリアイコンを、明暗を選んで作る。寸法と文字の大きさはIllustrator用のひな形と同じにする
- **表題欄を付ける**：選んだ枠の角に表題欄を付ける
- **書体を分ける**：選んだ文字を、半角英数はOutfit、和文はIBM Plex Sans JPに分ける

ライブラリの中身：

- **変数**：色は役割の名前で作り、ライトとダークの2つのモードを持たせる。段階の色（`green-30`など）は参照元として置き、選択欄に出さない
- **部品**：上の14種から`Outline`系を除き、Auto Layoutで組む。状態と種類（`primary`、エラー、選択中、`Notice`の4種など）はバリアントにする。`Outline`は文字スタイルと字下げの見本で示す
- **図版**：`design/figures.json`から作る

環境の違いへの対応：

- モードを増やせないプラン（Starter）では、始めにライトかダークを選ばせ、選んだ1つの値だけで作る。理由を画面に出す
- 書体が足りないときは、足りない名前を知らせ、何も作らずに止まる

## 3. 非機能要件

- **見た目の一元化**：見た目は`src/css/`だけで決める。各フレームワークの部品は、独自の`<style>`、色や寸法の直書きを持たない
- **アクセシビリティ**：文字と背景はWCAG AA（4.5:1）、枠とフォーカスは3:1以上を、明暗とも満たす。すべての操作をキーボードでできる。5つのフレームワークすべてで検査する
- **幅**：320pxから崩れない。表とコードは、その中だけを横に送る
- **国際化**：モード1。初版と同じく日本語のみ、原文は日本語。部品は文言を持たず、すべてpropsか中身で受け取る。Figmaのプラグインの画面の文言は、辞書に置く
- **型**：React、Vue、Astroの部品は型定義を付ける。TypeScript 6と7のどちらの使う側でも読める
- **独立性**：CSSは外部の書体やCDNを読み込まない。プラグインは通信しない（`networkAccess`は`none`）
- **生成物の一致**：Figma用のデータも、`tokens.json`と`figures.json`から作り直したものと一致する
- **利用者に伝える制限**（READMEに書く）
  - Hugoモジュールとして使うには、GoとGitが要る
  - Figmaのプラグインの読み込みには、デスクトップアプリが要る
  - Figmaで部品の文言を書き換えると、和文と英数の書体の分け方が崩れることがある。「書体を分ける」で直す

## 4. 技術スタック

版は261230時点のnpmとGitHubの最新版。Svelte、SvelteKit、Vite、Playwright、Bunなど、0.1.0から使うものは今の版を引き継ぐ（Bunだけは、手元の版に合わせて1.4.5から1.5.0へ上げる）。

| 層 | 採用 | 使う側の条件 | 理由 |
|---|---|---|---|
| React | React 19.3.1、`@types/react` 19.3.4 | 19以上 | `ref`を普通のpropsとして受け取れる |
| Vue | Vue 3.5.48、`@vitejs/plugin-vue` 6.1.2 | 3.5以上 | サーバーとブラウザーで一致するIDを作る`useId`が3.5からのため |
| Vueの型 | `@vue/content-mapper` 4.0.0-alpha.20（開発時だけ） | なし | 安定版の`vue-tsc` 3.4.5はTypeScript 7で動かない |
| Astro | Astro 7.5.5 | 7以上 | 確かめるのは7系だけにする |
| Astroの型 | `@astrojs/ts-content-mapper` 0.2.1（開発時だけ） | なし | `@astrojs/check` 0.9.12はTypeScript 6まで |
| Hugo | Hugo 0.173.2 | 0.154.0以上（検査は両方の版で行う） | 中身を囲む書き方（partial decorator）が0.154.0からのため |
| Figma | `@figma/plugin-typings` 1.143.0、TypeScript | デスクトップアプリ | 素のプラグインAPIで足りる。画面用のフレームワークは入れない |
| 言語、検査 | TypeScript 7.1.2、Playwright、axe、`publint` | | 0.1.0と同じ |
| i18n | 型つきのTypeScriptの辞書 | | 0.1.0の見本ページと同じ方式 |

- **型検査の道具**：VueとAstroの2つはまだ安定版ではない。版を固定し、配布物には含めない。更新で壊れたら、Vueは描画関数（`.ts`）で書く方法に切り替えられる
- **Figmaをプラグインにする理由**：変数だけならJSONの読み込みでも渡せるが、部品、文字スタイル、ひな形は渡せない。変数を外から書き込むREST APIはEnterpriseプランだけ。プラグインなら`tokens.json`から何度でも作り直せる

## 5. アーキテクチャ概要

依存は、値 → CSS → 部品の一方向のまま。フレームワークどうしは参照しない。

- **共通の決まり（`src/core/`、新設）**：フレームワークに依存しない型、現在地の判定、`Notice`の記号、コードの色分けの種類。記号などの値はJSONに置き、Hugoからも同じファイルを読む。値やHTMLの知識を、フレームワークごとに書き写さない
- **部品（`src/svelte/`、`src/react/`、`src/vue/`、`src/astro/`、`src/hugo/`）**：クラスとHTML、属性、状態だけを受け持つ薄い包み
- **HTMLの見本（`tests/`の中）**：部品ごとの入力と、期待するHTMLを1組だけ持つ。5つのフレームワークを同じ見本と比べる。属性の順番、空白、フレームワークが付ける印、自動で作るIDの値は、そろえてから比べる
- **Hugoモジュール**：`go.mod`と`hugo.toml`をリポジトリの直下に置き、`src/css`、`src/hugo`と、`src/core/`のJSONを割り当てる。CSSと値を複製しない。`src/hugo`の下に`go.mod`を置くと`src/css`が届かないので、直下に置く
- **Figma（`design/figma/`）**：データの生成、変数と部品を作る処理、コマンドの入口を分ける。`scripts/`の生成が`tokens.json`と`figures.json`を変換する

## 6. デザインシステム

独自実装（Fuchizel 0.1.0）を引き継ぐ。このリポジトリ自体がデザインシステムで、既存の候補では、製図風の枠と表題欄、太さと字下げの階層を表せないため。

同梱するデザインアセット（3つとも、v1から変更なし）：

- `fuchizel_mock_S01.html`：画面構成と、部品の見た目・状態の正本
- `fuchizel_tokens.css`：値の正本
- `fuchizel_brand.md`：方向性

### 画面ID一覧

| 画面ID | 画面名 | 今回の扱い |
|---|---|---|
| S01 | 部品の見本 | 変更なし。各フレームワークとFigmaの部品も、この見た目に合わせる |
| S01a | TextInputのエラーを直したあと | 同上 |

- 見本ページはSvelteの1つだけにする。ほかのフレームワークは、検査用の小さなページで確かめる
- プラグインの画面は、コマンドと明暗を選ぶだけの小さな窓なので、モックを作らない。色と部品はFuchizelに合わせる

### 原則とコンポーネント方針

- 基準幅は1280pxと320px。規則は`docs/design_rules.md`に従う
- すべて独自に作る。日付選択のような複雑な部品は作らず、Carbonの部品に`carbon_theme.css`を当てる
- アプリアイコンは作らない。Apple環境向けの`.icon`も作らない

### 確定事項（変更禁止）

- 値、S01の構成と状態、`fz-`のクラス名とHTMLの形
- 0.1.0のSvelteの部品の名前とprops
- パッケージは1つ（`@rinontech/fuchizel`）で、公開口は`/svelte`、`/react`、`/vue`、`/astro`、`/css/*`
- 2節の「違う所」の表
- Hugoのモジュール名`github.com/rinontech/fuchizel`と、部品の置き場所`fuchizel/`
- Figmaの変数と文字スタイルの名前を、トークンの名前とそろえること

### 委任事項

- 部品の内部の書き方、ファイルの分け方、ビルドの道具、検査の構成
- 検査でHugoを用意する方法（WindowsとUbuntuの両方で、版を固定する）
- プラグインの窓の配置、ライブラリのページの並べ方、文言の言い回しと辞書のキー

## 7. 配布・公開方法

- バージョニングはSemVer。すべての環境で同じ版を使う。0.2.0と0.3.0は別のリリースにする
- `v*`タグのpushで検査を通し、GitHub Releasesのドラフトに次を付ける

| ファイル | 中身 |
|---|---|
| `rinontech-fuchizel-{版}.tgz` | CSSと、Svelte、React、Vue、Astroの部品 |
| `fuchizel_illustrator_{版}.zip` | 今と同じ |
| `fuchizel_figma_{版}.zip`（0.3.0から） | `manifest.json`、ビルド済みのコード、説明、`LICENSE`、`NOTICE` |

- Hugoは、同じ`v*`タグをモジュールの版としてそのまま使う。追加のファイルは要らない。タグをpushした時点で、ドラフトの公開を待たずに取得でき、同じ版の中身は差し替えられない。`main`のCIが通ってからタグを付け、pushしたタグは動かさず、直すときは版を上げる
- npmには公開しない。`.tgz`はReleasesのURLを指定して入れる。その手順を`docs/usage/`に書く
- フレームワークの依存は、すべて任意の`peerDependencies`にする
- READMEは入手方法と選び方だけにし、使い方は環境ごとに`docs/usage/`へ分ける
- ライセンスはApache License 2.0。アプリではないので、コード署名と公証の対象外

## 8. スコープ外

- Web Components、Solid、Angularなど、ほかのフレームワーク
- 新しい部品（メニュー、ダイアログ、タブ）と、`Slide`、`Banner`のWebの部品
- 英語と中国語の見本ページ。中国語の書体の切り替え
- コードの自動の色分け（Shiki、Chromaとの対応）
- Figmaの寸法線と線の種類のコマンド、Figma Communityへの公開、`.fig`ファイルの配布、Figmaからコードへの書き戻し
- フレームワークごとの見本ページの公開
- npmへの公開
- `carbon_theme.css`を`@carbon/react`などで確かめること

## 9. 未決定項目

どれも0.2.0の着手を妨げない。

- **npmへ公開する時期**：0.2.0ではしない（決定済み）。4つの環境の部品を実際のプロジェクトで使い、propsの名前が落ち着いてから決める
- **中国語の名称**：`Fuchizel`のままにするか、漢字の名前を付けるか。中国語の見本ページを作るときに決める
- **lint**：`typescript-eslint`がTypeScript 7に対応するまで待つ
- **Figma Communityへの公開**：0.3.0を自分で使ってから決める

## 10. リポジトリと識別子

- リポジトリ：https://github.com/rinontech/fuchizel （RinonTECH名義、public）
- パッケージ名：`@rinontech/fuchizel`。Hugoモジュール名：`github.com/rinontech/fuchizel`
- アプリではないため、`com.rinontech.*`の識別子は使わない。プラグインのIDは、Communityに公開するまで仮の値にする

## 11. 既存の実装との差分

### 直すこと

| 対象 | 今（0.1.0） | あるべき形 |
|---|---|---|
| `src/svelte/` | 型、現在地の判定、記号を自分で持つ | `src/core/`へ移して参照する。公開する名前と型は変えない。`TreeNav`の現在地は、末尾の`/`の違いを無視する |
| `scripts/build_package.ts` | `svelte-package`が`src/svelte`だけを処理する | 4つのフレームワークと`src/core/`をまとめて`dist/`に作る |
| `package.json` | 公開口は`/svelte`と`/css/*` | `/react`、`/vue`、`/astro`と、任意の依存を足す |
| `check`コマンド | Svelteだけが対象 | 型、文言と色の直書き、HTMLの見本との比較、表示、axeを、5つのフレームワークに広げる |
| `ci.yml`、`release.yml` | Hugoがない | Hugoを用意する。0.3.0でFigma用のzipを足す |
| `README.md` | Svelteの使い方を含む | 環境の選び方だけにし、使い方を`docs/usage/`へ移す |
| `CONTRIBUTING.md`、`docs/design_rules.md` | Svelteを前提にした説明 | 5つのフレームワークとFigmaに合わせる |

**注意**：`svelte-package`は入力のフォルダーだけを処理する。`src/svelte`から`../core/`を参照すると、`dist/`で参照先がなくなる（試して確認済み）。配布物の中で正しい場所を指すようにする。

### 企画の段階で試したこと

小さな試作で確かめた。Linuxだけで、14種すべてを作ったわけではない。

- **Vue**：`.vue`の型検査と型定義の出力がTypeScript 7.1.2で通る。出力した型を、TypeScript 6と`vue-tsc` 3.4.5の側で正しく読め、行の型も推論される。部品の中で使う型は、別のファイルから公開しないと出力に失敗する
- **Astro**：`.astro`のまま1つのパッケージに入れ、React、Vue、Svelteを入れない環境でビルドできる。セルを差し替える関数は、既定のスロットに1つだけ書くと動き、名前付きスロットに書くとエラーになる。関数の引数の型は推論されない
- **Hugo**：直下の`hugo.toml`の割り当てで、部品、ショートコード、CSSを、モジュールと`themes/`の両方で読み込める。0.154.0と0.173.2で同じ結果になる。GitHubの`v0.1.0`タグも、モジュールとして取得できる

### まだ試していないこと

- ReactとNext.jsのApp Router
- Figmaのプラグイン全体。とくに、Starterプランでの動きと、書体を分けた文字を部品にしたときの振る舞い
- WindowsでのHugoとAstroの検査
