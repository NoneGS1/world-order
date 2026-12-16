# Set up your own World Order

You need a Google account, a static host (this guide uses Cloudflare Pages) and Python 3. Both services have free plans.

## 1. Create a Firebase project

1. Go to https://console.firebase.google.com and create a project. Google Analytics is not needed.
2. On the project overview page, add a **Web app** (`</>`). Leave Firebase Hosting unticked.
3. Keep the `firebaseConfig` values it shows you for step 2.
4. **Authentication → Get started → Sign-in method → Google → Enable.**
5. **Firestore Database → Create database → Production mode.** Pick a region near your players; it can't be changed later.

## 2. Fill in your settings

Open `tools/site_wiring.js` and change:

- `CLUB_NAME`: shown on the sign-in page.
- `ALLOWED_DOMAIN`: the email domain of your players, for example `example.edu`. They must be Google accounts.
- `FIREBASE_CONFIG` (near the bottom): replace the six `PASTE_...` values with yours.

These Firebase web values are not passwords: every visitor's browser receives them. The database rules protect your data.

## 3. Publish the database rules

1. In `world-order-site/firestore.rules`, change `example[.]edu` to your domain. Keep the `[.]` before the ending, as in `myschool[.]org`.
2. In Firebase, open **Firestore Database → Rules**, replace everything with the contents of that file, and press **Publish**.

`ALLOWED_DOMAIN` and the rules must use the same domain.

**To let any Google account play:** set `ALLOWED_DOMAIN` to `''` and delete the line with `.matches('.*@example[.]edu$')` from the rules. End the line above it with a semicolon. Anyone with the link can then join and read the public parts of the game.

## 4. Build the website

From the main folder:

```bash
python3 tools/build_site.py
```

This writes `world-order-site/public/index.html`. If that file already contains a real Firebase config, the build keeps it. To change the config later, delete `index.html` first and build again.

## 5. Put it online

1. In Cloudflare, create a **Pages** project with **direct upload** and upload the `world-order-site/public` folder.
2. In Firebase, open **Authentication → Settings → Authorized domains** and add your site's address without `https://`.

Any other static host works too.

## 6. Start a season

1. **Before you share the link,** open the site, sign in and press **I'm the Game Master**. The first person to press it gets the seat.
2. Open the lobby and share the link. Players sign in and press **Join the season**.
3. In the GM tab, draw countries, write the secret objectives, then press **Begin season**.

## Optional: AI replies from background nations

See [`ai-diplomat/README.md`](../ai-diplomat/README.md). It needs a Firebase service-account key. That key **is** a password: store it only as a Worker secret and never commit it.

## Good to know

- **Privacy:** the GM can read everything, including private chats and votes. Tell your players.
- **Moving the GM seat:** in Firestore, open `config/gm` and change `uid` to the new GM's user ID (Authentication → Users).
- **New season:** resetting the world deletes last season's messages, orders and briefings.
