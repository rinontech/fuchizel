# ReactでFuchizelを使う

`@rinontech/fuchizel/react`は、Reactの部品14種です。見た目は`@rinontech/fuchizel/css`のCSSが持ち、部品は`fz-`のクラスを付けたHTMLを出します。React 19以降が必要です。

- [入れ方](#入れ方)
- [読み込み](#読み込み)
- [属性と`ref`](#属性とref)
- [入力の値（`TextInput`）](#入力の値textinput)
- [セルの差し替え（`DataTable`）](#セルの差し替えdatatable)
- [Next.jsで使う](#nextjsで使う)

部品の一覧と主なpropsは、[READMEの「部品」](../../README.md#部品)にあります。`TextInput`の`bind:value`と`DataTable`の`cell`は、この文書の書き方に読み替えてください。

## 入れ方

npmには公開していません。GitHub Releasesの`.tgz`を入れます。

```sh
bun add https://github.com/rinontech/fuchizel/releases/download/v0.2.0/rinontech-fuchizel-0.2.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

npmを使うときは、`bun add`を`npm install`に読み替えます。書体は`.tgz`に含めていないので、2行目で別に入れます。

## 読み込み

CSSと書体は、アプリの入口で一度だけ読み込みます。次は、ViteのReactのひな形の`src/main.tsx`の例です。ひな形に最初からある`index.css`と`App.css`は、Fuchizelの見た目と重なるので、読み込みを外します。

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/base.css';
import App from './App';

createRoot(document.getElementById('root')!).render(
	<StrictMode>
		<App />
	</StrictMode>
);
```

`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。

部品は、`/react`から読み込みます。

```tsx
import { Button, Frame, Header } from '@rinontech/fuchizel/react';

export default function App() {
	return (
		<>
			<Header
				brand="ひととき"
				items={[{ label: '作品', href: '/works' }, { label: '記事', href: '/notes' }]}
				current={window.location.pathname}
			/>
			<Frame padded titleBlock={['決め方の手引き', '4 / 18']}>
				<Button primary onClick={() => console.log('保存')}>
					保存する
				</Button>
			</Frame>
		</>
	);
}
```

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。

## 属性と`ref`

- HTMLの属性はそのまま渡せます。名前はReactの書き方（`className`、`onClick`など）です。
- `DataTable`、`CodeBlock`、`Figure`が受け取るのは`className`だけです。`AppIcon`は`className`も受け取りません。
- `ref`は14種すべてで受け取り、一番外側の要素を指します。`TextInput`だけは`<input>`を指します。
- `Figure`と`AppIcon`の中のSVGは、`className="fz-stroke"`のようにReactの書き方で描きます。

## 入力の値（`TextInput`）

値を画面の側で持つときは、`value`と`onChange`を組で渡します。`error`に直し方を書いた1文を渡すと、エラーの表示になります。

```tsx
import { useState } from 'react';
import { TextInput } from '@rinontech/fuchizel/react';

export function MinutesInput() {
	const [minutes, setMinutes] = useState('');
	const error = minutes !== '' && !/^\d+$/.test(minutes) ? '数字で入力してください。例：20' : undefined;

	return (
		<TextInput
			label="長さ（分）"
			inputMode="numeric"
			value={minutes}
			onChange={(event) => setMinutes(event.target.value)}
			error={error}
		/>
	);
}
```

フォームの送信だけで値を使うときは、`defaultValue`で最初の値を決めます。

```tsx
import { TextInput } from '@rinontech/fuchizel/react';

export function TaskInput() {
	return <TextInput label="いま何をしているか" name="task" defaultValue="" />;
}
```

`className`は外側の`<div>`に付き、ほかの属性は`<input>`に渡ります。

## セルの差し替え（`DataTable`）

`cell`に、行と列を受け取る関数を渡します。`cell`はすべてのセルに使われるので、差し替えない列の表示も返します。

```tsx
import { DataTable } from '@rinontech/fuchizel/react';
import type { Column } from '@rinontech/fuchizel/react';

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

export function Logs() {
	return (
		<DataTable
			label="今日の記録"
			columns={columns}
			rows={rows}
			rowKey={(row) => row.start}
			selected="14:10"
			cell={(row, column) => {
				if (column.key === 'note') return <strong>{row.note}</strong>;
				return column.value ? column.value(row) : row.start;
			}}
		/>
	);
}
```

## Next.jsで使う

App Routerで使えます。CSSと書体は`app/layout.tsx`で読み込みます。

```tsx
import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/base.css';
import type { ReactNode } from 'react';

export default function RootLayout({ children }: { children: ReactNode }) {
	return (
		<html lang="ja" data-theme="light">
			<body>{children}</body>
		</html>
	);
}
```

14種の部品は、サーバー側の部品（Server Components）からも読み込めます。`'use client'`が必要になるのは、次のように、ブラウザーで動く処理を自分で書くときです。そのファイルの先頭に`'use client'`を付けます。

- `onClick`や`onChange`を渡すとき
- `TextInput`の値を`useState`で持つとき
- 現在地を`usePathname()`で調べるとき

`Header`と`TreeNav`の現在地は、`current`にパスを渡します。

```tsx
'use client';

import { usePathname } from 'next/navigation';
import { Header } from '@rinontech/fuchizel/react';

export function SiteHeader() {
	return (
		<Header
			brand="ひととき"
			items={[{ label: '作品', href: '/works' }, { label: '記事', href: '/notes' }]}
			current={usePathname()}
		/>
	);
}
```

`Header`、`TreeNav`、`href`を渡した`Button`のリンクは、ふつうの`<a>`です。押すとページ全体を読み込み直し、`next/link`のような画面内の移動にはなりません。
