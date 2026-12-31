# fuchizel 0.2.0 tasks

対象は、スペックシート（v2）の0.2.0の分。0.3.0のFigma用プラグインは含めない。設計は、同じタイムスタンプのimpleにある。Phase 1〜4は0.1.0で完了した分で、番号を続けるために残している。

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
引き継ぎ: Phase 4まで完了し、0.1.0を公開した（W4-8まで通過）。続きはPhase 5。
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

## Phase 5: 土台（core、配布物、HTMLの見本）
Phaseの推奨: Opus・high以上
引き継ぎ: Phase 5は、W5-5まですべて通過した。次はT6-1
- [x] T5-1 【エージェント】`packageManager`を`bun@1.5.0`に上げ、`CONTRIBUTING.md`の版も直す。ほかを変えないうちに`bun run check`が通ることを確かめる
  - 推奨: Sonnet・medium以上
  - 実施: Opus・high
- [x] T5-2 【エージェント】`src/core/`を作り、型、現在地の判定、階層の規則、記号などの値を移して、Svelteの部品から参照する。`TreeNav`の現在地は、末尾の`/`の違いを無視する
  - 依存: T5-1
  - 画面: S01
  - 公開する名前と型は、0.1.0から変えない
  - 実施: Opus・high
- [x] T5-3 【エージェント】`scripts/frameworks.ts`を作り、`build_package.ts`で`src/core/`とSvelteの部品を`dist/`にまとめる。配布物の中の参照を正しい場所に向け、JSONは値に変える
  - 依存: T5-2
  - 一覧に入れるのはSvelteだけ。`./svelte`の公開口は変えない
  - 実施: Opus・high
- [x] T5-4 【エージェント】HTMLの見本を作る（入力、0.1.0の部品から作った期待するHTML、そろえる処理、Svelteの検査用のページ）。ページをまとめてビルドして配る仕組みと、`preview:samples`も作る
  - 依存: T5-2, T5-3
  - 画面: S01, S01a
  - 実施: Opus・high
  - メモ: 期待するHTMLは`v0.1.0`の部品で書き出した52件で、今の部品と違うのは`tree_nav_trailing_slash`だけ。形式が木の写しなので、拡張子は`.txt`にした
- [x] T5-5 【エージェント】見本のページに、HTMLの比較、明暗と幅、axe、キーボードの検査を書き、`check:test`に加える
  - 依存: T5-4
  - 画面: S01, S01a
  - 実施: Opus・high
- [x] T5-6 【エージェント】`check:styles`、`check:messages`、`check:types`、`check:package`を、一覧にあるフレームワークと`src/core/`に従って調べる形に広げる
  - 推奨: Sonnet・high以上
  - 依存: T5-3
  - 実施: Opus・high

## Phase 6: React
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 6は、W6-5まですべて通過した。次はT7-1。手元の検査はPowerShellで`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4176番を空けて実行する。期待するHTMLを取り直すときは、`src/svelte`を`v0.1.0`に差し替えた写しで`tests/samples.spec.ts`を`--update-snapshots`付きで実行する
- [x] T6-1 【エージェント】Reactの依存、型検査の設定、配布物の変換、公開口`/react`を足し、一覧に加える。`Frame`と`TitleBlock`を作って、変換から型の読み込みまでを通す
  - 依存: T5-6
  - 実施: Sonnet・high
  - メモ: 見本の検査は、ページのあるものだけの一覧（`sample_frameworks`）に分けた
- [x] T6-2 【エージェント】状態を持たない部品を作る（`Button`、`Header`、`TreeNav`、`DataTable`、`Notice`、`CodeBlock`、`Figure`、`AppIcon`）
  - 依存: T6-1
  - 画面: S01
  - 実施: Sonnet・high
- [x] T6-3 【エージェント】`TextInput`、`Outline`、`OutlineSection`、`CaptionPanel`を作る。`'use client'`は、コンテキストを使うファイルだけに付ける
  - 推奨: Opus・high以上
  - 依存: T6-2
  - 画面: S01, S01a
  - 実施: Opus・high
  - メモ: `OutlineSection`を`Outline`の外で使ったときのエラー文を、`core.json`に足した（`outline_missing`）
- [x] T6-4 【エージェント】Reactの検査用のページを作り、HTMLの比較、表示、axe、キーボード、S01aの動き、サーバーとブラウザーの食い違いを検査する
  - 依存: T5-5, T6-3
  - 画面: S01, S01a
  - 実施: Sonnet・high
- [x] T6-5 【エージェント】`docs/usage/react.md`を書く（入れ方、読み込み、`TextInput`の値、セルの差し替え、Next.jsでの使い方）
  - 依存: T6-4
  - 実施: Sonnet・high

## Phase 7: Vue
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 7は、W7-4まですべて通過した。次はT8-1。手元の検査はPowerShellで`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4176番を空けて実行する。部品のpropsの型は`src/vue/props.ts`に書く
- [x] T7-1 【エージェント】Vueの依存、型検査の設定、配布物の変換、公開口`/vue`を足し、一覧に加える。`Frame`と`TitleBlock`を作って、変換から型の読み込みまでを通す
  - 推奨: Opus・high以上
  - 依存: T5-6
  - 実施: Opus・high
  - メモ: 見本の検査は、T7-4でページを作るまで、ページのあるものだけの一覧（`sample_frameworks`）に分けた
- [x] T7-2 【エージェント】状態を持たない部品を作る（`Button`、`Header`、`TreeNav`、`DataTable`、`Notice`、`CodeBlock`、`Figure`、`AppIcon`）。`DataTable`のセルで、行の型が推論されるようにする
  - 依存: T7-1
  - 画面: S01
  - 実施: Sonnet・high
- [x] T7-3 【エージェント】`TextInput`（`v-model`）、`Outline`、`OutlineSection`、`CaptionPanel`を作る
  - 依存: T7-2
  - 画面: S01, S01a
  - 実施: Sonnet・high
  - メモ: Vueの`autocomplete`の型は`Omit`できないほど大きいので、`TextInput`では文字列にした
- [x] T7-4 【エージェント】Vueの検査用のページを作り、HTMLの比較、表示、axe、キーボード、S01aの動き、サーバーとブラウザーの食い違いを検査する
  - 依存: T5-5, T7-3
  - 画面: S01, S01a
  - 実施: Sonnet・high
  - メモ: 検査用のページは`src/vue/`を読む。`dist/vue/`でも同じ検査が通ることは、手元で読み込み先を一時的に差し替えて確かめた
- [x] T7-5 【エージェント】`docs/usage/vue.md`を書く（入れ方、読み込み、`v-model`、セルの差し替え）
  - 依存: T7-4
  - 実施: Sonnet・high

## Phase 8: Astro
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 8は、W8-4まですべて通過した。次はT9-1。手元の検査はPowerShellで`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4176番を空けて実行する
- [x] T8-1 【エージェント】Astroの依存、型検査の設定、配布物への写し、公開口`/astro`を足し、一覧に加える。`Frame`と`TitleBlock`を作って、写しから型の読み込みまでを通す
  - 依存: T5-6
  - 実施: Sonnet・high
  - メモ: 見本の検査は、T8-3でページを作るまで、ページのあるものだけの一覧（`sample_frameworks`）に分けた。`class:list`は部品に渡すと`class`の文字列になるので、部品は`class`だけを受け取ればよい
- [x] T8-2 【エージェント】残りの部品を作る。`OutlineSection`の`level`と、`error`があるときの`TextInput`の`id`を必須にする
  - 依存: T8-1
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: エラー文2つ（`outline_level_missing`、`text_input_id`）を`core.json`に足した。テンプレートの`<!-- -->`は使う側のHTMLに出るので、コメントはフロントマターに書く
- [x] T8-3 【エージェント】Astroの検査用のページを作り、HTMLの比較、表示、axe、キーボード、JavaScriptが出ていないこと、間違った使い方でのエラーを検査する
  - 依存: T5-5, T8-2
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: Astroは属性を2回書くと先が残るので、`Notice`の`role`、`Button`と`TextInput`の`type`などは1つにまとめて渡す。`core.json`はまるごとビルドに入るので、疑似ロケールの埋め草の「〜」と`［］`はエラー文に使わない
- [x] T8-4 【エージェント】`docs/usage/astro.md`を書く（入れ方、読み込み、`level`、セルの差し替え、下の階層に置くときの現在地）
  - 依存: T8-3
  - 実施: Sonnet・high
  - メモ: 文書のコードは、`.tgz`を入れた別のプロジェクトで`astro check`（TypeScript 6）とビルドを通した。渡した`class`にページの`<style>`が当たるように、`class`だけを受け取る部品と`TextInput`の外側に範囲の印を付けた（`src/astro/scope.ts`）

## Phase 9: Hugo
Phaseの推奨: Sonnet・high以上
引き継ぎ: Phase 9の検証はすべて通過。次はT10-1
- [x] T9-1 【エージェント】`scripts/hugo.ts`を作り、0.154.0と0.173.2を、ハッシュを確かめて取得し、動かせるようにする
  - 依存: T5-6
  - 実施: Sonnet・high
  - メモ: 実行はWindowsだけで確かめた。Linuxは配布物の中身の一覧まで、macOSは`.pkg`の中の実行ファイルの位置までを確かめた（LinuxはW9-5のCIで通る）
- [x] T9-2 【エージェント】直下に`go.mod`と`hugo.toml`を置き、CSS、部品、ショートコード、`core.json`を割り当てる。`Frame`と`TitleBlock`を作り、`themes/`とモジュールの両方で読み込めることを両方の版で確かめる
  - 推奨: Opus・high以上
  - 依存: T9-1
  - 実施: Opus・high
  - メモ: 中身を囲む部品は、中身が空でも`with`で呼ぶ（ないとHugoのエラーで止まる）。囲みの中の`.`は渡した辞書なので、ページは`"page" .`のように渡す。空の`package.hugo.json`は、`hugo mod npm pack`に開発用の依存が混ざるのを防ぐ。どれも`docs/usage/hugo.md`と`CONTRIBUTING.md`に書く
- [x] T9-3 【エージェント】残りの部品（partial）を作る。`level`の間違いと、`id`のない`error`で、ビルドを止める
  - 依存: T9-2
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: `isset`は大文字を含むキーで版によって結果が違うので、`nil`と比べる。JSONの整数は小数として読まれるので、`internal/text.html`で整えてから出す
- [x] T9-4 【エージェント】ショートコード（`Frame`、`Notice`、`Figure`、`CaptionPanel`）を作る。`titleBlock`と`details`は`|`で区切る
  - 依存: T9-3
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: 中のショートコードの出力は、Markdownに通すと省かれるので、`internal/nested.html`で目印に置き換えてから戻す。仕様にない`class`と`id`の引数を受け取れる（`figure`は`class`だけ）
- [x] T9-5 【エージェント】Hugoの検査用のページを作り、HTMLの比較、表示、axe、キーボード、ショートコード、間違った使い方でのエラーを、両方の版で検査する。`check:styles`と`check:messages`の対象にも加える
  - 依存: T5-5, T9-4
  - 画面: S01
  - 実施: Sonnet・high
  - メモ: `scripts/frameworks.ts`を、配る`packaged`と、検査する`frameworks`に分けた。`scripts/hugo.ts`は、Playwrightから読み込めるように一番外側の`await`をなくした
- [x] T9-6 【エージェント】`docs/usage/hugo.md`を書く（モジュールと`themes/`での入れ方、CSSの結合、部品、ショートコード、`with partial`の中の変数、下の階層に置くときの現在地）
  - 依存: T9-5
  - 実施: Sonnet・high
  - メモ: 文書のコードを抜き出した新しいサイトを`themes/`の形で作り、両方の版でビルドした

## Phase 10: 文書とリリース準備（0.2.0）
Phaseの推奨: Sonnet・high以上
引き継ぎ: T10-1〜T10-5とW10-1〜W10-4は完了。`v0.2.0`のタグはpush済みだが、リリースは下書きのまま（W10-5の残りは公開とAbout欄）。W10-6は、Hugoの取得（モジュールと`themes/`、0.154.0と0.173.2）が通り、残りは公開後の`.tgz`のURLだけ（下書きの添付の中身は、手元のビルドと一致）。手元の検査はPowerShellで`PLAYWRIGHT_CHANNEL=msedge`を指定し、4173〜4176番を空けて実行する。公開した`v0.2.0`のタグは動かさない
- [x] T10-1 【エージェント】`docs/usage/css.md`と`docs/usage/svelte.md`を作り、READMEから使い方を移す。READMEは、環境の選び方、入手方法、制限（HugoモジュールにはGoとGitが要る）にする
  - 依存: T6-5, T7-5, T8-4, T9-6
  - 実施: Sonnet・high
  - メモ: 部品の表は`docs/usage/svelte.md`に移し、4つの使い方の文書のリンクを直した。`svelte.md`のコードは、このリポジトリの中で`svelte-check`を通した（新しいSvelteKitのプロジェクトでの確認はW10-2）
- [x] T10-2 【エージェント】`CONTRIBUTING.md`と`docs/design_rules.md`を、5つのフレームワークに合わせる。見本の足し方、Hugoの用意、タグを動かさない決まりを書く
  - 推奨: Sonnet・medium以上
  - 依存: T10-1
  - 実施: Sonnet・high
- [x] T10-3 【エージェント】`ci.yml`の省く対象に`docs/usage/`を足し、`release.yml`の説明を今の配布物に合わせる
  - 推奨: Sonnet・medium以上
  - 依存: T10-1
  - 実施: Sonnet・high
- [x] T10-4 【エージェント】`package.json`の版を0.2.0にして説明文を直し、`CHANGELOG.md`に0.2.0の節を書く
  - 推奨: Sonnet・medium以上
  - 依存: T10-2, T10-3
  - 実施: Sonnet・high
- [x] T10-5 【エージェント】GitHubのAbout欄の文案（英語の説明文とトピック）を、5つのフレームワークに合わせて示す
  - 推奨: Sonnet・medium以上
  - 依存: T10-1
  - 実施: Sonnet・high
  - メモ: 説明文は`Fuchizel: an angular, drafting-inspired design system with design tokens, CSS, components for Svelte, React, Vue, Astro and Hugo, an IBM Carbon theme and Illustrator scripts.`。Webサイトは空欄。トピックは`design-system` `design-tokens` `css` `ui-components` `svelte` `react` `vue` `astro` `hugo` `hugo-module` `illustrator`
