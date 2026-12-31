# SvelteでFuchizelを使う

`@rinontech/fuchizel/svelte`は、Svelteの部品14種です。見た目は`@rinontech/fuchizel/css`のCSSが持ち、部品は`fz-`のクラスを付けたHTMLを出します。Svelte 5.40以降が必要です。

- [入れ方](#入れ方)
- [読み込み](#読み込み)
- [部品](#部品)
- [属性とクラス](#属性とクラス)
- [入力の値（`TextInput`）](#入力の値textinput)
- [セルの差し替え（`DataTable`）](#セルの差し替えdatatable)
- [図とアイコンの中身（`Figure`、`AppIcon`）](#図とアイコンの中身figureappicon)

## 入れ方

npmには公開していません。GitHub Releasesの`.tgz`を入れます。

```sh
bun add https://github.com/rinontech/fuchizel/releases/download/v0.2.0/rinontech-fuchizel-0.2.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

npmを使うときは、`bun add`を`npm install`に読み替えます。書体は`.tgz`に含めていないので、2行目で別に入れます。

## 読み込み

CSSと書体は、一番外側のレイアウトで読み込みます。次は、SvelteKitの`src/routes/+layout.svelte`の例です。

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

`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。SvelteKitのひな形の`+layout.svelte`にあるファビコンの指定（`favicon`の読み込みと`<svelte:head>`）は、残してください。

部品は、`/svelte`から読み込みます。次は`src/routes/+page.svelte`の例です。

```svelte
<script lang="ts">
	import { page } from '$app/state';
	import { Button, Frame, Header } from '@rinontech/fuchizel/svelte';

	const items = [
		{ label: '作品', href: '/works' },
		{ label: '記事', href: '/notes' }
	];
</script>

<Header brand="ひととき" {items} current={page.url.pathname} />
<Frame padded titleBlock={['決め方の手引き', '4 / 18']}>
	<Button primary onclick={() => console.log('保存')}>保存する</Button>
</Frame>
```

SvelteKitを使わないときは、`current`に`window.location.pathname`などのパスを渡します。

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。OSの設定に従わせる方法（SvelteKitでは`src/app.html`の`<head>`に足します）と、Carbonと一緒に使う方法は、[CSSの使い方](css.md#明暗の切り替え)にあります。

## 部品

React、Vue、Astro、Hugoの部品も、名前と主なpropsは同じです。違うところは、それぞれの使い方に書いています。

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
| `CaptionPanel` | 作品の説明の札 | `title` `subtitle` `details` `firstHeading` |

文言は部品の中に持たないので、翻訳は使う側で行います。

## 属性とクラス

- HTMLの属性、イベント、`class`は、部品の一番外側の要素にそのまま渡ります。`TextInput`だけは、`class`を外側の`<div>`に、ほかを`<input>`に渡します。
- `DataTable`、`CodeBlock`、`Figure`が受け取るのは`class`だけです。`AppIcon`は`class`も受け取りません。

## 入力の値（`TextInput`）

値は`bind:value`で受け取ります。`error`に直し方を書いた1文を渡すと、エラーの表示になります。

```svelte
<script lang="ts">
	import { TextInput } from '@rinontech/fuchizel/svelte';

	let minutes = $state('');
	const error = $derived(minutes !== '' && !/^\d+$/.test(minutes) ? '数字で入力してください。例：20' : undefined);
</script>

<TextInput label="長さ（分）" inputmode="numeric" bind:value={minutes} {error} />
```

## セルの差し替え（`DataTable`）

`cell`のスニペットで、行と列を受け取ります。`cell`はすべてのセルに使われるので、差し替えない列の表示も書きます。行の型は、`rows`と`columns`から推論されます。

```svelte
<script lang="ts">
	import { DataTable } from '@rinontech/fuchizel/svelte';
	import type { Column } from '@rinontech/fuchizel/svelte';

	type Log = { start: string; note: string; minutes: number };

	const columns: Column<Log>[] = [
		{ key: 'start', label: '開始' },
		{ key: 'note', label: '内容' },
		{ key: 'minutes', label: '長さ', numeric: true, value: (row) => `${row.minutes}分` }
	];

	const rows: Log[] = [
		{ start: '13:05', note: '下書き', minutes: 50 },
		{ start: '14:10', note: '散歩', minutes: 25 }
	];
</script>

<DataTable label="今日の記録" {columns} {rows} rowKey={(row) => row.start} selected="14:10">
	{#snippet cell(row, column)}
		{#if column.key === 'note'}
			<strong>{row.note}</strong>
		{:else}
			{column.value ? column.value(row) : row.start}
		{/if}
	{/snippet}
</DataTable>
```

## 図とアイコンの中身（`Figure`、`AppIcon`）

中身のSVGは、部品の中に書き、`fz-stroke`や`fz-icon-line`などのクラスで描きます。時計の針の軸のように線の端どうしが角度をつけてつながる所は、1本のパスで描いて`fz-joint`を足すと、線幅と同じ径の円で埋まります。

```svelte
<script lang="ts">
	import { AppIcon, Figure } from '@rinontech/fuchizel/svelte';
</script>

<Figure label="時計の図" width={360} height={180} titleBlock={['図1', '正面']}>
	<circle cx="180" cy="90" r="56" class="fz-object" />
	<path d="M180 52v38l26 17" class="fz-stroke fz-joint" />
</Figure>
<AppIcon label="計時のアプリ" size={96}>
	<circle cx="80" cy="80" r="50" class="fz-icon-object" />
	<path d="M80 46V80l22 14" class="fz-icon-line fz-joint" />
</AppIcon>
```
