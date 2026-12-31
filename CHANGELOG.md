# 変更履歴

書き方は[Keep a Changelog](https://keepachangelog.com/ja/1.1.0/)に、版の番号は[セマンティックバージョニング](https://semver.org/lang/ja/)に従います。

## [0.2.0] - 2026-12-31

React、Vue、Astro、Hugoでも使えるようになりました。値、CSS、Illustrator用の素材は0.1.0のままです。Svelteの部品の名前とpropsも変わらず、何も書き換えずに上げられます。

### 追加

- React、Vue、Astro用の部品。Svelteと同じ14種で、同じ内容を渡すと同じHTMLになります。公開口は`/react`、`/vue`、`/astro`で、使わないフレームワークは入れなくて済みます。
  - React 19以降。Next.jsのサーバー側の部品からも読み込めます。
  - Vue 3.5以降。
  - Astro 7以降。ブラウザーで動くJavaScriptを出しません。
- Hugo用の部品（partial）14種と、`Frame`、`Notice`、`Figure`、`CaptionPanel`のショートコード。このリポジトリを、Hugoモジュール（GoとGitが要ります）か`themes/`として読み込めます。Hugo 0.154.0以降が必要です。
- 環境ごとの使い方の文書：[CSSだけ](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/css.md)、[Svelte](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/svelte.md)、[React](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/react.md)、[Vue](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/vue.md)、[Astro](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/astro.md)、[Hugo](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/usage/hugo.md)

### 変更

- READMEは環境の選び方と入手方法にして、使い方を上の文書へ移しました。
- [デザインの規則](https://github.com/rinontech/fuchizel/blob/v0.2.0/docs/design_rules.md)に、IBM Carbonより先にFuchizelを使うことを明記しました。Carbonは、Fuchizelにない部品を補うときだけ使います。

### 修正

- Svelteの`TreeNav`が、現在地を比べるときに末尾の`/`の違いを無視するようになりました（`Header`と同じです）。

## [0.1.0] - 2026-12-28

最初の版です。

### 追加

- ライトとダークの両方の値を持つトークン（色、文字の型、余白の段階、線の太さ）と、部品の見た目のCSS。`data-theme="dark"`で、ページ全体にも一部にも切り替えられます。
- Svelte 5の部品：`AppIcon`、`Button`、`CaptionPanel`、`CodeBlock`、`DataTable`、`Figure`、`Frame`、`Header`、`Notice`、`Outline`、`OutlineSection`、`TextInput`、`TitleBlock`、`TreeNav`
- IBM Carbonの部品にFuchizelの色を当てる`carbon_theme.css`
- Illustrator用の素材：書類とひな形を作るスクリプト、表題欄・寸法線・線の種類を付けるスクリプト、色見本（`.ase`）、図版とアイコンのSVG、使う太さの書体
- 色、文字、線、言葉の使い方をまとめた[デザインの規則](https://github.com/rinontech/fuchizel/blob/v0.1.0/docs/design_rules.md)

[0.2.0]: https://github.com/rinontech/fuchizel/releases/tag/v0.2.0
[0.1.0]: https://github.com/rinontech/fuchizel/releases/tag/v0.1.0
