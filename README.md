# Betweenatna Café 3D ☕

A funny Moroccan café game on a fixed, fully-drawn 2D alley background
(exact reference character: red fez with black tassel, purple sunglasses,
gatee, earring, black jacket with purple rim light, grin, blue plastic
chair, coffee + water; peeling walls, zellige, lantern, wooden door and
shuttered windows, plants, laundry line, satellite dishes, cobblestones,
colorful plastic chairs/tables, cat asleep on a red chair, distant arch,
people, bicycle/motor, shop, sky/clouds and moving birds). Fhamateur is a
sprite with moods (idle/laugh/angry/thinking/shocked/proud). The gossip
woman peeks from the window near the laundry line to eavesdrop
(«سمعت كلشي! 👀»); touch her and she gets angry with an insult bubble.
Touch interactions: laundry (wind), cat, coffee, water, lantern, plants,
chairs, door, dishes, shop/motor, walls (dust), birds and Fhamateur.
The Q/A panel is a clear compact card that does not hide the background.
You and your friend sit side by side, **Fhamateur** the AI judge
sits opposite, asks Darija questions and
confessions, roasts your answers and scores them. 5 rounds, one objection
«قلّب 6-9» per player, table chat, voice call, and a café-champion
certificate at the end (ties handled).

This repo is the **real runnable version**: a zero-dependency Node server
with SQLite storage. The client is dependency-free 2D canvas in `src/main.js` (no CDN).

## Start

Requirements: **Node >= 22.5** (uses built-in `node:sqlite`; no `npm install`
needed — there are no dependencies).

```bash
npm start          # = node server.js
# → http://localhost:3000
```

Play:

- **Solo:** open the page, enter your name, «العب مع ياسين» (demo friend).
- **With a friend:** «صاوب غرفة أونلاين» creates a room code; share the
  invite link `http://<host>:3000/?room=CODE` (copy button in the lobby).
  Your friend opens it, enters a name, «دخل للغرفة». The game starts when
  both are seated. For a friend on another network you must deploy the
  server somewhere reachable (VPS / Render / Railway / Fly…) — `localhost`
  only works on your own machine/LAN.

## Environment variables

All optional; copy `.env.example` values into your shell/host env.
**Never commit real keys** (`.env*` is git-ignored except the example).

| Variable | Default | Purpose |
|---|---|---|
| `PORT` | `3000` | HTTP port |
| `HOST` | `0.0.0.0` | Bind address |
| `DB_PATH` | `./data/cafe.db` | SQLite file (created automatically) |
| `GEMINI_API_KEY` | — | AI judge via Gemini (server-side only) |
| `GEMINI_MODEL` | `gemini-3.5-flash-lite` | Gemini model |
| `GROQ_API_KEY` | — | AI judge via Groq (used if no Gemini key) |
| `GROQ_MODEL` | `openai/gpt-oss-120b` | Groq model |
| `STUN_URL` | `stun:stun.l.google.com:19302` | WebRTC STUN |
| `TURN_URL` | — | WebRTC TURN, e.g. `turn:host:3478` (needed on strict NAT/CGNAT) |
| `DISCONNECT_SKIP_MS` | `30000` | Offline time before skip is offered |
| `TURN_USERNAME` / `TURN_CREDENTIAL` | — | TURN credentials (sent to clients by design; prefer short-lived credentials from your TURN provider) |

AI judge order: Gemini → Groq → **local fallback** (length/humour scoring
with canned Darija roasts). The game is fully playable with no keys.

## Database

- Location: `DB_PATH`, default **`./data/cafe.db`** (git-ignored, created on
  first start; `data/` is created automatically).
- Schema (created with `CREATE TABLE IF NOT EXISTS`, no migration step):
  `rooms(code, phase, round, scores_json, verdict_json, objections_json, …)`,
  `players(room_code, seat, name, token_hash, is_demo, …)`,
  `answers(room_code, round, seat, text, …)`,
  `chat(id, room_code, seat, name, text, …)`,
  `signals(id, room_code, from_seat, to_seat, type, payload_json, …)`.
- Seed: **none needed.** Questions/demo answers are in `server.js`; solo
  mode seeds the demo friend Yassine into the room. Delete `data/cafe.db`
  to reset everything.
- Player tokens are random and stored only as SHA-256 hashes.

## How it works

- **Rooms:** `POST /api/rooms {name, solo}` → `{code, seat, token, joinPath}`;
  `POST /api/rooms/:code/join {name}` seats the friend (2 players max).
  The token goes in the `x-player-token` header; the client keeps it in
  `localStorage` so a refresh rejoins the same seat.
- **Polling:** client polls `GET /api/rooms/:code/state` every 1.5 s and
  `GET /api/rooms/:code/signals?since=<id>` every 1.2 s.
- **Withheld answers:** state never includes the other player's answer
  until both submitted and the verdict is out (`verdict.answers`).
- **Rounds:** `POST …/answer`, then `POST …/object` (once per player per
  game, verdict phase only), `POST …/next` marks you ready and advances
  only when **both** players are ready; after round 5 the phase is
  `final` with `winner` = seat or `"tie"`.
- **Disconnect skip:** if the other player is offline longer than
  `DISCONNECT_SKIP_MS` (default 30000), state exposes `canSkip` and
  `POST …/skip` judges/advances without them.
- **Prompt guard:** player answers are wrapped as untrusted data in the
  AI-judge prompt; instructions inside answers are ignored.
- **Chat:** `POST …/chat`; last 50 messages ride along in state.
- **Voice:** WebRTC peer-to-peer audio; signalling via
  `POST …/signal {type: offer|answer|ice|bye, payload}` and the signals
  poll. ICE servers come from `GET /api/ice`. Host (seat 0) creates the
  offer; both players press «مكالمة» to enable their mic.
- **Health:** `GET /api/health` → `{ok, ai: gemini|groq|local}`.

## Blockers / honest limits

- **No public deployment in this repo.** A friend outside your LAN needs
  the server hosted with a public URL; voice additionally needs HTTPS in
  most browsers (`getUserMedia` requires a secure context — `localhost`
  is exempt, a LAN IP usually is not).
- **TURN:** STUN-only voice fails on some networks (symmetric NAT/CGNAT,
  common on mobile data). Set `TURN_URL` (+ credentials) for reliability;
  a free option is Metered.ca's TURN tier or self-hosted coturn.
- **AI judge** needs a Gemini or Groq key for real Darija verdicts;
  without one the local fallback scores but does not really read answers.
- **Mouhab voice lines** in the client are masculine Darija TTS written
  with harakat (intro/question/verdict/objection/final in `MOUHAB_LINES`).
  Recorded Mouhab mp3 lines are **not bundled** in this repo; drop files
  in and play them from `speak()` in `src/main.js`.
- Rooms are never cleaned up automatically; old rows stay in SQLite
  (fine for a friends game; add a cron/`DELETE` if you host it long-term).
- Two players per room by design (you + friend beside you).

## Verify

```bash
npm run check      # node --check server.js && node --check src/main.js
PORT=3107 DB_PATH=/tmp/cafe.db npm start
curl localhost:3107/api/health
```
