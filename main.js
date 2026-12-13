/* Motion for the portfolio: reveal on scroll, active section in the nav,
   a reading progress bar and a header shadow once the page moves.
   Everything is visible without this file; it only adds polish. */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Header shadow and progress bar
  var top = document.querySelector('.top');
  var bar = document.querySelector('.progress');
  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () {
      var y = window.scrollY;
      var max = root.scrollHeight - window.innerHeight;
      if (top) top.classList.toggle('scrolled', y > 8);
      if (bar) bar.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
      ticking = false;
    });
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  if (!('IntersectionObserver' in window)) {
    root.classList.remove('js');
    return;
  }

  // Active section in the nav
  var links = {};
  document.querySelectorAll('.top nav a[href^="#"]').forEach(function (a) {
    links[a.getAttribute('href').slice(1)] = a;
  });
  var spy = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      Object.keys(links).forEach(function (id) {
        links[id].classList.toggle('is-active', id === e.target.id);
      });
    });
  }, { rootMargin: '-40% 0px -55% 0px' });
  Object.keys(links).forEach(function (id) {
    var s = document.getElementById(id);
    if (s) spy.observe(s);
  });

  if (reduce) return;

  // Reveal on scroll, with a short stagger between siblings
  var groups = [
    '.intro-text > *', '.portrait',
    '.standards h2', '.std-note',
    '.block > h2', '.certs li', '.certs-more',
    '.services > div', '.timeline li', '.project',
    '.contact-photo', '.contact-inner > div > *'
  ];
  groups.forEach(function (sel) {
    var seen = new Map();
    document.querySelectorAll(sel).forEach(function (el) {
      var i = seen.get(el.parentNode) || 0;
      seen.set(el.parentNode, i + 1);
      el.setAttribute('data-reveal', '');
      el.style.setProperty('--d', Math.min(i * 90, 450) + 'ms');
    });
  });

  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (e.isIntersecting) {
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      }
    });
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
  document.querySelectorAll('[data-reveal], .std-list').forEach(function (el) { io.observe(el); });
})();
