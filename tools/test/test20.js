<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = []; const w = (ms = 250) => new Promise(r => setTimeout(r, ms)); const st = window.__store;
  for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
  st['countries/EGY'].player = 'p1'; await S.db.doc('x/ping').set({ n: 1 }); await w(400);
  S.isGM = false; S.me = { ...S.me, id: 'p1' }; writeLS('wo-reveal-1-p1', 'EGY'); writeLS('wo-flash-p1', 99);
  location.hash = 'orders'; await w(300); draw();
  S.tour = { i: 9, scrolled: -1 }; window.scrollTo(0, 99999); await w(200); out.push('scrollBefore=' + Math.round(scrollY));
  draw(); await w(300); placeTour(); await w(500);
  const t = document.querySelector('#tabs a[href="#diplomacy"]').getBoundingClientRect(), h = document.querySelector('.tour-hole').getBoundingClientRect();
  out.push('scrollAfter=' + Math.round(scrollY) + ' tab=' + [t.left, t.top, t.width].map(Math.round) + ' hole=' + [h.left, h.top, h.width].map(Math.round) + ' match=' + (Math.abs(h.left - (t.left - 6)) < 2 && Math.abs(h.top - (t.top - 6)) < 2) + ' styleTop=' + document.querySelector('.tour-hole').style.top + ' tr=' + getComputedStyle(document.querySelector('.tour-hole')).transitionDuration);
  // a regular step whose target is far down the page
  S.tour = { i: 8, scrolled: -1 }; window.scrollTo(0, 0); draw(); await w(300); placeTour();
  const b = document.querySelector('[data-act="submitOrders"]').getBoundingClientRect(), h2 = document.querySelector('.tour-hole').getBoundingClientRect();
  out.push('send inView=' + (b.top >= 0 && b.bottom <= innerHeight) + ' match=' + (Math.abs(h2.top - (b.top - 6)) < 2));
  // scrolled away manually -> no misplaced spotlight
  window.scrollTo(0, 0); placeTour(); out.push('offscreenHidden=' + (document.querySelector('.tour-hole').style.display === 'none'));
  document.title = 'RESULT ' + out.join(' ; ');
}, 2500));
</script>
