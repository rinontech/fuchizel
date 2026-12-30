# fuchizel 0.2.0 実装計画

対象は、スペックシート（`roadmap/specs/`の`fuchizel_SPEC_v2.md`）のうち0.2.0の分（React、Vue、Astro、Hugo）。0.3.0のFigma用プラグインは、0.2.0の公開後に別に計画する。値、CSS、クラス名、S01を変える必要が見つかったら、仕様変更として扱う。

## 1. 全体の構成

依存の向き（値 → CSS → 部品）は変えない。部品の側に`src/core/`を足し、5つのフレームワークは`src/core/`だけを共有する。フレームワークどうしは参照しない。

```
go.mod、hugo.toml         Hugoモジュールの入口と割り当て（直下に置く）
src/core/                 フレームワークに依存しない型、判定、値
src/svelte/               既存。core を参照する形に直す
src/react/  src/vue/  src/astro/
src/hugo/partials/  src/hugo/shortcodes/
scripts/
  frameworks.ts           検査と配布の対象の一覧（1か所だけ）
  build_package.ts        dist/ をまとめて作る
  hugo.ts                 版を固定したHugoを取得して動かす
tests/samples/
  samples.ts              見本の入力（1組だけ）
  expected/               見本ごとの期待するHTML（1組だけ）
  normalize.ts            比べる前にそろえる処理
  svelte/ react/ vue/ astro/ hugo/   検査用のページ
docs/usage/               使い方（環境ごと）
```

**一覧は後から足す**：`scripts/frameworks.ts`は、Phase 5ではSvelteだけを持つ。React以降は、それぞれのPhaseで1つずつ加える。検査と配布はこの一覧に従うので、まだないフレームワークを前提にした処理は書かない。

## 2. src/core/ のインターフェース

| ファイル | 持つもの |
|---|---|
| `types.ts` | `FigureColor`、`NavItem`、`TreeItem`、`CodePart`、`CodeTokenKind`、`Column`、`NoticeKind` |
| `current_page.ts` | `current_state(href, current)`：`Header`用。`page`／`true`／なし。`is_same_page(href, current)`：`TreeNav`用。どちらも末尾の`/`を無視する |
| `core.json` | `Notice`の記号、コードの色分けのクラス、開発者向けのエラー文 |
| `outline.ts` | 階層の規則：深さ（1〜3）と`firstHeading`から、見出しの番号とクラスを返す。4段目はエラーにする |

- Svelteの`index.ts`が公開する名前と型は、0.1.0と同じにする（`NoticeKind`は、中身を`core`に移して同じ名前で公開し直す）
- `TreeNav`が`true`（下の階層にいる）を出さないのは0.1.0と同じ。変わるのは末尾の`/`の扱いだけ
- Hugoは`core.json`を`assets/fuchizel/core.json`に割り当て、`resources.Get`と`transform.Unmarshal`で読む。`data`の読み方は版によって変わるので使わない
- 開発者向けのエラー文を`core.json`に集めると、部品のファイルには、コメントを除いて日本語が1つもない状態になる。文言の直書きの検査を、フレームワークごとの構文解析なしで書ける

## 3. 配布物（dist/）

```
dist/css/      写し
dist/core/     .js と .d.ts
dist/svelte/   0.1.0と同じ公開口（src/index.js、types/index.d.ts）
dist/react/  dist/vue/  dist/astro/
```

- **Svelte**：`svelte-package`は入力のフォルダーしか処理しないので、`../core/`への参照が`dist/`で切れる。配布物の中で正しい場所を指すように直し、`package.json`の`./svelte`の公開口は変えない
- **JSON**：JSONの読み込み方は使う側の環境で差があるので、配布物のJavaScriptには残さず、値に変えて入れる
- **React**：1ファイルずつ変換し、まとめない（`'use client'`をファイルごとに保つため）。付けるのは、コンテキストを使う`Outline`と`OutlineSection`だけ。`useId`はサーバー側でも使えるので、`TextInput`には付けない
- **Vue**：`.vue`をJavaScriptに変換し、型定義を出す。部品の中で使う型は、別のファイルから公開する（企画の試作で、そうしないと出力に失敗すると分かっている）
- **Astro**：`.astro`のまま入れる
- **Hugo**：`dist/`には入れない。リポジトリそのものがモジュールになる
- `react`、`vue`、`astro`は、`svelte`と同じく任意の`peerDependencies`にする（19以上、3.5以上、7以上）

## 4. 部品の作り方

propsの名前、省いたときの値、属性を渡せる範囲は、Svelteの部品を正本にする。スペックシート2節の「違う所」の表だけが例外。

| | 属性を渡す先 | 状態、深さ |
|---|---|---|
| React | 一番外側の要素。`TextInput`は`<input>`、`className`だけ外側 | コンテキスト、`useId` |
| Vue | 同上。`TextInput`、`DataTable`、`CodeBlock`、`Figure`、`AppIcon`は、自動の引き渡しを止めて範囲をそろえる | `provide`／`inject`、`useId` |
| Astro | 同上。`TextInput`の`class`だけ外側 | `level`、`firstHeading`、`id` |
| Hugo | 同上。`attrs`の辞書 | 同上 |

- **`TextInput`**：説明文のIDは`{id}-error`の形にする。AstroとHugoで`error`があって`id`がなければ、エラーにする
- **`OutlineSection`**：AstroとHugoで`level`が1〜3でなければ、エラーにする。Hugoは`errorf`でビルドを止める
- **`CaptionPanel`**：中の階層は1（題）と2（原題）で、AstroとHugoでは部品の中で`level`を渡す
- **Hugoの名前**：ファイルはスネークケース（`title_block.html`）、引数はほかと同じ名前（`titleBlock`）。中身は`with partial`で囲み、部品の側は`templates.Inner`で受ける。囲みの中では外で決めた変数が見えないので、`docs/usage/hugo.md`に書く
- **Hugoのショートコード**：`fuchizel/frame`のように階層を付け、Hugoに最初からある`figure`と重ならないようにする。`titleBlock`と`details`は`|`で区切り、前後の空白を除く

## 5. HTMLの見本と検査用のページ

**見本**：`samples.ts`に、部品ごとの入力（props、中身）を1組だけ書く。S01の中身に、境目の場合（末尾の`/`、`href`のある`Button`、`subtitle`のない`CaptionPanel`、`selected`のない表、`error`の有無、`firstHeading`の違いなど）を足す。文言はS01の辞書（`src/routes/messages/ja.ts`の`sample.*`）を使い、写しを作らない。Hugoには、同じ入力をJSONに書き出して渡す。

**期待するHTML**：公開済みの0.1.0のSvelteの部品の出力から作り、Gitで管理する。これが「変えていない」ことの基準になる。0.1.0と違ってよいのは、`TreeNav`の末尾の`/`の見本だけ。

**比べ方**：ビルドしたページをPlaywrightで開き、見本ごとのDOMを取り出して比べる。属性の順番、要素の間の空白、フレームワークが付ける印（Vueの`data-v-*`、Svelteのコメントなど）、自動で作るIDの値をそろえてから比べる。IDは値を消さず、「説明文のIDを`aria-describedby`が指している」関係を残す。

**ページ**：フレームワークごとに、S01と同じ並びのページと、境目の見本のページを作る。ReactとVueは、サーバーで書き出したHTMLを読み込んでから動かし、食い違いの警告も失敗にする。ビルドは並べて行い、`/react/`、`/vue/`のように下の階層に置いて、1つのサーバー（4176番）で配る。下の階層に置いたサイトの確認も兼ねる。

**検査すること**（一覧にあるフレームワークすべて）

- 期待するHTMLと一致する
- 明暗、幅320pxと1280pxで、崩れとaxeの違反がない
- キーボードだけで、リンク、ボタン、入力、横に送る表とコードへ移れる
- React、Vue：入力を直すとエラーが消える（S01a）
- Astro：書き出したものに`<script>`とJavaScriptのファイルがない
- Hugo：0.154.0と0.173.2で、警告なく同じ結果になる。`themes/`とモジュールの両方で読み込める。間違った使い方でビルドが止まる

`bun run preview:samples`で、同じページを手元で開ける（モックとの目視に使う）。

## 6. checkコマンド

名前と順番は変えず、対象を広げる。

| コマンド | 変えること |
|---|---|
| `check:styles` | 新しいフォルダーを対象に加える。部品の中の`<style>`も禁止する |
| `check:messages` | `src/svelte`以外の部品は、コメントを除いて日本語があれば失敗にする |
| `check:types` | フレームワークごとに設定を分ける（JSXと、`.vue`・`.astro`の読み方が混ざらないように） |
| `check:package` | 公開口のファイルがあること、`'use client'`が決めたファイルだけにあること、JSONと配布物の外への参照が残っていないことを足す |
| `check:test` | 上の5節の検査を足す |

- 型検査の道具のうち、`@vue/content-mapper`と`@astrojs/ts-content-mapper`は安定版ではない。版を固定し、配布物に含めない。Vueで壊れたら、描画関数（`.ts`）で書く方法に切り替える
- `check`にかかる時間が延びるので、ビルドと型検査は並べて実行する。失敗した部分だけを表示する

## 7. Hugoの用意

- `scripts/hugo.ts`が、GitHub Releasesから0.154.0と0.173.2を取得し、書いてあるSHA-256と合うことを確かめ、`node_modules/`の中の置き場に入れて使う。2回目からは取得しない。手元に入っているHugoは使わない
- Windowsは`.zip`、Linuxは`.tar.gz`、macOSは`.pkg`（展開だけして、インストールはしない）
- CIも同じスクリプトを使うので、`ci.yml`と`release.yml`にHugoを入れる手順は足さない
- モジュールとしての読み込みは、ふだんはローカルのフォルダーへの差し替えで検査する（Goは要らないことを261230に確かめた）。GitHubから実際に取得する確認は、walkで行う（Goが要る）

## 8. 文書

- `docs/usage/`：`css.md`（読み込み、書体、明暗、Carbon）、`svelte.md`、`react.md`、`vue.md`、`astro.md`、`hugo.md`。`.tgz`を入れるURLは、公開後の形で書く。4つのフレームワークの分は、それぞれのPhaseで書き、書いた手順どおりに使えることを同じPhaseで確かめる
- `README.md`：環境の選び方と入手方法だけにし、Svelteの使い方と部品の表は`docs/usage/`へ移す
- `CONTRIBUTING.md`、`docs/design_rules.md`：Svelteを前提にした説明を、5つのフレームワークに合わせる。見本の足し方、フレームワークの足し方、タグの扱いを書く

## 9. 危ないところ

- **Bunの版**：`packageManager`を1.5.0に上げる。`bun.lock`の形と`svelte-package`の動きが変わらないかを、ほかの変更の前に確かめる
- **ReactとNext.js**：まだ誰も試していない。Next.js（16.5.3）はリポジトリの依存に入れず、`.tgz`を別の新しいプロジェクトに入れて確かめる
- **Windowsでの検査**：HugoとAstroの検査は、企画ではLinuxだけで試した。パスの区切りと、ファイルの監視の残りに気をつける
- **タグ**：Hugoモジュールは、`v0.2.0`をpushした時点で取得できるようになり、差し替えられない。`main`のCIが通ってからタグを付ける。CIが失敗しても同じタグを付け直さず、版を上げる
- **先のこと**：Goのモジュールの決まりで、2.0.0以降はモジュール名に`/v2`が要る。今は何もしない
