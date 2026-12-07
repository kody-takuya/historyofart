# 西洋美術史を学ぶ

芸術家の年表・解説ページ、毎朝のポッドキャスト付きブログ（毎週日曜は関東圏の美術展情報）を配信する静的サイトです。

- `data/artists/*.json` 芸術家データ（仕様は `docs/artist-schema.md`）
- `data/themes.json` 週替わりテーマ
- `content/posts/*.json` 生成された記事
- `scripts/` ビルド・画像検証（Wikimedia Commons）・Gemini による記事／音声生成
- `.github/workflows/` デプロイ（Cloud Run）と毎朝6時(JST)の自動生成

## 初回セットアップ
Google Cloud Shell で `scripts/gcp-setup.sh` を1回実行し、表示された値を GitHub の Secrets / Variables に登録します。

## 公開先
- https://4stories.me/historyofart/ （本番）
- Cloud Run 上でもサイトは `/historyofart/` の下に置いています（`nginx.conf`）。以前の `/posts/...` などの URL は `/historyofart/...` へ転送します。
- 4stories.me への公開は Cloudflare Worker（`cloudflare/`）が `4stories.me/historyofart*` だけを Cloud Run に中継しています。4stories.me のほかのパスは空いています。
- Worker は Deploy ワークフローが `wrangler deploy` で反映します。GitHub の Secrets に `CLOUDFLARE_API_TOKEN`（テンプレート「Edit Cloudflare Workers」＋ ゾーンの DNS 編集権限）が必要です（2026-12-07 登録済み）。未登録なら Cloud Run だけ更新します。

## ローカル確認
```
node scripts/validate.mjs && node scripts/build.mjs && node scripts/serve.mjs
# 本番と同じサブパスで確かめるとき
BASE_PATH=/historyofart node scripts/build.mjs && BASE_PATH=/historyofart node scripts/serve.mjs
```
