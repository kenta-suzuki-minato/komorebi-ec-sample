# レビューの指示（こもれびストア）

指摘は日本語で書く。

## Important にする指摘

次のどれかに当たるものだけを Important にする。それ以外は Nit まで。

- 消費税・ポイント・包装料の金額が、AGENTS.md の業務ルールと違う
- 税額を calcOrderTotals（packages/domain/src/tax.ts）以外で計算している
- calcOrderTotals 以外の関数で、金額に Math.round／Math.floor／Math.ceil を使っている
- テストの期待値を、要件ではなく実装の結果に合わせて書き換えている
- 個人情報、パスワード、トークン、.env の中身がコードやログに出ている

## 必ず見ること

- package.json を変えたのに pnpm-lock.yaml が変わっていない（またはその逆）
- PR の説明に「AIツールを使った箇所」がある（チームルール4）

## 指摘しないこと

- CI が確かめていること：lint、書式、型エラー
- 命名、改行、書き方の好み
- pnpm-lock.yaml の中身の行ごとの差分

## Nit の上限

Nit は1回のレビューで3件まで。

## 根拠

業務ルールの指摘には、違反しているコードの file:line と、ルールの出どころ（AGENTS.md の節、要件定義書の章）を書く。名前から推測しただけの指摘はしない。
