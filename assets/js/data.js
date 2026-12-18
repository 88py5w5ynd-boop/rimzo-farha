/* =========================================================
   فرحة بحري — طبقة البيانات (localStorage)
   بتستخدمها الواجهة ولوحة الإدارة، عشان الاتنين يقرأوا
   نفس المنتجات والأقسام والعروض.
   ========================================================= */

(function () {
  'use strict';

  var STORE_KEY = 'farha_store_v1';
  var CART_KEY = 'farha_cart_v1';
  var DEFAULT_PASS = 'farha2026';

  function hash(str) {
    var h = 2166136261 >>> 0;
    for (var i = 0; i < str.length; i++) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h.toString(16);
  }

  function uid(prefix) {
    return (prefix || 'id') + '-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 7);
  }

  function clone(o) { return JSON.parse(JSON.stringify(o)); }

  /* ---------- البيانات الأصلية (اللي بيرجعلها زرار الاستعادة) ---------- */
  var SEED = {
    version: 1,
    settings: {
      brand: 'فرحة بحري',
      tagline: 'توزيعات وهدايا مناسبات',
      phone: '201000000000',
      phonePretty: '0100 0000 0000',
      currency: 'ج.م',
      hours: 'يوميًا من ١٠ الصبح لـ ١٠ بالليل',
      area: 'إسكندرية — استلام من الورشة أو توصيل داخل المدينة'
    },
    security: { hash: hash(DEFAULT_PASS) },
    sections: [
      { id: 'sec-milad', name: 'ميلاد', order: 1 },
      { id: 'sec-saboo', name: 'سبوع', order: 2 },
      { id: 'sec-ramadan', name: 'رمضان وعيد', order: 3 },
      { id: 'sec-takharog', name: 'تخرج', order: 4 },
      { id: 'sec-forqan', name: 'فرقان', order: 5 }
    ],
    products: [
      { id: 'pr-1', sectionId: 'sec-milad', name: 'علبة ميلاد كلاسيك', desc: 'علبة كرتون صغيرة + ميدالية + شوكولاتة + بطاقة.', price: 45, image: null, art: 'box', tone: 'terra', order: 1, visible: true },
      { id: 'pr-2', sectionId: 'sec-milad', name: 'علبة ميلاد ديلوكس', desc: 'علبة كبيرة + بالونة مطبوعة + شوكولاتة + بطاقة بالاسم.', price: 85, image: null, art: 'balloon', tone: 'gold', order: 2, visible: true },
      { id: 'pr-3', sectionId: 'sec-milad', name: 'توزيعة بالونات صغيرة', desc: 'بالونة + حلوى مغلّفة، مناسبة لحفلات الأطفال.', price: 25, image: null, art: 'balloon', tone: 'teal', order: 3, visible: true },
      { id: 'pr-4', sectionId: 'sec-saboo', name: 'توزيعة سبوع — ميدالية', desc: 'ميدالية معدنية + ورد مجفف في علبة شفافة.', price: 60, image: null, art: 'medal', tone: 'gold', order: 1, visible: true },
      { id: 'pr-5', sectionId: 'sec-saboo', name: 'علبة سبوع شفافة', desc: 'علبة شفافة + شوكولاتة + ورد، شكل نضيف للضيوف.', price: 40, image: null, art: 'box', tone: 'teal', order: 2, visible: true },
      { id: 'pr-6', sectionId: 'sec-ramadan', name: 'علبة رمضان كرافت', desc: 'فانوس صغير + تمور مغلّفة + بطاقة تهنئة.', price: 55, image: null, art: 'lantern', tone: 'gold', order: 1, visible: true },
      { id: 'pr-7', sectionId: 'sec-ramadan', name: 'علبة عيدية', desc: 'ظرف عيدية مطبوع + شوكولاتة، جوّه علبة كرافت بشريطة.', price: 30, image: null, art: 'star', tone: 'terra', order: 2, visible: true },
      { id: 'pr-8', sectionId: 'sec-ramadan', name: 'فانوس رمضان صغير', desc: 'فانوس خشب وورق، بيتحط على السفرة أو يتوهّد للأطفال.', price: 70, image: null, art: 'lantern', tone: 'terra', order: 3, visible: true },
      { id: 'pr-9', sectionId: 'sec-takharog', name: 'توزيعة تخرج', desc: 'قبعة صغيرة + بطاقة باسم الكلية والتخصص.', price: 50, image: null, art: 'cap', tone: 'teal', order: 1, visible: true },
      { id: 'pr-10', sectionId: 'sec-forqan', name: 'علبة فرقان', desc: 'علبة هادية + بطاقة دعاء، واسم المولود لو تحب.', price: 35, image: null, art: 'crescent', tone: 'teal', order: 1, visible: true }
    ],
    offers: [
      { id: 'of-1', scope: 'section', targetId: 'sec-ramadan', type: 'percent', value: 15, label: 'خصم ١٥٪ على قسم رمضان وعيد' },
      { id: 'of-2', scope: 'product', targetId: 'pr-2', type: 'percent', value: 20, label: 'خصم ٢٠٪ على علبة ميلاد ديلوكس' },
      { id: 'of-3', scope: 'section', targetId: 'sec-saboo', type: 'bogo', value: 0, label: 'اشتري ٢ والتالت هدية — قسم السبوع' }
    ]
  };

  /* ---------- تحميل / حفظ ---------- */
  function normalize(d) {
    if (!d || typeof d !== 'object') return clone(SEED);
    var out = clone(SEED);
    ['settings', 'security'].forEach(function (k) {
      if (d[k] && typeof d[k] === 'object') out[k] = Object.assign(out[k], d[k]);
    });
    ['sections', 'products', 'offers'].forEach(function (k) {
      if (Array.isArray(d[k])) out[k] = d[k];
    });
    out.version = 1;
    return out;
  }

  function load() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (!raw) return clone(SEED);
      return normalize(JSON.parse(raw));
    } catch (e) {
      return clone(SEED);
    }
  }

  function save(data) {
    try {
      localStorage.setItem(STORE_KEY, JSON.stringify(data));
      return true;
    } catch (e) {
      return false; // الغالب إن الذاكرة اتملت من الصور
    }
  }

  function reset() {
    try { localStorage.removeItem(STORE_KEY); } catch (e) {}
    return clone(SEED);
  }

  /* ---------- السلة ---------- */
  function loadCart() {
    try {
      var raw = localStorage.getItem(CART_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr.filter(function (l) { return l && l.productId && l.qty > 0; }) : [];
    } catch (e) { return []; }
  }
  function saveCart(cart) {
    try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch (e) {}
  }

  /* ---------- حسابات ---------- */
  function money(n, currency) {
    var v = Math.round(Number(n) || 0);
    return v.toLocaleString('en-US') + ' ' + (currency || 'ج.م');
  }

  function offerFor(product, data) {
    var best = 0;
    (data.offers || []).forEach(function (o) {
      if (o.type !== 'percent' || !o.value) return;
      if (o.scope === 'product' && o.targetId === product.id) best = Math.max(best, Number(o.value));
      if (o.scope === 'section' && o.targetId === product.sectionId) best = Math.max(best, Number(o.value));
    });
    return best;
  }

  function unitPrice(product, data) {
    var off = offerFor(product, data);
    var base = Number(product.price) || 0;
    return off ? Math.round(base * (1 - off / 100)) : base;
  }

  function sectionOf(id, data) {
    return (data.sections || []).find(function (s) { return s.id === id; }) || null;
  }

  function productOf(id, data) {
    return (data.products || []).find(function (p) { return p.id === id; }) || null;
  }

  /* بنرجع سطور السلة + الإجمالي + الخصومات (منتجات + اشترِ ٢ والتالت هدية) */
  function cartTotals(cart, data) {
    var lines = [];
    var subtotal = 0;
    var discount = 0;

    cart.forEach(function (line) {
      var p = productOf(line.productId, data);
      if (!p) return;
      var unit = unitPrice(p, data);
      var base = Number(p.price) || 0;
      var qty = Math.max(1, Number(line.qty) || 1);
      subtotal += base * qty;
      discount += (base - unit) * qty;
      lines.push({
        product: p,
        qty: qty,
        base: base,
        unit: unit,
        total: unit * qty,
        sectionId: p.sectionId
      });
    });

    /* عروض «اشتري ٢ والتالت هدية» لكل قسم */
    var bogoSections = (data.offers || []).filter(function (o) { return o.type === 'bogo'; })
      .map(function (o) { return o.targetId; });

    var freebies = [];
    bogoSections.forEach(function (secId) {
      var units = [];
      lines.forEach(function (l) {
        if (l.sectionId !== secId) return;
        for (var i = 0; i < l.qty; i++) units.push({ line: l, unit: l.unit });
      });
      if (units.length < 3) return;
      units.sort(function (a, b) { return a.unit - b.unit; });
      for (var i = 0; i < units.length; i += 3) {
        freebies.push(units[i]);
        discount += units[i].unit;
      }
    });

    var total = Math.max(0, subtotal - discount);
    return {
      lines: lines,
      subtotal: subtotal,
      discount: discount,
      total: total,
      freebies: freebies,
      count: lines.reduce(function (n, l) { return n + l.qty; }, 0)
    };
  }

  /* ---------- رسم بديل للمنتجات اللي لسه من غير صورة ---------- */
  var TONES = {
    terra: ['#F7DBC9', '#E3A484', '#8E3A22'],
    gold: ['#F0E1C1', '#D6B978', '#6B4E17'],
    teal: ['#DCEBE3', '#A5C9BA', '#145143']
  };

  var MOTIFS = {
    box: '<rect x="26" y="46" width="68" height="50" rx="4" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M26 60h68M60 46v50" stroke="currentColor" stroke-width="2.4"/><path d="M60 46c-9 0-15-4-15-9s4-7 8-7c6 0 7 6 7 16Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M60 46c9 0 15-4 15-9s-4-7-8-7c-6 0-7 6-7 16Z" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    balloon: '<circle cx="60" cy="44" r="22" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M60 66v14" stroke="currentColor" stroke-width="2.4"/><path d="M54 66h12l-6 8-6-8Z" fill="currentColor" opacity=".7"/><path d="M60 80c-8 6 4 10-4 16" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    medal: '<circle cx="60" cy="58" r="18" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M60 50l3 7 7 .6-5.4 4.6 1.7 7-6.3-3.8-6.3 3.8 1.7-7L50 57.6l7-.6 3-7Z" fill="currentColor" opacity=".55"/><path d="M52 42l-8-12M68 42l8-12" stroke="currentColor" stroke-width="2.4"/>',
    lantern: '<path d="M48 34h24M60 28v6" stroke="currentColor" stroke-width="2.4"/><path d="M46 46h28l-3 30H49l-3-30Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M52 78h16" stroke="currentColor" stroke-width="2.4"/><circle cx="60" cy="61" r="7" fill="currentColor" opacity=".45"/>',
    star: '<path d="M60 28l7 15 17 2-12 12 3 17-15-8-15 8 3-17-12-12 17-2 7-15Z" fill="none" stroke="currentColor" stroke-width="2.4"/><circle cx="60" cy="58" r="5" fill="currentColor" opacity=".45"/>',
    cap: '<path d="M22 54l38-16 38 16-38 16-38-16Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M38 60v16c0 6 10 10 22 10s22-4 22-10V60" fill="none" stroke="currentColor" stroke-width="2.4"/>',
    crescent: '<path d="M72 30a30 30 0 1 0 12 44 34 34 0 0 1-12-44Z" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M84 44l2.6 6 6.4.6-4.8 4.2 1.4 6.2-5.6-3.4-5.6 3.4 1.4-6.2L75.4 50l6.4-.6L84 44Z" fill="currentColor" opacity=".5"/>'
  };

  function artSVG(p) {
    var t = TONES[p.tone] || TONES.terra;
    var motif = MOTIFS[p.art] || MOTIFS.box;
    return '<svg viewBox="0 0 120 120" aria-hidden="true" style="color:' + t[2] + '">' +
      '<defs><linearGradient id="g-' + p.id + '" x1="0" y1="0" x2="1" y2="1">' +
      '<stop offset="0" stop-color="' + t[0] + '"/><stop offset="1" stop-color="' + t[1] + '"/></linearGradient></defs>' +
      '<rect width="120" height="120" fill="url(#g-' + p.id + ')"/>' + motif + '</svg>';
  }

  window.Farha = {
    STORE_KEY: STORE_KEY,
    CART_KEY: CART_KEY,
    DEFAULT_PASS: DEFAULT_PASS,
    hash: hash,
    uid: uid,
    seed: function () { return clone(SEED); },
    load: load,
    save: save,
    reset: reset,
    normalize: normalize,
    loadCart: loadCart,
    saveCart: saveCart,
    money: money,
    offerFor: offerFor,
    unitPrice: unitPrice,
    sectionOf: sectionOf,
    productOf: productOf,
    cartTotals: cartTotals,
    artSVG: artSVG
  };
})();
