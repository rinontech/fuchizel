# Fuchizel

Fuchizel（フチゼル）は、面と境界線を、のみで切り出したようにくっきり見せるデザインシステムです。製図を思わせる角ばった画面を作りたい人に向けて、トークン、CSS、Svelte・React・Vue・Astro・Hugo用の部品と、Illustrator用の素材を配ります。

| ライト | ダーク |
|---|---|
| ![ライトの部品の見本](docs/images/catalog_light.png) | ![ダークの部品の見本](docs/images/catalog_dark.png) |

## 特徴

- 枠と仕切りを見せ、隅の表題欄で資料名やページを示す、製図風の見た目です。
- 作るものに合わせてフレームワークを選んでも、同じ部品が同じ見た目になります。
- ライトとダークを、ページ全体にも一部にも切り替えられます。
- 文字と背景はWCAG AAのコントラスト（4.5:1）を、明暗のどちらでも満たします。
- 外部の書体やCDNを読み込みません。

## 選び方

作るものに合わせて、使い方の文書を選びます。

| 作るもの | 使うもの | 使い方 |
|---|---|---|
| SvelteKit、Svelte | Svelteの部品 | [Svelte](docs/usage/svelte.md) |
| React、Next.js | Reactの部品 | [React](docs/usage/react.md) |
| Vue | Vueの部品 | [Vue](docs/usage/vue.md) |
| Astroのサイト | Astroの部品 | [Astro](docs/usage/astro.md) |
| Hugoのサイト | Hugoの部品とショートコード | [Hugo](docs/usage/hugo.md) |
| ほかの環境 | CSSのクラス | [CSSだけで使う](docs/usage/css.md) |
| 図版や資料 | Illustrator用の素材 | [Illustrator用の素材](design/illustrator/README.md) |

部品は14種あります。一覧は[Svelteの使い方の「部品」](docs/usage/svelte.md#部品)に、色、文字、線、言葉の使い方は[デザインの規則](docs/design_rules.md)にあります。Fuchizelにない部品は、色をFuchizelにそろえたうえで[IBM Carbonで補えます](docs/usage/css.md#ibm-carbonと一緒に使う)。

## 入手方法

npmには公開していません。[GitHub Releases](https://github.com/rinontech/fuchizel/releases)から、使うものを選びます。`.tgz`の入れ方は、上の使い方の文書にあります。

| ファイル | 中身 |
|---|---|
| `rinontech-fuchizel-{版}.tgz` | CSSと、Svelte、React、Vue、Astroの部品 |
| `fuchizel_illustrator_{版}.zip` | Illustrator用のスクリプト、色見本、図版、書体 |

Hugoはファイルのダウンロードが要りません。このリポジトリを、Hugoモジュールとして読み込むか、`themes/`に置きます（[手順](docs/usage/hugo.md#入れ方)）。

## 動作環境

- **部品**：Svelte 5.40以降、React 19以降、Vue 3.5以降、Astro 7以降、Hugo 0.154.0以降（extended版でなくてもかまいません）。
- **表示**：Chromium系のブラウザー（Chrome、Edge）で確かめています。
- **Illustrator用の素材**：Illustrator 2027（31.0.1）。Windowsで確かめています。

## 注意事項

- HugoモジュールとしてFuchizelを使うには、GoとGitが要ります。`themes/`に置くときは、Goは要りません。
- 書体は`.tgz`にもHugoモジュールにも含めません。使う側で用意します。
- IBM Carbonの部品のうち、`Tag`などは色が変わりません。
- Illustratorは和文と半角英数の間に空きを入れるため、コードの文字は「文字組み」を「なし」にします。

## その他

- 更新履歴：[CHANGELOG.md](CHANGELOG.md)
- ライセンス：[Apache License 2.0](LICENSE)。`RinonTECH`の名前、ロゴ、キャラクターは対象外です。余白の段階と部品の作りは[IBM Carbon](https://github.com/carbon-design-system/carbon)を参考にしました。Carbonのコードは含みません。書体はそれぞれSIL Open Font License 1.1です。
- 開発に参加する方：[CONTRIBUTING.md](CONTRIBUTING.md)
