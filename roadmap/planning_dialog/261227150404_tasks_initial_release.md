# fuchizel 0.1.0 tasks

対象は、スペックシート11節「直すこと」だけ。完成済みの部分を作る項目は置かない。設計は、同じタイムスタンプのimpleにある。

## Phase 1: 土台（改行、コマンド、CI）
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 1は実装と検証（W1-1〜W1-4）がすべて通過。次はPhase 2のT2-1（T2-2は推奨がOpus・high以上）。手元はPlaywrightのブラウザーがないので、`PLAYWRIGHT_CHANNEL=msedge`で`bun run check`を実行する。
- [x] T1-1 【エージェント】`.gitattributes`を作り、テキストをLFに固定し、`.ase`をバイナリにする
  - 推奨: Sonnet・medium以上
  - 実施: Sonnet・high
- [x] T1-2 【エージェント】`package.json`に`packageManager`を足し、スクリプトを`bun`で動かす。`rm`・`cp`に頼る`package`を、`scripts/build_package.ts`に置き換える
  - 依存: T1-1
  - 実施: Sonnet・high
- [x] T1-3 【エージェント】`roadmap/specs/`の`brand.md`を`docs/brand/fuchizel_brand.md`へ写し、`check:specs`（値と写しの照合）を作る
  - 依存: T1-2
  - 実施: Sonnet・high
- [x] T1-4 【エージェント】`check:styles`（色の直書き）と`check:contrast`（コントラスト）を作る
  - 依存: T1-2
  - 実施: Sonnet・high
- [x] T1-5 【エージェント】型検査、配布物の作成、`publint`、Playwrightを含めて、`check`を1つのコマンドにまとめる
  - 依存: T1-3, T1-4
  - 実施: Sonnet・high
- [x] T1-6 【エージェント】`check.yml`を`ci.yml`に置き換える（WindowsとUbuntu）
  - 依存: T1-5
  - `check:specs`が読む`roadmap/specs/`と`docs/brand/`の変更では、CIを省かない
  - 実施: Sonnet・high
- [x] T1-7 【エージェント】`CONTRIBUTING.md`の骨格を作り、READMEの「仕組み」と「開発」を移す
  - 推奨: Sonnet・medium以上
  - 依存: T1-5
  - 実施: Sonnet・high

## Phase 2: 見本ページ（S01、S01a）
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 2は実装と検証（W2-1〜W2-3）がすべて通過。次はPhase 3のT3-1（推奨はOpus・high以上）。手元の検査は`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173番と4174番を空けて実行する。
- [x] T2-1 【エージェント】`components.css`に、`.fz-outline`の折り返しと、狭い画面で`Figure`の表題欄を図の下に並べる指定を足し、それぞれを確かめるテストを書く
  - 依存: T1-5
  - 画面: S01
  - 実施: Opus・high
- [x] T2-2 【エージェント】見本ページのi18nの基盤を作る（モックの辞書の移行、型つきの引く関数、ロケールの判定・保持・フォールバック、`lang`、疑似ロケール）
  - 推奨: Opus・high以上
  - 依存: T1-5
  - 画面: S01, S01a
  - 実施: Opus・high
- [x] T2-3 【エージェント】見本ページの文言をすべて辞書から引き、開発時だけ出る疑似ロケールの切り替えボタンを置く
  - 依存: T2-2
  - 画面: S01, S01a
  - 実施: Opus・high
- [x] T2-4 【エージェント】`check:messages`（未使用のキー、文言の直書き）を作り、`check`に加える
  - 依存: T2-3
  - 実施: Opus・high
- [x] T2-5 【エージェント】疑似ロケールで幅320・1280pxから崩れないことと、ビルドした見本ページに疑似ロケールが残らないことのテストを足す
  - 依存: T2-1, T2-3
  - 画面: S01, S01a
  - 実施: Opus・high
- [x] T2-6 【エージェント】`docs/design_rules.md`を実装に合わせる（`Header`の`page`と`true`、`dimension-line`を使える面、狭い画面での`Figure`の表題欄）
  - 推奨: Sonnet・medium以上
  - 依存: T2-1
  - 実施: Opus・high

## Phase 3: Carbonの確認
Phaseの推奨: Opus・high以上
引き継ぎ: Phase 3は実装と検証（W3-1〜W3-3）がすべて通過。次はPhase 4のT4-1（推奨はSonnet・high以上）。手元の検査は`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4175番を空けて実行する。
- [x] T3-1 【エージェント】`tests/carbon/`に確認用のページを作る。Carbonのパッケージを、版を固定して開発用の依存に足す
  - 推奨: Sonnet・high以上
  - 依存: T1-5
  - 見本ページ（S01）と配布物には含めない
  - 実施: Opus・high
  - `bun run dev:carbon`で開く。`bx--`の世代（`index.html`）と`cds--`の世代（`web_components.html`）は、CSSが混ざらないようにページを分けた
- [x] T3-2 【エージェント】`carbon_theme.css`を直す。`data-theme`を付けた範囲での明暗の切り替え、`bx--`の世代での効き方、足りない変数を扱う
  - 依存: T3-1
  - 実施: Opus・high
  - `white.css`などの1テーマだけのCSSは色を直書きしていて効かないため、`css/all.css`を前提にした（impleの6節の見立てと異なる）
- [x] T3-3 【エージェント】Carbonのテスト（明暗、一部だけのダーク、axe、計算後の色）を書き、`check`に加える
  - 依存: T3-2
  - 実施: Opus・high
  - ビルドでCSSの順番が入れ替わるとCarbonの青に戻る問題が見つかり、`carbon_theme.css`のセレクターの優先度を上げて直した
- [x] T3-4 【エージェント】`docs/design_rules.md`の「IBM Carbonと一緒に使う」に、読み込む順番、確かめた部品と版、残る制限を書く
  - 推奨: Sonnet・medium以上
  - 依存: T3-3
  - 実施: Opus・high

## Phase 4: 配布とリリース準備
Phaseの推奨: Sonnet・high以上
引き継ぎ: T4-1〜T4-7は完了。W4-1〜W4-3は通過。次はW4-4とW4-5（ユーザー）、W4-6（推奨はSonnet・high以上）。手元の検査は`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4175番を空けて実行する。
- [x] T4-1 【エージェント】`design/illustrator/fonts.json`と`scripts/build_illustrator_zip.ts`を作り、書体のハッシュを確かめてzipにまとめる
  - 依存: T1-5
  - 実施: Sonnet・high
  - `bun run package:illustrator`で作る。Bun 1.4.5はzipを書けないので`fflate` 0.8.4を足した。IBM Plex Sans JPは`ttf/hinted`
- [x] T4-2 【エージェント】`release.yml`を作る（版の一致、`check`、tgzとzip、ドラフト）
  - 依存: T1-6, T4-1
  - 実施: Sonnet・high
  - 説明文は`CHANGELOG.md`の該当する版の節から取る
- [x] T4-3 【エージェント】`CHANGELOG.md`を作り、0.1.0の内容を書く
  - 推奨: Sonnet・medium以上
  - 依存: T2-6, T3-4, T4-1
  - 実施: Sonnet・high
  - 日付は2026-12-28。W4-7で公開の時期に合わせて確かめる
- [x] T4-4 【エージェント】READMEを使う人向けに書き直し、見本ページのスクリーンショットを`docs/images/`に置く
  - 依存: T2-3, T3-4, T4-1
  - 実施: Sonnet・high
- [x] T4-5 【エージェント】`CONTRIBUTING.md`に、辞書、Carbonの確認、zip、リリースの手順を足す
  - 推奨: Sonnet・medium以上
  - 依存: T4-2, T4-3
  - 実施: Sonnet・high
- [x] T4-6 【エージェント】GitHubのAbout欄の文案（英語の説明文とトピック）を示す
  - 推奨: Sonnet・medium以上
  - 依存: T4-4
  - 実施: Sonnet・high
  - 説明文：`Angular, drafting-inspired design system: design tokens, CSS, Svelte 5 components, an IBM Carbon theme and Illustrator scripts.`
  - トピック：`design-system` `design-tokens` `css` `svelte` `svelte5` `component-library` `carbon-design-system` `dark-mode` `adobe-illustrator` `extendscript`。Webサイトは空欄
- [x] T4-7 【ユーザー】`Fuchizel`の商標を調べ、この名前で公開してよいかを決める
  - 名前を変える場合は、仕様変更として扱う
  - この名前で公開する（ユーザーの調査：同名の登録商標、GitHubのリポジトリ、npmのパッケージは見当たらない）。npmへの公開と商標登録は未定
