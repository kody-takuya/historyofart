// AI News の画面写真：クリックで拡大して浮かせる。クリックか Esc で閉じる
(function () {
  var zoom = document.getElementById('zoom');
  if (!zoom || !zoom.showModal) return;
  var big = zoom.querySelector('img');
  document.querySelectorAll('.shots button').forEach(function (b) {
    b.addEventListener('click', function () {
      var img = b.querySelector('img');
      big.src = img.currentSrc || img.src;
      big.alt = img.alt;
      zoom.showModal();
    });
  });
  zoom.addEventListener('click', function () { zoom.close(); });
})();
