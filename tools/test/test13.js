<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 250) => new Promise(r => setTimeout(r, ms));
  try {
    const cs = sortedCodes().slice(0, 4);
    cs.forEach((c, i) => { const v = JSON.parse(JSON.stringify(S.countries[c])); v.player = 'p' + i; window.__store['countries/' + c] = v; });
    window.__store['game/state'] = { ...window.__store['game/state'], phase: 'ended' };
    window.__store['votes/p0'] = { first: cs[1], second: cs[2], third: cs[3], ts: 5 };
    window.__store['votes/p1'] = { first: cs[0], second: cs[2], third: cs[3], ts: 6 };
    await S.db.doc('x/ping').set({ n: 1 }); await w(400);
    // GM scoring page
    location.hash = 'gm'; await w(300); S.ui.openBallots = true; draw();
    const bt = document.querySelector('.ballots'); out.push('ballots=' + !!bt + ' rows=' + (bt ? bt.querySelectorAll('tbody tr').length : 0) + ' text=' + (bt?.textContent || '').replace(/\s+/g, ' ').slice(0, 160));
    // test as a real player's country -> read-only ballot of that player
    setPlayAs(cs[0]); await w(300); location.hash = 'map'; await w(300); draw();
    out.push('readOnly=' + /ballot/.test(document.querySelector('.turncard.vote h2')?.textContent || '') + ' shows=' + (document.querySelector('.turncard.vote .ballot')?.textContent || '').replace(/\s+/g, ' '));
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
