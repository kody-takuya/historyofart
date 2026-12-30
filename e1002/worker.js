// reTerminal E1002 が3時間ごとに読む2行: 天気、メモ。メモは鍵を持つ本体にだけ返す
const FORECAST = 'https://www.jma.go.jp/bosai/forecast/data/forecast/130000.json';

const day = t => t.slice(0, 10);
const jst = ms => new Date(ms + 9 * 3600e3).toISOString();

// 気象庁の予報 → 「晴れ時々くもり 12/3℃ 10%」。18時からは明日の分
export function weather(json, ms) {
  const now = jst(ms), late = +now.slice(11, 13) >= 18;
  const date = day(late ? jst(ms + 86400e3) : now);
  const [sky, rain, temp] = json[0].timeSeries;
  const at = (series, code) => series.areas.find(a => a.area.code === code);

  const i = sky.timeDefines.findIndex(t => day(t) === date);
  if (i < 0) return '';
  const words = at(sky, '130010').weathers[i].split('所により')[0].replace(/\s/g, '')
    .replace(/^(晴れ|くもり|雨|雪)(?!時々|一時|後|のち|か|で|$)/, '$1 ');

  const pops = at(rain, '130010').pops.filter((p, k) => p !== '' && day(rain.timeDefines[k]) === date).map(Number);
  // 9時の値が最高、0時の値が最低。発表日当日の最低は意味のない値
  const t = {};
  temp.timeDefines.forEach((d, k) => { if (day(d) === date) t[d.slice(11, 13)] = at(temp, '44132').temps[k]; });
  const low = day(json[0].reportDatetime) === date ? '' : t['00'];
  const heat = [t['09'], low].filter(Boolean).join('/');

  return [late ? '明日' : '', words, heat && heat + '℃', pops.length ? Math.max(...pops) + '%' : ''].filter(Boolean).join(' ');
}

export default {
  async fetch(request, env) {
    const line = async f => { try { return (await f()).replace(/\s+/g, ' ').trim(); } catch (e) { console.log(e.message); return ''; } };
    const [sky, memo] = await Promise.all([
      line(async () => {
        const r = await fetch(FORECAST, { cf: { cacheTtl: 300, cacheEverything: true }, signal: AbortSignal.timeout(4000) });
        if (!r.ok) throw new Error(`jma ${r.status}`);
        return weather(await r.json(), Date.now());
      }),
      line(async () => {
        const key = request.headers.get('x-key');
        if (!key) return '';
        const row = await env.DB.prepare('SELECT text FROM memo WHERE id = 1 AND EXISTS (SELECT 1 FROM device WHERE key = ?)').bind(key).first();
        return row?.text ?? '';
      }),
    ]);
    return new Response(`${sky}\n${memo}\n`, { headers: { 'content-type': 'text/plain; charset=utf-8', 'cache-control': 'no-store' } });
  },
};
