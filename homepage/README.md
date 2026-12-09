# 4stories.me（個人サイト）

https://4stories.me/ の直下に置く個人サイトです。静的ファイルだけで、Cloudflare Workers（静的アセット）で配信します。

- `public/` がサイトの中身（`index.html`、`style.css`、`stack.js`、写真）
- `main` に `homepage/` の変更を push すると `.github/workflows/homepage.yml` が `wrangler deploy` で反映します（Secrets の `CLOUDFLARE_API_TOKEN` を使用）
- ルートは `4stories.me/*`。`4stories.me/historyofart*` は美術史サイト側の Worker のほうが具体的なルートなので、そちらが優先されます
