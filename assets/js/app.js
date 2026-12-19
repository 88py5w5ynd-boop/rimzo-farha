/* app.js — فرحة */
window.afterBind = function () {
  var D = window.DATA, m = window.money, wa = window.waLink;

  /* أرقام سريعة */
  var stats = [
    [D.brand.stat1, D.brand.stat1Label, '+'],
    [D.brand.stat2, D.brand.stat2Label, ''],
    [D.brand.stat3, D.brand.stat3Label, '']
  ];
  document.getElementById('stats').innerHTML = stats.map(function (s) {
    return '<div class="stat rv"><b><span data-count="' + s[0] + '" data-suffix="' + s[2] + '"></span></b>' +
      '<span>' + s[1] + '</span></div>';
  }).join('');

  /* التوزيعات */
  document.getElementById('prod-grid').innerHTML = (D.products || []).map(function (p, i) {
    return '<article class="prod rv" style="transition-delay:' + (i % 3) * 70 + 'ms">' +
      '<div class="prod-img">' + (p.badge ? '<span class="badge">' + p.badge + '</span>' : '') +
      '<img src="' + p.img + '" alt="' + p.name + '" loading="lazy" width="900" height="900"></div>' +
      '<div class="prod-body"><h3>' + p.name + '</h3><p>' + p.desc + '</p>' +
      '<div class="prod-foot"><span class="price">' + m(p.price) + ' <small>ج.م</small></span>' +
      (p.unit ? '<span class="unit">' + p.unit + '</span>' : '') + '</div>' +
      '<a class="btn tiny" target="_blank" rel="noopener" href="' +
      wa('عايز أطلب: ' + p.name + ' — السعر ' + m(p.price) + ' ج.م') + '">اطلب دي</a>' +
      '</div></article>';
  }).join('');

  /* ليه فرحة */
  document.getElementById('why-grid').innerHTML = (D.why || []).map(function (w, i) {
    return '<div class="why rv" style="transition-delay:' + i * 80 + 'ms"><span class="why-n">' + w.n +
      '</span><h3>' + w.title + '</h3><p>' + w.text + '</p></div>';
  }).join('');

  /* الباكدجات */
  document.getElementById('pack-grid').innerHTML = (D.packages || []).map(function (p, i) {
    return '<div class="pack rv" style="transition-delay:' + i * 80 + 'ms">' +
      '<span class="pack-tag">' + p.tag + '</span><h3>' + p.name + '</h3><p>' + p.desc + '</p>' +
      '<div class="pack-price">يبدأ من <b>' + m(p.price) + '</b> ج.م</div>' +
      '<a class="btn ghost" target="_blank" rel="noopener" href="' +
      wa('عايز أعرف تفاصيل ' + p.name) + '">اسأل عن الباكدج</a></div>';
  }).join('');

  /* الآراء */
  document.getElementById('rev-grid').innerHTML = (D.reviews || []).map(function (r, i) {
    return '<figure class="rev rv" style="transition-delay:' + i * 80 + 'ms">' +
      '<blockquote>' + r.text + '</blockquote>' +
      '<figcaption><b>' + r.name + '</b><span>' + r.city + '</span></figcaption></figure>';
  }).join('');

  /* الشحن */
  document.getElementById('ship-list').innerHTML = (D.shipping || []).map(function (s) {
    return '<div class="ship-row"><span>' + s.label + '</span><b>' +
      (Number(s.price) ? m(s.price) + ' ج.م' : 'مجانًا') + '</b><small>' + (s.note || '') + '</small></div>';
  }).join('');
};
