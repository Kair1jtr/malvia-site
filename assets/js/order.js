/* ============================================================
   MALVIA — ORDER ページの中身と動き
   ・order.html?model=malibu のように開くと、そのモデルの仕様選択から始まります
   ・価格・モデル・写真はこの上の「設定」を直せば反映されます
   ============================================================ */
(function () {
  var el = document.getElementById('order');
  if (!el) return;

  /* ==================== 設定 ==================== */
  var PRICE = 55000;
  var SLIDE_MS = 5000;
  var IMG = 'assets/img/order/';
  var P = 'assets/img/products/', H = 'assets/img/home/';
  var HERO = [   // ヒーロー3枚（左から順に）。pos = 写真のどこを中心に見せるか（横% 縦%）
    { src: P + 'malibu-01.webp',  pos: '70% 60%' },
    { src: P + 'venice-01.jpeg',  pos: '62% 60%' },
    { src: P + 'rincon-01.jpeg',  pos: '50% 60%' }
  ];
  var LOOK_PRESET = [  // 写真を押したときに選ばれた状態にする仕様（material 0 スムース/1 スエード、color 0 黒/1 ダークブラウン/2 キャメル、sole 0 タンク/1 ウェッジ）
    { material: 0, color: 0, sole: 0 },   // MALIBU：スムース・ブラック・タンク
    { material: 1, color: 2, sole: 1 },   // VENICE：スエード・キャメル・ウェッジ
    { material: 1, color: 1, sole: 0 }    // RINCON：スエード・ダークブラウン・タンク
  ];
  var LOOKS = [  // 「モデルを選ぶ」の下の写真（並び順＝配置の順）。m = モデル（0 MALIBU / 1 VENICE / 2 RINCON）。押すとそのモデルの注文へ
    { m: 2, src: P + 'rincon-01.jpeg',    pos: '50% 62%' },   //  1 横長・大
    { m: 1, src: H + 'life-ocean.jpg',    pos: '50% 80%' },   //  2 縦長
    { m: 0, src: P + 'malibu-01.webp',    pos: '76% 55%' },   //  3 手に持つ
    { m: 1, src: P + 'venice-08.webp',    pos: '50% 64%' },   //  4 横に細長
    { m: 2, src: P + 'rincon-02.jpeg',    pos: '64% 70%' },   //  5
    { m: 0, src: P + 'malibu-02.jpeg',    pos: '66% 60%' },   //  6
    { m: 0, src: H + 'life-city.jpg',     pos: '50% 72%' },   //  7 縦長
    { m: 1, src: P + 'venice-02.jpeg',    pos: '55% 76%' },   //  8 横長・大
    { m: 2, src: H + 'life-everyday.jpg', pos: '50% 86%' },   //  9
    { m: 1, src: P + 'venice-01.jpeg',    pos: '66% 55%' },   // 10 手に持つ
    { m: 2, src: H + 'hero-2.jpg',        pos: '50% 72%' }    // 11
  ];

  var MODELS = [
    { key: 'malibu', name: 'MALIBU', card: 'assets/img/home/col-malibu.jpg', type: 'LOAFER.',     desc: 'Classic. Refined. Effortless.' },
    { key: 'venice', name: 'VENICE', card: 'assets/img/home/col-venice.jpg', type: 'MOCCASIN.',   desc: 'Relaxed. Crafted. Free.' },
    { key: 'rincon', name: 'RINCON', card: 'assets/img/home/col-rincon.jpg', type: 'BIT LOAFER.', desc: 'Modern. Elegant. Distinctive.' }
  ];
  var MATERIALS = [
    { key: 'smooth', name: 'スムース', en: 'Smooth', note: 'ヨーロッパキップ・磨くほど艶が出る' },
    { key: 'suede',  name: 'スエード', en: 'Suede',  note: '起毛のマットな質感・柔らかな陰影' }
  ];
  var COLORS = [
    { key: 'k', en: 'Black',      hex: '#1A1A1A' },
    { key: 'd', en: 'Dark Brown', hex: '#4A2C1A' },
    { key: 'c', en: 'Camel',      hex: '#B07A45' }
  ];
  var SOLES = [
    { key: 'tank',  en: 'Tank',  note: '厚みのあるブロックパターン。街歩きに確かなグリップと安定感を。' },
    { key: 'wedge', en: 'Wedge', note: '凹凸のない一体成型。軽く、返りがよく、足裏に沿う履き心地。' }
  ];
  var SIZES = ['7', '7.5', '8', '8.5', '9', '9.5'];
  var SIZE_NOTE = 'US 7〜9.5 ／ 25.0〜27.5cm';

  /* 写真：モデル-ソール のフォルダの中の「記号-カラー-カット.webp」
     例）malibu-tank/mts-k-top.webp … MALIBU・タンク・スエード・ブラック・上から */
  var VIEWS = ['top', 'side', 'heel', 'sole', 'angle'];
  var CODE = {   // [モデル][ソール][素材] = 記号
    malibu: { tank: { suede: 'mts', smooth: 'mt' }, wedge: { suede: 'mws', smooth: 'mw' } },
    venice: { tank: { suede: 'vt',  smooth: 'vts' }, wedge: { suede: 'vw',  smooth: 'vws' } },
    rincon: { tank: { suede: 'rt',  smooth: 'rts' }, wedge: { suede: 'rw',  smooth: 'rws' } }
  };
  var RENAME = {   // ファイル名が例外のもの
    'mts-c': 'mts-c2', 'mws-c-angle': 'mws-c-angle2', 'mw-k-side': 'mw-k-side2'
  };
  /* ============================================== */

  var params = new URLSearchParams(location.search);
  var startIdx = MODELS.map(function (m) { return m.key; }).indexOf((params.get('model') || '').toLowerCase());
  var S = { step: startIdx > -1 ? 'config' : 'model', model: Math.max(startIdx, 0), slide: 0,
            photo: 0, material: 0, color: 0, sole: 0, size: 0, sheet: false };

  function yen(n) { return '¥' + n.toLocaleString('ja-JP') + '（税込）'; }
  function smoothOff(c) { return MATERIALS[S.material].key === 'smooth' && c.key === 'c'; }

  function photos() {
    var m = MODELS[S.model], so = SOLES[S.sole], mt = MATERIALS[S.material];
    var c = COLORS[smoothOff(COLORS[S.color]) ? 0 : S.color];
    var folder = IMG + m.key + '-' + so.key + '/';
    var note = '';
    // MALIBU・タンク・スムース・ブラックは上からの写真のみ実写。他はスエードを参考に表示
    if (m.key === 'malibu' && so.key === 'tank' && mt.key === 'smooth' && c.key === 'k') {
      note = '写真の一部はスエードの参考画像です（実際はスムースでお作りします）';
      return { note: note, list: VIEWS.map(function (v, i) {
        return i === 0 ? IMG + 'malibu-tank-top.webp' : folder + 'mts-k-' + v + '.webp';
      }) };
    }
    var code = CODE[m.key][so.key][mt.key];
    var base = RENAME[code + '-' + c.key] || (code + '-' + c.key);
    return { note: note, list: VIEWS.map(function (v) {
      var f = base + '-' + v;
      return folder + (RENAME[f] || f) + '.webp';
    }) };
  }

  function setUrl() {
    var u = location.pathname + (S.step === 'config' ? '?model=' + MODELS[S.model].key : '');
    try { history.replaceState(null, '', u); } catch (e) {}
  }

  /* ---------- 描画 ---------- */
  function renderModel() {
    return ''
      + '<section class="od-hero">'
      +   '<div class="od-tri" aria-hidden="true">'
      +     HERO.map(function (h) { return '<div class="od-tri__i"><img src="' + h.src + '" alt="" style="object-position:' + h.pos + '"></div>'; }).join('')
      +   '</div>'
      +   '<h1 class="od-hero__logo"><img src="assets/img/malvia-logo.png" alt="MALVIA — ORDER"></h1>'
      + '</section>'
      + '<section class="od-models od-wrap" id="models">'
      +   '<span class="od-cap">Step 01 · Choose your last</span>'
      +   '<h2 class="od-h2">モデルを選ぶ</h2>'
      +   '<div class="od-grid">'
      +     MODELS.map(function (m, i) {
              return '<button type="button" class="od-card" data-model="' + i + '">'
                + '<div class="od-card__m"><img src="' + m.card + '" alt="' + m.name + '"></div>'
                + '<div class="od-card__b">'
                +   '<h3 class="od-card__n">' + m.name + '</h3>'
                +   '<span class="od-card__r"></span>'
                +   '<p class="od-card__d">' + m.type + '<br>' + m.desc + '</p>'
                + '</div></button>';
            }).join('')
      +   '</div>'
      +   '<div class="od-looks__head">'
      +     '<span class="od-looks__eb">Or · Choose from a scene</span>'
      +     '<h3 class="od-looks__t">写真から選ぶ</h3>'
      +     '<p class="od-looks__p">押すと、写真の靴と同じ仕様から始まります。</p>'
      +   '</div>'
      +   '<div class="od-looks">'
      +     LOOKS.map(function (l) {
              return '<button type="button" class="od-look" data-look="' + l.m + '" aria-label="' + MODELS[l.m].name + ' を選ぶ">'
                + '<img src="' + l.src + '" alt="" loading="lazy" style="object-position:' + l.pos + '"></button>';
            }).join('')
      +   '</div>'
      + '</section>';
  }

  function opt(list, cur, attr) {
    return list.map(function (o, i) {
      return '<button type="button" class="od-opt' + (i === cur ? ' is-on' : '') + '" data-' + attr + '="' + i + '">'
        + '<span class="od-opt__l">' + o.en + '</span><span class="od-opt__n">' + o.note + '</span><span class="od-opt__r"></span></button>';
    }).join('');
  }

  function renderConfig() {
    var m = MODELS[S.model], ph = photos(), p = Math.min(S.photo, ph.list.length - 1);
    var cIdx = smoothOff(COLORS[S.color]) ? 0 : S.color;
    var spec = [MATERIALS[S.material].en, COLORS[cIdx].en, SOLES[S.sole].en, 'US\u00A0' + SIZES[S.size]].join(' ／ ');
    return ''
      + '<section class="od-cfg od-wrap">'
      +   '<div class="od-bar"><button type="button" data-back>← モデルを変更</button><span>Step 02 · Configure</span></div>'
      +   '<div class="od-cols">'
      +     '<div class="od-photo">'
      +       '<div class="od-main"><img src="' + ph.list[p] + '" alt="' + m.name + '"><span class="od-lens"></span></div>'
      +       '<div class="od-loupe" aria-hidden="true"><div class="od-loupe__in"><img src="' + ph.list[p] + '" alt=""></div></div>'
      +       '<p class="od-note">※ 掲載写真はイメージです。実際の製品と色味・質感が異なる場合があります。</p>'
      +       '<p class="od-note">' + ph.note + '</p>'
      +       '<div class="od-thumbs">' + ph.list.map(function (src, i) {
                return '<button type="button" class="od-thumb' + (i === p ? ' is-on' : '') + '" data-photo="' + i + '"><img src="' + src + '" alt="" loading="lazy"></button>';
              }).join('') + '</div>'
      +     '</div>'
      +     '<div class="od-form">'
      +       '<div class="od-title"><h2>' + m.name + '</h2><span>' + yen(PRICE) + '</span></div>'
      +       '<div><div class="od-row"><span class="od-cap">01 · Material</span><span class="od-row__v">' + MATERIALS[S.material].en + '</span></div>'
      +         '<div class="od-opts">' + opt(MATERIALS, S.material, 'material') + '</div></div>'
      +       '<div><div class="od-row"><span class="od-cap">02 · Color</span><span class="od-row__v">' + COLORS[cIdx].en + '</span></div>'
      +         '<div class="od-sw">' + COLORS.map(function (c, i) {
                  var off = smoothOff(c);
                  return '<button type="button" class="od-swb' + (i === cIdx ? ' is-on' : '') + '" data-color="' + i + '"' + (off ? ' disabled' : '')
                    + ' aria-label="' + c.en + (off ? '（Smooth はお取り扱いがありません）' : '') + '"><span style="background:' + c.hex + '"></span></button>';
                }).join('') + '</div></div>'
      +       '<div><div class="od-row"><span class="od-cap">03 · Sole</span><span class="od-row__v">' + SOLES[S.sole].en + '</span></div>'
      +         '<div class="od-opts">' + opt(SOLES, S.sole, 'sole') + '</div></div>'
      +       '<div><div class="od-row"><span class="od-cap">04 · Size</span><span class="od-row__s">' + SIZE_NOTE + '</span></div>'
      +         '<div class="od-sizes">' + SIZES.map(function (z, i) {
                  return '<button type="button" class="od-size' + (i === S.size ? ' is-on' : '') + '" data-size="' + i + '">' + z + '</button>';
                }).join('') + '</div></div>'
      +       '<div class="od-sum">'
      +         '<div><span class="od-sum__k">Your order</span><span class="od-sum__v">' + spec + '</span></div>'
      +         '<span class="od-sum__p">' + yen(PRICE) + '</span>'
      +         '<button type="button" class="od-sum__btn" data-add>カートに追加</button>'
      +         '<p class="od-sum__m">オーダーメイドの場合の製作期間 約1ヵ月 · 日本国内送料無料 · 世界へ発送します</p>'
      +       '</div>'
      +     '</div>'
      +   '</div>'
      + '</section>'
      + '<div class="od-sheet" role="dialog" aria-label="カートに追加しました"' + (S.sheet ? '' : ' hidden') + '>'
      +   '<div class="od-sheet__h"><span class="od-cap">Added to cart</span><button type="button" class="od-sheet__x" data-close aria-label="閉じる">×</button></div>'
      +   '<div class="od-sheet__b"><div class="od-sheet__img"><img src="' + ph.list[p] + '" alt=""></div>'
      +     '<div class="od-sheet__t"><b>' + m.name + '</b><span>' + spec + '</span><i>' + yen(PRICE) + '</i></div></div>'
      +   '<div class="od-sheet__f"><button type="button" data-close>選び続ける</button></div>'
      + '</div>';
  }

  function jump(y) { window.scrollTo({ top: Math.max(0, y), left: 0, behavior: 'instant' }); }
  function toModels() {   // 「モデルを変更」で戻ったら COLLECTIONS の位置へ
    var s = document.getElementById('models'), h = document.getElementById('site-header');
    if (s) jump(s.getBoundingClientRect().top + window.pageYOffset - (h ? h.offsetHeight : 0));
  }
  function render() { el.innerHTML = S.step === 'model' ? renderModel() : renderConfig(); }
  function set(patch) { for (var k in patch) S[k] = patch[k]; render(); }

  /* ---------- 操作 ---------- */
  el.addEventListener('click', function (e) {
    var t = e.target.closest('button');
    if (!t || !el.contains(t)) return;
    var d = t.dataset;
    if (d.look != null) { var p = LOOK_PRESET[+d.look]; set({ step: 'config', model: +d.look, photo: 0, material: p.material, color: p.color, sole: p.sole, size: 0, sheet: false }); setUrl(); return jump(0); }
    if (d.model != null) { set({ step: 'config', model: +d.model, photo: 0, material: 0, color: 0, sole: 0, size: 0, sheet: false }); setUrl(); return jump(0); }
    if (d.back != null) { set({ step: 'model', sheet: false }); setUrl(); return toModels(); }
    if (d.material != null) return set({ material: +d.material, sheet: false });
    if (d.color != null) return set({ color: +d.color, sheet: false });
    if (d.sole != null) return set({ sole: +d.sole, sheet: false });
    if (d.size != null) return set({ size: +d.size, sheet: false });
    if (d.photo != null) return set({ photo: +d.photo });
    if (d.add != null) return set({ sheet: true });
    if (d.close != null) return set({ sheet: false });
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && S.sheet) set({ sheet: false }); });

  /* 写真の拡大表示：左の大きい写真にカーソルを合わせると、右側に拡大して表示（ZOOM = 倍率） */
  var ZOOM = 2.4, canLoupe = window.matchMedia('(min-width: 900px) and (hover: hover)');
  function loupeOff() { var ph = el.querySelector('.od-photo'); if (ph) ph.classList.remove('is-loupe'); }
  el.addEventListener('mousemove', function (e) {
    var main = e.target.closest('.od-main'), photo = el.querySelector('.od-photo');
    if (!photo) return;
    if (!main || !canLoupe.matches) return loupeOff();
    var lp = photo.querySelector('.od-loupe'), inn = lp.firstChild, lens = main.querySelector('.od-lens');
    var b = main.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top;
    var PW = lp.clientWidth, PH = lp.clientHeight, W = b.width * ZOOM, Hh = b.height * ZOOM;
    var tx = Math.min(0, Math.max(PW - W, PW / 2 - x * ZOOM)), ty = Math.min(0, Math.max(PH - Hh, PH / 2 - y * ZOOM));
    inn.style.width = W + 'px'; inn.style.height = Hh + 'px';
    inn.style.transform = 'translate(' + tx + 'px,' + ty + 'px)';
    lens.style.width = PW / ZOOM + 'px'; lens.style.height = PH / ZOOM + 'px';
    lens.style.transform = 'translate(' + (-tx / ZOOM) + 'px,' + (-ty / ZOOM) + 'px)';
    photo.classList.add('is-loupe');
  });
  el.addEventListener('mouseleave', loupeOff);

  render();
})();
