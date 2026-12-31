# AstroでFuchizelを使う

`@rinontech/fuchizel/astro`は、Astroの部品14種です。見た目は`@rinontech/fuchizel/css`のCSSが持ち、部品は`fz-`のクラスを付けたHTMLを出します。ブラウザーで動くJavaScriptは出しません。Astro 7以降が必要です。

- [入れ方](#入れ方)
- [読み込み](#読み込み)
- [属性とクラス](#属性とクラス)
- [見出しの階層（`level`）](#見出しの階層level)
- [入力欄（`TextInput`）](#入力欄textinput)
- [セルの差し替え（`DataTable`）](#セルの差し替えdatatable)
- [図とアイコンの中身（`Figure`、`AppIcon`）](#図とアイコンの中身figureappicon)
- [現在地（下の階層に置くとき）](#現在地下の階層に置くとき)

部品の一覧と主なpropsは、[READMEの「部品」](../../README.md#部品)にあります。`TextInput`の`bind:value`は`value`に（書き出すときの値だけを決めます）、`DataTable`の`cell`は既定のスロットに書く関数に読み替えてください。

## 入れ方

npmには公開していません。GitHub Releasesの`.tgz`を入れます。

```sh
bun add https://github.com/rinontech/fuchizel/releases/download/v0.2.0/rinontech-fuchizel-0.2.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

npmを使うときは、`bun add`を`npm install`に読み替えます。書体は`.tgz`に含めていないので、2行目で別に入れます。

## 読み込み

CSSと書体は、全ページで使うレイアウトで読み込みます。次は`src/layouts/Layout.astro`の例です。

```astro
---
import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/base.css';
---

<!doctype html>
<html lang="ja">
	<head>
		<meta charset="utf-8" />
		<meta name="viewport" content="width=device-width, initial-scale=1" />
		<title>ひととき</title>
	</head>
	<body>
		<slot />
	</body>
</html>
```

`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。

部品は、`/astro`から読み込みます。次は`src/pages/index.astro`の例です。

```astro
---
import { Button, Frame, Header } from '@rinontech/fuchizel/astro';
import Layout from '../layouts/Layout.astro';

const items = [
	{ label: '作品', href: '/works/' },
	{ label: '記事', href: '/notes/' }
];
---

<Layout>
	<Header brand="ひととき" items={items} current={Astro.url.pathname} />
	<Frame padded titleBlock={['決め方の手引き', '4 / 18']}>
		<Button primary id="save">保存する</Button>
	</Frame>
</Layout>

<script>
	document.getElementById('save')?.addEventListener('click', () => console.log('保存'));
</script>
```

部品はJavaScriptを持たないので、押したときの動きは、例のように使う側の`<script>`で付けます。

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。

## 属性とクラス

- HTMLの属性と`class`は、部品の一番外側の要素にそのまま渡ります。`TextInput`だけは、`class`を外側の`<div>`に、ほかを`<input>`に渡します。
- `DataTable`、`CodeBlock`、`Figure`が受け取るのは`class`だけです。`AppIcon`は`class`も受け取りません。
- ページの`<style>`で、部品に渡した`class`を指定できます。部品の中の要素（表の`<td>`など）を指定するときは、`:global()`を使います。

## 見出しの階層（`level`）

Astroには親から子へ深さを伝える仕組みがないので、`OutlineSection`には`level`（1〜3）を必ず渡します。省くと、エラーになります。4段目はありません。

```astro
---
import { Outline, OutlineSection } from '@rinontech/fuchizel/astro';
---

<Outline>
	<OutlineSection title="つくり方" level={1} firstHeading={2}>
		<OutlineSection title="画面を先に見る" level={2} firstHeading={2}>
			<p>見本を並べて選びます。</p>
		</OutlineSection>
	</OutlineSection>
</Outline>
```

階層1に使う見出し要素は、省くと`h1`です。ページに`h1`が別にあるときは、例のように`firstHeading`を渡します。`firstHeading`も親から伝わらないので、同じ`Outline`の中のすべての`OutlineSection`に同じ値を渡してください。見た目は変わりません。

`CaptionPanel`の中の階層は部品が決めるので、`firstHeading`だけを渡します。

## 入力欄（`TextInput`）

`value`は、書き出すときの値です。`error`に直し方を書いた1文を渡すと、エラーの表示になります。`error`を渡すときは、説明文と結び付けるための`id`も必須です。`id`はページの中で重ならないようにします。

```astro
---
import { TextInput } from '@rinontech/fuchizel/astro';
---

<TextInput label="いま何をしているか" name="task" value="下書き" />
<TextInput label="長さ（分）" id="minutes" inputmode="numeric" value="二十" error="数字で入力してください。例：20" />
```

入力に応じてエラーを出したり消したりする動きは、使う側の`<script>`で書きます。

## セルの差し替え（`DataTable`）

既定のスロットに、行と列を受け取る関数を1つだけ書きます。名前付きスロットに書いた関数は、エラーにならずに無視されます。関数はすべてのセルに使われるので、差し替えない列の表示も返します。関数の引数の型は推論されないので、`Log`と`Column<Log>`を書いてください。

```astro
---
import { DataTable } from '@rinontech/fuchizel/astro';
import type { Column } from '@rinontech/fuchizel/astro';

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
---

<DataTable label="今日の記録" columns={columns} rows={rows} rowKey={(row) => row.start} selected="14:10">
	{(row: Log, column: Column<Log>) => (column.key === 'note' ? <strong>{row.note}</strong> : column.value ? column.value(row) : row.start)}
</DataTable>
```

## 図とアイコンの中身（`Figure`、`AppIcon`）

中身のSVGは、部品の中に書き、`fz-stroke`や`fz-icon-line`などのクラスで描きます。

```astro
---
import { AppIcon, Figure } from '@rinontech/fuchizel/astro';
---

<Figure label="時計の図" width={240} height={160} titleBlock={['図1', '正面']}>
	<circle cx="120" cy="80" r="56" class="fz-object" />
	<path d="M120 42v38l26 17" class="fz-stroke fz-joint" />
</Figure>
<AppIcon label="計時のアプリ" size={96}>
	<circle cx="80" cy="80" r="50" class="fz-icon-object" />
	<path d="M80 46V80l22 14" class="fz-icon-line fz-joint" />
</AppIcon>
```

## 現在地（下の階層に置くとき）

`Header`と`TreeNav`の`current`には、`Astro.url.pathname`を渡します。末尾の`/`の違いは無視して比べます。

サイトを下の階層に置くとき（`astro.config.mjs`の`base`）は、`pathname`にその階層が含まれます。リンク先にも同じ階層を付けてください。次の書き方なら、`base`を変えても直さずに済みます。

```astro
---
import { TreeNav } from '@rinontech/fuchizel/astro';

const base = import.meta.env.BASE_URL.replace(/\/$/, '');
const items = [
	{ label: '作品', href: `${base}/works/`, children: [{ label: 'ひととき', href: `${base}/works/hitotoki/` }] },
	{ label: '記事', href: `${base}/notes/` }
];
---

<TreeNav items={items} current={Astro.url.pathname} />
```

- `Header`は、下の階層にいる項目も現在地として示します。サイトの先頭（`/docs/`のような`base`そのもの）を項目に入れると、下の階層に置いたサイトでは、どのページでも現在地になります。先頭へのリンクは、`Header`の項目に入れないでください。
- `build.format`を`'file'`にしたサイトでは、`pathname`が`/works.html`のように`.html`で終わります。`.html`のないリンク先を使うときは、`Astro.url.pathname.replace(/(\/index)?\.html$/, '')`を渡します。
