/* ============================================================
   MALVIA — ホームのヒーロー・スライドショー
   [data-hero] の中の .hm-hero__bg を順番にクロスフェードします。
   写真を増やすときは index.html に .hm-hero__bg を足すだけ。
   ============================================================ */
(function () {
  var INTERVAL = 5200;   // 1枚を表示する時間（ミリ秒）

  var hero = document.querySelector('[data-hero]');
  if (!hero) return;
  var slides = hero.querySelectorAll('.hm-hero__bg');
  if (!slides.length) return;
  var imgs = hero.querySelectorAll('.hm-hero__bg img');

  function ready(img) {
    return new Promise(function (done) {
      if (!img || (img.complete && img.naturalWidth)) return done();
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    });
  }

  // 1枚目が読み込めたら表示 → 全部そろってから切り替え開始
  ready(imgs[0]).then(function () {
    slides[0].classList.add('is-on');
    if (slides.length < 2) return;
    return Promise.all(Array.prototype.map.call(imgs, ready)).then(function () {
      var i = 0;
      setInterval(function () {
        slides[i].classList.remove('is-on');
        i = (i + 1) % slides.length;
        slides[i].classList.add('is-on');
      }, INTERVAL);
    });
  });
})();
