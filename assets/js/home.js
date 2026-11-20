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


/* ---------- News スライド（中央の1枚＋左右にのぞく前後の記事） ---------- */
(function () {
  var root = document.querySelector('[data-news]');
  if (!root) return;
  var AUTO = 6000;                                   // 自動で次へ進む間隔（ミリ秒）
  var stage = root.querySelector('.hm-news__stage');
  var track = root.querySelector('.hm-news__track');
  var src = Array.prototype.slice.call(track.children);
  var N = src.length;
  if (!N) return;
  // 前後に同じ記事を複製して、端でも左右がのぞくように（ぐるっと一周）
  src.forEach(function (s) { track.insertBefore(s.cloneNode(true), src[0]); });
  src.forEach(function (s) { track.appendChild(s.cloneNode(true)); });
  var slides = Array.prototype.slice.call(track.children);
  var txt = root.querySelector('.hm-news__txt'), t = root.querySelector('.hm-news__t'),
      d = root.querySelector('.hm-news__date');
  var i = N, timer = 0, busy = false;

  function place(jump) {
    var s = slides[i];
    var x = stage.clientWidth / 2 - (s.offsetLeft + s.offsetWidth / 2);
    track.classList.toggle('is-jump', !!jump);
    track.style.transform = 'translate3d(' + x + 'px,0,0)';
    slides.forEach(function (el, k) { el.classList.toggle('is-on', k === i); el.tabIndex = k === i ? 0 : -1; });
  }
  function caption(first) {
    var s = slides[i];
    var set = function () {
      t.textContent = s.dataset.title;
      d.textContent = (s.dataset.cat ? s.dataset.cat.toUpperCase() + ' · ' : '') + 'Posted on ' + s.dataset.date;
      txt.classList.remove('is-out');
    };
    if (first) return set();
    txt.classList.add('is-out');
    setTimeout(set, 380);
  }
  function go(step) {
    if (busy) return;
    busy = true;
    i += step;
    place(false);
    caption(false);
    setTimeout(function () {
      if (i >= 2 * N) { i -= N; place(true); }
      else if (i < N) { i += N; place(true); }
      busy = false;
    }, 1120);
    restart();
  }
  function restart() { clearInterval(timer); timer = setInterval(function () { go(1); }, AUTO); }

  root.querySelector('[data-news-prev]').addEventListener('click', function () { go(-1); });
  root.querySelector('[data-news-next]').addEventListener('click', function () { go(1); });
  slides.forEach(function (el, k) {
    el.addEventListener('click', function (e) {          // 左右の写真を押したら、その記事を中央へ
      if (k === i) return;
      e.preventDefault();
      go(k > i ? 1 : -1);
    });
  });
  root.addEventListener('mouseenter', function () { clearInterval(timer); });
  root.addEventListener('mouseleave', restart);
  var sx = null;                                          // スマホのスワイプ
  stage.addEventListener('touchstart', function (e) { sx = e.touches[0].clientX; }, { passive: true });
  stage.addEventListener('touchend', function (e) {
    if (sx === null) return;
    var dx = e.changedTouches[0].clientX - sx; sx = null;
    if (Math.abs(dx) > 40) go(dx < 0 ? 1 : -1);
  });
  window.addEventListener('resize', function () { place(true); });

  place(true);
  caption(true);
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) restart();
})();
