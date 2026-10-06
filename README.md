# komorebi-ec-sample

架空の生活雑貨メーカー「こもれびリビング」の自社オンラインショップ「こもれびストア」を作り直している、という設定のサンプルリポジトリです。
AIコーディングエージェントの使い方を学ぶ書籍の練習用で、本文のレシピはすべてこのリポジトリで試せます。

登場する会社・人物・商品・データはすべて架空です（[NOTICE.md](NOTICE.md)）。

## 構成

| ディレクトリ | 内容 |
|---|---|
| `packages/domain` | 金額・消費税・ポイント・のし・住所の業務ルール |
| `packages/db` | PostgreSQL のマイグレーション（SQL）、Drizzle のテーブル定義、開発用データ |
| `apps/web` | Webフロント（注文画面の金額表示） |
| `apps/api` | APIサーバー（Hono。商品API、注文確認メール、領収書、リクエストの検証） |
| `batch` | ポイント有効期限、出荷指示データ（Shift_JIS） |
| `docs` | 要件定義書、技術設計書、用語集、オンボーディングメモ、テンプレート |
| `test-support` | テスト用の商品マスタ |

## セットアップ

コマンドは Windows の PowerShell で実行する前提で書いています。

### Node.js のバージョンを合わせる

`pnpm install` の前に、Node.js を `.node-version` に書かれたバージョン（22）に切り替えてください。ほかのバージョンでは `pnpm install` が `ERR_PNPM_UNSUPPORTED_ENGINE` で止まります（`package.json` の `engines` と `.npmrc` の `engine-strict=true` のため）。

[fnm](https://github.com/Schniz/fnm) を使う場合の手順です。

```powershell
winget install Schniz.fnm   # fnm が入っていない場合だけ
fnm env --use-on-cd --shell powershell | Out-String | Invoke-Expression
fnm install                 # .node-version のバージョンを入れる
fnm use                     # .node-version のバージョンに切り替える
node -v                     # v22.x と表示されれば OK
```

2行目の `fnm env ...` は、PowerShell を開くたびに必要です。毎回打たずに済ませるには、この行を `$PROFILE`（PowerShell のプロファイル）に追記してください。

### 依存のインストールとテスト

```powershell
pnpm install
pnpm test
```

### APIとデータベース

APIを動かすときは、PostgreSQL を Docker で起動してからデータを入れます。

```powershell
cp .env.example .env
docker compose up -d db
pnpm db:migrate
pnpm db:seed
pnpm dev:api
```

`docker compose up -d db` が `Bind for 0.0.0.0:5432 failed: port is already allocated` で失敗するときは、ほかの PostgreSQL（別の案件のコンテナなど）が 5432 番を使っています。次のコマンドで、使っているものを確かめられます。

```powershell
docker ps --filter "publish=5432"
Get-NetTCPConnection -LocalPort 5432 -State Listen
```

ほかのものは止めずに、こちらのポートを変えてください。`.env` の `DB_PORT` を空いている番号（例：`DB_PORT=5433`）にしてから、`docker compose up -d db` をもう一度実行します。Docker のポート設定と `pnpm db:migrate`／`db:seed`／`dev:api` の接続先は、どちらも `.env` の `DB_PORT` を読むので、変えるのはこの1か所だけです。DBeaver や psql などのツールで接続するときも、ポートを同じ番号にしてください。

`http://localhost:8787/api/products` で商品一覧が返れば成功です。単体テスト（`pnpm test`）は Docker なしで動きます（メモリ上の PostgreSQL＝PGlite を使います）。

## よく使うコマンド

| コマンド | 内容 |
|---|---|
| `pnpm lint` | ESLint |
| `pnpm typecheck` | 型チェック |
| `pnpm test` | 単体テスト（Vitest） |
| `pnpm db:migrate` / `pnpm db:seed` | マイグレーション／開発用データ |
| `pnpm dev:api` | APIサーバーを起動（http://localhost:8787） |

## ブランチとPR

`feature/KEC-xx-短い説明` でブランチを作り、`develop` へPRを出します。`develop` と `main` には直接pushしません。

## ライセンス

MIT（[LICENSE](LICENSE)）
