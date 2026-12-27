# Fuchizel

Fuchizel（フチゼル）は、面と境界線を、のみで切り出したようにくっきり見せるデザインシステムです。トークン、CSS、Svelteの部品を1つのパッケージで配ります。

## 使い方

まだnpmには公開していません。リリースの`.tgz`を入れて使います。

```sh
bun add ./rinontech-fuchizel-0.1.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

一番外側の`+layout.svelte`でCSSと書体を読み込みます。`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。

```svelte
<script lang="ts">
	import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
	import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
	import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
	import '@rinontech/fuchizel/css/index.css';
	import '@rinontech/fuchizel/css/base.css';

	let { children } = $props();
</script>

{@render children()}
```

```svelte
<script lang="ts">
	import { page } from '$app/state';
	import { Button, Frame, Header } from '@rinontech/fuchizel/svelte';
</script>

<Header
	brand="ひととき"
	items={[{ label: '作品', href: '/works' }, { label: '記事', href: '/notes' }]}
	current={page.url.pathname}
/>
<Frame padded titleBlock={['決め方の手引き', '4 / 18']}>
	<Button primary onclick={() => console.log('保存')}>保存する</Button>
</Frame>
```

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。

## 部品

| 部品 | 用途 | 主なprops |
|---|---|---|
| `Frame` | 枠のある面 | `titleBlock` `padded` `shadow` |
| `TitleBlock` | 表題欄だけを置く | `items` `full` |
| `Outline` `OutlineSection` | 字下げで階層を示す文章。入れ子にすると段が決まる | `firstHeading` / `title` |
| `Button` | 操作。`href`を渡すとリンクになる | `primary` `href` |
| `TextInput` | 1行の入力 | `label` `bind:value` `error` |
| `Header` | 上端の案内 | `brand` `items` `current` |
| `TreeNav` | 階層のあるメニュー | `items` `current` |
| `DataTable` | 記録の表 | `label` `columns` `rows` `rowKey` `selected` `cell` |
| `Notice` | 結果や注意 | `kind` `title` |
| `CodeBlock` | コード | `code` `label` |
| `Figure` | 製図風の図版 | `label` `width` `height` `titleBlock` |
| `AppIcon` | アプリや作品の種類 | `label` `color` `size` `bleed` |
| `CaptionPanel` | 作品の説明の札 | `title` `subtitle` `details` |

HTMLの属性は、`DataTable`、`CodeBlock`、`Figure`、`AppIcon`を除き、そのまま渡せます。文言は部品の中に持たないので、翻訳は使う側で行います。

`Figure`と`AppIcon`の中の線は、`fz-stroke`や`fz-icon-line`などのクラスで描きます。時計の針の軸のように線の端どうしが角度をつけてつながる所は、1本のパスで描いて`fz-joint`を足すと、線幅と同じ径の円で埋まります。

色、文字、線、言葉の使い方は[`docs/design_rules.md`](docs/design_rules.md)にあります。

## 仕組み

- 見た目の正本は`src/css`です。Svelteの部品は`fz-`のクラスとHTMLを出すだけで、独自の見た目を持ちません。別のフレームワークへ広げるときも、CSSには手を入れず、`src/`の下に包みを足します。
- 値を変えるときは`src/css/tokens.json`を直し、`bun run tokens`でCSSを、`bun run illustrator`でIllustrator用の素材を作り直します。
- Illustrator用の素材と使い方は[`design/illustrator`](design/illustrator/README.md)にあります。npmのパッケージには含めません。

## 開発

Node.js 24.22以上とBunが要ります。

```sh
bun install
bun run dev      # 見本ページ
bun run check    # 生成物のずれと型の検査
bun run test     # 明暗、画面幅、アクセシビリティの検査
bun run package  # dist/ に配布物を作る
bun pm pack      # .tgz にまとめる
```

`bun run test`を初めて使うときは、先に`bunx playwright install chromium`を実行します。

## ライセンス

[Apache License 2.0](LICENSE)。`RinonTECH`の名前、ロゴ、キャラクターは対象外です。余白の段階と部品の作りは[IBM Carbon](https://github.com/carbon-design-system/carbon)を参考にしました。Carbonのコードは含みません。
