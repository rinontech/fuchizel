# Illustrator用の素材

色、線、図版、文字の型と、書類のひな形です。Illustrator 2027（31.0.1）を対象にしています。

## 準備

次の書体を入れておきます。配布用のzipでは`fonts`フォルダに入っています。足りない書体があると、別の書体で描いたうえで、実行後に名前を知らせます。

- Outfit（400、500、600、700）
- IBM Plex Sans JP（400、500、600、700）
- JetBrains Mono（400）

フォルダの中の並びは変えないでください。スクリプトは`lib`のファイルを読みます。

## スクリプト

「ファイル > スクリプト > その他のスクリプト」（Windowsは`Ctrl+F12`、macOSは`Command+F12`）から選びます。

| ファイル | すること | 先に選ぶもの |
|---|---|---|
| `fuchizel_library.jsx` | 色、文字スタイル、線の見本、図版のシンボルをまとめた書類を作る | なし |
| `fuchizel_templates.jsx` | バナー、スライド、A4文書、キャプションパネル、アプリアイコンのひな形を作る | なし |
| `fuchizel_title_block.jsx` | 角に表題欄を付ける | 付ける枠（なければアートボード） |
| `fuchizel_dimension.jsx` | 下か右に寸法線を引く | 測る物 |
| `fuchizel_line_style.jsx` | 線の種類を当て、つなぎ目を円で埋める | 線 |

`fuchizel_library.jsx`で作った書類を`fuchizel_library.ai`として保存しておくと、「スウォッチ」や「シンボル」のライブラリとして、ほかの書類から開けます。

## 決まりごと

- 色はすべてグローバルカラーです。スウォッチの色を変えると、使っている所がまとめて変わります。
- 書類のカラーモードはRGBです。印刷用は、入稿の直前に複製をCMYKへ変え、色を見直します。
- 文字は、半角英数をOutfit、和文をIBM Plex Sans JPに1文字ずつ分けています。後から打ち足した文字は、文字スタイルの「和文」「欧文」を当てます。
- グラフィックスタイルはスクリプトから作れないため、線は`fuchizel_line_style.jsx`で当てます。よく使う線は、見本を「グラフィックスタイル」パネルへドラッグすると登録できます。

## 色見本とSVG

- `swatches/fuchizel_light.ase`、`fuchizel_dark.ase`：役割の色です。同じ名前の色が入っているので、1つの書類にはどちらか片方だけを読み込みます。
- `swatches/fuchizel_palette.ase`：10から100までの段階の色です。
- `svg/light`、`svg/dark`：図版とアイコンです。

`lib/fuchizel_data.jsxinc`、`swatches`、`svg`は、`src/css/tokens.json`と`design/figures.json`から`bun run illustrator`で作ります。直接直さないでください。
