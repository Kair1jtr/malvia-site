/* ============================================================
   MALVIA — 共通ヘッダー / フッター / ページ表示エフェクト（全ページ共通）

   使い方：どのHTMLでも、</body> の直前にこの1行を書くだけ。

     <script src="../assets/js/layout.js"></script>     ← products/ の中
     <script src="assets/js/layout.js"></script>        ← トップ階層

   ・ヘッダーとフッターの置き場所（#site-header / #site-footer）が無くても、
     自動で <body> の先頭と末尾に作ります。
   ・共通CSSも自動で読み込みます（<link> を書き忘れても崩れません）。
   ・今どのページか、階層の深さも自動で判定します。
   ・最初に開いたときは「波」、ページ移動のときは「潮」のエフェクトが入ります。

   → 新しいHTMLに差し替えるときも、この1行さえ残っていれば
     ヘッダー・フッター・エフェクトは消えません。
   ============================================================ */
(function () {
  var html = document.documentElement;

  /* ---------- 1. このスクリプトの場所からサイトのルートを求める ---------- */
  var self = document.currentScript || (function () {
    var s = document.getElementsByTagName('script');
    return s[s.length - 1];
  })();
  var root = self.src.replace(/assets\/js\/layout\.js.*$/, '');   // 例 https://…/malvia-site/

  /* ---------- 2. 今どのページかを自動判定 ---------- */
  var file = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
  var inProducts = /\/products\//.test(location.pathname);
  var page =
    inProducts ? 'product' :
    (file === '' || file === 'index.html') ? 'home' :
    file === 'about.html' ? 'about' :
    file === 'company.html' ? 'company' :
    file === 'order.html' ? 'order' : 'product';
  document.body.setAttribute('data-page', page);

  /* ---------- 3. 共通CSSを自動で読み込む（書き忘れ対策） ---------- */
  function needCss(path) {
    var links = document.querySelectorAll('link[rel="stylesheet"]');
    for (var i = 0; i < links.length; i++) {
      if ((links[i].getAttribute('href') || '').indexOf(path) !== -1) return false;
    }
    return true;
  }
  function addCss(path) {
    if (!needCss(path)) return;
    var l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = root + path;
    document.head.insertBefore(l, document.head.firstChild);   // ページ独自のCSSを邪魔しない
  }
  addCss('assets/css/style.css');
  if (page === 'product') addCss('assets/css/product.css');

  /* ============================================================
     4. 設定 — ここを直せば全ページに反映されます
     ============================================================ */
  var MENU = [
    { key: 'home',    label: 'HOME',    href: root + 'index.html' },
    { key: 'about',   label: 'ABOUT',   href: root + 'about.html' },
    { key: 'company', label: 'COMPANY', href: root + 'company.html' },
    { key: 'order',   label: 'ORDER',   href: root + 'order.html' }
  ];

  var PRODUCTS = [
    { key: 'malibu', label: 'MALIBU', href: root + 'products/malibu.html' },
    { key: 'venice', label: 'VENICE', href: root + 'products/venice.html' },
    { key: 'rincon', label: 'RINCON', href: root + 'products/rincon.html' }
  ];
  var PRICE = '¥55,000（税込）';   // 商品ページ下の「ORDER」バーに出す価格

  var INSTAGRAM = 'https://www.instagram.com/malviafootwearjapan/';
  var TAGLINE = 'Crafting timeless elegance through innovative design and uncompromising quality.';

  // ページ表示エフェクト
  var FX = {
    intro: false,       // 最初に開いたときの「波」（true でオン）
    transition: true,   // ページ移動のときの「潮」（false でオフ）
    introHold: 1800,    // 波が引くまで、ロゴを見せる時間（ミリ秒）
    navy: '#062643',    // 紺（変えるときは style.css の html::after の色も合わせる）
    gold: '#C9A96A'     // 金（水平線・波頭）
  };
  /* ========================================================== */

  /* ---------- 5. ページ表示エフェクトを開始（中身はこのファイルの一番下） ---------- */
  try {
    effects();
  } catch (err) {
    Array.prototype.forEach.call(document.querySelectorAll('.fx'), function (n) { n.parentNode.removeChild(n); });
    html.classList.add('fx-ready');
  }

  /* ---------- 6. ヘッダー／フッターを作って差し込む ---------- */
  function navLinks(cls) {
    return MENU.map(function (m) {
      var active = m.key === page ? ' is-active' : '';
      return '<a class="' + cls + active + '" href="' + m.href + '">' + m.label + '</a>';
    }).join('');
  }

  var headerHtml = ''
    + '<div class="hd__in">'
    +   '<a class="hd__logo" href="' + root + 'index.html">MALVIA</a>'
    +   '<nav class="hd__nav" aria-label="メインメニュー">' + navLinks('hd__link') + '</nav>'
    + '</div>';

  var footerHtml = ''
    + '<div>'
    +   '<a class="ft__brand" href="' + root + 'index.html"><img src="' + root + 'assets/img/malvia-logo.png" alt="MALVIA FOOTWEAR JAPAN MADE"></a>'
    +   '<p class="ft__about">' + TAGLINE + '</p>'
    +   '<a class="ft__ig" href="' + INSTAGRAM + '" target="_blank" rel="noopener">'
    +     '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="2" y="2" width="20" height="20" rx="5"></rect><circle cx="12" cy="12" r="4"></circle><circle cx="17.5" cy="6.5" r="1"></circle></svg>'
    +     'INSTAGRAM'
    +   '</a>'
    + '</div>'
    + '<div class="ft__col">'
    +   '<div class="ft__label">EXPLORE</div>'
    +   navLinks('')
    + '</div>'
    + '<div class="ft__col">'
    +   '<div class="ft__label">COLLECTION</div>'
    +   PRODUCTS.map(function (p) { return '<a href="' + p.href + '">' + p.label + '</a>'; }).join('')
    + '</div>';

  var h = document.getElementById('site-header');
  if (!h) {
    h = document.createElement('header');
    h.id = 'site-header';
    document.body.insertBefore(h, document.body.firstChild);
  }
  h.className = 'hd';
  h.innerHTML = headerHtml;

  var f = document.getElementById('site-footer');
  if (!f) {
    f = document.createElement('footer');
    f.id = 'site-footer';
    document.body.appendChild(f);
  }
  f.className = 'ft';
  f.innerHTML = footerHtml;

  /* ---------- 6-2. 商品ページ：ずっとついてくる「ORDER」バー ---------- */
  if (page === 'product') {
    var model = file.replace(/\.html$/, '');
    var pr = PRODUCTS.filter(function (p) { return p.key === model; })[0];
    if (pr && !document.querySelector('.ob')) {
      var bar = document.createElement('a');
      bar.className = 'ob';
      bar.href = root + 'order.html?model=' + pr.key;
      bar.setAttribute('aria-label', pr.label + ' を注文する');
      bar.innerHTML = '<span class="ob__in">'
        + '<span class="ob__t"><span class="ob__n">' + pr.label + '</span><span class="ob__p">' + PRICE + '</span></span>'
        + '<span class="ob__c"><span class="ob__l">ご購入はこちら</span><span class="ob__s">ORDER</span></span>'
        + '</span>';
      document.body.appendChild(bar);
      /* ヒーローの中：MALIBU などの文字のすぐ下に、小さな「ご購入はこちら」 */
      var heroIn = document.querySelector('.pr-hero__in');
      if (heroIn && !heroIn.querySelector('.pr-hero__order')) {
        var ho = document.createElement('a');
        ho.className = 'pr-hero__order';
        ho.href = bar.href;
        ho.innerHTML = '<span class="pr-hero__order-l">ご購入はこちら</span><span class="pr-hero__order-s">ORDER · ' + PRICE + '</span>';
        heroIn.appendChild(ho);
      }
      /* ヒーローを過ぎたら、画面の下にバーを表示。フッターに近づくと隠れる */
      var obTick = function () {
        var hd = document.querySelector('.hd');
        var hdB = hd ? hd.getBoundingClientRect().bottom : 0;
        var hero = document.querySelector('.pr-hero');
        var pastHero = !hero || hero.getBoundingClientRect().bottom < hdB + 90;
        var ft = document.querySelector('.ft');
        var nearFt = ft && ft.getBoundingClientRect().top < window.innerHeight - 40;
        bar.classList.toggle('is-on', pastHero && !nearFt);
      };
      window.addEventListener('scroll', obTick, { passive: true });
      window.addEventListener('resize', obTick);
      obTick();
    }
  }

  /* ---------- 7. スクロールでふわっと表示（.reveal が付いた要素） ---------- */
  var targets = document.querySelectorAll('.reveal');
  if (targets.length && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    Array.prototype.forEach.call(targets, function (el, i) {
      el.style.transitionDelay = ((i % 4) * 0.08) + 's';
      io.observe(el);
    });
  } else {
    Array.prototype.forEach.call(targets, function (el) { el.classList.add('is-in'); });
  }

  /* ============================================================
     エフェクトの中身
       波     … サイトを開いたとき（タブごとに1回）。URLに ?intro を付けると毎回再生
       潮     … サイト内のリンクでページを移動したとき（波が下から満ちて、次のページで上へ引く）
     ============================================================ */
  function effects() {
    var reduced = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    var KEY_INTRO = 'malvia:intro';     // 波を再生したか（タブを閉じるとリセット）
    var KEY_NAV = 'malvia:nav';         // 移動先の名前（次のページへ受け渡す）
    var WH = 150;                       // 波の帯の高さ（px）
    var WAVES = [                       // 奥 → 手前。w=波の長さ amp=波の高さ dur=流れる速さ(秒)
      { w: 960, mid: 46,  amp: 24,  fill: FX.gold,   op: 0.55, dur: 7.2, rev: false },
      { w: 720, mid: 76,  amp: -20, fill: '#123C5E', op: 1,    dur: 5.4, rev: true  },
      { w: 840, mid: 104, amp: 16,  fill: FX.navy,   op: 1,    dur: 4.2, rev: false }
    ];
    var TIDE = [                        // 潮の波頭（奥 → 手前）
      { w: 900, mid: 70,  amp: 18,  fill: FX.gold,   op: 0.5,  dur: 6.0, rev: true  },
      { w: 640, mid: 96,  amp: -14, fill: '#123C5E', op: 1,    dur: 4.6, rev: false },
      { w: 780, mid: 118, amp: 12,  fill: FX.navy,   op: 1,    dur: 3.6, rev: true  }
    ];
    var TAIL = { w: 820, mid: 40, amp: 14, fill: FX.navy, op: 1, dur: 4.4, rev: false };   // 潮の後ろ側
    var leaving = false;
    var LABELS = {};
    MENU.concat(PRODUCTS).forEach(function (m) { LABELS[fileOf(m.href)] = m.label; });

    injectCss();

    var navLabel = read(KEY_NAV);
    save(KEY_NAV, null);
    var forceIntro = /[?&]intro(=|&|$)/.test(location.search);

    if (reduced) ready();
    else if (FX.intro && (forceIntro || !read(KEY_INTRO))) intro();
    else if (FX.transition && navLabel && navLabel.indexOf('dive|') === 0) diveIn(navLabel);
    else if (FX.transition && navLabel) enter(navLabel);
    else if (FX.transition) fade();
    else ready();

    if (!reduced && FX.transition) {
      document.addEventListener('click', onClick);
      window.addEventListener('pageshow', function (e) {     // ブラウザの「戻る」で戻ってきたとき
        if (!e.persisted) return;
        leaving = false;
        Array.prototype.forEach.call(document.querySelectorAll('.fx'), remove);
        enter(labelFor(location.pathname));
      });
    }

    /* ----- 波：ロゴが浮かび、波が引いてページが現れる ----- */
    function intro() {
      save(KEY_INTRO, '1');
      var o = mount('fx-intro is-block',
          '<div class="fx-sea">' + WAVES.map(waveSvg).join('') + '<div class="fx-sea__body"></div></div>'
        + '<div class="fx-mark"><img alt="" src="' + root + 'assets/img/malvia-logo.png"><i></i></div>');
      ready();

      var img = o.querySelector('img');
      var SKIP = ['pointerdown', 'keydown', 'wheel', 'touchstart'];
      var started = false, ebbed = false, timer = 0;
      later(o, FX.introHold + 4000);          // 何があっても最後は必ず消す
      SKIP.forEach(function (t) { window.addEventListener(t, ebb, { capture: true, passive: true }); });

      if (img.complete) start();
      else {
        img.addEventListener('load', start);
        img.addEventListener('error', start);
        setTimeout(start, 900);
      }

      function start() {
        if (started || ebbed) return;
        started = true;
        next(function () { o.classList.add('is-in'); });
        timer = setTimeout(ebb, FX.introHold);
      }
      function ebb() {
        if (ebbed) return;
        ebbed = true;
        clearTimeout(timer);
        SKIP.forEach(function (t) { window.removeEventListener(t, ebb, { capture: true }); });
        next(function () { o.classList.add('is-ebb'); });
        setTimeout(function () { o.classList.remove('is-block'); }, 300);
        later(o, 1900);
      }
    }

    /* ----- 潮：波が下から満ちて画面を覆う → 次のページで上へ引いていく ----- */
    function tide(label, cls) {
      var o = mount('fx-tide ' + cls,
          '<div class="fx-tide__water">'
        +   '<div class="fx-tide__crest">' + TIDE.map(waveSvg).join('') + '</div>'
        +   '<div class="fx-tide__body"></div>'
        +   '<div class="fx-tide__tail">' + waveSvg(TAIL) + '</div>'
        + '</div>'
        + '<div class="fx-tide__mark"><img alt="" src="' + root + 'assets/img/malvia-wave.png"><span></span></div>');
      o.style.setProperty('--v', window.innerHeight + 'px');
      o.querySelector('.fx-tide__mark span').textContent = label;
      return o;
    }
    function leave(url, label) {                              // 今のページ：潮が満ちる
      if (leaving) return;
      leaving = true;
      save(KEY_NAV, label);
      var o = tide(label, 'is-block');
      next(function () { o.classList.add('is-closed'); });
      setTimeout(function () { location.href = url; }, 1000);
    }
    function enter(label) {                                   // 次のページ：潮が引く
      var o = tide(label, 'is-closed');
      ready();
      later(o, 1900);
      next(function () {
        o.classList.remove('is-closed');
        o.classList.add('is-gone');
      });
    }
    function onClick(e) {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || a.hasAttribute('download') || (a.target && a.target !== '_self')) return;
      var raw = a.getAttribute('href');
      if (!raw || raw.charAt(0) === '#' || /^(mailto:|tel:|javascript:)/i.test(raw)) return;
      var u = new URL(a.href, location.href);
      var same = u.protocol === 'file:' ? location.protocol === 'file:' : u.origin === location.origin;
      if (!same) return;                                                                        // 外部サイト
      if (u.pathname === location.pathname && u.search === location.search && u.hash) return;  // 同じページ内
      e.preventDefault();
      var sec = a.closest('[data-dive]');
      if (sec && sec.querySelector('img')) return dive(sec, u.href, labelFor(u.pathname));
      leave(u.href, labelFor(u.pathname));
    }

    /* ----- 写真の中へ：HOMEの写真が画面いっぱいに広がり、そのまま次のページのヒーローへ溶け込む ----- */
    function diveHtml(src, label) {
      return '<div class="fx-dive__ph"><img alt="" src="' + src + '"></div>'
        + '<div class="fx-dive__veil"></div>'
        + '<div class="fx-dive__mark"><i></i><span>' + label + '</span></div>';
    }
    function dive(sec, url, label) {                          // 今のページ：写真が広がる
      if (leaving) return;
      leaving = true;
      var src = sec.querySelector('img');
      var b = sec.getBoundingClientRect();
      var o = mount('fx-dive is-block', diveHtml(src.currentSrc || src.src, label));
      var ph = o.querySelector('.fx-dive__ph');
      ph.style.cssText = 'top:' + b.top + 'px;left:' + b.left + 'px;width:' + b.width + 'px;height:' + b.height + 'px';
      ph.firstChild.style.objectPosition = getComputedStyle(src).objectPosition;
      sec.classList.add('is-diving');
      save(KEY_NAV, 'dive|' + label + '|' + (src.currentSrc || src.src));
      next(function () {
        ph.style.cssText = 'top:0;left:0;width:100%;height:100%';
        ph.firstChild.style.objectPosition = '50% 50%';
        o.classList.add('is-open');
      });
      setTimeout(function () { location.href = url; }, 1250);
    }
    function diveIn(v) {                                      // 次のページ：同じ写真がヒーローへ溶け込む
      var p = v.split('|');
      var o = mount('fx-dive is-open is-block', diveHtml(p.slice(2).join('|'), p[1]));
      o.querySelector('.fx-dive__ph').style.cssText = 'top:0;left:0;width:100%;height:100%';
      ready();
      later(o, 2200);
      setTimeout(function () { o.classList.remove('is-block'); }, 400);
      next(function () { o.classList.add('is-gone'); });
    }

    /* ----- 再読み込みなど：さっと明るくなるだけ ----- */
    function fade() {
      var o = mount('fx-fade', '');
      ready();
      later(o, 900);
      next(function () { o.classList.add('is-out'); });
    }

    /* ----- 部品 ----- */
    function waveSvg(L) {
      var n = Math.ceil(Math.max(window.innerWidth, 320) / L.w) + 2;
      var W = n * L.w, half = L.w / 2;
      var d = 'M0 ' + L.mid + ' Q' + (L.w / 4) + ' ' + (L.mid + L.amp * 2) + ' ' + half + ' ' + L.mid;
      for (var k = 2; k <= n * 2; k++) d += ' T' + (k * half) + ' ' + L.mid;
      d += ' V' + WH + ' H0 Z';
      return '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + WH + '" viewBox="0 0 ' + W + ' ' + WH + '"'
        + ' style="width:' + W + 'px;animation:fxDrift' + L.w + ' ' + L.dur + 's linear infinite' + (L.rev ? ' reverse' : '') + '">'
        + '<path d="' + d + '" fill="' + L.fill + '" fill-opacity="' + L.op + '"></path></svg>';
    }
    function injectCss() {
      if (document.getElementById('malvia-fx')) return;
      var N = FX.navy, G = FX.gold, OUT = 'cubic-bezier(.22,1,.36,1)';
      var s = ''
        + '.fx{position:fixed;inset:0;z-index:9995;overflow:hidden;pointer-events:none}'
        + '.fx.is-block{pointer-events:auto}'
        /* 波 */
        + '.fx-sea{position:absolute;left:0;right:0;top:-' + WH + 'px;height:calc(100% + ' + WH + 'px);will-change:transform;transition:transform 1600ms cubic-bezier(.7,0,.25,1)}'
        + '.fx-sea svg{position:absolute;left:0;top:0;display:block;height:' + WH + 'px;max-width:none;will-change:transform}'
        + '.fx-sea__body{position:absolute;left:0;right:0;top:' + (WH - 1) + 'px;bottom:0;background:' + N + '}'
        + '.fx-intro.is-ebb .fx-sea{transform:translate3d(0,100%,0)}'
        + '.fx-mark{position:absolute;left:50%;top:50%;width:min(420px,68vw);display:flex;flex-direction:column;align-items:center;gap:30px;transform:translate(-50%,-50%);transition:opacity 700ms ease,filter 700ms ease,transform 900ms ' + OUT + '}'
        + '.fx-mark img{display:block;width:100%;height:auto;max-width:none;opacity:0;filter:blur(10px);transform:translate3d(0,16px,0);transition:opacity 1300ms ' + OUT + ',filter 1300ms ' + OUT + ',transform 1300ms ' + OUT + '}'
        + '.fx-mark i{display:block;width:72px;height:1px;background:' + G + ';transform:scaleX(0);transition:transform 1000ms cubic-bezier(.65,0,.35,1) 450ms}'
        + '.fx-intro.is-in .fx-mark img{opacity:1;filter:blur(0);transform:none}'
        + '.fx-intro.is-in .fx-mark i{transform:scaleX(1)}'
        + '.fx-intro.is-ebb .fx-mark{opacity:0;filter:blur(6px);transform:translate(-50%,calc(-50% - 14px))}'
        /* 潮 */
        + '.fx-tide__water{position:absolute;left:0;right:0;top:0;height:calc(var(--v,100vh) + ' + (WH * 2) + 'px);display:flex;flex-direction:column;will-change:transform;transform:translate3d(0,var(--v,100vh),0);transition:transform 950ms cubic-bezier(.65,0,.35,1)}'
        + '.fx-tide__crest,.fx-tide__tail{position:relative;flex:0 0 ' + WH + 'px;height:' + WH + 'px;overflow:hidden}'
        + '.fx-tide__crest svg,.fx-tide__tail svg{position:absolute;left:0;top:0;display:block;height:' + WH + 'px;max-width:none;will-change:transform}'
        + '.fx-tide__body{flex:0 0 var(--v,100vh);margin:-1px 0;background:' + N + '}'
        + '.fx-tide__tail{transform:scaleY(-1)}'
        + '.fx-tide.is-closed .fx-tide__water{transform:translate3d(0,-' + WH + 'px,0)}'
        + '.fx-tide.is-gone .fx-tide__water{transform:translate3d(0,calc(var(--v,100vh) * -1 - ' + (WH * 2) + 'px),0);transition:transform 1300ms cubic-bezier(.7,0,.25,1) 140ms}'
        + '.fx-tide__mark{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;gap:22px;opacity:0;transform:translate(-50%,calc(-50% + 12px));transition:opacity 450ms ease 480ms,transform 800ms ' + OUT + ' 480ms}'
        + '.fx-tide__mark img{display:block;width:min(200px,44vw);height:auto;max-width:none;opacity:.9}'
        + '.fx-tide__mark span{display:block;padding-left:.5em;font:400 12px/1 "Times New Roman",Times,serif;letter-spacing:.5em;color:#FBF7F0}'
        + '.fx-tide.is-closed .fx-tide__mark{opacity:1;transform:translate(-50%,-50%)}'
        + '.fx-tide.is-gone .fx-tide__mark{opacity:0;transform:translate(-50%,calc(-50% - 18px));transition:opacity 340ms ease,transform 700ms ' + OUT + '}'
        /* 写真の中へ */
        + '.fx-dive::before{content:"";position:absolute;inset:0;background:#0B161B;opacity:0;transition:opacity 700ms ease}'
        + '.fx-dive.is-open::before{opacity:1}'
        + '.fx-dive__ph{position:absolute;overflow:hidden;background:#0B161B;transition:top 1050ms cubic-bezier(.76,0,.24,1),left 1050ms cubic-bezier(.76,0,.24,1),width 1050ms cubic-bezier(.76,0,.24,1),height 1050ms cubic-bezier(.76,0,.24,1)}'
        + '.fx-dive__ph img{display:block;width:100%;height:100%;max-width:none;object-fit:cover;transform:scale(1);transition:transform 1700ms ' + OUT + ',object-position 1050ms cubic-bezier(.76,0,.24,1)}'
        + '.fx-dive.is-open .fx-dive__ph img{transform:scale(1.06)}'
        + '.fx-dive__veil{position:absolute;inset:0;background:rgba(7,30,48,.36);opacity:0;transition:opacity 800ms ease 300ms}'
        + '.fx-dive.is-open .fx-dive__veil{opacity:1}'
        + '.fx-dive__mark{position:absolute;left:50%;top:50%;display:flex;flex-direction:column;align-items:center;gap:22px;opacity:0;transform:translate(-50%,-50%);transition:opacity 600ms ease 520ms}'
        + '.fx-dive__mark i{display:block;width:60px;height:1px;background:' + G + ';transform:scaleX(0);transition:transform 900ms cubic-bezier(.65,0,.35,1) 600ms}'
        + '.fx-dive__mark span{display:block;padding-left:.2em;font:400 13px/1 "Times New Roman",Times,serif;letter-spacing:.2em;color:#FBF7F0;white-space:nowrap;transition:letter-spacing 1500ms ' + OUT + ' 480ms,padding 1500ms ' + OUT + ' 480ms}'
        + '.fx-dive.is-open .fx-dive__mark{opacity:1}'
        + '.fx-dive.is-open .fx-dive__mark i{transform:scaleX(1)}'
        + '.fx-dive.is-open .fx-dive__mark span{letter-spacing:.6em;padding-left:.6em}'
        + '.fx-dive.is-gone{opacity:0;transition:opacity 1200ms ease 260ms}'
        + '.fx-dive.is-gone .fx-dive__ph img{transform:scale(1);transition:transform 1800ms ' + OUT + '}'
        + '.fx-dive.is-gone .fx-dive__mark{opacity:0;transform:translate(-50%,calc(-50% - 18px));transition:opacity 420ms ease,transform 800ms ' + OUT + '}'
        + '[data-dive]>*:not(img){transition:opacity 380ms ease}'
        + '[data-dive].is-diving>*:not(img){opacity:0}'
        /* フェード */
        + '.fx-fade{background:' + N + ';transition:opacity 500ms ease}'
        + '.fx-fade.is-out{opacity:0}';
      var seen = {};
      WAVES.concat(TIDE, [TAIL]).forEach(function (L) {
        if (seen[L.w]) return;
        seen[L.w] = 1;
        s += '@keyframes fxDrift' + L.w + '{from{transform:translate3d(0,0,0)}to{transform:translate3d(-' + L.w + 'px,0,0)}}';
      });
      var st = document.createElement('style');
      st.id = 'malvia-fx';
      st.textContent = s;
      document.head.appendChild(st);
    }
    function mount(cls, inner) {
      var o = document.createElement('div');
      o.className = 'fx ' + cls;
      o.setAttribute('aria-hidden', 'true');
      o.innerHTML = inner;
      document.body.appendChild(o);
      return o;
    }
    function remove(n) { if (n && n.parentNode) n.parentNode.removeChild(n); }
    function later(n, ms) { setTimeout(function () { remove(n); }, ms); }
    function ready() { html.classList.add('fx-ready'); }
    function next(fn) {                       // 2フレーム後に実行（rAFが止まっていても120msで必ず実行）
      var done = false;
      var go = function () { if (!done) { done = true; fn(); } };
      requestAnimationFrame(function () { requestAnimationFrame(go); });
      setTimeout(go, 120);
    }
    function fileOf(p) { return (String(p).split('#')[0].split('?')[0].split('/').pop() || 'index.html').toLowerCase(); }
    function labelFor(p) { return LABELS[fileOf(p)] || 'MALVIA'; }
    function read(k) { try { return sessionStorage.getItem(k); } catch (e) { return null; } }
    function save(k, v) { try { if (v === null) sessionStorage.removeItem(k); else sessionStorage.setItem(k, v); } catch (e) {} }
  }
})();
