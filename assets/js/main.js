/* =========================================================
   فرحة بحري — سكربت الواجهة (هيدر، ظهور، فورم الطلب المخصوص)
   ========================================================= */

(function () {
  'use strict';

  var F = window.Farha;
  var settings = F ? F.load().settings : { phone: '201000000000', brand: 'فرحة بحري' };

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

  /* ---------- طلب مخصوص → واتساب ---------- */
  var form = document.getElementById('orderForm');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var s = F ? F.load().settings : settings;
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

      var lines = ['أهلاً ' + s.brand + '، عايز أطلب توزيعات:'];
      if (name) lines.push('الاسم: ' + name);
      lines.push('المناسبة: ' + occasion);
      if (date) lines.push('التاريخ: ' + date);
      if (count) lines.push('العدد: ' + count);
      if (notes) lines.push('ملاحظات: ' + notes);

      var url = 'https://wa.me/' + s.phone + '?text=' + encodeURIComponent(lines.join('\n'));
      window.open(url, '_blank', 'noopener');
    });
  }

  /* ---------- سؤال واحد مفتوح في نفس الوقت ---------- */
  var faqItems = document.querySelectorAll('.faq details');
  faqItems.forEach(function (d) {
    d.addEventListener('toggle', function () {
      if (!d.open) return;
      faqItems.forEach(function (other) { if (other !== d) other.open = false; });
    });
  });
})();
