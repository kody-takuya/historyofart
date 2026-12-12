// TTS が音声の末尾に付けることがある、音声でないノイズ（最後の発話の直後に出る 0.2 秒ほどの「ザッ」）を取り除く。
// 24kHz/16bit/mono の PCM を受け取り、フェードアウトと無音を付けた PCM を返す。
const RATE = 24000;
const TAIL = Math.floor(RATE * 0.7); // ノイズを探すのは末尾 0.7 秒
const QUIET = 300; // これより小さい RMS は発話の切れ目とみなす

export function cleanTail(pcm, { log = console.log } = {}) {
  const n = Math.floor(pcm.length / 2);
  const s = new Int16Array(n);
  for (let i = 0; i < n; i++) s[i] = pcm.readInt16LE(i * 2);

  const stat = (from, len) => {
    let a = 0, m = 0;
    for (let i = from; i < from + len; i++) { a += s[i] * s[i]; m += s[i]; }
    return { rms: Math.sqrt(a / len), mean: m / len };
  };
  const scanFrom = Math.max(0, n - TAIL);
  let noiseStart = -1;

  // (1) 音声でないデータ：20ms ごとに見て、大きくて直流（平均値）に大きく偏った区間。
  //     バイト列を PCM として読むとこうなり、普通の発話ではまず出ない。2 区間以上あればノイズとみなす。
  const W = RATE / 50;
  const biased = [];
  for (let i = scanFrom; i + W <= n; i += W) {
    const { rms, mean } = stat(i, W);
    if (rms > 800 && Math.abs(mean) > 0.25 * rms) biased.push(i);
  }
  if (biased.length >= 2) noiseStart = biased[0];

  // (2) クリッピングした破裂音（以前からのもの）。
  for (let i = scanFrom; i < n; i++) if (Math.abs(s[i]) >= 32000) { if (noiseStart < 0 || i < noiseStart) noiseStart = i; break; }

  let end = n, fadeLen = Math.floor(RATE * 0.2);
  if (noiseStart >= 0) {
    // ノイズの手前 150ms 以内で、発話が途切れた静かな所まで戻って切る
    const win = RATE / 100;
    const back = Math.max(0, noiseStart - Math.floor(RATE * 0.15));
    let cut = -1, minAt = noiseStart, min = Infinity;
    for (let i = noiseStart - win; i >= back; i -= win) {
      const { rms } = stat(i, win);
      if (rms < min) { min = rms; minAt = i; }
      if (rms < QUIET) {
        cut = i;
        while (cut - win >= back && stat(cut - win, win).rms < QUIET) cut -= win;
        break;
      }
    }
    end = cut >= 0 ? cut + win : minAt;
    // 切り口は発話の後の静かな所なので、最後の発話を削らないよう短いフェードにする
    fadeLen = cut >= 0 ? win : Math.floor(RATE * 0.03);
    log(`末尾のノイズを ${((n - end) / RATE).toFixed(2)} 秒分除去しました`);
  }

  // 末尾をフェードアウトし、その後に 300ms の無音を足す
  const fade = Math.min(end, fadeLen);
  for (let i = 0; i < fade; i++) s[end - fade + i] = Math.round(s[end - fade + i] * (1 - i / fade));
  const out = Buffer.alloc((end + Math.floor(RATE * 0.3)) * 2);
  for (let i = 0; i < end; i++) out.writeInt16LE(s[i], i * 2);
  return out;
}
