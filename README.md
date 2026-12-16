# World Order

A turn-based geopolitics game for clubs and classes. Each player leads a real country, and a Game Master (GM) runs the season with help from an AI chat.

There is no public server. To play, you set up your own copy with a free Firebase project and any static host. See **[SETUP.md](world-order-site/SETUP.md)**.

## What's in the game

- 30 playable countries with starting stats and relations; every other country is a background nation
- 3 action points per turn: action cards, free-text orders, public statements
- Private chats, blocs, treaties (trade, defence, non-aggression, aid, peace)
- World Assembly resolutions with votes and vetoes
- Wars scored every turn by the game, with the reasons shown to players
- Nuclear rules: a public alert first, then a chain-of-command roll that can refuse
- Espionage, secret objectives, a newspaper after every turn, an end-of-season vote
- A guided tour for new players and a bug report form

## How a turn works

1. Players send their orders before the deadline.
2. The GM locks the turn and exports it as a text file.
3. The GM gives that file to an AI chat and gets a JSON file back.
4. The GM imports the JSON, checks and edits it, then publishes.

No AI key is needed for this.

## Files

| Path | What it is |
| --- | --- |
| `world-order.html` | The game: interface, rules and map |
| `tools/site_wiring.js` | Your settings, Google sign-in and the Firebase connection |
| `tools/build_site.py` | Builds the website from the two files above |
| `world-order-site/public/index.html` | The built website. This is the only file you host |
| `world-order-site/firestore.rules` | Database security rules |
| `world-order-site/SETUP.md` | Setup guide |
| `ai-diplomat/` | Optional Cloudflare Worker that answers messages sent to AI-run nations |
| `tools/test/` | Headless Chrome tests (macOS): `bash tools/test/run.sh test14.js` |

## Good to know

- The page loads D3, TopoJSON and DataMaps from cdnjs, fonts from Google Fonts, and the Firebase SDK from gstatic.com.
- Default deadlines are weekdays at 20:00. The GM can set a different closing time for each turn.
- Telegram alerts need your own bot backend, which is not included. Without one, they stay off.
