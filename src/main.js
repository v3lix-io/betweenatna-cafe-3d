// Betweenatna Café 3D — standalone demo.
// Solo-playable with a demo friend (Yassine) and local AI-style verdicts.
// INTEGRATION POINTS (see README):
//  - Online rooms / presence / answers / chat  -> Supabase Realtime
//  - Real AI judge (Fhamateur)                -> server-side Gemini or Groq call
//  - Voice call between friends               -> WebRTC mesh + TURN fallback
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

/* ---------------- Game logic ----------------
   INTEGRATION: replace localVerdict() with a server call:
   POST /api/judge { question, answers } -> Gemini Flash-Lite / Groq
   (keys server-side only, never in the browser). Online state via
   Supabase Realtime channels: rooms, players, answers, chat, signals. */
const QUESTIONS = [
  "اعترف: شنو آخر كذبة صغيرة قلتيها لصاحبك؟ 😏",
  "إلا ربحتي مليون درهم غداً، شنو أول حاجة غادي تدير بيها؟",
  "شنو أكثر موقف محرج وقع ليك قدام الناس؟",
  "صاحبك جنبك: شنو العيب اللي فيه وعمّرك ما قلتيه ليه؟",
  "إلا كنتو فجزيرة خاوية، شكون فيكم غادي يعيش أكثر؟ علاش؟",
];
const FRIEND_ANSWERS = [
  "أنا عمري ما كذبت… غير مرة قلت راني فالطريق وأنا مازال فالدار 😂",
  "نشري قهوة كاملة ونخلي الفهاماطور خدام عندي نادل.",
  "طاحت بيا الكرسي فالقهوة قدام كلشي، وبقيت كنضحك بحال ما وقع والو.",
  "كيعاود نفس القصة كل جلسة، وحافظينها كاملين.",
  "أنا طبعاً، هو غادي يبكي على الويفي من النهار الأول.",
];
const ROASTS = [
  "جواب فيه ريحة الصدق… ولا ريحة الأتاي؟ 🤨",
  "الفهاماطور سمع، ضحك، وكتب فالدفتر الأسود.",
  "هاد الجواب يستاهل تصفيقة… وغرامة صغيرة.",
  "كلام كبير، ولكن الطاولة عارفة الحقيقة.",
  "اعتراف خطير! القهوة كلها سمعاتو.",
];
const $ = id => document.getElementById(id);
let round = 0, myScore = 0, friendScore = 0, objected = false, player = "محمد";

function toast(msg) { $("toast").textContent = msg; setTimeout(() => $("toast").textContent = "", 2600); }
function chat(who, text) {
  const d = document.createElement("div");
  d.textContent = `${who}: ${text}`;
  $("chatLog").appendChild(d); $("chatLog").scrollTop = 1e6;
}
function speak(text) {
  // INTEGRATION: play recorded Mouhab voice lines / server TTS here.
  // Fallback: masculine browser voice, phonetic Darija is in the text.
  try {
    const u = new SpeechSynthesisUtterance(text);
    const v = speechSynthesis.getVoices().find(v => /ar/i.test(v.lang) && /male|hamed|naayf/i.test(v.name))
      || speechSynthesis.getVoices().find(v => /ar/i.test(v.lang));
    if (v) u.voice = v;
    u.lang = "ar-MA"; u.pitch = 0.75; u.rate = 0.95;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  } catch { /* voice is optional */ }
}
function updateScore() { $("scoreBox").textContent = `${player} ${myScore} · ياسين ${friendScore}`; }

function startGame() {
  player = $("playerName").value.trim() || "محمد";
  round = 0; myScore = 0; friendScore = 0; objected = false;
  $("lobby").hidden = true; $("final").hidden = true; $("game").hidden = false;
  updateScore(); setView("judge"); gavelHit = 1;
  chat("الفهاماطور", "الجلسة بدات! اللي يكذب يخلّص الأتاي ⚖️");
  speak("أهلاً بيكم فالقهوة. أنا الفهاماطور، واليوم غادي نعرف شكون الصادق.");
  nextRound();
}
function nextRound() {
  $("roundLabel").textContent = `الجولة ${round + 1} / ${QUESTIONS.length}`;
  $("question").textContent = QUESTIONS[round];
  $("answer").value = ""; $("answer").disabled = false;
  $("submitBtn").disabled = false; $("objectBtn").disabled = true;
  $("verdict").hidden = true; $("nextBtn").hidden = true;
  setView("judge");
}
function localVerdict(answer) {
  // Local stand-in for the AI judge. Longer, specific, funny = more points.
  const len = answer.trim().length;
  let mine = 4 + Math.min(4, Math.floor(len / 28));
  if (/😂|ههه|ضحك/.test(answer)) mine += 1;
  if (/\d/.test(answer)) mine += 1;
  mine = Math.min(10, mine);
  const his = 5 + Math.floor(Math.random() * 5);
  return { mine, his, roast: ROASTS[round % ROASTS.length] };
}
$("submitBtn").onclick = () => {
  const answer = $("answer").value.trim();
  if (answer.length < 3) { toast("كتب جواب بصح، الفهاماطور كيتسنّى 👀"); return; }
  $("answer").disabled = true; $("submitBtn").disabled = true;
  chat(player, answer);
  setView("friend");
  setTimeout(() => {
    chat("ياسين", FRIEND_ANSWERS[round]);
    setView("judge"); gavelHit = 1;
    const v = localVerdict(answer);
    myScore += v.mine; friendScore += v.his; updateScore();
    const winner = v.mine > v.his ? player : v.mine < v.his ? "ياسين" : "تعادل";
    $("verdict").hidden = false;
    $("verdict").textContent =
      `⚖️ حكم الفهاماطور:\n${v.roast}\n${player}: ${v.mine}/10 · ياسين: ${v.his}/10\nالرابح فهاد الجولة: ${winner}`;
    speak(`الحكم! ${player} خدا ${v.mine}، وياسين خدا ${v.his}.`);
    $("objectBtn").disabled = objected;
    $("nextBtn").hidden = false;
    $("nextBtn").textContent = round === QUESTIONS.length - 1 ? "شوف الشهادة 🏆" : "الجولة الجاية ←";
  }, 900);
};
$("objectBtn").onclick = () => {
  if (objected) return; objected = true; $("objectBtn").disabled = true; gavelHit = 1;
  const flip = Math.random() < 0.5;
  if (flip) { myScore += 2; friendScore = Math.max(0, friendScore - 1); }
  updateScore();
  $("verdict").textContent += flip
    ? "\n🔄 الاعتراض تقبل! قلبنا 6-9: +2 ليك، -1 لياسين."
    : "\n🔄 الاعتراض ترفض! الفهاماطور ما كيتبدّلش رأيو بالساهل.";
  speak(flip ? "الاعتراض تقبل! قلبنا ستة تسعود." : "الاعتراض ترفض، الحكم بقى هو هو.");
};
$("nextBtn").onclick = () => {
  round++;
  if (round >= QUESTIONS.length) {
    $("game").hidden = true; $("final").hidden = false; gavelHit = 1;
    const champ = myScore >= friendScore ? player : "ياسين";
    $("certificate").textContent =
      `☕ محكمة القهوة — Betweenatna Café\nبطل القهوة: ${champ}\nالنتيجة: ${player} ${myScore} · ياسين ${friendScore}\nبتوقيع الفهاماطور ⚖️`;
    speak(`سالات الجلسة. بطل القهوة هو ${champ}.`);
  } else nextRound();
};
$("againBtn").onclick = startGame;
$("soloBtn").onclick = startGame;

/* Room code concept — INTEGRATION: Supabase Realtime room + presence. */
$("roomBtn").onclick = () => {
  const code = Math.random().toString(36).slice(2, 8).toUpperCase();
  $("roomCode").value = code;
  $("roomHint").textContent = `كود الغرفة: ${code} — شاركو مع صاحبك. (الديمو المحلي: غادي تلعب مع ياسين حتى يتركّب الأونلاين)`;
  toast(`الغرفة ${code} واجدة ☕`);
};
$("joinBtn").onclick = () => {
  const code = $("roomCode").value.trim().toUpperCase();
  if (code.length < 4) { toast("دخّل كود صحيح"); return; }
  toast(`دخلتي للغرفة ${code} — الديمو المحلي خدام`);
  startGame();
};

/* Chat (local demo; online = Supabase Realtime broadcast) */
function sendChat() {
  const text = $("chatInput").value.trim(); if (!text) return;
  $("chatInput").value = ""; chat(player, text);
  setTimeout(() => chat("ياسين", ["هههه بصح؟ 😂", "الفهاماطور سمعك 👀", "زيد أتاي وكمّل ☕"][Math.floor(Math.random() * 3)]), 700);
}
$("chatBtn").onclick = sendChat;
$("chatInput").addEventListener("keydown", e => { if (e.key === "Enter") sendChat(); });

/* Voice call concept — INTEGRATION: WebRTC mesh (2–4) + TURN fallback.
   Signalling goes through the same Supabase Realtime channel as the room. */
let micStream = null;
$("voiceBtn").onclick = async () => {
  if (micStream) {
    micStream.getTracks().forEach(t => t.stop()); micStream = null;
    $("voiceBtn").textContent = "🎙️ مكالمة"; toast("تقطعات المكالمة"); return;
  }
  try {
    micStream = await navigator.mediaDevices.getUserMedia({ audio: true });
    $("voiceBtn").textContent = "🔇 قطع المكالمة";
    toast("الميكرو خدام — الربط مع صاحبك كيتركّب بـ WebRTC + TURN (شوف README)");
  } catch { toast("ما قدرناش نشغّلو الميكرو 🎙️"); }
};

chat("الفهاماطور", "أهلاً بيكم فالقهوة ☕ جالسين؟ نبداو الجلسة.");
chat("ياسين", "أنا جنبك أ صاحبي، غير ما تفضحنيش 😂");
