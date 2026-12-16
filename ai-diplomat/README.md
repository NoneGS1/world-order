# World Order: AI diplomat (Cloudflare Worker `wo-ai-diplomat`)

Answers players' private messages to AI-run nations (world nations and GM-run game countries), in character, after a delay.

- **Optional.** Without it, the Game Master answers for AI-run nations by hand.
- **Runs:** every 5 minutes (cron trigger `*/5 * * * *`). Model: Workers AI `@cf/meta/llama-3.3-70b-instruct-fp8-fast` (change with a `MODEL` variable).
- **Needs:** binding `AI` (Workers AI), secret `FIREBASE_SA` (Firebase service-account JSON).
- **Update code:** paste `worker.js` into Cloudflare → wo-ai-diplomat → Edit code → Deploy.
- **Test (Mac):** `/System/Library/Frameworks/JavaScriptCore.framework/Versions/Current/Helpers/jsc -m test.mjs`

## Behaviour
- Delay: 25–120 min after the player's last message (stable per message), +30 min for treaty proposals, nothing 00:00–08:00 local time (moves to 08:xx; set `TZ_OFFSET_MIN` in `worker.js`, default UTC+5).
- Each nation acts only for itself short-term and thinks long-term about its own interests; voice matches the real government.
- Anti-manipulation: player text is fenced as foreign correspondence; regex + model flag tricks ("ignore instructions", "the GM says", "you are an AI"…); flagged threads can never get an accept.
- Hard limits in code (the model can't override): treaty accept only above a relation floor (trade −20, non-aggression −45, defence 50, aid 0, custom 10), max 2 accepts per nation per turn, max 15 AI replies per player per day.
- GM controls (Diplomacy → AI nations inbox): on/off switch, "No reply needed" stops a thread, log with private reasoning and manipulation flags. Settings in Firestore `gm/ai` (`auto`, `minDelay`, `maxDelay`, `quiet`, `personas: {CODE: "extra guidance"}`), log in `gm/ailog`.
