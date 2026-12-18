/* =========================================================
   فرحة بحري — سكربت الواجهة
   ========================================================= */

(function () {
  'use strict';

  /* رقم تجريبي (placeholder) — للعرض فقط */
  var PHONE = '201000000000';
  var PHONE_PRETTY = '0100 0000 0000';

  /* ---------- header state ---------- */
  var header = document.getElementById('siteHeader');
  function onScroll() {
    if (!header) return;
    header.classList.toggle('is-scrolled', window.scrollY > 48);
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* ---------- reveal on scroll ---------- */
  var reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.classList.add('in');
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('in'); });
  }

  /* ---------- WhatsApp links ---------- */
  var intro = 'أهلاً فرحة بحري، عايز أستفسر عن توزيعات مناسبة.';
  document.querySelectorAll('[data-wa-link]').forEach(function (a) {
    a.href = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(intro);
    a.target = '_blank';
    a.rel = 'noopener';
  });

  /* ---------- order form ---------- */
  var form = document.getElementById('orderForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var get = function (id) {
        var el = document.getElementById(id);
        return el ? String(el.value || '').trim() : '';
      };

      var name = get('fName');
      var occasion = get('fOccasion') || 'مناسبة';
      var date = get('fDate');
      var count = get('fCount');
      var notes = get('fNotes');

      if (date) {
        var parts = date.split('-');
        if (parts.length === 3) date = parts[2] + '/' + parts[1] + '/' + parts[0];
      }

      var lines = ['أهلاً فرحة بحري، عايز أطلب توزيعات:'];
      if (name) lines.push('الاسم: ' + name);
      lines.push('المناسبة: ' + occasion);
      if (date) lines.push('التاريخ: ' + date);
      if (count) lines.push('العدد: ' + count);
      if (notes) lines.push('ملاحظات: ' + notes);

      var url = 'https://wa.me/' + PHONE + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------- keep the placeholder number consistent ---------- */
  document.querySelectorAll('.js-phone').forEach(function (el) {
    el.textContent = PHONE_PRETTY;
  });

  /* ---------- one FAQ open at a time ---------- */
  var faqItems = document.querySelectorAll('.faq details');
  faqItems.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqItems.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });
})();
