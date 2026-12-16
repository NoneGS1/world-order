<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms));
  const st = window.__store;
  try {
    for (const [k, v] of Object.entries(S.countries)) st['countries/' + k] = JSON.parse(JSON.stringify(v));
    st['countries/USA'].player = 'p1'; st['countries/CHN'].player = 'p2';
    st['game/state'] = { ...st['game/state'], phase: 'lobby', season: 2, turn: 0 };
    st['claims/p3'] = { join: true }; st['orders/p1'] = { turn: 8 }; st['votes/p1'] = { first: 'CHN' };
    st['briefings/p1/items/t8'] = { turn: 8, text: 'old' }; st['briefings/p1/items/agenda'] = { agenda: 'x' }; st['briefings/test-USA/items/t3'] = { turn: 3 };
    st['outbox/gm/msgs/m1'] = { ch: 'assembly', from: 'USA', kind: 'msg', text: 'old speech', turn: 8, ts: 1 };
    st['blocs/b1'] = { name: 'Old', members: ['USA'] }; st['world/wars'] = { list: [{ id: 'w', a: 'USA', d: 'IRN' }] }; st['notices/ALL'] = { list: [{ id: 'n', text: 'old', ts: 1 }] };
    await S.db.doc('x/ping').set({ n: 1 }); await w(500);
    location.hash = 'gm'; await w(300); draw();
    out.push('lobbyTools=' + !!document.querySelector('.lobby-tools') + ' seasonInput=' + document.getElementById('seasonNo')?.value);
    S.ui.seasonNo = '1'; document.querySelector('[data-act="setSeason"]').click(); await w(300);
    out.push('season=' + st['game/state'].season);
    document.querySelector('[data-act="askFresh"]').click(); await w(100); draw(); document.querySelector('[data-act="freshStart"]').click(); await w(1200);
    const left = Object.keys(st).filter(k => /^(claims|orders|votes|blocs|notices)\/|^briefings\/|^outbox\/|^world\/wars/.test(k));
    out.push('leftovers=' + JSON.stringify(left));
    out.push('seats=' + Object.keys(st).filter(k => k.startsWith('countries/') && st[k].player).length + ' phase=' + st['game/state'].phase + ' season=' + st['game/state'].season);
    // previous player now sees the Join button
    S.isGM = false; S.me = { ...S.me, id: 'p1' }; location.hash = 'map'; await w(300); draw();
    out.push('joinBtn=' + !!document.querySelector('[data-act="joinSeason"]'));
    // full reset from results with chosen number
    S.isGM = true; S.me = { ...S.me, id: 'gm' }; st['countries/RUS'].player = 'p9'; await S.db.doc('x/ping').set({ n: 2 }); await w(300);
    S.ui.nextSeason = '1'; await setupWorld(); await w(500);
    out.push('reset season=' + st['game/state'].season + ' phase=' + st['game/state'].phase + ' seats=' + Object.keys(st).filter(k => k.startsWith('countries/') && st[k].player).length);
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
