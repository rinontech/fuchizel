# VueでFuchizelを使う

`@rinontech/fuchizel/vue`は、Vueの部品14種です。見た目は`@rinontech/fuchizel/css`のCSSが持ち、部品は`fz-`のクラスを付けたHTMLを出します。Vue 3.5以降が必要です。

- [入れ方](#入れ方)
- [読み込み](#読み込み)
- [属性とイベント](#属性とイベント)
- [入力の値（`TextInput`）](#入力の値textinput)
- [セルの差し替え（`DataTable`）](#セルの差し替えdatatable)
- [図とアイコンの中身（`Figure`、`AppIcon`）](#図とアイコンの中身figureappicon)

部品の一覧と主なpropsは、[READMEの「部品」](../../README.md#部品)にあります。`TextInput`の`bind:value`は`v-model`に、`DataTable`の`cell`は`#cell`のスロットに読み替えてください。テンプレートでは、`titleBlock`は`title-block`のようにも書けます。

## 入れ方

npmには公開していません。GitHub Releasesの`.tgz`を入れます。

```sh
bun add https://github.com/rinontech/fuchizel/releases/download/v0.2.0/rinontech-fuchizel-0.2.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

npmを使うときは、`bun add`を`npm install`に読み替えます。書体は`.tgz`に含めていないので、2行目で別に入れます。

## 読み込み

CSSと書体は、アプリの入口で一度だけ読み込みます。次は、ViteのVueのひな形の`src/main.ts`の例です。ひな形に最初からある`style.css`は、Fuchizelの見た目と重なるので、読み込みを外します。

```ts
import { createApp } from 'vue';
import '@fontsource/outfit/400.css'; // 500、600、700も同じように読み込む
import '@fontsource/ibm-plex-sans-jp/400.css'; // 500、600、700も同じ
import '@fontsource/jetbrains-mono/400.css'; // 700も同じ
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/base.css';
import App from './App.vue';

createApp(App).mount('#app');
```

`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。

部品は、`/vue`から読み込みます。

```vue
<script setup lang="ts">
import { Button, Frame, Header } from '@rinontech/fuchizel/vue';

const items = [
	{ label: '作品', href: '/works' },
	{ label: '記事', href: '/notes' }
];
const current = window.location.pathname;

function save() {
	console.log('保存');
}
</script>

<template>
	<Header brand="ひととき" :items="items" :current="current" />
	<Frame padded :title-block="['決め方の手引き', '4 / 18']">
		<Button primary @click="save">保存する</Button>
	</Frame>
</template>
```

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。

Vue Routerを使うときは、`Header`と`TreeNav`の`current`に`useRoute().path`を渡します。`Header`、`TreeNav`、`href`を渡した`Button`のリンクは、ふつうの`<a>`です。押すとページ全体を読み込み直し、`RouterLink`のような画面内の移動にはなりません。

## 属性とイベント

- HTMLの属性、イベント、`class`は、部品の一番外側の要素にそのまま渡ります。`TextInput`だけは、`class`を外側の`<div>`に、ほかを`<input>`に渡します。
- `DataTable`、`CodeBlock`、`Figure`が受け取るのは`class`だけです。`AppIcon`は`class`も受け取りません。
- 部品に付けた`ref`は、要素ではなくVueの部品を指します。

## 入力の値（`TextInput`）

値は`v-model`で受け取ります。`error`に直し方を書いた1文を渡すと、エラーの表示になります。

```vue
<script setup lang="ts">
import { computed, ref } from 'vue';
import { TextInput } from '@rinontech/fuchizel/vue';

const minutes = ref('');
const error = computed(() => (minutes.value !== '' && !/^\d+$/.test(minutes.value) ? '数字で入力してください。例：20' : undefined));
</script>

<template>
	<TextInput v-model="minutes" label="長さ（分）" inputmode="numeric" :error="error" />
</template>
```

Vueの`v-model`の習慣どおり、日本語を変換している間は値が変わらず、確定したときに変わります。`v-model.trim`などの修飾子には対応していません。

フォームの送信だけで値を使うときは、`v-model`を付けずに、`model-value`で最初の値を渡し、`name`を付けます。

```vue
<script setup lang="ts">
import { TextInput } from '@rinontech/fuchizel/vue';
</script>

<template>
	<TextInput label="いま何をしているか" name="task" model-value="下書き" />
</template>
```

## セルの差し替え（`DataTable`）

`#cell`のスロットで、行（`row`）と列（`column`）を受け取ります。`#cell`はすべてのセルに使われるので、差し替えない列の表示も書きます。`row`の型は、`rows`と`columns`から推論されます。

```vue
<script setup lang="ts">
import { DataTable } from '@rinontech/fuchizel/vue';
import type { Column } from '@rinontech/fuchizel/vue';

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

<template>
	<DataTable label="今日の記録" :columns="columns" :rows="rows" :row-key="(row) => row.start" selected="14:10">
		<template #cell="{ row, column }">
			<strong v-if="column.key === 'note'">{{ row.note }}</strong>
			<template v-else>{{ column.value ? column.value(row) : row.start }}</template>
		</template>
	</DataTable>
</template>
```

## 図とアイコンの中身（`Figure`、`AppIcon`）

中身のSVGは、既定のスロットに書き、`fz-stroke`や`fz-icon-line`などのクラスで描きます。

```vue
<script setup lang="ts">
import { AppIcon, Figure } from '@rinontech/fuchizel/vue';
</script>

<template>
	<Figure label="時計の図" :width="240" :height="160" :title-block="['図1', '正面']">
		<circle cx="120" cy="80" r="56" class="fz-object" />
		<path d="M120 42v38l26 17" class="fz-stroke fz-joint" />
	</Figure>
	<AppIcon label="計時のアプリ" :size="96">
		<circle cx="80" cy="80" r="50" class="fz-icon-object" />
		<path d="M80 46V80l22 14" class="fz-icon-line fz-joint" />
	</AppIcon>
</template>
```
