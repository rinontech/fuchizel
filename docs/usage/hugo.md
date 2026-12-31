# HugoでFuchizelを使う

このリポジトリは、そのままHugoのモジュール（テーマの部品）になります。部品（partial）14種、ショートコード4種、CSSを読み込めます。Hugo 0.154.0以降が必要です。extended版でなくてもかまいません。

- [入れ方](#入れ方)
- [CSSと書体](#cssと書体)
- [部品（partial）](#部品partial)
- [属性とクラス](#属性とクラス)
- [見出しの階層（`level`）](#見出しの階層level)
- [入力欄（`TextInput`）](#入力欄textinput)
- [表（`DataTable`）](#表datatable)
- [ショートコード](#ショートコード)
- [現在地と、下の階層に置くとき](#現在地と下の階層に置くとき)

部品の一覧と主な引数は、[READMEの「部品」](../../README.md#部品)にあります。引数の名前は同じです。違うところは、次の各節に書いています。

## 入れ方

モジュールとして読み込む形と、`themes/`に置く形があります。

### モジュールとして読み込む

GoとGitが要ります。サイトのフォルダーで、次のように入れます。

```sh
hugo mod init github.com/example/mysite
hugo mod get github.com/rinontech/fuchizel@v0.2.0
```

`hugo.toml`に、読み込みを書きます。

```toml
[[module.imports]]
path = "github.com/rinontech/fuchizel"
```

### `themes/`に置く

Goは要りません。

```sh
git clone --depth 1 --branch v0.2.0 https://github.com/rinontech/fuchizel.git themes/fuchizel
```

`hugo.toml`に、テーマとして書きます。

```toml
theme = "fuchizel"
```

ほかのテーマと一緒に使うときは、`theme = ["mytheme", "fuchizel"]`のように並べます。

## CSSと書体

CSSは`assets/fuchizel/`にあります。全ページで使う`layouts/baseof.html`の`<head>`で、Hugoの機能を使ってまとめます。

```go-html-template
{{- $css := slice (resources.Get "fuchizel/tokens.css") (resources.Get "fuchizel/components.css") (resources.Get "fuchizel/base.css")
	| resources.Concat "css/fuchizel.css" | minify | fingerprint -}}
<link rel="stylesheet" href="{{ $css.RelPermalink }}" integrity="{{ $css.Data.Integrity }}">
```

- `index.css`は`@import`で2つのファイルを読むだけなので、まとめるときは上のように`tokens.css`と`components.css`を並べます。
- `base.css`はページ全体の背景と文字を整えるもので、既存のサイトへ部品だけ入れるときは要りません。
- ダークにするときは、`<html>`か、切り替えたい範囲の要素に`data-theme="dark"`を付けます。

書体は含めていません。npmで入れて、そのまま配る場合は次のようにします。

```sh
bun add @fontsource/outfit @fontsource/ibm-plex-sans-jp @fontsource/jetbrains-mono
```

`hugo.toml`で、書体を`static/`の下に割り当てます。割り当てを書くと、もとの`static/`は読まれなくなるので、両方を書きます。

```toml
[[module.mounts]]
source = "static"
target = "static"

[[module.mounts]]
source = "node_modules/@fontsource"
target = "static/fontsource"
```

`<head>`で読み込みます。

```go-html-template
{{- range slice "outfit/400" "outfit/500" "outfit/600" "outfit/700" "ibm-plex-sans-jp/400" "ibm-plex-sans-jp/500" "ibm-plex-sans-jp/600" "ibm-plex-sans-jp/700" "jetbrains-mono/400" "jetbrains-mono/700" }}
<link rel="stylesheet" href="{{ printf "fontsource/%s.css" . | relURL }}">
{{- end }}
```

この割り当ては、入れた書体のすべての太さを公開するフォルダーに写します。容量を減らすときは、使うファイルだけを`static/`に置いてください。

## 部品（partial）

`fuchizel/{名前}.html`を、引数の辞書を渡して呼びます。ファイル名はスネークケースです（`TitleBlock`は`title_block.html`）。

```go-html-template
{{ partial "fuchizel/title_block.html" (dict "items" (slice "ひととき" "1.0" "2026年")) }}
```

中身を囲む部品は、`with`と`end`で囲みます。

| 中身を囲む部品（`with partial`） | そのまま呼ぶ部品（`partial`） |
|---|---|
| `app_icon` `button` `caption_panel` `figure` `frame` `notice` `outline` `outline_section` | `code_block` `data_table` `header` `text_input` `title_block` `tree_nav` |

```go-html-template
{{ with partial "fuchizel/frame.html" (dict "padded" true "titleBlock" (slice "決め方の手引き" "4 / 18")) }}
	{{ with partial "fuchizel/button.html" (dict "primary" true "attrs" (dict "id" "save")) }}保存する{{ end }}
{{ end }}

{{ with partial "fuchizel/notice.html" (dict "title" "保存しました") }}{{ end }}
```

- 中身がないときも、`{{ end }}`まで書きます。`with`を付けずに呼ぶと、ビルドが止まります。
- **囲みの中では、外で決めた変数が見えません。** 囲みの中の`.`は、部品に渡した辞書です。使う値は、辞書に入れて渡します。

```go-html-template
{{ with partial "fuchizel/frame.html" (dict "padded" true "page" .) }}
	<p>{{ .page.Title }}</p>
{{ end }}
```

図とアイコンは、中にSVGを書き、`fz-stroke`や`fz-icon-line`などのクラスで描きます。

```go-html-template
{{ with partial "fuchizel/figure.html" (dict "label" "時計の図" "width" 240 "height" 160 "titleBlock" (slice "図1" "正面")) }}
	<circle cx="120" cy="80" r="56" class="fz-object" />
	<path d="M120 42v38l26 17" class="fz-stroke fz-joint" />
{{ end }}

{{ with partial "fuchizel/app_icon.html" (dict "label" "計時のアプリ" "size" 96) }}
	<circle cx="80" cy="80" r="50" class="fz-icon-object" />
	<path d="M80 46V80l22 14" class="fz-icon-line fz-joint" />
{{ end }}
```

案内の項目は、`label`と`href`を持つ辞書の並びです。`tree_nav`の項目には、`children`で下の階層を足せます（3段まで）。

```go-html-template
{{- $pages := slice
	(dict "label" "作品" "href" ("works/" | relURL) "children" (slice (dict "label" "ひととき" "href" ("works/hitotoki/" | relURL))))
	(dict "label" "記事" "href" ("notes/" | relURL))
-}}
{{ partial "fuchizel/tree_nav.html" (dict "items" $pages "current" .RelPermalink "attrs" (dict "aria-label" "サイトの階層")) }}
```

`caption_panel`は、題と、下端の表題欄に入れる`details`を渡して、本文を囲みます。

```go-html-template
{{ with partial "fuchizel/caption_panel.html" (dict "title" "始発を待つ" "subtitle" "Waiting for the First Train" "details" (slice "2026年" "短編、楽曲" "3分48秒")) }}
	<p>終電を逃した二人の話。</p>
{{ end }}
```

コードの色分けは、部分を`(slice 文字列 種類)`で渡します。種類は`keyword`、`function`、`type`、`string`、`comment`です。

```go-html-template
{{ partial "fuchizel/code_block.html" (dict "label" "例" "code" (slice (slice "const" "keyword") " answer = 42;")) }}
```

## 属性とクラス

- HTMLの属性と`class`は、`attrs`の辞書で渡します。一番外側の要素に付きます。`TextInput`だけは、`class`を外側の`<div>`に、ほかを`<input>`に渡します。
- `disabled`や`required`は`true`を渡します。`false`を渡すと付きません。
- `data_table`、`code_block`、`figure`が受け取るのは、引数の`class`だけです。`app_icon`は`class`も受け取りません。
- `button`は、`href`（引数でも`attrs`でも）を渡すとリンクになります。

## 見出しの階層（`level`）

Hugoには親から子へ深さを伝える仕組みがないので、`outline_section`には`level`（1〜3）を必ず渡します。省くか、ほかの値を渡すと、ビルドが止まります。

```go-html-template
{{ with partial "fuchizel/outline.html" (dict) }}
	{{ with partial "fuchizel/outline_section.html" (dict "title" "つくり方" "level" 1 "firstHeading" 2) }}
		{{ with partial "fuchizel/outline_section.html" (dict "title" "画面を先に見る" "level" 2 "firstHeading" 2) }}
			<p>見本を並べて選びます。</p>
		{{ end }}
	{{ end }}
{{ end }}
```

階層1に使う見出し要素は、省くと`h1`です。ページに`h1`が別にあるときは、例のように`firstHeading`を渡します。`firstHeading`も親から伝わらないので、同じ`outline`の中のすべての`outline_section`に同じ値を渡してください。見た目は変わりません。

`caption_panel`の中の階層は部品が決めるので、`firstHeading`だけを渡します。

## 入力欄（`TextInput`）

`value`は、書き出すときの値です。`error`に直し方を書いた1文を渡すと、エラーの表示になります。`error`を渡すときは、`attrs`の`id`も必須です。

```go-html-template
{{ partial "fuchizel/text_input.html" (dict "label" "長さ（分）" "value" "二十" "error" "数字で入力してください。例：20" "attrs" (dict "id" "minutes" "inputmode" "numeric")) }}
```

入力に応じてエラーを出したり消したりする動きは、使う側のJavaScriptで書きます。

## 表（`DataTable`）

テンプレートには関数を渡せないので、次の2つがほかのフレームワークと違います。

- `rowKey`には、行を区別する項目の名前を文字列で渡します。
- 列の`value`とセルの差し替えはありません。表示する値は、整えてから行に入れます。HTMLを入れるときは`safeHTML`を使います。

```go-html-template
{{- $columns := slice
	(dict "key" "start" "label" "開始")
	(dict "key" "note" "label" "内容")
	(dict "key" "minutes" "label" "長さ" "numeric" true)
-}}
{{- $rows := slice -}}
{{- range slice (dict "start" "13:05" "note" "下書き" "minutes" 50) (dict "start" "14:10" "note" "散歩" "minutes" 25) -}}
	{{- $rows = $rows | append (merge . (dict "minutes" (printf "%d分" .minutes))) -}}
{{- end -}}
{{ partial "fuchizel/data_table.html" (dict "label" "今日の記録" "columns" $columns "rows" $rows "rowKey" "start" "selected" "14:10") }}
```

ページの前付け（front matter）から行を読むと、項目の名前はすべて小文字になります。`rowKey`と列の`key`も小文字で書いてください。

## ショートコード

記事のMarkdownでは、`frame`、`notice`、`figure`、`caption_panel`を使えます。`{{< >}}`の形で書きます。

```md
{{< fuchizel/frame padded=true titleBlock="決め方の手引き|4 / 18" >}}
本文は**Markdown**で書きます。

{{< fuchizel/notice kind="warning" title="先に保存してください" >}}
閉じると、下書きが消えます。
{{< /fuchizel/notice >}}
{{< /fuchizel/frame >}}

{{< fuchizel/notice title="保存しました" />}}

{{< fuchizel/caption_panel title="始発を待つ" subtitle="Waiting for the First Train" details="2026年|短編、楽曲|3分48秒" >}}
終電を逃した二人の話。
{{< /fuchizel/caption_panel >}}

{{< fuchizel/figure label="時計の図" width=240 height=160 titleBlock="図1|正面" >}}
<circle cx="120" cy="80" r="56" class="fz-object" />
{{< /fuchizel/figure >}}
```

| ショートコード | 引数 |
|---|---|
| `fuchizel/frame` | `padded` `shadow` `titleBlock` `class` `id` |
| `fuchizel/notice` | `kind` `title` `class` `id` |
| `fuchizel/figure` | `label` `width` `height` `titleBlock` `class` |
| `fuchizel/caption_panel` | `title` `subtitle` `details` `firstHeading` `class` `id` |

- `titleBlock`と`details`は、`|`で区切った文字列で渡します。前後の空白は除きます。
- 本文がないときは、`/>}}`で閉じます。
- ショートコードの中に、Fuchizelのショートコードを置けます。
- `figure`の中身は、Markdownではなく、そのままSVGになります。

## 現在地と、下の階層に置くとき

`header`と`tree_nav`の`current`には、`.RelPermalink`を渡します。末尾の`/`の違いは無視して比べます。リンク先（`href`）も同じ形にそろえます。`hugo.toml`のメニューを使う場合は、次のように渡します。

```go-html-template
{{- $items := slice -}}
{{- range site.Menus.main -}}
	{{- $items = $items | append (dict "label" .Name "href" .URL) -}}
{{- end -}}
{{ partial "fuchizel/header.html" (dict "brand" site.Title "items" $items "current" .RelPermalink) }}
```

```toml
[[menus.main]]
name = "作品"
pageRef = "/works"

[[menus.main]]
name = "記事"
pageRef = "/notes"
```

- サイトを下の階層に置くとき（`baseURL`にパスがあるとき）、`.RelPermalink`にはその階層が含まれます。メニューを`pageRef`で書くと、`.URL`にも同じ階層が付きます。
- `header`は、下の階層にいる項目も現在地として示します。サイトの先頭（ホーム）を項目に入れると、下の階層に置いたサイトでは、どのページでも現在地になります。ホームへのリンクは、`header`の項目に入れないでください。
