# fuchizel 0.1.0 walk

## Phase 1: 土台（改行、コマンド、CI）
- [x] W1-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T1-5
  - 実施: Sonnet・medium
- [x] W1-2 【エージェント】`core.autocrlf=true`で取り出し直した写しでも、`bun run check`が通る。PowerShellとGit Bashの両方で、`bun run package`を2回続けて実行できる
  - 推奨: Sonnet・medium以上
  - 依存: T1-1, T1-2, W1-1
  - 写しは作業用のフォルダーに作り、このリポジトリのファイルと履歴には触れない
  - 実施: Sonnet・medium
- [x] W1-3 【エージェント】足した検査が、わざと入れた間違い（値のずれ、色の直書き、コントラスト不足）をそれぞれ見つける
  - 推奨: Sonnet・medium以上
  - 依存: T1-3, T1-4, W1-1
  - 実施: Sonnet・medium
- [x] W1-4 【ユーザー】pushして、WindowsとUbuntuのCIが両方とも通ることを確認する
  - 依存: T1-6

## Phase 2: 見本ページ（S01、S01a）
- [x] W2-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T2-1, T2-4, T2-5
  - 実施: Sonnet・high
- [x] W2-2 【エージェント】見本ページが、S01のモックと構造で一致する（要素の有無と順序、S01aへの変化、明暗の切り替え、文言の辞書キー、対応する部品）
  - 依存: W2-1
  - 画面: S01, S01a
  - 一致。差は、開発時だけの疑似ロケールの切り替えボタンと、見出し「FrameとTitleBlock」を辞書から引くこと（モックは直書き）の2点で、どちらも想定どおり
  - 実施: Sonnet・high
- [x] W2-3 【ユーザー】モックと`bun run dev`の見本ページを並べて、幅1280pxと320px、明暗で見た目を確認する。疑似ロケールに切り替え、`［］`で囲まれていない文言と崩れがないことも見る
  - 依存: W2-1
  - 画面: S01, S01a

## Phase 3: Carbonの確認
- [x] W3-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T3-3
  - 実施: Opus・high
- [x] W3-2 【エージェント】確認用のページで、Carbonの既定の色が残る場所を洗い出し、直したものと、制限として書いたものに漏れがないことを確かめる
  - 依存: T3-4, W3-1
  - 確認用のページでは、通常・ホバー・押した状態・フォーカスと、開いた一覧・カレンダー・Modalの明暗で漏れなし（残るのは注意の記号の黒とModalの後ろの面だけで、制限に記載済み）。ページにない部品の制限の漏れは書き足した
  - 実施: Opus・high
- [x] W3-3 【ユーザー】確認用のページを明暗で開き、Carbonの部品がFuchizelの部品と並んで違和感がないかを見る
  - 依存: W3-1

## Phase 4: 配布とリリース準備
- [x] W4-1 【エージェント】`bun run check`が通る
  - 推奨: Sonnet・low以上
  - 依存: T4-5
  - 実施: Sonnet・high
- [x] W4-2 【エージェント】tgzを別の新しいSvelteKitプロジェクトに入れ、READMEの手順どおりに型検査とビルドが通る
  - 依存: T4-4, W4-1
  - Bun 1.4.5、`sv create`のminimal（SvelteKit 3、TypeScript 6）で、READMEのコードをそのまま入れた。Carbonの読み込み順も足して、型検査・ビルド・明暗の表示を確認
  - 実施: Sonnet・high
- [x] W4-3 【エージェント】zipの中身が`design/illustrator/`の並びと一致し、書体9ファイル、OFL、`LICENSE`、`NOTICE`が入っている
  - 推奨: Sonnet・medium以上
  - 依存: T4-1, W4-1
  - 39ファイル。`design/illustrator/`の25ファイルはバイト単位で一致し、ほかは書体9ファイル、OFL 3つ、`LICENSE`、`NOTICE`だけ。書体とOFLのハッシュは`fonts.json`と一致し、展開先で各スクリプトの`lib`の参照先がある
  - 実施: Sonnet・high
- [x] W4-4 【ユーザー】zipを展開し、入っている書体を入れたIllustratorで、`fuchizel_library.jsx`と`fuchizel_templates.jsx`が書体の不足を知らせずに動くことを確認する
  - 依存: W4-3
- [ ] W4-5 【ユーザー】READMEを使う人の立場で読み、開発者向けの情報が混ざっていないこと、手順と部品の説明が実物と合うことを確認する
  - 依存: T4-4
- [ ] W4-6 【エージェント】公開する前の確認として、ファイルとGitの履歴に、秘密の値や、出すつもりのない個人の情報がないかを調べて報告する
  - 依存: W4-1
- [ ] W4-7 【エージェント】リリース準備を仕上げる。版の表記、CHANGELOG、READMEの一致を確かめ、`timeline.md`にリリース準備 0.1.0の行を足し、コミットメッセージとタグのコマンドを示して停止する
  - 依存: T4-7, W4-2, W4-3, W4-4, W4-5, W4-6
- [ ] W4-8 【ユーザー】`v0.1.0`のタグをpushし、ドラフトに付いた2つのファイルを確かめる。About欄を設定し、リポジトリをpublicに変えてから、ドラフトを公開する
  - 依存: T4-6, W4-7
