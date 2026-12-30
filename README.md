# Fuchizel

Fuchizel（フチゼル）は、面と境界線を、のみで切り出したようにくっきり見せるデザインシステムです。製図を思わせる角ばった画面を作りたい人に向けて、トークン、CSS、Svelteの部品を1つのパッケージで、Illustrator用の素材を別のzipで配ります。

| ライト | ダーク |
|---|---|
| ![ライトの部品の見本](docs/images/catalog_light.png) | ![ダークの部品の見本](docs/images/catalog_dark.png) |

## 特徴

- 枠と仕切りを見せ、隅の表題欄で資料名やページを示す、製図風の見た目です。
- ライトとダークを、ページ全体にも一部にも切り替えられます。
- 文字と背景はWCAG AAのコントラスト（4.5:1）を、明暗のどちらでも満たします。
- 外部の書体やCDNを読み込みません。
- Fuchizelにない部品をIBM Carbonで補うとき、色をFuchizelにそろえられます。

## 入手方法

[GitHub Releases](https://github.com/rinontech/fuchizel/releases)から、使うものを選んで入れます。

| ファイル | 中身 |
|---|---|
| `rinontech-fuchizel-{版}.tgz` | CSSとSvelteの部品。Webの画面を作る人向け |
| `fuchizel_illustrator_{版}.zip` | Illustrator用のスクリプト、色見本、図版、書体。図版や資料を作る人向け |

## 動作環境

- **Svelteの部品**：Svelte 5.40以降。CSSだけなら、ほかの環境でも使えます。
- **表示**：Chromium系のブラウザー（Chrome、Edge）で確かめています。
- **Illustrator用の素材**：Illustrator 2027（31.0.1）。Windowsで確かめています。

## 使い方

npmには公開していません。ダウンロードした`.tgz`を入れます。

```sh
bun add ./rinontech-fuchizel-0.1.0.tgz
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

一番外側の`+layout.svelte`で、CSSと書体を読み込みます。`base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。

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

あとは、ページで部品を使います。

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

### 明暗の切り替え

ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。OSの設定には自動で従いません。従わせるときは、`app.html`の`<head>`に次の1行を足します。

```html
<script>document.documentElement.dataset.theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';</script>
```

### IBM Carbonと一緒に使う

Fuchizelにある部品はFuchizelのものを使い、`Dropdown`や`DatePicker`、`Modal`など、Fuchizelにない部品だけをCarbonで補います。

Carbon、Fuchizel、色の差し替えの順に読み込みます。`carbon-components-svelte`では、必ず`css/all.css`を使います。

```js
import 'carbon-components-svelte/css/all.css';
import '@rinontech/fuchizel/css/index.css';
import '@rinontech/fuchizel/css/carbon_theme.css';
```

確かめた部品と版、色が変わらずに残る所は、[デザインの規則](docs/design_rules.md#ibm-carbonと一緒に使う)にあります。

### Illustratorで使う

zipを展開し、`fonts`フォルダの書体を入れてから、`.jsx`のスクリプトを実行します。手順は[Illustrator用の素材の説明](design/illustrator/README.md)（zipにも入っています）にあります。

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

色、文字、線、言葉の使い方は[デザインの規則](docs/design_rules.md)にあります。

## 注意事項

- 書体は`.tgz`に含めません。上の手順のように、使う側で用意します。
- IBM Carbonの部品のうち、`Tag`などは色が変わりません。
- Illustratorは和文と半角英数の間に空きを入れるため、コードの文字は「文字組み」を「なし」にします。

## その他

- 更新履歴：[CHANGELOG.md](CHANGELOG.md)
- ライセンス：[Apache License 2.0](LICENSE)。`RinonTECH`の名前、ロゴ、キャラクターは対象外です。余白の段階と部品の作りは[IBM Carbon](https://github.com/carbon-design-system/carbon)を参考にしました。Carbonのコードは含みません。書体はそれぞれSIL Open Font License 1.1です。
- 開発に参加する方：[CONTRIBUTING.md](CONTRIBUTING.md)
