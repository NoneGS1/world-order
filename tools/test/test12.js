<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 250) => new Promise(r => setTimeout(r, ms));
  try {
    const cs = sortedCodes().slice(0, 5);
    cs.forEach((c, i) => { const v = JSON.parse(JSON.stringify(S.countries[c])); v.player = 'p' + i; window.__store['countries/' + c] = v; });
    window.__store['game/state'] = { ...window.__store['game/state'], phase: 'ended' };
    await S.db.doc('x/ping').set({ n: 1 }); await w(400);
    S.isGM = false; S.playAs = null; S.me = { ...(S.me || {}), id: 'p0' }; await w(100); location.hash = 'map'; await w(300);
    // first render: vote not loaded yet (like right after a refresh)
    S.myVote = null; draw();
    out.push('beforeLoad=' + ['first','second','third'].map(k => document.getElementById('v_' + k)?.value).join(','));
    // the saved vote arrives from the database
    S.myVote = { first: cs[1], second: cs[2], third: cs[3], ts: 123 }; draw();
    out.push('afterLoad=' + ['first','second','third'].map(k => document.getElementById('v_' + k)?.value).join(','));
    out.push('summary=' + /Your saved vote/.test(document.body.textContent) + ' button=' + document.querySelector('[data-act="saveVote"]')?.textContent);
    // user changes one pick; a re-render must not reset it
    S.ui.v_third = cs[4]; draw(); out.push('keepsEdit=' + document.getElementById('v_third')?.value);
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
