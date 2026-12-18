/* =========================================================
   فرحة بحري — لوحة الإدارة
   كل حاجة بتتخزن في localStorage على نفس الجهاز.
   ========================================================= */

(function () {
  'use strict';
  var F = window.Farha;
  if (!F) return;

  var SESSION_KEY = 'farha_admin_ok';
  var data = F.load();
  var editingId = null;
  var pendingImage = null; // undefined = ماتغيرتش، null = اتشالت، string = صورة جديدة

  var $ = function (sel, root) { return (root || document).querySelector(sel); };
  var $$ = function (sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function adminToast(msg) {
    var el = document.getElementById('adToast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'adToast';
      el.className = 'ad-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('is-on');
    clearTimeout(adminToast._t);
    adminToast._t = setTimeout(function () { el.classList.remove('is-on'); }, 2400);
  }

  function persist() {
    var ok = F.save(data);
    if (!ok) {
      alert('مش قادر أحفظ: مساحة التخزين اتملت. امسح شوية صور أو نزّل نسخة احتياطية وابدأ من جديد.');
    }
    return ok;
  }

  /* ---------------- الدخول ---------------- */
  var gate = $('#gate');
  var panel = $('#panel');

  function currentHash() {
    return (data.security && data.security.hash) || F.hash(F.DEFAULT_PASS);
  }

  function showPanel() {
    if (gate) gate.hidden = true;
    if (panel) panel.hidden = false;
    var out = $('#logoutBtn');
    if (out) out.hidden = false;
    renderAll();
  }
  function showGate() {
    if (gate) gate.hidden = false;
    if (panel) panel.hidden = true;
    var out = $('#logoutBtn');
    if (out) out.hidden = true;
    // لو الباسورد لسه الافتراضي، بنورّي تلميح بيه
    var hint = $('#gateHint');
    if (hint) hint.hidden = !(currentHash() === F.hash(F.DEFAULT_PASS));
    var inp = $('#passInput');
    if (inp) { inp.value = ''; inp.focus(); }
  }

  var loginForm = $('#loginForm');
  if (loginForm) {
    loginForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var val = $('#passInput').value;
      if (F.hash(val) === currentHash()) {
        try { sessionStorage.setItem(SESSION_KEY, '1'); } catch (err) {}
        showPanel();
      } else {
        var err = $('#loginError');
        if (err) { err.textContent = 'الباسورد غلط، جرّب تاني.'; err.hidden = false; }
      }
    });
  }

  var logout = $('#logoutBtn');
  if (logout) logout.addEventListener('click', function () {
    try { sessionStorage.removeItem(SESSION_KEY); } catch (e) {}
    showGate();
  });

  var authed = false;
  try { authed = sessionStorage.getItem(SESSION_KEY) === '1'; } catch (e) {}
  if (authed) showPanel(); else showGate();

  /* ---------------- التابات ---------------- */
  $$('.ad-tab').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var tab = btn.getAttribute('data-tab');
      $$('.ad-tab').forEach(function (b) { b.classList.toggle('is-on', b === btn); });
      $$('[data-view]').forEach(function (v) { v.hidden = v.getAttribute('data-view') !== tab; });
    });
  });

  /* ---------------- المنتجات ---------------- */
  var productList = $('#productList');
  var sectionSelect = $('#pSection');

  function sectionOptions(selected) {
    return (data.sections || []).slice().sort(byOrder).map(function (s) {
      return '<option value="' + s.id + '"' + (s.id === selected ? ' selected' : '') + '>' + esc(s.name) + '</option>';
    }).join('');
  }

  function byOrder(a, b) { return (a.order || 0) - (b.order || 0); }

  function renderProducts() {
    if (!productList) return;
    var list = (data.products || []).slice().sort(byOrder);
    if (!list.length) {
      productList.innerHTML = '<p class="ad-empty">مفيش منتجات. اضغط «إضافة منتج».</p>';
      return;
    }
    productList.innerHTML = list.map(function (p) {
      var sec = F.sectionOf(p.sectionId, data);
      var off = F.offerFor(p, data);
      var thumb = p.image
        ? '<img src="' + p.image + '" alt="">'
        : F.artSVG(p);
      return '<div class="ad-row" data-id="' + p.id + '">' +
        '<div class="ad-thumb">' + thumb + '</div>' +
        '<div class="ad-row-main">' +
        '<strong>' + esc(p.name) + '</strong>' +
        '<span class="ad-meta">' + esc(sec ? sec.name : 'بدون قسم') + ' · ' + F.money(p.price, data.settings.currency) +
        (off ? ' · خصم ' + off + '٪' : '') + (p.visible === false ? ' · مخفي' : '') + '</span>' +
        '</div>' +
        '<div class="ad-row-actions">' +
        '<button class="ad-mini" data-up="' + p.id + '" aria-label="فوق">▲</button>' +
        '<button class="ad-mini" data-down="' + p.id + '" aria-label="تحت">▼</button>' +
        '<button class="ad-btn" data-edit="' + p.id + '">تعديل</button>' +
        '<button class="ad-btn ad-btn-danger" data-del="' + p.id + '">مسح</button>' +
        '</div></div>';
    }).join('');

    $$('[data-edit]', productList).forEach(function (b) {
      b.addEventListener('click', function () { openEditor(b.getAttribute('data-edit')); });
    });
    $$('[data-del]', productList).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-del');
        var p = F.productOf(id, data);
        if (!p) return;
        if (!confirm('تمسح «' + p.name + '»؟')) return;
        data.products = data.products.filter(function (x) { return x.id !== id; });
        persist(); renderProducts(); renderOffers();
      });
    });
    $$('[data-up]', productList).forEach(function (b) {
      b.addEventListener('click', function () { moveProduct(b.getAttribute('data-up'), -1); });
    });
    $$('[data-down]', productList).forEach(function (b) {
      b.addEventListener('click', function () { moveProduct(b.getAttribute('data-down'), 1); });
    });
  }

  function moveProduct(id, dir) {
    var p = F.productOf(id, data);
    if (!p) return;
    var siblings = data.products.filter(function (x) { return x.sectionId === p.sectionId; }).sort(byOrder);
    var i = siblings.indexOf(p);
    var j = i + dir;
    if (j < 0 || j >= siblings.length) return;
    var tmp = siblings[i].order;
    siblings[i].order = siblings[j].order;
    siblings[j].order = tmp;
    // لو الأرقام متساوية نظبطها بالتسلسل
    siblings.sort(byOrder).forEach(function (s, idx) { s.order = idx + 1; });
    persist(); renderProducts();
  }

  /* ---------- محرر المنتج ---------- */
  var editor = $('#productEditor');
  var form = $('#productForm');

  function openEditor(id) {
    editingId = id || null;
    pendingImage = undefined;
    var p = id ? F.productOf(id, data) : null;

    $('#editorTitle').textContent = p ? 'تعديل منتج' : 'منتج جديد';
    $('#pName').value = p ? p.name : '';
    $('#pDesc').value = p ? p.desc : '';
    $('#pPrice').value = p ? p.price : '';
    $('#pOrder').value = p ? (p.order || 1) : ((data.products || []).length + 1);
    $('#pVisible').checked = p ? p.visible !== false : true;
    sectionSelect.innerHTML = sectionOptions(p ? p.sectionId : (data.sections[0] && data.sections[0].id));
    updatePreview(p ? p.image : null);
    $('#pDelete').hidden = !p;
    editor.classList.add('is-open');
    document.body.classList.add('modal-open');
    $('#pName').focus();
  }

  function closeEditor() {
    editor.classList.remove('is-open');
    document.body.classList.remove('modal-open');
    editingId = null;
    pendingImage = undefined;
  }

  function updatePreview(src) {
    var box = $('#pPreview');
    if (!box) return;
    box.innerHTML = src ? '<img src="' + src + '" alt="">' : '<span>مفيش صورة</span>';
    var rm = $('#pRemoveImg');
    if (rm) rm.hidden = !src;
  }

  $$('[data-close-editor]').forEach(function (b) {
    b.addEventListener('click', closeEditor);
  });

  var imgInput = $('#pImage');
  if (imgInput) {
    imgInput.addEventListener('change', function () {
      var file = imgInput.files && imgInput.files[0];
      if (!file) return;
      if (!/^image\//.test(file.type)) { alert('اختار صورة.'); return; }
      shrinkImage(file, function (dataUrl) {
        pendingImage = dataUrl;
        updatePreview(dataUrl);
      });
      imgInput.value = '';
    });
  }

  var rmImg = $('#pRemoveImg');
  if (rmImg) rmImg.addEventListener('click', function () {
    pendingImage = null;
    updatePreview(null);
  });

  function shrinkImage(file, cb) {
    var reader = new FileReader();
    reader.onload = function () {
      var img = new Image();
      img.onload = function () {
        var max = 800;
        var scale = Math.min(1, max / Math.max(img.width, img.height));
        var c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(img.width * scale));
        c.height = Math.max(1, Math.round(img.height * scale));
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        cb(c.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = function () { alert('الصورة مش مقروءة، جرّب صورة تانية.'); };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  }

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('#pName').value.trim();
      var price = Number($('#pPrice').value);
      if (!name) { alert('اكتب اسم المنتج.'); return; }
      if (!(price >= 0)) { alert('اكتب سعر صح.'); return; }

      var p = editingId ? F.productOf(editingId, data) : null;
      if (!p) {
        p = { id: F.uid('pr'), image: null, art: 'box', tone: 'terra', visible: true };
        data.products.push(p);
      }
      p.name = name;
      p.desc = $('#pDesc').value.trim();
      p.price = price;
      p.sectionId = sectionSelect.value;
      p.order = Number($('#pOrder').value) || 1;
      p.visible = $('#pVisible').checked;
      if (pendingImage !== undefined) p.image = pendingImage;

      if (persist()) { closeEditor(); renderProducts(); renderOffers(); }
    });
  }

  var pDelete = $('#pDelete');
  if (pDelete) pDelete.addEventListener('click', function () {
    if (!editingId) return;
    var p = F.productOf(editingId, data);
    if (!p || !confirm('تمسح «' + p.name + '»؟')) return;
    data.products = data.products.filter(function (x) { return x.id !== editingId; });
    if (persist()) { closeEditor(); renderProducts(); renderOffers(); }
  });

  var addBtn = $('#addProduct');
  if (addBtn) addBtn.addEventListener('click', function () { openEditor(null); });

  /* ---------------- الأقسام ---------------- */
  var sectionList = $('#sectionList');

  function renderSections() {
    if (!sectionList) return;
    var list = (data.sections || []).slice().sort(byOrder);
    if (!list.length) {
      sectionList.innerHTML = '<p class="ad-empty">مفيش أقسام. ضيف قسم جديد.</p>';
      return;
    }
    sectionList.innerHTML = list.map(function (s) {
      var n = (data.products || []).filter(function (p) { return p.sectionId === s.id; }).length;
      return '<div class="ad-row" data-id="' + s.id + '">' +
        '<input class="ad-input ad-name-input" value="' + esc(s.name) + '" data-rename="' + s.id + '" aria-label="اسم القسم">' +
        '<span class="ad-meta">' + n + ' منتج</span>' +
        '<div class="ad-row-actions">' +
        '<button class="ad-mini" data-sup="' + s.id + '">▲</button>' +
        '<button class="ad-mini" data-sdown="' + s.id + '">▼</button>' +
        '<button class="ad-btn ad-btn-danger" data-sdel="' + s.id + '">مسح</button>' +
        '</div></div>';
    }).join('');

    $$('[data-rename]', sectionList).forEach(function (inp) {
      inp.addEventListener('change', function () {
        var s = data.sections.find(function (x) { return x.id === inp.getAttribute('data-rename'); });
        if (!s) return;
        s.name = inp.value.trim() || s.name;
        persist(); renderSections(); renderProducts();
      });
    });
    $$('[data-sdel]', sectionList).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-sdel');
        var n = data.products.filter(function (p) { return p.sectionId === id; }).length;
        if (n) { alert('القسم فيه ' + n + ' منتج. انقلهم لقسم تاني الأول أو امسحهم.'); return; }
        var s = data.sections.find(function (x) { return x.id === id; });
        if (!s || !confirm('تمسح قسم «' + s.name + '»؟')) return;
        data.sections = data.sections.filter(function (x) { return x.id !== id; });
        data.offers = data.offers.filter(function (o) { return !(o.scope === 'section' && o.targetId === id); });
        persist(); renderSections(); renderOffers(); renderProducts();
      });
    });
    $$('[data-sup]', sectionList).forEach(function (b) {
      b.addEventListener('click', function () { moveSection(b.getAttribute('data-sup'), -1); });
    });
    $$('[data-sdown]', sectionList).forEach(function (b) {
      b.addEventListener('click', function () { moveSection(b.getAttribute('data-sdown'), 1); });
    });
  }

  function moveSection(id, dir) {
    var list = data.sections.slice().sort(byOrder);
    var i = list.findIndex(function (s) { return s.id === id; });
    var j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return;
    var tmp = list[i].order;
    list[i].order = list[j].order;
    list[j].order = tmp;
    list.sort(byOrder).forEach(function (s, idx) { s.order = idx + 1; });
    persist(); renderSections(); renderProducts();
  }

  var sectionForm = $('#sectionForm');
  if (sectionForm) {
    sectionForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var inp = $('#newSectionName');
      var name = inp.value.trim();
      if (!name) return;
      data.sections.push({ id: F.uid('sec'), name: name, order: (data.sections || []).length + 1 });
      inp.value = '';
      persist(); renderSections(); renderProducts();
    });
  }

  /* ---------------- العروض ---------------- */
  var offerList = $('#offerList');
  var offerScope = $('#oScope');
  var offerTarget = $('#oTarget');
  var offerType = $('#oType');
  var offerValueWrap = $('#oValueWrap');

  function renderOfferTargets() {
    if (!offerScope || !offerTarget) return;
    var scope = offerScope.value;
    var items = scope === 'section'
      ? data.sections.slice().sort(byOrder).map(function (s) { return { id: s.id, name: s.name }; })
      : data.products.slice().sort(byOrder).map(function (p) { return { id: p.id, name: p.name }; });
    offerTarget.innerHTML = items.map(function (it) {
      return '<option value="' + it.id + '">' + esc(it.name) + '</option>';
    }).join('');
  }

  function renderOffers() {
    if (!offerList) return;
    if (!data.offers.length) {
      offerList.innerHTML = '<p class="ad-empty">مفيش عروض شغالة.</p>';
      return;
    }
    offerList.innerHTML = data.offers.map(function (o) {
      return '<div class="ad-row"><div class="ad-row-main">' +
        '<strong>' + esc(o.label || (o.type === 'bogo' ? 'اشتري ٢ والتالت هدية' : 'خصم ' + o.value + '٪')) + '</strong>' +
        '<span class="ad-meta">' + (o.scope === 'section' ? 'على قسم' : 'على منتج') + ' · ' +
        (o.type === 'bogo' ? 'هدية' : 'نسبة خصم') + '</span>' +
        '</div><div class="ad-row-actions">' +
        '<button class="ad-btn ad-btn-danger" data-odel="' + o.id + '">مسح</button>' +
        '</div></div>';
    }).join('');
    $$('[data-odel]', offerList).forEach(function (b) {
      b.addEventListener('click', function () {
        var id = b.getAttribute('data-odel');
        data.offers = data.offers.filter(function (o) { return o.id !== id; });
        persist(); renderOffers();
      });
    });
  }

  if (offerScope) offerScope.addEventListener('change', function () {
    renderOfferTargets();
  });
  if (offerType) offerType.addEventListener('change', function () {
    if (offerValueWrap) offerValueWrap.hidden = offerType.value !== 'percent';
  });

  var offerForm = $('#offerForm');
  if (offerForm) {
    offerForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var scope = offerScope.value;
      var targetId = offerTarget.value;
      var type = offerType.value;
      var value = type === 'percent' ? Number($('#oValue').value) : 0;
      if (!targetId) { alert('اختار قسم أو منتج.'); return; }
      if (type === 'percent' && !(value > 0 && value < 100)) { alert('اكتب نسبة بين ١ و٩٩.'); return; }

      var targetName = scope === 'section'
        ? (F.sectionOf(targetId, data) || {}).name
        : (F.productOf(targetId, data) || {}).name;

      var label = type === 'bogo'
        ? 'اشتري ٢ والتالت هدية — ' + (targetName || '')
        : 'خصم ' + value + '٪ على ' + (targetName || '');

      data.offers.push({ id: F.uid('of'), scope: scope, targetId: targetId, type: type, value: value, label: label });
      persist(); renderOffers(); renderProducts();
    });
  }

  /* ---------------- الإعدادات ---------------- */
  function renderSettings() {
    var s = data.settings;
    if (!$('#sBrand')) return;
    $('#sBrand').value = s.brand || '';
    $('#sTagline').value = s.tagline || '';
    $('#sPhone').value = s.phone || '';
    $('#sPhonePretty').value = s.phonePretty || '';
    $('#sCurrency').value = s.currency || '';
    $('#sHours').value = s.hours || '';
    $('#sArea').value = s.area || '';
  }

  var settingsForm = $('#settingsForm');
  if (settingsForm) {
    settingsForm.addEventListener('submit', function (e) {
      e.preventDefault();
      data.settings.brand = $('#sBrand').value.trim() || data.settings.brand;
      data.settings.tagline = $('#sTagline').value.trim();
      data.settings.phone = $('#sPhone').value.replace(/[^\d]/g, '');
      data.settings.phonePretty = $('#sPhonePretty').value.trim();
      data.settings.currency = $('#sCurrency').value.trim() || 'ج.م';
      data.settings.hours = $('#sHours').value.trim();
      data.settings.area = $('#sArea').value.trim();
      if (persist()) flash('#settingsSaved', 'اتحفظ');
    });
  }

  var passForm = $('#passForm');
  if (passForm) {
    passForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var cur = $('#curPass').value;
      var next = $('#newPass').value;
      if (F.hash(cur) !== currentHash()) { alert('الباسورد الحالي غلط.'); return; }
      if (next.length < 4) { alert('الباسورد الجديد لازم ٤ حروف على الأقل.'); return; }
      data.security = { hash: F.hash(next) };
      persist();
      passForm.reset();
      adminToast('اتغير الباسورد'); flash('#passSaved', 'اتغير');
    });
  }

  function flash(sel, msg) {
    var el = $(sel);
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    setTimeout(function () { el.hidden = true; }, 2200);
  }

  /* ---------------- نسخة احتياطية ---------------- */
  var exportBtn = $('#exportBtn');
  if (exportBtn) exportBtn.addEventListener('click', function () {
    var blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url;
    a.download = 'farha-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
  });

  var importInput = $('#importFile');
  if (importInput) importInput.addEventListener('change', function () {
    var file = importInput.files && importInput.files[0];
    if (!file) return;
    var reader = new FileReader();
    reader.onload = function () {
      try {
        var parsed = JSON.parse(reader.result);
        if (!parsed || !Array.isArray(parsed.products)) throw new Error('bad');
        if (!confirm('استيراد الملف ده هيلغي البيانات الحالية. نكمل؟')) return;
        data = F.normalize(parsed);
        persist();
        renderAll();
        adminToast('اتستوردت البيانات.');
      } catch (err) {
        alert('الملف مش سليم. لازم يكون ملف نسخة احتياطية من نفس اللوحة.');
      }
      importInput.value = '';
    };
    reader.readAsText(file);
  });

  var resetBtn = $('#resetBtn');
  if (resetBtn) resetBtn.addEventListener('click', function () {
    if (!confirm('هترجع لكل البيانات الأصلية وتلغي أي تعديلات. نكمل؟')) return;
    data = F.reset();
    persist();
    renderAll();
    adminToast('رجعت البيانات الأصلية.');
  });

  /* ---------------- تشغيل ---------------- */
  function renderAll() {
    renderProducts();
    renderSections();
    renderOffers();
    renderOfferTargets();
    renderSettings();
  }
})();
