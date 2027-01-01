// Betweenatna Café 3D — real client for the Node server in ../server.js.
// Rooms/answers/chat/signals go through /api (polling). The AI judge runs
// server-side (Gemini/Groq env key, else local fallback). Voice is WebRTC
// with signalling through /api/rooms/:code/signal(s).
import * as THREE from "three";

/* ---------------- 3D café scene ---------------- */
const canvas = document.getElementById("scene");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x2a160c);
scene.fog = new THREE.Fog(0x2a160c, 8, 22);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 60);
camera.position.set(-0.55, 1.55, 1.55); // seated, first person

scene.add(new THREE.AmbientLight(0xffe0b3, 0.75));
const warm = new THREE.PointLight(0xffb45e, 28, 14); warm.position.set(0, 3.1, -0.4); scene.add(warm);
const fill = new THREE.PointLight(0x7fb4ff, 6, 12); fill.position.set(-3, 2.4, 2); scene.add(fill);

const mat = (c, r = 0.85) => new THREE.MeshStandardMaterial({ color: c, roughness: r });
function box(w, h, d, c, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(c));
  m.position.set(x, y, z); parent.add(m); return m;
}
function cyl(rt, rb, h, c, x, y, z, parent = scene, seg = 20) {
  const m = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, seg), mat(c, 0.6));
  m.position.set(x, y, z); parent.add(m); return m;
}
function ball(r, c, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.SphereGeometry(r, 24, 18), mat(c, 0.65));
  m.position.set(x, y, z); parent.add(m); return m;
}

// Floor (zellige-ish checker), walls, back counter
for (let i = -5; i < 6; i++) for (let j = -5; j < 4; j++)
  box(1, 0.04, 1, (i + j) % 2 ? 0x175e63 : 0xe8dcc0, i, -0.02, j - 1);
box(12, 4.2, 0.2, 0x8a5a33, 0, 2.1, -4.2);
box(0.2, 4.2, 10, 0x74492a, -4.6, 2.1, -0.5);
box(0.2, 4.2, 10, 0x74492a, 4.6, 2.1, -0.5);
box(5.6, 1.05, 0.7, 0x4a2c15, 0, 0.52, -3.7);           // counter
box(5.8, 0.08, 0.85, 0xd9a441, 0, 1.08, -3.7);
for (let i = -2; i <= 2; i++) cyl(0.09, 0.09, 0.34, [0xc0392b, 0x27864a, 0xd9a441, 0x2e6fb7, 0x8e44ad][i + 2], i * 0.9, 1.3, -3.7);
// Menu board + clock
box(2.2, 1.1, 0.06, 0x1d2b22, -2.4, 2.7, -4.05);
cyl(0.34, 0.34, 0.05, 0xf5ead2, 2.5, 2.9, -4.05).rotation.x = Math.PI / 2;
// String lights + lanterns
const bulbs = [];
for (let i = 0; i < 14; i++) {
  const x = -3.9 + i * 0.6, y = 3.25 - Math.sin(i / 13 * Math.PI) * 0.35;
  const b = ball(0.055, i % 2 ? 0xffd98a : 0xff9d5c, x, y, -2.2);
  b.material = new THREE.MeshBasicMaterial({ color: i % 2 ? 0xffd98a : 0xff9d5c });
  bulbs.push(b);
}
for (const x of [-2.6, 0, 2.6]) {
  cyl(0.02, 0.02, 0.7, 0x333333, x, 3.7, -0.6);
  const lamp = cyl(0.16, 0.24, 0.42, 0xd9a441, x, 3.15, -0.6);
  lamp.material = new THREE.MeshStandardMaterial({ color: 0xd9a441, emissive: 0x7a4a00, roughness: 0.4, metalness: 0.5 });
}
// Side tables + chairs + café cat
for (const [x, z] of [[-3.1, -1.4], [3.1, -1.6], [-3.2, 1.2], [3.2, 1.1]]) {
  cyl(0.55, 0.55, 0.06, 0x6b4423, x, 0.78, z);
  cyl(0.05, 0.08, 0.78, 0x3a2412, x, 0.39, z);
  box(0.45, 0.06, 0.45, 0x8a5a33, x + 0.85, 0.48, z);
  box(0.45, 0.55, 0.06, 0x8a5a33, x + 1.06, 0.78, z);
}
const cat = new THREE.Group(); cat.position.set(2.15, 0.82, -1.55); scene.add(cat);
ball(0.16, 0xe8913a, 0, 0.05, 0, cat).scale.set(1.25, 0.75, 0.9);
ball(0.11, 0xf0a04b, 0.2, 0.13, 0, cat);
for (const s of [-1, 1]) { const ear = cyl(0.001, 0.045, 0.1, 0xe8913a, 0.2, 0.26, s * 0.06, cat, 4); ear.rotation.x = s * 0.25; }

// Main table + tea tray + glasses + steam
cyl(0.95, 0.95, 0.07, 0x7a4a22, 0, 0.8, 0);
cyl(0.07, 0.12, 0.8, 0x3a2412, 0, 0.4, 0);
cyl(0.52, 0.52, 0.03, 0xc9a227, 0, 0.86, -0.05);
const teapot = ball(0.17, 0xd7dde3, 0, 1.02, -0.18); teapot.scale.y = 0.85;
cyl(0.02, 0.035, 0.22, 0xd7dde3, 0.2, 1.08, -0.18).rotation.z = -0.9;
const steam = [];
for (const [x, z] of [[-0.42, 0.28], [0.42, 0.28], [0, -0.42]]) {
  cyl(0.055, 0.045, 0.14, 0xb5541c, x, 0.95, z);
  for (let i = 0; i < 4; i++) {
    const s = ball(0.028, 0xffffff, x, 1.06 + i * 0.09, z);
    s.material = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.35 });
    steam.push({ s, x, z, p: Math.random() * 6 });
  }
}

/* Characters: simple stylised figures with animated heads/arms */
function person({ skin, shirt, hair, x, z, ry }) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(0.52, 0.06, 0.52, 0x8a5a33, 0, 0.48, 0.1, g);            // chair seat
  box(0.52, 0.7, 0.06, 0x8a5a33, 0, 0.85, 0.36, g);            // chair back
  const torso = cyl(0.21, 0.27, 0.62, shirt, 0, 0.92, 0.05, g);
  const head = new THREE.Group(); head.position.set(0, 1.42, 0.02); g.add(head);
  ball(0.21, skin, 0, 0, 0, head);
  ball(0.215, hair, 0, 0.07, 0.045, head).scale.set(1, 0.72, 1); // hair cap
  for (const s of [-1, 1]) ball(0.028, 0x1a120b, s * 0.075, 0.02, -0.19, head); // eyes
  const nose = ball(0.035, skin, 0, -0.04, -0.21, head);
  const armL = new THREE.Group(), armR = new THREE.Group();
  armL.position.set(-0.27, 1.16, 0.02); armR.position.set(0.27, 1.16, 0.02); g.add(armL, armR);
  for (const [arm, s] of [[armL, -1], [armR, 1]]) {
    const a = cyl(0.065, 0.055, 0.52, shirt, 0, -0.24, 0, arm);
    ball(0.065, skin, 0, -0.52, 0, arm);
    arm.rotation.z = s * 0.35; arm.rotation.x = -0.55;
  }
  return { g, head, armL, armR, torso, nose };
}
const friend = person({ skin: 0xc98a5e, shirt: 0x2e6fb7, hair: 0x20140c, x: 0.62, z: 1.05, ry: Math.PI + 0.5 });
const judge = person({ skin: 0xb97a4e, shirt: 0x3d2b5c, hair: 0xe8e2d4, x: 0, z: -1.25, ry: 0 });
// Judge: turban, beard, gavel
const turban = ball(0.24, 0xf3ead6, 0, 0.17, 0.02, judge.head); turban.scale.set(1, 0.62, 1);
ball(0.07, 0xd9a441, 0, 0.24, -0.16, judge.head);
const beard = ball(0.17, 0xe8e2d4, 0, -0.17, -0.1, judge.head); beard.scale.set(0.9, 1.15, 0.75);
// Detailed Fhamateur: green robe, round gold glasses, tasbih, Moroccan arch
judge.torso.material = mat(0x1f6b4a, 0.75);
const robe = cyl(0.24, 0.42, 0.72, 0x1f6b4a, 0, 0.78, 0.05, judge.g); robe.scale.z = 0.82;
box(0.5, 0.07, 0.03, 0xd9a441, 0, 1.08, -0.2, judge.g); // gold trim
for (const sx of [-1, 1]) {
  const lens = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.012, 10, 28),
    new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.8, roughness: 0.25 }));
  lens.position.set(sx * 0.085, 0.03, -0.2); judge.head.add(lens);
}
box(0.06, 0.015, 0.015, 0xd9a441, 0, 0.05, -0.2, judge.head); // glasses bridge
for (let i = 0; i < 18; i++) { // tasbih beads in left hand
  const a = i / 18 * Math.PI * 2;
  ball(0.022, i % 3 ? 0x7a3b12 : 0xd9a441, Math.cos(a) * 0.09, -0.58 + Math.sin(a) * 0.11, -0.04, judge.armL);
}
// Moroccan arch behind judge + zellige pillars
for (const sx of [-1, 1]) {
  box(0.34, 3.1, 0.28, 0x175e63, sx * 1.35, 1.55, -2.65);
  box(0.42, 0.22, 0.34, 0xd9a441, sx * 1.35, 3.05, -2.65);
  for (let i = 0; i < 6; i++) box(0.36, 0.08, 0.3, i % 2 ? 0xe8dcc0 : 0x2a9d8f, sx * 1.35, 0.45 + i * 0.48, -2.64);
}
const arch = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.17, 12, 40, Math.PI), mat(0x175e63, 0.7));
arch.position.set(0, 3.05, -2.65); scene.add(arch);
const archTrim = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.05, 8, 40, Math.PI),
  new THREE.MeshStandardMaterial({ color: 0xd9a441, metalness: 0.6, roughness: 0.35 }));
archTrim.position.set(0, 3.05, -2.48); scene.add(archTrim);
ball(0.11, 0xd9a441, 0, 4.55, -2.65); // finial
// Hanging lanterns with glow cores
for (const x of [-1.9, 1.9]) {
  cyl(0.015, 0.015, 0.55, 0x222222, x, 3.85, -1.9);
  const cage = cyl(0.13, 0.19, 0.38, 0xb57e1e, x, 3.35, -1.9, scene, 8);
  cage.material = new THREE.MeshStandardMaterial({ color: 0xb57e1e, emissive: 0x8a5200, metalness: 0.7, roughness: 0.3, transparent: true, opacity: 0.92 });
  const core = ball(0.075, 0xffd98a, x, 3.35, -1.9);
  core.material = new THREE.MeshBasicMaterial({ color: 0xffe6a8 }); bulbs.push(core);
}
const gavel = new THREE.Group(); gavel.position.set(0, -0.52, 0); judge.armR.add(gavel);
cyl(0.018, 0.018, 0.3, 0x7a4a22, 0, -0.12, 0, gavel);
cyl(0.05, 0.05, 0.16, 0x9a6228, 0, -0.28, 0, gavel).rotation.z = Math.PI / 2;

/* Camera look targets + drag to look */
const views = {
  judge: new THREE.Vector3(0, 1.42, -1.25),
  friend: new THREE.Vector3(0.62, 1.42, 1.05),
  table: new THREE.Vector3(0, 0.9, -0.05),
};
let lookTarget = views.judge.clone(), yawOff = 0, pitchOff = 0, gavelHit = 0;
function setView(name) {
  lookTarget = views[name].clone(); yawOff = pitchOff = 0;
  document.querySelectorAll(".lookbar button").forEach(b => b.classList.toggle("active", b.id === "look" + name[0].toUpperCase() + name.slice(1)));
}
document.getElementById("lookFriend").onclick = () => setView("friend");
document.getElementById("lookJudge").onclick = () => setView("judge");
document.getElementById("lookTable").onclick = () => setView("table");
let dragging = false, px = 0, py = 0;
canvas.addEventListener("pointerdown", e => { dragging = true; px = e.clientX; py = e.clientY; });
addEventListener("pointerup", () => dragging = false);
addEventListener("pointermove", e => {
  if (!dragging) return;
  yawOff = THREE.MathUtils.clamp(yawOff - (e.clientX - px) * 0.003, -1.1, 1.1);
  pitchOff = THREE.MathUtils.clamp(pitchOff - (e.clientY - py) * 0.003, -0.55, 0.55);
  px = e.clientX; py = e.clientY;
});

function resize() {
  renderer.setSize(innerWidth, innerHeight);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < 560 ? 74 : 62;
  camera.updateProjectionMatrix();
}
addEventListener("resize", resize); resize();

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const t = clock.getElapsedTime();
  // Idle life: breathing, head sway, friend glances, judge gestures
  friend.head.rotation.y = Math.sin(t * 0.6) * 0.35 - 0.4;
  friend.head.position.y = 1.42 + Math.sin(t * 1.7) * 0.012;
  friend.armL.rotation.x = -0.55 + Math.sin(t * 1.3) * 0.08;
  judge.head.rotation.y = Math.sin(t * 0.45) * 0.22;
  judge.head.rotation.z = Math.sin(t * 0.8) * 0.05;
  judge.armL.rotation.x = -0.55 + Math.sin(t * 1.1) * 0.14;
  gavelHit = Math.max(0, gavelHit - 0.03);
  judge.armR.rotation.x = -0.7 - Math.sin(Math.min(1, gavelHit) * Math.PI) * 0.85 + Math.sin(t * 0.9) * 0.05;
  cat.position.y = 0.82 + Math.sin(t * 2.2) * 0.008;
  bulbs.forEach((b, i) => b.scale.setScalar(1 + Math.sin(t * 3 + i) * 0.12));
  steam.forEach(({ s, x, z, p }) => {
    const k = ((t * 0.35 + p) % 1);
    s.position.set(x + Math.sin(t * 2 + p) * 0.03, 1.05 + k * 0.42, z);
    s.material.opacity = 0.35 * (1 - k); s.scale.setScalar(0.7 + k * 1.6);
  });
  const dir = lookTarget.clone().sub(camera.position).normalize();
  dir.applyAxisAngle(new THREE.Vector3(0, 1, 0), yawOff);
  dir.y = THREE.MathUtils.clamp(dir.y + pitchOff, -0.8, 0.8);
  camera.lookAt(camera.position.clone().add(dir));
  renderer.render(scene, camera);
}
animate();

/* ---------------- Game logic (server-backed) ---------------- */
const $ = id => document.getElementById(id);
let session = null;      // {code, seat, token}
let state = null;
let pollTimer = null, signalTimer = null, lastSignalId = 0;
let lastChatId = 0, lastPhase = "", spokenVerdictRound = -1;

function toast(msg) { $("toast").textContent = msg; setTimeout(() => $("toast").textContent = "", 3000); }
const MOUHAB_LINES = {
  intro: "أَهْلاً بِكُمْ فِي الْقَهْوَة! أَنَا مُهَاب، الْفَهَامَاطُور. اللِّي يْكَذَّبْ يْخَلَّصْ الْأَتَاي!",
  question: "سْمَعْ مَزْيَانْ، وَجَاوَبْ بِالصِّدْقْ… الْقَهْوَة كَامْلَة كَتْسْمَعْ!",
  verdict: "الْحُكْمْ صْدَرْ! مَا كَايْنْ لَا هْرُوبْ لَا تَبْرِيرْ!",
  objection: "اعْتِرَاضْ؟ وَاخَّا، نْقَلْبُو سِتَّة تِسْعَة!",
  final: "سَالَتْ الْجَلْسَة! الشَّهَادَة وَاجْدَة، وَالْأَتَاي عَلَى الْخَاسِرْ!",
};
let voiceOn = true;
function speak(text, lineKey) {
  // Mouhab voice lines: masculine Darija TTS written with harakat so it
  // sounds spoken, not literal translation-reading. Recorded Mouhab mp3
  // lines are NOT bundled in this repo; drop files in and play them here.
  if (!voiceOn) return;
  if (lineKey && MOUHAB_LINES[lineKey]) text = MOUHAB_LINES[lineKey];
  try {
    const u = new SpeechSynthesisUtterance(text);
    const voices = speechSynthesis.getVoices();
    const v = voices.find(v => /ar/i.test(v.lang) && /male|hamed|naayf/i.test(v.name))
      || voices.find(v => /ar/i.test(v.lang));
    if (v) u.voice = v;
    u.lang = "ar-MA"; u.pitch = 0.72; u.rate = 0.92;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* voice is optional */ }
}
async function api(path, opts = {}) {
  const r = await fetch(path, {
    method: opts.method || "GET",
    headers: { "content-type": "application/json", ...(session ? { "x-player-token": session.token } : {}) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(data.error || `HTTP ${r.status}`);
  return data;
}
function saveSession() {
  if (session) localStorage.setItem("cafe-session", JSON.stringify(session));
}
function friendName() {
  return state?.players.find(p => p.seat !== state.me.seat)?.name || "صاحبك";
}
function render() {
  if (!state) return;
  const me = state.players.find(p => p.seat === state.me.seat);
  const friend = state.players.find(p => p.seat !== state.me.seat);
  // Bidi-safe score: LTR container, isolated names, Latin digits.
  $("scoreBox").innerHTML = "";
  const addScore = (name, val) => {
    const b = document.createElement("bdi"); b.textContent = name;
    const n = document.createElement("span"); n.dir = "ltr"; n.textContent = String(val);
    $("scoreBox").append(b, " ", n);
  };
  addScore(me?.name || "نتا", state.scores[state.me.seat]);
  $("scoreBox").append(" · ");
  addScore(friend?.name || "…", friend ? state.scores[friend.seat] : 0);
  $("roomInfo").textContent = state.code
    ? `الغرفة ${state.code} — شارك الرابط مع صاحبك: ${location.origin}/?room=${state.code}`
    : "";
  // Chat (append only new)
  for (const m of state.chat) {
    if (m.id <= lastChatId) continue;
    lastChatId = m.id;
    const d = document.createElement("div");
    d.textContent = `${m.name}: ${m.text}`;
    $("chatLog").appendChild(d);
  }
  $("chatLog").scrollTop = 1e6;

  if (state.phase === "lobby") {
    $("lobby").hidden = false; $("game").hidden = true; $("final").hidden = true;
    $("roomHint").textContent = `الغرفة ${state.code} واجدة ☕ صيفط الرابط لصاحبك يجلس جنبك: ${location.origin}/?room=${state.code}`;
    return;
  }
  $("lobby").hidden = true;
  if (state.phase === "final") {
    $("game").hidden = true; $("final").hidden = false;
    const [a, b] = state.players;
    const champ = state.winner === "tie"
      ? "تعادل! بجوجكم أبطال القهوة 🤝"
      : `بطل القهوة: ${state.players.find(p => p.seat === state.winner)?.name}`;
    $("certificate").textContent =
      `☕ محكمة القهوة — Betweenatna Café\n${champ}\nالنتيجة: ${a?.name} ${state.scores[0]} · ${b?.name} ${state.scores[1]}\nبتوقيع الفهاماطور ⚖️`;
    if (lastPhase !== "final") { gavelHit = 1; speak("", "final"); }
    lastPhase = state.phase;
    return;
  }
  $("final").hidden = true; $("game").hidden = false;
  $("roundLabel").textContent = `الجولة ${state.round + 1} / ${state.totalRounds}`;
  $("question").textContent = state.question;
  if (lastPhase !== "playing" && state.phase === "playing") speak("", "question");
  // Quick-answer chips
  const chipsBox = $("chips"); chipsBox.innerHTML = "";
  for (const chip of state.chips || []) {
    const b = document.createElement("button"); b.type = "button"; b.textContent = chip;
    b.disabled = state.phase !== "playing" || state.submitted.includes(state.me.seat);
    b.onclick = () => { $("answer").value = chip; $("answer").focus(); };
    chipsBox.appendChild(b);
  }
  $("skipBtn").hidden = !state.canSkip;
  const submitted = state.submitted.includes(state.me.seat);
  const friendSubmitted = friend ? state.submitted.includes(friend.seat) : false;
  if (state.phase === "playing") {
    $("verdict").hidden = true; $("nextBtn").hidden = true; $("objectBtn").disabled = true;
    $("answer").disabled = submitted;
    if (submitted && document.activeElement !== $("answer")) $("answer").value = state.myAnswer || $("answer").value;
    $("submitBtn").disabled = submitted;
    $("submitBtn").textContent = submitted
      ? (state.judging ? "الفهاماطور كيحكم… ⚖️" : `تسجّل جوابك — كنتسنّاو ${friendName()} 👀`)
      : "صيفط الجواب";
    if (friendSubmitted && !submitted) toast(`${friendName()} جاوب، دورك نتا 👀`);
  }
  if (state.phase === "verdict" && state.verdict) {
    const v = state.verdict;
    $("answer").disabled = true; $("submitBtn").disabled = true;
    $("verdict").hidden = false;
    const mine = v.scores[state.me.seat], his = v.scores[1 - state.me.seat];
    const winner = mine > his ? me?.name : mine < his ? friendName() : "تعادل";
    let text = `⚖️ حكم الفهاماطور:\n${v.roast}\n` +
      `${v.names[0]}: «${v.answers[0]}» (${v.scores[0]}/10)\n` +
      `${v.names[1]}: «${v.answers[1]}» (${v.scores[1]}/10)\nالرابح فهاد الجولة: ${winner}`;
    if (v.objection) {
      text += v.objection.accepted
        ? `\n🔄 الاعتراض تقبل! قلبنا 6-9.`
        : `\n🔄 الاعتراض ترفض! الفهاماطور ما كيتبدّلش رأيو بالساهل.`;
    }
    $("verdict").textContent = text;
    $("objectBtn").disabled = state.objectionsUsed.includes(state.me.seat);
    $("nextBtn").hidden = false;
    const iReady = (state.ready || []).includes(state.me.seat);
    const otherReady = friend ? (state.ready || []).includes(friend.seat) || friend.isDemo : false;
    $("nextBtn").disabled = iReady && !otherReady;
    $("nextBtn").textContent = iReady && !otherReady
      ? `واحد واجد — كنتسنّاو ${friendName()} يكون واجد 👀`
      : state.round === state.totalRounds - 1 ? "شوف الشهادة 🏆" : "أنا واجد، الجولة الجاية ←";
    if (spokenVerdictRound !== state.round) {
      spokenVerdictRound = state.round; gavelHit = 1; setView("judge");
      speak("", "verdict"); setTimeout(() => speak(`${v.names[0]} خدا ${v.scores[0]}، و${v.names[1]} خدا ${v.scores[1]}.`), 1800);
    }
  }
  lastPhase = state.phase;
}
async function refresh() {
  if (!session) return;
  try { state = await api(`/api/rooms/${session.code}/state`); render(); }
  catch (e) { /* transient; next poll retries */ }
}
function startPolling() {
  clearInterval(pollTimer); clearInterval(signalTimer);
  pollTimer = setInterval(refresh, 1500);
  signalTimer = setInterval(pollSignals, 1200);
  refresh();
}
async function enterRoom(data) {
  session = { code: data.code, seat: data.seat, token: data.token };
  saveSession();
  history.replaceState(null, "", `/?room=${data.code}`);
  lastChatId = 0; $("chatLog").innerHTML = "";
  startPolling();
  toast(`دخلتي للغرفة ${data.code} ☕`); speak("", "intro");
}
$("soloBtn").onclick = async () => {
  try { enterRoom(await api("/api/rooms", { method: "POST", body: { name: $("playerName").value, solo: true } })); }
  catch (e) { toast(e.message); }
};
$("roomBtn").onclick = async () => {
  try { enterRoom(await api("/api/rooms", { method: "POST", body: { name: $("playerName").value, solo: false } })); }
  catch (e) { toast(e.message); }
};
$("joinBtn").onclick = async () => {
  const code = $("roomCode").value.trim().toUpperCase();
  if (code.length < 4) { toast("دخّل كود صحيح"); return; }
  try { enterRoom(await api(`/api/rooms/${code}/join`, { method: "POST", body: { name: $("playerName").value } })); }
  catch (e) { toast(e.message); }
};
$("copyLinkBtn").onclick = async () => {
  if (!session) { toast("صاوب غرفة أولاً"); return; }
  const link = `${location.origin}/?room=${session.code}`;
  try { await navigator.clipboard.writeText(link); toast("تنسخ الرابط ✅ صيفطو لصاحبك"); }
  catch { toast(link); }
};
$("submitBtn").onclick = async () => {
  const text = $("answer").value.trim();
  if (text.length < 3) { toast("كتب جواب بصح، الفهاماطور كيتسنّى 👀"); return; }
  $("submitBtn").disabled = true;
  try { state = await api(`/api/rooms/${session.code}/answer`, { method: "POST", body: { text } }); render(); }
  catch (e) { toast(e.message); $("submitBtn").disabled = false; }
};
$("objectBtn").onclick = async () => {
  try { speak("", "objection"); state = await api(`/api/rooms/${session.code}/object`, { method: "POST", body: {} }); gavelHit = 1; render(); }
  catch (e) { toast(e.message); }
};
$("nextBtn").onclick = async () => {
  try {
    state = await api(`/api/rooms/${session.code}/next`, { method: "POST", body: {} });
    if (state.phase === "playing") $("answer").value = "";
    render();
  } catch (e) { toast(e.message); }
};
$("skipBtn").onclick = async () => {
  try { state = await api(`/api/rooms/${session.code}/skip`, { method: "POST", body: {} }); $("answer").value = ""; render(); }
  catch (e) { toast(e.message); }
};
$("againBtn").onclick = () => $("soloBtn").click();
async function sendChat() {
  const text = $("chatInput").value.trim();
  if (!text) return;
  if (!session) { toast("دخل لغرفة أولاً"); return; }
  $("chatInput").value = "";
  try { state = await api(`/api/rooms/${session.code}/chat`, { method: "POST", body: { text } }); render(); }
  catch (e) { toast(e.message); }
}
$("chatBtn").onclick = sendChat;
$("chatInput").addEventListener("keydown", e => { if (e.key === "Enter") sendChat(); });

/* ---------------- Voice call (WebRTC, signalling via API) ---------------- */
let pc = null, micStream = null, remoteAudio = null, makingOffer = false;
async function sendSignal(type, payload) {
  if (!session) return;
  await api(`/api/rooms/${session.code}/signal`, { method: "POST", body: { type, payload } }).catch(() => {});
}
async function ensurePeer() {
  if (pc) return pc;
  const { iceServers, turn } = await api("/api/ice");
  pc = new RTCPeerConnection({ iceServers });
  pc.onicecandidate = e => { if (e.candidate) sendSignal("ice", e.candidate.toJSON()); };
  pc.ontrack = e => {
    if (!remoteAudio) { remoteAudio = new Audio(); remoteAudio.autoplay = true; }
    remoteAudio.srcObject = e.streams[0];
    toast(`متصل صوتياً مع ${friendName()} 🎙️`);
  };
  pc.onconnectionstatechange = () => {
    if (["failed", "disconnected"].includes(pc.connectionState)) {
      toast(turn ? "المكالمة تقطعات، عاود جرّب" : "المكالمة ما وصلاتش — الشبكة يمكن تحتاج TURN (شوف README)");
    }
  };
  if (micStream) micStream.getTracks().forEach(t => pc.addTrack(t, micStream));
  return pc;
}
async function pollSignals() {
  if (!session) return;
  let data;
  try { data = await api(`/api/rooms/${session.code}/signals?since=${lastSignalId}`); }
  catch { return; }
  for (const sig of data.signals) {
    lastSignalId = Math.max(lastSignalId, sig.id);
    try {
      const peer = await ensurePeer();
      if (sig.type === "offer") {
        await peer.setRemoteDescription(sig.payload);
        const answer = await peer.createAnswer();
        await peer.setLocalDescription(answer);
        await sendSignal("answer", peer.localDescription.toJSON());
      } else if (sig.type === "answer") {
        await peer.setRemoteDescription(sig.payload);
      } else if (sig.type === "ice") {
        await peer.addIceCandidate(sig.payload).catch(() => {});
      } else if (sig.type === "bye") {
        toast(`${friendName()} قطع المكالمة`);
      }
    } catch { /* stale signal */ }
  }
}
$("voiceBtn").onclick = async () => {
  if (!session) { toast("دخل لغرفة أولاً"); return; }
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop()); micStream = null;
    if (pc) { pc.close(); pc = null; }
    sendSignal("bye", null);
    $("voiceBtn").textContent = "🎙️ مكالمة"; toast("تقطعات المكالمة");
    return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
  } catch { toast("ما قدرناش نشغّلو الميكرو 🎙️"); return; }
  $("voiceBtn").textContent = "🔇 قطع المكالمة";
  const peer = await ensurePeer();
  micStream.getTracks().forEach(t => {
    if (!peer.getSenders().some(s => s.track === t)) peer.addTrack(t, micStream);
  });
  // Host (seat 0) initiates the offer; friend answers via signalling.
  if (session.seat === 0 && !makingOffer) {
    makingOffer = true;
    const offer = await peer.createOffer();
    await peer.setLocalDescription(offer);
    await sendSignal("offer", peer.localDescription.toJSON());
    makingOffer = false;
    toast("كنعيّط لصاحبك… خاصو حتى هو يضغط مكالمة 🎙️");
  } else {
    toast("الميكرو خدام — كنتسنّاو صاحبك يعيّط 🎙️");
  }
};

/* Restore session / invite link */
(function init() {
  const params = new URLSearchParams(location.search);
  const room = params.get("room");
  if (room) $("roomCode").value = room.toUpperCase();
  try {
    const saved = JSON.parse(localStorage.getItem("cafe-session") || "null");
    if (saved && (!room || saved.code === room.toUpperCase())) {
      session = saved;
      startPolling();
    }
  } catch { /* fresh start */ }
})();
