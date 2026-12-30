// node test.mjs
import assert from 'node:assert/strict';
import worker, { weather } from './worker.js';
const T = (d, h) => `2026-12-${d}T${String(h).padStart(2, '0')}:00:00+09:00`, ms = (d, h) => Date.parse(T(d, h));
const make = (at, sky, rain, temp) => [{ reportDatetime: at, timeSeries: [
  { timeDefines: sky.map(x => x[0]), areas: [{ area: { code: '130020' }, weathers: sky.map(() => '別') }, { area: { code: '130010' }, weathers: sky.map(x => x[1]) }] },
  { timeDefines: rain.map(x => x[0]), areas: [{ area: { code: '130010' }, pops: rain.map(x => x[1]) }] },
  { timeDefines: temp.map(x => x[0]), areas: [{ area: { code: '44132' }, temps: temp.map(x => x[1]) }, { area: { code: '44172' }, temps: temp.map(() => '99') }] }] }];
const am = make(T(30, 5), [[T(30, 5), '晴れ　夜　くもり　所により　雨'], [T(31, 0), 'くもり　時々　晴れ']],
  [[T(30, 6), '0'], [T(30, 12), '20'], [T(30, 18), '10'], [T(31, 0), '30'], [T(31, 6), '40']], [[T(30, 9), '12'], [T(30, 0), '12'], [T(31, 0), '3'], [T(31, 9), '9']]);
const pm = make(T(30, 17), [[T(30, 17), 'くもり'], [T(31, 0), '雪　か　雨']], [[T(30, 18), '10'], [T(31, 0), '30'], [T(31, 6), '40']], [[T(31, 0), '-1'], [T(31, 9), '5']]);
assert.equal(weather(am, ms(30, 6)), '晴れ 夜くもり 12℃ 20%');
assert.equal(weather(am, ms(30, 15)), '晴れ 夜くもり 12℃ 20%');
assert.equal(weather(pm, ms(30, 18)), '明日 雪か雨 5/-1℃ 40%');
assert.equal(weather(pm, ms(31, 0)), '雪か雨 5/-1℃ 40%');
assert.equal(weather(am, ms(30, 18)), '明日 くもり時々晴れ 9/3℃ 40%');
assert.equal(weather(pm, ms(30, 17)), 'くもり 10%');
assert.equal(weather(am, ms(29, 9)), '');

globalThis.fetch = async () => Response.json(am);
const DB = { prepare: () => ({ bind: k => ({ first: async () => { if (k === 'x') throw new Error('d1'); return k === 'a' ? { text: ' 一行\n二行 ' } : null; } }) }) };
const ask = async key => (await worker.fetch(new Request('https://4stories.me/e1002', { headers: key ? { 'x-key': key } : {} }), { DB })).text();
assert.equal((await ask('a')).split('\n')[1], '一行 二行');
assert.equal((await ask('b')).split('\n')[1], '');
assert.equal((await ask()).split('\n').length, 3);
await assert.rejects(ask('x'));
globalThis.fetch = async () => new Response('', { status: 503 });
assert.equal(await ask('a'), '\n一行 二行\n');
console.log('ok');
