# CSSだけでFuchizelを使う

Fuchizelの見た目は、CSSだけで決まっています。部品を使えない環境でも、`fz-`で始まるクラスを付けたHTMLを書けば、同じ見た目になります。部品を使う場合も、CSSの読み込み、書体、明暗の扱いは、この文書のとおりです（Hugoは[Hugoの使い方](hugo.md#cssと書体)を見てください）。

- [入れ方](#入れ方)
- [読み込み](#読み込み)
- [書体](#書体)
- [明暗の切り替え](#明暗の切り替え)
- [クラスを付けて書く](#クラスを付けて書く)
- [IBM Carbonと一緒に使う](#ibm-carbonと一緒に使う)

## 入れ方

npmには公開していません。GitHub Releasesの`.tgz`を入れます。

```sh
bun add https://github.com/rinontech/fuchizel/releases/download/v0.2.0/rinontech-fuchizel-0.2.0.tgz
```

npmを使うときは、`bun add`を`npm install`に読み替えます。

## 読み込み

| ファイル | 中身 |
|---|---|
| `index.css` | トークンと、部品の見た目（`tokens.css`と`components.css`を読み込みます） |
| `base.css` | ページ全体の背景と文字。既存のサイトへ部品だけ入れるときは要りません |
| `carbon_theme.css` | IBM Carbonの部品の色の差し替え。[Carbonと一緒に使う](#ibm-carbonと一緒に使う)ときだけ読み込みます |

ViteなどのCSSを読み込める道具では、アプリの入口で一度だけ読み込みます。

```js
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/base.css';
```

道具を使わないHTMLでは、`node_modules/@rinontech/fuchizel/dist/css/`のファイルを配る場所に写して、`<head>`で読み込みます。`index.css`は同じフォルダの`tokens.css`と`components.css`を読むので、一緒に写してください。

```html
<link rel="stylesheet" href="css/index.css">
<link rel="stylesheet" href="css/base.css">
```

## 書体

半角英数はOutfit、和文はIBM Plex Sans JP、コードはJetBrains Monoです。パッケージには含めていないので、使う側で用意します。

```sh
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

```js
import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
```

## 明暗の切り替え

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。OSの設定には自動で従いません。従わせるときは、`<head>`に次の1行を足します。

```html
<script>document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';</script>
```

## クラスを付けて書く

部品が出すHTMLは、次のような形です。

```html
<nav class="fz-header" aria-label="サイトの案内">
	<strong>ひととき</strong>
	<a href="/works" class="is-current" aria-current="page">作品</a>
	<a href="/notes">記事</a>
</nav>

<div class="fz-frame is-padded">
	<label class="fz-field">
		いま何をしているか
		<input class="fz-input" type="text">
	</label>
	<button type="button" class="fz-button is-primary">保存する</button>
	<div class="fz-title-block"><span>決め方の手引き</span><span>4 / 18</span></div>
</div>

<div class="fz-notice is-warning" role="status">
	<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 11v17M24 32v4" fill="none" stroke="currentColor" stroke-width="3" /></svg>
	<div><strong>下書きが古くなっています</strong><br>別の端末で新しい版が保存されています。</div>
</div>
```

- クラスの一覧は、パッケージの`dist/css/components.css`にあります。
- 色、余白、線の太さは、`var(--text-primary)`、`var(--spacing-05)`、`var(--line-frame)`のようなCSS変数で使えます。値を直接書くと、明暗の切り替えに追随しません。
- 見出しと本文の文字の型は、`heading-01`、`heading-02`、`heading-03`、`body`、`label`のクラスです。
- 使い方の決まりは[デザインの規則](../design_rules.md)にあります。

## IBM Carbonと一緒に使う

Fuchizelにある部品はFuchizelのものを使い、`Dropdown`や`DatePicker`、`Modal`など、Fuchizelにない部品だけをCarbonで補います。

Carbon、Fuchizel、色の差し替えの順に読み込みます。`carbon-components-svelte`では、必ず`css/all.css`を使います。

```js
import 'carbon-components-svelte/css/all.css';
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/carbon_theme.css';
```

`@carbon/web-components`は、部品が自分のCSSを持つので、1行目は要りません。確かめた部品と版、色が変わらずに残る所は、[デザインの規則](../design_rules.md#ibm-carbonと一緒に使う)にあります。
