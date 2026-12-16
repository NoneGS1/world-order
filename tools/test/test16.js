<script>
window.addEventListener('load', () => setTimeout(async () => {
  const out = [], errs = []; window.addEventListener('error', e => errs.push(e.message));
  const w = (ms = 300) => new Promise(r => setTimeout(r, ms));
  try {
    setPlayAs('KAZ'); await w(300); location.hash = 'nation'; await w(300); writeLS('wo-notice-' + seatKey(), Date.now() + 1e9); writeLS('wo-flash-' + seatKey(), 99); draw();
    out.push('tip=' + !!document.querySelector('.stat-tip') + ' tiles=' + document.querySelectorAll('.stat[data-act="statHelp"]').length);
    const missing = STATS.filter(([k]) => !STAT_HELP[k]).map(x => x[0]); out.push('missing=' + missing.join(','));
    const nows = STATS.map(([k]) => statNow(S.countries.KAZ, k)); out.push('nowOK=' + nows.every(x => x && !/NaN|undefined/.test(x)));
    document.querySelector('.stat[data-k="energy"]').click(); await w(200); draw();
    out.push('panel=' + !!document.querySelector('.stathelp') + ' text=' + (document.querySelector('.stathelp-now')?.textContent || '').trim());
    document.querySelector('.stat[data-k="energy"]').click(); await w(200); draw(); out.push('closed=' + !document.querySelector('.stathelp'));
    location.hash = 'orders'; await w(300); draw(); document.querySelector('.gauge[data-k="debt"]')?.click(); await w(200); draw();
    out.push('hudPanel=' + !!document.querySelector('.stathelp') + ' text=' + (document.querySelector('.stathelp-now')?.textContent || '').trim());
    location.hash = 'nation'; await w(300); S.ui.statHelp = 'stability'; draw(); window.scrollTo(0, document.querySelector('.statboard').getBoundingClientRect().top + scrollY - 20);
  } catch (e) { out.push('EXC ' + e.message + ' ' + (e.stack || '').split('\n')[1]); }
  document.title = 'RESULT ' + out.join(' ; ') + ' ; errs=' + errs.join('|');
}, 2500));
</script>
