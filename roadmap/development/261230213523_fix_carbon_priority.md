# Carbonとの優先順位の修正

## 261230213523 Fuchizelを優先し、Carbonはない部品を補うだけだと明記した

- **対象**：`docs/design_rules.md`、`README.md`
- **内容**：「IBM Carbonと一緒に使う」の「部品がCarbonにあるときは、Carbonの部品を使う」を、「Fuchizelにある部品は、必ずFuchizelのものを使う。Carbonは、Fuchizelにない部品を補うときだけ使う」に直した。Svelteの部品を使えない環境では`fz-`のクラスで書くことと、確かめた部品の表にある`Button`などは色の比較用であることも足した。READMEの説明も合わせた
- **理由**：優先順位が意図と逆に書かれていて、Fuchizelを使う別のプロジェクトで、エージェントがどちらの部品を使うか判断できなかった。スペックシート v2の「複雑な部品は作らず、Carbonの部品に`carbon_theme.css`を当てる」とは食い違わないので、仕様は変えていない
