# Betweenatna Café 3D ☕

A funny 3D Moroccan café game, shaped like **Betweenatna**: you and your friend
sit side by side at one café table, and **Fhamateur (الفهاماطور)** — an AI
judge — sits opposite you. Five Darija rounds of questions and confessions,
verdicts, roasts, scores, an objection button (**قلّب 6-9**), table chat, and
a final "Café Champion" certificate.

First-person seated view: look right to see your friend beside you, look
forward to face Fhamateur. Drag to look around, or use the look buttons.

## Run the demo

No build step. Serve the folder with any static server (ES modules need http):

```bash
npx serve .
# or
python3 -m http.server 8000
```

Then open the printed URL. Three.js loads from CDN.

**Playable now (solo demo):** full 3D café scene, animated friend + judge,
5 rounds vs demo friend Yassine, local AI-style verdicts, objection, chat,
certificate, room-code UI, microphone check for the voice call.

## Going online (integration points)

The demo is deliberately structured so the real services plug in at marked
points in `src/main.js`:

### 1. Online rooms — Supabase Realtime
- Create a Supabase project; tables: `rooms`, `players`, `answers`, `chat`.
- Room code create/join → row in `rooms`; presence channel per room so each
  player sees who is seated beside them.
- Answers: write to `answers`, reveal only after both players submitted
  (withhold the other answer until verdict — never trust the client).
- Chat: Realtime broadcast on the room channel.
- Use Row Level Security; the anon key is public, service-role key is not.

### 2. Real AI judge — Gemini or Groq (server-side only)
Replace `localVerdict()` with a call to your own backend/Edge Function:

```
POST /api/judge { question, answers: [{player, text}, ...] }
-> { scores, roast, winner }   // Darija, funny, Fhamateur persona
```

- **Gemini Flash-Lite**: generous free tier (~500 req/day at time of writing).
- **Groq `openai/gpt-oss-120b`**: good Darija + reasoning balance.
- ⚠️ API keys live **server-side only** (Edge Function secrets / env vars).
  Never put a Gemini/Groq key in browser code or commit it to this repo.
- Voice: recorded Mouhab lines or server TTS; keep lines short, spontaneous,
  Darija written phonetically with harakat for pronunciation.

### 3. Voice call — WebRTC + TURN
- Mesh WebRTC works for 2–4 friends; signalling rides the Supabase Realtime
  room channel (offer/answer/ICE messages).
- STUN alone fails on symmetric NAT / CGNAT (common on mobile data), so add a
  **TURN** relay (e.g. Metered free tier, or self-hosted coturn on a VPS).
  TURN credentials should be short-lived and issued by your server.
- Mic permission only on user tap; always show mute + speaking indicator.

## Deploy

- **Static demo:** GitHub Pages, Vercel, or Netlify — deploy the repo root.
- **Full version:** static front-end + Supabase (DB/Realtime/Edge Functions
  for the AI judge) + TURN provider for voice.

## Structure

```
index.html        page shell + UI panels
src/main.js       3D café scene (Three.js) + game logic + integration points
src/styles.css    RTL café UI
```

## Notes

- This is a new, separate game. The original Betweenatna is untouched.
- No secrets in this repo; `.env*` is gitignored.
