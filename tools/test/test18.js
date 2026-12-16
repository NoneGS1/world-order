<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 250) => new Promise(r => setTimeout(r, ms));
  const st = window.__store;
  try {
    for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    st['countries/KAZ'].player = 'p1';
    st['news/t7'] = { turn: 7, date: '2027-03-29', headline: { title: 'Markets calm', body: 'x' }, articles: [] };
    await S.db.doc('x/ping').set({ n: 1 }); await w(400);
    S.isGM = false; S.me = { ...S.me, id: 'p1' }; writeLS('wo-reveal-1-p1', 'KAZ'); writeLS('wo-flash-p1', 99);
    location.hash = 'nation'; await w(300); draw(); await w(100); draw();
    out.push('autoStart=' + !!S.tour + ' tourEl=' + !!document.getElementById('tour') + ' help=' + !!document.querySelector('.helpbtn'));
    const steps = tourSteps(), seen = [];
    for (let i = 0; i < steps.length; i++) {
      draw(); await w(150); draw();
      const s = tourSteps()[S.tour?.i]; if (!s) break;
      const sel = s.tab ? `#tabs a[href="#${s.tab}"]` : s.sel; const t = sel ? document.querySelector(sel) : null;
      seen.push(`${S.tour.i}:${s.tab ? 'tab-' + s.tab : s.route || 'c'}:${s.center ? 'center' : t ? 'ok' : 'MISSING'}`);
      if (S.tour.i === 5) { document.querySelector('.deck .card:not([disabled])')?.click(); await w(200); draw(); out.push('cardAdded=' + S.draft.actions.length + ' step=' + S.tour?.i); continue; }
      if (S.tour.i === 1) { window.__shot = true; }
      document.querySelector('[data-act="tourNext"]').click(); await w(250); draw(); await w(150); draw();
      if (!S.tour) break;
    }
    out.push('steps=' + seen.join(' '));
    out.push('ended=' + !S.tour + ' saved=' + readLS(tourKey(), false));
    draw(); out.push('noAutoAgain=' + !S.tour);
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
