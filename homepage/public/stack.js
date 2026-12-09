// 写真の束：開くたびにランダムな順に並べ、クリックで一番上の一枚を束の一番下へ送る
(function () {
  var photos = [
    ['photo-01.jpg', 'ソーホーのショーウィンドウの前を歩く人', 'SoHo, New York', 0, 0, -2],
    ['photo-02.jpg', 'アーチの並ぶ店先と行き交う人', 'SoHo, New York', 50, -34, 4],
    ['photo-03.jpg', 'ウールワース・ビルへ続くブロードウェイ', 'Broadway, New York', -60, 40, -6],
    ['photo-04.jpg', '秋の並木とブラウンストーンの歩道', 'New York', 36, 50, 6],
    ['photo-05.jpg', 'マンハッタン南端の高層ビルとブルックリン橋', 'Lower Manhattan, New York', -40, -46, 3],
    ['photo-06.jpg', '大雪のミッドタウンを渡る人', 'Midtown, New York', 70, 18, -4],
    ['photo-07.jpg', '吹雪の街角', 'Midtown, New York', 0, 0, 2],
    ['photo-08.jpg', '冬のセントラルパークの池', 'Central Park, New York', -50, -34, -4],
    ['photo-09.jpg', '道の先の青い鉄橋', 'Tokyo', 60, 40, 6],
    ['photo-10.jpg', '強い影の落ちる裏通り', 'Tokyo', -36, 50, -6],
    ['photo-11.jpg', '高架の下から見た信号', 'Ueno, Tokyo', 40, -46, -3],
    ['photo-12.jpg', '高架下の交差点を渡る人の波', 'Ueno, Tokyo', -70, 18, 4],
    ['photo-13.jpg', 'シャッターに落ちる木の影と歩く人', 'Japan', 0, 0, -2],
    ['photo-14.jpg', 'パチンコ店の前を歩く人', 'Japan', 50, -34, 4],
    ['photo-15.jpg', '不忍池の枯れ蓮とカモメ', 'Shinobazu Pond, Tokyo', -60, 40, -6],
    ['photo-16.jpg', '雨の日の古い建物の通り', 'Taipei', 36, 50, 6],
    ['photo-17.jpg', '看板の並ぶ通りとスクーター', 'Taipei', -40, -46, 3],
    ['photo-18.jpg', '夕暮れの夜市', 'Taipei', 70, 18, -4],
    ['photo-19.jpg', '雨の夜の通り', 'London', 0, 0, 2],
    ['photo-20.jpg', 'テラコッタの装飾のある街角の建物', 'Bloomsbury, London', -50, -34, -4],
    ['photo-21.jpg', 'リージェント・ストリートと赤いバス', 'Regent Street, London', 60, 40, 6],
    ['photo-22.jpg', '夕焼けの土手を歩く二人', 'Japan', -36, 50, -6],
    ['photo-23.jpg', '壁画のある街角', 'Ulaanbaatar', 40, -46, -3],
    ['photo-24.jpg', 'ソ連時代の建物', 'Ulaanbaatar', -70, 18, 4],
    ['photo-25.jpg', '草原の夕焼け', 'Mongolia', 0, 0, -2]
  ];
  var n = photos.length;
  var stack = document.getElementById('stack');
  var caption = document.getElementById('caption');
  var counter = document.getElementById('counter');

  // 開くたびに並びをランダムにする
  var order = [];
  for (var i = 0; i < n; i++) order.push(i);
  for (var k = n - 1; k > 0; k--) {
    var j = Math.floor(Math.random() * (k + 1));
    var t = order[k]; order[k] = order[j]; order[j] = t;
  }
  var step = 0, leaving = false;

  // 上から4枚だけ先に読み込み、残りはページの読み込みが終わってから読む
  var cards = photos.map(function (p) {
    var el = document.createElement('span');
    el.className = 'card';
    var img = document.createElement('img');
    img.alt = p[1];
    img.width = 1600; img.height = 1067;
    img.decoding = 'async';
    el.appendChild(img);
    stack.appendChild(el);
    return { el: el, img: img, src: '/photos/' + p[0] };
  });
  function load(i) { if (!cards[i].img.src) cards[i].img.src = cards[i].src; }
  for (var a = 0; a < 4; a++) load(order[a]);
  function loadRest() { for (var b = 0; b < n; b++) load(order[b]); }
  if (document.readyState === 'complete') setTimeout(loadRest, 300);
  else window.addEventListener('load', function () { setTimeout(loadRest, 300); });

  function render() {
    var top = order[0];
    photos.forEach(function (p, i) {
      var rank = order.indexOf(i);
      var move = 'translate(' + p[3] + 'px, ' + p[4] + 'px) rotate(' + p[5] + 'deg)';
      if (i === top && leaving) move = 'translate(-80%, 6%) rotate(' + (p[5] - 12) + 'deg)';
      cards[i].el.style.zIndex = n - rank;
      cards[i].el.style.transform = 'translate(-50%, -50%) ' + move;
    });
    caption.textContent = photos[top][2];
    counter.textContent = (step % n + 1) + ' / ' + n;
  }

  stack.addEventListener('click', function () {
    if (leaving) return;
    leaving = true;
    render();
    setTimeout(function () {
      order = order.slice(1).concat(order[0]);
      step += 1;
      leaving = false;
      for (var c = 0; c < 4; c++) load(order[c]);
      render();
    }, 420);
  });

  render();
})();
