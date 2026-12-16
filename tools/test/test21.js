<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms)); const st = window.__store;
  try {
    for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    st['countries/UZB'].player = 'p1'; await S.db.doc('x/ping').set({ n: 1 }); await w(400);
    S.isGM = false; S.me = { ...S.me, id: 'p1' }; writeLS('wo-reveal-1-p1', 'UZB'); writeLS('wo-flash-p1', 99); writeLS(tourKey(), true);
    location.hash = 'orders'; await w(300); draw();
    out.push('profileGo=' + !!document.querySelector('.ident-go') + ' reportBtn=' + !!document.querySelector('.repbtn'));
    document.querySelector('.repbtn').click(); await w(100);
    out.push('modal=' + !!document.getElementById('reportbox'));
    document.querySelector('[data-act="sendReport"]').click(); await w(100); out.push('emptyBlocked=' + !!document.getElementById('reportbox'));
    const cv = document.createElement('canvas'); cv.width = 2400; cv.height = 1600; const cx = cv.getContext('2d'); cx.fillStyle = '#c33'; cx.fillRect(0, 0, 2400, 1600); cx.fillStyle = '#fff'; cx.font = '200px sans-serif'; cx.fillText('BUG', 800, 900);
    const blob = await new Promise(r => cv.toBlob(r, 'image/png')); await addReportFiles([new File([blob], 'shot.png', { type: 'image/png' })]);
    out.push('thumbs=' + document.querySelectorAll('#repThumbs img').length + ' size=' + Math.round((S.repImgs[0] || '').length / 1024) + 'KB');
    document.getElementById('repText').value = 'The Send orders button hides behind the keyboard on my phone.';
    document.querySelector('input[name="repKind"][value="bug"]').checked = true;
    document.querySelector('[data-act="sendReport"]').click(); await w(400);
    const reps = Object.entries(st).filter(([k]) => k.startsWith('reports/'));
    out.push('saved=' + reps.length + ' data=' + JSON.stringify(reps[0]?.[1] && { k: reps[0][1].kind, c: reps[0][1].country, v: reps[0][1].view, u: reps[0][1].uid }));
    // GM side
    S.isGM = true; S.me = { ...S.me, id: 'gm' }; S.reports = Object.fromEntries(reps.map(([k, v]) => [k.split('/')[1], { ...v, id: k.split('/')[1] }]));
    location.hash = 'gm'; await w(300); draw();
    out.push('gmPanel=' + !!document.getElementById('tool-reports') + ' newChip=' + /1 new/.test(document.getElementById('tool-reports')?.textContent || '') + ' badge=' + (document.querySelector('#tabs a[href="#gm"] .badge')?.textContent || ''));
    document.querySelector('[data-act="repStatus"]').click(); await w(300);
    out.push('dbg=' + document.querySelectorAll('#tool-reports .rep-thumbs').length + '/' + document.querySelectorAll('#tool-reports img').length + '/' + document.querySelectorAll('img').length + '/' + (document.querySelector('#tool-reports')?.innerHTML.indexOf('rep-thumb'))); out.push('gmThumbs=' + document.querySelectorAll('#tool-reports .rep-thumb img').length + ' stored=' + (reps[0][1].imgs || []).length);
    out.push('done=' + reps.map(([k]) => st[k].status).join(','));
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
