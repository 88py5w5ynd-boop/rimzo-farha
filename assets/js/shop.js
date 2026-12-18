/* =========================================================
   فرحة بحري — المتجر: المنتجات، السلة، طلب واتساب
   ========================================================= */

(function () {
  'use strict';
  var F = window.Farha;
  if (!F) return;

  var data = F.load();
  var cart = F.loadCart();
  var activeSection = 'all';

  var artSVG = F.artSVG;

  function mediaHTML(p) {
    if (p.image) {
      return '<img src="' + p.image + '" alt="' + escapeAttr(p.name) + '" loading="lazy" decoding="async">';
    }
    return artSVG(p);
  }

  function escapeAttr(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  }
  function escapeHTML(s) {
    return String(s || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  }

  /* ---------- عناصر الصفحة ---------- */
  var grid = document.getElementById('shopGrid');
  var chips = document.getElementById('shopChips');
  var cartPanel = document.getElementById('cartPanel');
  var cartBody = document.getElementById('cartBody');
  var cartFoot = document.getElementById('cartFoot');
  var cartCountEls = document.querySelectorAll('[data-cart-count]');
  var overlay = document.getElementById('cartOverlay');

  /* ---------- الأقسام ---------- */
  function renderChips() {
    if (!chips) return;
    var secs = (data.sections || []).slice().sort(function (a, b) { return (a.order || 0) - (b.order || 0); });
    var html = '<button class="chip' + (activeSection === 'all' ? ' is-on' : '') + '" data-sec="all">كل التوزيعات</button>';
    secs.forEach(function (s) {
      var n = (data.products || []).filter(function (p) { return p.sectionId === s.id && p.visible !== false; }).length;
      if (!n) return;
      html += '<button class="chip' + (activeSection === s.id ? ' is-on' : '') + '" data-sec="' + s.id + '">' + escapeHTML(s.name) + '</button>';
    });
    chips.innerHTML = html;
    chips.querySelectorAll('.chip').forEach(function (b) {
      b.addEventListener('click', function () {
        activeSection = b.getAttribute('data-sec');
        renderChips();
        renderGrid();
      });
    });
  }

  /* ---------- المنتجات ---------- */
  function renderGrid() {
    if (!grid) return;
    var list = (data.products || []).filter(function (p) { return p.visible !== false; });
    if (activeSection !== 'all') {
      list = list.filter(function (p) { return p.sectionId === activeSection; });
    }
    list.sort(function (a, b) { return (a.order || 0) - (b.order || 0); });

    if (!list.length) {
      grid.innerHTML = '<p class="shop-empty">مفيش منتجات في القسم ده لسه.</p>';
      return;
    }

    grid.innerHTML = list.map(function (p) {
      var base = Number(p.price) || 0;
      var unit = F.unitPrice(p, data);
      var off = F.offerFor(p, data);
      var sec = F.sectionOf(p.sectionId, data);
      return '<article class="product" data-id="' + p.id + '">' +
        '<div class="product-media">' + mediaHTML(p) +
        (off ? '<span class="badge-off" dir="ltr">-' + off + '%</span>' : '') +
        '</div>' +
        '<div class="product-body">' +
        '<p class="product-sec">' + escapeHTML(sec ? sec.name : '') + '</p>' +
        '<h3>' + escapeHTML(p.name) + '</h3>' +
        '<p class="product-desc">' + escapeHTML(p.desc) + '</p>' +
        '<div class="product-foot">' +
        '<p class="price">' + (off ? '<s>' + F.money(base, data.settings.currency) + '</s> ' : '') +
        '<strong>' + F.money(unit, data.settings.currency) + '</strong></p>' +
        '<button class="btn btn-add" data-add="' + p.id + '">أضف للسلة</button>' +
        '</div></div></article>';
    }).join('');

    grid.querySelectorAll('[data-add]').forEach(function (b) {
      b.addEventListener('click', function () {
        addToCart(b.getAttribute('data-add'));
      });
    });
  }

  /* ---------- السلة ---------- */
  function addToCart(id) {
    var line = cart.find(function (l) { return l.productId === id; });
    if (line) line.qty += 1;
    else cart.push({ productId: id, qty: 1 });
    F.saveCart(cart);
    renderCart();
    toast('اتضافت للسلة');
    pulseBadge();
  }

  function setQty(id, delta) {
    var line = cart.find(function (l) { return l.productId === id; });
    if (!line) return;
    line.qty += delta;
    if (line.qty <= 0) cart = cart.filter(function (l) { return l.productId !== id; });
    F.saveCart(cart);
    renderCart();
  }

  function removeLine(id) {
    cart = cart.filter(function (l) { return l.productId !== id; });
    F.saveCart(cart);
    renderCart();
  }

  function renderBadge() {
    var t = F.cartTotals(cart, data);
    cartCountEls.forEach(function (el) {
      el.textContent = t.count;
      el.classList.toggle('is-empty', t.count === 0);
    });
  }

  function pulseBadge() {
    cartCountEls.forEach(function (el) {
      el.classList.remove('pulse');
      void el.offsetWidth;
      el.classList.add('pulse');
    });
  }

  function renderCart() {
    renderBadge();
    if (!cartBody) return;
    var t = F.cartTotals(cart, data);
    var cur = data.settings.currency;

    if (!t.lines.length) {
      cartBody.innerHTML = '<div class="cart-empty"><p>السلة فاضية.</p><span>اختار توزيعة من المتجر وابدأ طلبك.</span></div>';
      cartFoot.innerHTML = '';
      return;
    }

    cartBody.innerHTML = t.lines.map(function (l) {
      return '<div class="cart-line">' +
        '<div class="cart-thumb">' + mediaHTML(l.product) + '</div>' +
        '<div class="cart-info">' +
        '<strong>' + escapeHTML(l.product.name) + '</strong>' +
        '<span class="cart-unit">' + F.money(l.unit, cur) + ' × ' + l.qty + '</span>' +
        '<div class="qty">' +
        '<button data-minus="' + l.product.id + '" aria-label="تقليل">−</button>' +
        '<span>' + l.qty + '</span>' +
        '<button data-plus="' + l.product.id + '" aria-label="زيادة">+</button>' +
        '</div></div>' +
        '<div class="cart-line-total">' + F.money(l.total, cur) + '</div>' +
        '<button class="cart-x" data-remove="' + l.product.id + '" aria-label="مسح">×</button>' +
        '</div>';
    }).join('');

    var bogoNote = '';
    if (t.freebies.length) {
      bogoNote = '<p class="cart-note">فيه ' + t.freebies.length + ' قطعة هدية من عرض «اشتري ٢ والتالت هدية».</p>';
    }

    cartFoot.innerHTML =
      '<div class="cart-sum">' +
      '<div><span>الإجمالي قبل الخصم</span><b>' + F.money(t.subtotal, cur) + '</b></div>' +
      (t.discount ? '<div class="cart-disc"><span>الخصم</span><b>− ' + F.money(t.discount, cur) + '</b></div>' : '') +
      '<div class="cart-total"><span>الإجمالي</span><b>' + F.money(t.total, cur) + '</b></div>' +
      '</div>' + bogoNote +
      '<label class="cart-name"><span>اسمك (اختياري)</span><input id="cartName" type="text" placeholder="الاسم" autocomplete="name"></label>' +
      '<button class="btn btn-wa btn-block" id="sendOrder">ابعت الطلب على واتساب</button>' +
      '<p class="cart-fine">السعر النهائي بيتأكد على واتساب مع التوصيل.</p>';

    cartBody.querySelectorAll('[data-plus]').forEach(function (b) {
      b.addEventListener('click', function () { setQty(b.getAttribute('data-plus'), 1); });
    });
    cartBody.querySelectorAll('[data-minus]').forEach(function (b) {
      b.addEventListener('click', function () { setQty(b.getAttribute('data-minus'), -1); });
    });
    cartBody.querySelectorAll('[data-remove]').forEach(function (b) {
      b.addEventListener('click', function () { removeLine(b.getAttribute('data-remove')); });
    });

    var send = document.getElementById('sendOrder');
    if (send) send.addEventListener('click', sendOrder);
  }

  function sendOrder() {
    var t = F.cartTotals(cart, data);
    if (!t.lines.length) return;
    var cur = data.settings.currency;
    var nameEl = document.getElementById('cartName');
    var name = nameEl ? nameEl.value.trim() : '';

    var lines = ['أهلاً ' + data.settings.brand + '، عايز أطلب:'];
    t.lines.forEach(function (l) {
      lines.push('• ' + l.qty + ' × ' + l.product.name + ' — ' + F.money(l.total, cur));
    });
    if (t.discount) lines.push('الخصم: − ' + F.money(t.discount, cur));
    lines.push('الإجمالي: ' + F.money(t.total, cur));
    if (name) lines.push('الاسم: ' + name);

    var url = 'https://wa.me/' + data.settings.phone + '?text=' + encodeURIComponent(lines.join('\n'));
    window.open(url, '_blank', 'noopener');
  }

  /* ---------- فتح / قفل السلة ---------- */
  function openCart() {
    if (!cartPanel) return;
    cartPanel.classList.add('is-open');
    cartPanel.setAttribute('aria-hidden', 'false');
    if (overlay) overlay.classList.add('is-on');
    document.body.classList.add('cart-open');
    renderCart();
    var closeBtn = cartPanel.querySelector('.cart-close');
    if (closeBtn) closeBtn.focus();
  }
  function closeCart() {
    if (!cartPanel) return;
    cartPanel.classList.remove('is-open');
    cartPanel.setAttribute('aria-hidden', 'true');
    if (overlay) overlay.classList.remove('is-on');
    document.body.classList.remove('cart-open');
  }

  document.querySelectorAll('[data-open-cart]').forEach(function (b) {
    b.addEventListener('click', openCart);
  });
  if (overlay) overlay.addEventListener('click', closeCart);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeCart();
  });
  var cartClose = document.querySelector('.cart-close');
  if (cartClose) cartClose.addEventListener('click', closeCart);

  /* ---------- توست ---------- */
  var toastEl = document.getElementById('toast');
  var toastTimer = 0;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 1800);
  }

  /* ---------- إعدادات الصفحة من البيانات ---------- */
  function applySettings() {
    var s = data.settings;
    document.querySelectorAll('[data-phone-pretty]').forEach(function (el) { el.textContent = s.phonePretty; });
    document.querySelectorAll('[data-hours]').forEach(function (el) { el.textContent = s.hours; });
    document.querySelectorAll('[data-area]').forEach(function (el) { el.textContent = s.area; });
    document.querySelectorAll('[data-brand]').forEach(function (el) { el.textContent = s.brand; });
    document.querySelectorAll('[data-wa-link]').forEach(function (a) {
      a.href = 'https://wa.me/' + s.phone + '?text=' + encodeURIComponent('أهلاً ' + s.brand + '، عايز أستفسر عن توزيعات مناسبة.');
      a.target = '_blank';
      a.rel = 'noopener';
    });
    var f = document.getElementById('orderForm');
    if (f) f.dataset.phone = s.phone;
  }

  /* ---------- تشغيل ---------- */
  applySettings();
  renderChips();
  renderGrid();
  renderCart();

  // لو البيانات اتغيرت من تاب تاني (اللوحة) نحدّث
  window.addEventListener('storage', function (e) {
    if (e.key !== F.STORE_KEY) return;
    data = F.load();
    applySettings();
    renderChips();
    renderGrid();
    renderCart();
  });

  window.FarhaShop = { refresh: function () { data = F.load(); renderChips(); renderGrid(); renderCart(); } };
})();
