#!/usr/bin/env python3
"""Build the website version of World Order from the main game file.

    python3 tools/build_site.py

Reads  world-order.html            (the game)
       tools/site_wiring.js        (your settings, Firebase sign-in and database)
Writes world-order-site/public/index.html

If world-order-site/public/index.html already contains a real Firebase config,
it is kept, so rebuilding never wipes your project settings.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'world-order.html'
WIRING = ROOT / 'tools' / 'site_wiring.js'
OUT = ROOT / 'world-order-site' / 'public' / 'index.html'

s = SRC.read_text()


def rep(old, new):
    global s
    n = s.count(old)
    if n != 1:
        sys.exit(f'build_site: expected exactly one match, found {n}:\n  {old[:120]}')
    s = s.replace(old, new)



# Browser-tab and home-screen icons, embedded so the site stays a single file.
import base64 as _b64, os as _os
_ICONS = _os.path.join(_os.path.dirname(_os.path.abspath(__file__)), '..', 'world-order-site', 'icons')
def _data(name, mime):
    with open(_os.path.join(_ICONS, name), 'rb') as f: return 'data:%s;base64,%s' % (mime, _b64.b64encode(f.read()).decode())
ICON_LINKS = ('<link rel="icon" type="image/png" sizes="32x32" href="%s">\n' % _data('icon-32.png', 'image/png')
    + '<link rel="icon" type="image/png" sizes="64x64" href="%s">\n' % _data('icon-64.png', 'image/png')
    + '<link rel="apple-touch-icon" href="%s">\n' % _data('icon-180.jpg', 'image/jpeg')
    + '<meta name="theme-color" content="#0B1220">\n')

# 1. A full HTML document (claude.ai adds this shell itself; a normal website needs it).
rep('<title>World Order</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n',
    '<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
    '<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">\n'
    '<title>World Order</title>\n<meta name="description" content="A turn-based geopolitics game for clubs and classes.">\n' + ICON_LINKS)
rep('* { box-sizing: border-box; }', '* { box-sizing: border-box; }\nbody { margin: 0; }\n[hidden] { display: none !important; }\nimg { max-width: 100%; }')
rep('</style>\n\n<header class="top">', '</style>\n</head>\n<body>\n<header class="top">')

# 2. Swap the claude.ai data layer for Firebase.
a = s.index('/* ---------- Data wiring ---------- */')
b = s.index('boot();\n</script>') + len('boot();\n</script>')
s = s[:a] + WIRING.read_text() + s[b:]

# 3. Messages live in per-channel collections; the database verifies the sender.
rep("function allMsgs() { const out = []; for (const [uid, list] of Object.entries(S.msgs)) for (const m of list) out.push({ ...m, author: authorOf(uid, m) });",
    "function allMsgs() { const out = []; for (const list of Object.values(S.msgs)) for (const m of list) out.push({ ...m, author: m.from || '?' });")
rep("function authorOf(uid, m) { if (S.game && uid === S.game.gmId) return m.from || 'GM'; return codeByPlayer(uid) || m.from || '?'; }", "")
rep("await S.db.collection(`outbox/${S.me.id}/msgs`).add(body);", "await S.db.collection(`channels/${body.ch}/msgs`).add({ ...body, uid: S.me.id });")

# 4. Website wording, sign-in screens and buttons.
rep("function errText(e) { return e?.code === 'invalid_argument' ? 'That change was refused. Ask the Game Master to give you edit access to this page.'",
    "function errText(e) { return e?.code === 'permission-denied' ? 'The game refused that change. You may not lead this country, or the Game Master has to do this step.' : e?.code === 'invalid_argument' ? 'That change was refused.'")
rep("case 'setup': if (!S.db) { S.err = 'Open this page on claude.ai to set up the world.'; render(); break; }", "case 'setup': if (!S.db) { flash('Sign in first.', true); break; }")
rep("No players yet. Share this page with your club as Contributors; players who join appear below.",
    "No players yet. Send your club the site link; they sign in with Google and press Join the season. Players who join appear below.")
rep("  if (S.offline) return `<div class=\"notice\">You're looking at a preview. Sign in on claude.ai and open the link your Game Master shared to play.</div>` + viewMap();",
    """  if (S.offline) return (S.offlineReason === 'config'
      ? `<div class="notice alert"><strong>Not connected yet.</strong> Paste your Firebase config into index.html (see SETUP.md), then upload the site again.</div>`
      : `<div class="notice alert">Can't reach the game server. Check your connection and reload the page.</div>`) + viewMap();
  if (S.signedOut) return `<div class="hero"><span class="label">${esc(CLUB_NAME)}</span><h1>Take your seat at the table</h1>
      <p>Thirty nations, real rivalries, one year of history to write. Sign in with your Google account${ALLOWED_DOMAIN ? ` (@${ALLOWED_DOMAIN})` : ''} to play.</p>
      ${S.wrongDomain ? `<div class="notice alert">${esc(S.wrongDomain)} isn't a @${ALLOWED_DOMAIN} account. Sign in with your club or university email.</div>` : ''}
      <div class="row"><button class="btn big primary" data-act="signIn">Sign in with Google</button></div></div>` + viewMap();
  if (S.noGM && S.view === 'map') return `<div class="hero"><span class="label">First-time setup</span><h1>No Game Master yet</h1>
      <p>If you are running this game, claim the Game Master seat now, before you share the link. Only one person can hold it, and only that person can set up the world, see every order and publish turns.</p>
      <div class="row"><button class="btn big primary" data-act="claimGM">I'm the Game Master</button></div></div>` + viewMap();""")
rep("""    : `<span class="t">PRE-SEASON</span><span>${S.ready ? 'Awaiting the Game Master' : 'Loading…'}</span>`;""",
    """    : `<span class="t">PRE-SEASON</span><span>${S.signedOut ? 'Sign in to play' : S.ready ? 'Awaiting the Game Master' : 'Loading…'}</span>`;""")
rep("document.getElementById('who').innerHTML = ident + switcher;",
    "document.getElementById('who').innerHTML = ident + switcher + (S.authed ? `<button class=\"btn small\" data-act=\"signOut\" title=\"Sign out\">Sign out</button>` : '');")
rep("    case 'select': S.sel = b.dataset.code; S.ui.dossier = true; render(); break;",
    """    case 'select': S.sel = b.dataset.code; S.ui.dossier = true; render(); break;
    case 'signIn': S.wrongDomain = null; S.auth?.signIn().catch(e => flash(e?.code === 'auth/unauthorized-domain' ? 'This website address is not authorised in Firebase yet (see SETUP.md step 7).' : 'Sign-in did not finish. Try again.', true, 8000)); break;
    case 'signOut': S.auth?.signOut(); break;
    case 'claimGM': quick(async () => { await db.doc('config/gm').set({ uid: S.me.id, at: Date.now() }); location.reload(); }, 'Claiming the Game Master seat…'); break;""")

# 5. Keep an already-pasted Firebase config.
if OUT.exists():
    m = re.search(r'const FIREBASE_CONFIG = \{.*?\};', OUT.read_text(), re.S)
    if m and 'PASTE_API_KEY' not in m.group(0):
        s = re.sub(r'const FIREBASE_CONFIG = \{.*?\};', lambda _: m.group(0), s, count=1, flags=re.S)
        print('build_site: kept your Firebase config')

OUT.parent.mkdir(parents=True, exist_ok=True)
OUT.write_text(s)
print(f'build_site: wrote {OUT.relative_to(ROOT)} ({len(s):,} bytes)')
