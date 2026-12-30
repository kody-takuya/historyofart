# reTerminal E1002

電子ペーパーのフォトフレームが3時間ごとに読む `https://4stories.me/e1002`。1行目が東京地方の天気（気象庁の予報を短くしたもの）、2行目がメモです。

- メモは Cloudflare D1 の `e1002` にあります。`UPDATE memo SET text = '…'`
- メモは `x-key` が `device` 表の鍵と合う時だけ返します
- `main` に push すると `.github/workflows/e1002.yml` が反映します
