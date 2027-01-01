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
scene.background = new THREE.Color(0x9fd4ef); // scene 3: daytime alley sky
scene.fog = new THREE.Fog(0xbfe3f2, 14, 34);
const camera = new THREE.PerspectiveCamera(62, 1, 0.1, 60);
camera.position.set(-0.55, 1.55, 1.55); // seated, first person

scene.add(new THREE.HemisphereLight(0xcfeaff, 0x9a7a55, 1.15));
const sun = new THREE.DirectionalLight(0xfff2cf, 2.4);
sun.position.set(-4, 7, 3); scene.add(sun);
const warm = new THREE.PointLight(0xffd9a0, 7, 10); warm.position.set(0, 2.6, 0.6); scene.add(warm);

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

// Scene 3 — narrow Moroccan alley, daytime: cobbles, tall walls, windows,
// shutters, doors, laundry overhead, plastic chairs, plants and the cat.
const cobble = [0xb8a88f, 0xa89880, 0xc4b49a, 0x9c8c74];
for (let i = -5; i < 6; i++) for (let j = -6; j < 5; j++)
  box(0.96, 0.04, 0.96, cobble[Math.abs(i * 3 + j) % 4], i, -0.02, j - 1);
// Alley walls (narrow: buildings close on both sides) + back building
box(9, 6.4, 0.25, 0xe6d3ae, 0, 3.2, -4.35);                    // back building
box(0.25, 6.4, 12, 0xdfc49c, -3.55, 3.2, -0.6);                // left building
box(0.25, 6.4, 12, 0xe9d8b8, 3.55, 3.2, -0.6);                 // right building
box(9, 0.55, 0.3, 0xc9a86f, 0, 0.28, -4.3);                    // worn base band
for (let i = 0; i < 28; i++) for (let j = 0; j < 2; j++)        // zellige tiles
  box(0.3, 0.3, 0.04, [0x175e63, 0x2a9d8f, 0xe8dcc0, 0x1d4e89][(i + j * 2) % 4], -4.2 + i * 0.31, 0.72 + j * 0.31, -4.2);
for (const sx of [-1, 1]) box(0.3, 0.55, 12, 0xbf9c66, sx * 3.52, 0.28, -0.6);
// Painted doors in the back wall + side doors
for (const [x, c] of [[-3.1, 0x175e63], [3.05, 0x7a3b12]]) {
  box(0.92, 2.15, 0.1, c, x, 1.08, -4.18);
  box(0.98, 0.1, 0.13, 0xf3ead6, x, 2.2, -4.17);
  ball(0.045, 0xd9a441, x + 0.32, 1.05, -4.1);
}
for (const [sx, z, c] of [[-1, -2.9, 0x2a6f8f], [1, -3.1, 0x8e3b2f], [-1, 1.9, 0x3f7a4a]]) {
  box(0.1, 2.1, 0.95, c, sx * 3.4, 1.05, z);
  box(0.13, 0.1, 1.02, 0xf3ead6, sx * 3.4, 2.15, z);
}
// Windows with shutters (back wall + side walls); one is the gossip window
function windowUnit(x, y, z, ry = 0, shutterColor = 0x2a7a8f) {
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; scene.add(g);
  box(0.92, 1.22, 0.08, 0x2b2118, 0, 0, 0, g);                 // dark opening
  box(1.04, 0.09, 0.14, 0xf3ead6, 0, 0.66, 0.03, g);           // lintel
  box(1.08, 0.09, 0.22, 0xe8dcc0, 0, -0.66, 0.06, g);          // sill
  box(0.07, 1.3, 0.1, 0xf3ead6, -0.5, 0, 0.02, g);
  box(0.07, 1.3, 0.1, 0xf3ead6, 0.5, 0, 0.02, g);
  const shutters = [];
  for (const sx of [-1, 1]) {
    const hinge = new THREE.Group(); hinge.position.set(sx * 0.46, 0, 0.07); g.add(hinge);
    const panel = box(0.44, 1.18, 0.045, shutterColor, -sx * 0.22, 0, 0, hinge);
    for (let i = 0; i < 5; i++) box(0.38, 0.045, 0.02, 0x1d4e5c, -sx * 0.22, -0.42 + i * 0.21, 0.035, hinge);
    hinge.rotation.y = sx * 2.45;                               // parked open flat
    shutters.push({ hinge, sx });
  }
  return { g, shutters };
}
windowUnit(-3.4, 3.3, -1.6, Math.PI / 2, 0x8e3b2f);
windowUnit(3.4, 3.45, -0.7, -Math.PI / 2, 0x2a7a8f);
windowUnit(-3.4, 2.5, 2.6, Math.PI / 2, 0xd9a441);
windowUnit(3.4, 2.6, 2.4, -Math.PI / 2, 0x175e63);
// THE gossip window: far-right back-wall window, well away from Fhamateur (centre)
const gossipWin = windowUnit(2.8, 3.6, -4.2, 0, 0x2a7a8f);
gossipWin.shutters.forEach(({ hinge }) => hinge.rotation.y = 0);
// Small balcony rail + flower pots under side windows
for (const [x, z] of [[-3.25, -1.6], [3.25, -0.7]]) {
  for (let i = 0; i < 5; i++) cyl(0.018, 0.018, 0.42, 0x333333, x, 2.55, z - 0.4 + i * 0.2);
  cyl(0.02, 0.02, 0.9, 0x333333, x, 2.77, z).rotation.x = Math.PI / 2;
}
const swayers = []; // laundry + plants sway in the alley breeze
function plant(x, z, s = 1) {
  const g = new THREE.Group(); g.position.set(x, 0, z); scene.add(g);
  cyl(0.19 * s, 0.14 * s, 0.34 * s, 0xb5541c, 0, 0.17 * s, 0, g);
  const leaves = new THREE.Group(); leaves.position.y = 0.34 * s; g.add(leaves);
  for (let i = 0; i < 6; i++) {
    const a = i / 6 * Math.PI * 2;
    const leaf = ball(0.17 * s, i % 2 ? 0x3f7a4a : 0x2e6b3e, Math.cos(a) * 0.16 * s, 0.24 * s, Math.sin(a) * 0.16 * s, leaves);
    leaf.scale.set(0.7, 1.25, 0.7); leaf.rotation.z = Math.cos(a) * 0.5;
  }
  swayers.push({ g: leaves, p: Math.random() * 6, a: 0.05 });
  return g;
}
plant(-3.05, -3.7); plant(3.05, -3.75, 1.2); plant(-3.1, 0.4, 0.9); plant(3.12, 0.9, 0.85);
// Laundry lines across the alley overhead
function laundry(y, z, items) {
  cyl(0.012, 0.012, 7, 0x555555, 0, y, z).rotation.z = Math.PI / 2;
  items.forEach(([x, w, h, c], i) => {
    const pivot = new THREE.Group(); pivot.position.set(x, y, z); scene.add(pivot);
    const cloth = box(w, h, 0.025, c, 0, -h / 2, 0, pivot);
    cloth.material = new THREE.MeshStandardMaterial({ color: c, roughness: 0.95, side: THREE.DoubleSide });
    box(w * 0.9, 0.06, 0.03, 0xffffff, 0, -h + 0.05, 0, pivot).material =
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, side: THREE.DoubleSide });
    swayers.push({ g: pivot, p: i * 1.3 + z, a: 0.09 });
  });
}
laundry(4.55, -2.7, [[-2.4, 0.85, 1.05, 0xf3ead6], [-1.35, 0.7, 0.9, 0x7fb4d9], [-0.4, 0.95, 1.15, 0xe88ca0], [0.75, 0.65, 0.85, 0xf5d76e], [1.8, 0.9, 1.0, 0x9fd4a8], [2.75, 0.6, 0.8, 0xf3ead6]]);
laundry(4.95, 0.9, [[-2.7, 0.7, 0.9, 0xd96c4f], [-1.7, 0.95, 1.1, 0xf3ead6], [-0.55, 0.65, 0.8, 0x5b8fd9], [0.55, 0.85, 1.0, 0xf0b8c8], [1.75, 0.7, 0.9, 0x8fd0c2], [2.7, 0.8, 0.95, 0xf5d76e]]);
// Plastic café chairs + small tables along the alley
function plasticChair(x, z, ry, c) {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; scene.add(g);
  box(0.46, 0.05, 0.44, c, 0, 0.46, 0, g);
  const back = box(0.46, 0.52, 0.045, c, 0, 0.78, 0.23, g); back.rotation.x = 0.1;
  box(0.38, 0.07, 0.03, 0xffffff, 0, 0.92, 0.26, g).rotation.x = 0.1;
  for (const [lx, lz] of [[-0.19, -0.18], [0.19, -0.18], [-0.19, 0.18], [0.19, 0.18]])
    cyl(0.028, 0.034, 0.46, c, lx, 0.23, lz, g);
  return g;
}
plasticChair(-2.55, -1.35, 0.7, 0x2e6fb7); plasticChair(-2.0, -0.75, -2.2, 0xd94f3d);
plasticChair(2.5, -1.75, -0.6, 0xd94f3d); plasticChair(2.95, -0.95, 2.6, 0x2e9e6b);
plasticChair(-2.75, 1.35, 2.4, 0xf0f0f0); plasticChair(2.8, 1.5, -2.5, 0x2e6fb7);
for (const [x, z] of [[-2.35, -1.05], [2.62, -1.35]]) {
  cyl(0.42, 0.42, 0.05, 0xf3ead6, x, 0.68, z);
  cyl(0.04, 0.06, 0.68, 0x777777, x, 0.34, z);
  cyl(0.05, 0.04, 0.12, 0xb5541c, x + 0.15, 0.77, z + 0.1); // forgotten tea glass
}
// Café cat asleep on the red plastic chair
const cat = new THREE.Group(); cat.position.set(2.5, 0.5, -1.75); cat.rotation.y = -0.6; scene.add(cat);
ball(0.16, 0xe8913a, 0, 0.05, 0, cat).scale.set(1.25, 0.75, 0.9);
ball(0.11, 0xf0a04b, 0.2, 0.13, 0, cat);
for (const sd of [-1, 1]) { const ear = cyl(0.001, 0.045, 0.1, 0xe8913a, 0.2, 0.26, sd * 0.06, cat, 4); ear.rotation.x = sd * 0.25; }
const catTail = cyl(0.025, 0.035, 0.34, 0xe8913a, -0.24, 0.1, 0.12, cat); catTail.rotation.z = 1.15;

/* --- Ambient life 1: swallows crossing the alley (~every 16s) --- */
const birds = [];
function swallow(off) {
  const g = new THREE.Group(); scene.add(g);
  const body = ball(0.09, 0x24304a, 0, 0, 0, g); body.scale.set(1.9, 0.75, 0.8);
  ball(0.055, 0xf3ead6, 0.1, -0.035, 0, g).scale.set(1.3, 0.7, 0.9); // pale belly
  ball(0.06, 0x8e3b2f, 0.17, 0.01, 0, g);                              // rusty throat
  const wings = [];
  for (const sd of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(0, 0.04, sd * 0.05); g.add(pivot);
    const wing = box(0.34, 0.015, 0.42, 0x2c3a5c, -0.06, 0, sd * 0.24, pivot);
    wing.rotation.y = sd * 0.45;                                        // swept-back wing
    wings.push({ pivot, sd });
    const fork = box(0.26, 0.012, 0.045, 0x24304a, -0.28, 0, sd * 0.07, g);
    fork.rotation.y = -sd * 0.38;                                       // forked tail
  }
  g.visible = false;
  birds.push({ g, wings, off });
}
for (let i = 0; i < 5; i++) swallow(i);
const BIRD_PERIOD = 16, BIRD_FLIGHT = 4.6;
function updateBirds(t) {
  const cyc = t % BIRD_PERIOD;
  birds.forEach((b, i) => {
    const lt = cyc - i * 0.38;                       // staggered flock
    if (lt < 0 || lt > BIRD_FLIGHT) { b.g.visible = false; return; }
    b.g.visible = true;
    const k = lt / BIRD_FLIGHT;
    const dir = Math.floor(t / BIRD_PERIOD) % 2 ? -1 : 1; // alternate direction
    b.g.position.set(dir * (-6.5 + k * 13), 4.35 + Math.sin(k * Math.PI) * 0.55 + (i % 3) * 0.22,
      -2.9 + (i - 2) * 0.42 + Math.sin(lt * 2 + i) * 0.12);
    b.g.rotation.y = dir > 0 ? 0 : Math.PI;
    b.g.rotation.z = Math.sin(lt * 3 + i) * 0.18;
    const flap = Math.sin(t * 17 + i * 1.7) * 0.85;
    b.wings.forEach(({ pivot, sd }) => pivot.rotation.x = sd * flap);
  });
}

/* --- Ambient life 2: gossip woman peeking from the shuttered window (~19s) --- */
const gossip = new THREE.Group();
gossip.position.set(2.8, 3.18, -4.45); gossip.scale.setScalar(1.35); scene.add(gossip); // hidden behind wall
cyl(0.2, 0.3, 0.55, 0x7a3b6e, 0, 0.05, 0, gossip);           // djellaba torso
const gossipHead = new THREE.Group(); gossipHead.position.set(0, 0.52, 0); gossip.add(gossipHead);
ball(0.19, 0xd9a06b, 0, 0, 0, gossipHead);
const scarf = ball(0.215, 0xc23b6e, 0, 0.07, 0.04, gossipHead); scarf.scale.set(1, 0.85, 1);
ball(0.2, 0xe88ca0, 0, -0.1, 0.09, gossipHead).scale.set(0.95, 0.8, 0.7); // scarf drape
for (const sx of [-1, 1]) {
  ball(0.03, 0x1a120b, sx * 0.07, 0.03, 0.175, gossipHead);  // wide curious eyes
  ball(0.045, 0xffffff, sx * 0.07, 0.045, 0.165, gossipHead).scale.set(1, 1, 0.45);
  const brow = box(0.09, 0.018, 0.02, 0x3a2412, sx * 0.075, 0.11, 0.18, gossipHead);
  brow.rotation.z = -sx * 0.35;                                // raised brows
}
ball(0.032, 0xd9a06b, 0, -0.03, 0.19, gossipHead);
const gossipMouth = ball(0.035, 0x8e2f45, 0, -0.11, 0.17, gossipHead);
gossipMouth.scale.set(1.25, 0.55, 0.5);
const gossipArm = new THREE.Group(); gossipArm.position.set(0.24, 0.28, 0.05); gossip.add(gossipArm);
cyl(0.055, 0.048, 0.42, 0x7a3b6e, 0, -0.2, 0, gossipArm);
ball(0.06, 0xd9a06b, 0, -0.44, 0, gossipArm);
const gossipArmL = new THREE.Group(); gossipArmL.position.set(-0.24, 0.28, 0.05); gossip.add(gossipArmL);
cyl(0.055, 0.048, 0.42, 0x7a3b6e, 0, -0.2, 0, gossipArmL);
ball(0.06, 0xd9a06b, 0, -0.44, 0, gossipArmL);
// Speech bubble sprite: «سمعت كلشي! 👀»
function textSprite(text) {
  const cv = document.createElement("canvas"); cv.width = 512; cv.height = 192;
  const ctx = cv.getContext("2d");
  ctx.fillStyle = "#fffdf5"; ctx.strokeStyle = "#7a3b6e"; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(14, 14, 484, 128, 42); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(150, 138); ctx.lineTo(190, 182); ctx.lineTo(225, 138);
  ctx.closePath(); ctx.fillStyle = "#fffdf5"; ctx.fill(); ctx.stroke();
  ctx.fillStyle = "#33200a"; ctx.font = "bold 62px system-ui, Tahoma, sans-serif";
  ctx.textAlign = "center"; ctx.textBaseline = "middle";
  ctx.fillText(text, 256, 80);
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({
    map: new THREE.CanvasTexture(cv), transparent: true, depthWrite: false }));
  sp.scale.set(1.55, 0.58, 1); sp.visible = false; scene.add(sp);
  return sp;
}
const gossipBubble = textSprite("سمعت كلشي! 👀");
gossipBubble.position.set(1.85, 4.5, -3.85);
const GOSSIP_PERIOD = 19;
const smooth = k => { k = THREE.MathUtils.clamp(k, 0, 1); return k * k * (3 - 2 * k); };
function updateGossip(t) {
  const c = t % GOSSIP_PERIOD;
  // 0–11 hidden · 11–12.2 shutters creak + peek out · 12.2–15.2 hand-to-ear
  // listening · 15.2–16.8 reacts «سمعت كلشي!» · 16.8–18 retreats, shutters shut
  const peek = smooth((c - 11) / 1.2) * (1 - smooth((c - 16.8) / 1.2));
  const listen = smooth((c - 12.2) / 0.7) * (1 - smooth((c - 15.2) / 0.4));
  const react = smooth((c - 15.2) / 0.35) * (1 - smooth((c - 16.8) / 0.5));
  gossip.visible = peek > 0.01;
  gossip.position.z = -4.45 + peek * 0.42;                    // emerges to the sill
  gossip.position.y = 3.18 + peek * 0.14 + Math.sin(t * 2.4) * 0.012 * peek;
  gossip.position.x = 2.8 + Math.sin(t * 0.9) * 0.05 * listen; // leans to hear
  gossipWin.shutters.forEach(({ hinge, sx }) =>
    hinge.rotation.y = sx * peek * 2.1);                      // shutters swing open/shut
  gossipHead.rotation.z = listen * 0.38 + Math.sin(t * 7) * 0.06 * react; // ear tilt, then shake
  gossipHead.rotation.y = Math.sin(t * 1.6) * 0.22 * listen;
  gossipArm.rotation.z = -listen * 2.25 - react * 0.9;        // hand cupped to ear
  gossipArm.rotation.x = -listen * 0.35 - react * 0.85;       // then hand to mouth
  gossipArmL.rotation.x = -peek * 0.75;                       // grips the sill
  gossipMouth.scale.set(1.25 + react * 0.5, 0.55 + react * 1.15, 0.5); // gasp
  gossipBubble.visible = react > 0.25;
  if (gossipBubble.visible) {
    const pop = 0.75 + react * 0.35 + Math.sin(t * 9) * 0.02;
    gossipBubble.scale.set(1.55 * pop, 0.58 * pop, 1);
    gossipBubble.position.y = 4.5 + Math.sin(t * 5) * 0.03;
  }
}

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
const gavel = new THREE.Group(); gavel.position.set(0, -0.52, 0); judge.armR.add(gavel);
cyl(0.018, 0.018, 0.3, 0x7a4a22, 0, -0.12, 0, gavel);
cyl(0.05, 0.05, 0.16, 0x9a6228, 0, -0.28, 0, gavel).rotation.z = Math.PI / 2;
/* --- Style B improved: detailed 2D illustrated Fhamateur sprite ---
   Red fez, purple sunglasses, tasbih in hand, blue plastic chair.
   Drawn on canvas as a billboard plane; replaces the 3D judge figure. */
judge.g.visible = false;
function fhamateurTexture() {
  const cv = document.createElement("canvas"); cv.width = 640; cv.height = 880;
  const c = cv.getContext("2d"); c.lineJoin = c.lineCap = "round";
  const ell = (x,y,rx,ry,col) => { c.fillStyle=col; c.beginPath(); c.ellipse(x,y,rx,ry,0,0,7); c.fill(); };
  const rr = (x,y,w,h,r,col) => { c.fillStyle=col; c.beginPath(); c.roundRect(x,y,w,h,r); c.fill(); };
  // blue plastic chair (behind him)
  rr(150,300,340,360,36,"#1d5fb8"); rr(178,330,284,300,28,"#2e7fe0");
  for (let i=0;i<4;i++) rr(205,365+i*62,230,26,13,"#174a8f");
  rr(165,640,52,210,18,"#1d5fb8"); rr(423,640,52,210,18,"#1d5fb8");
  rr(140,625,360,54,20,"#2e7fe0");
  // legs / tracksuit trousers + shoes
  rr(205,640,95,180,34,"#191922"); rr(340,640,95,180,34,"#191922");
  rr(228,650,16,160,8,"#f5d76e"); rr(396,650,16,160,8,"#f5d76e");
  ell(245,835,62,26,"#f3ead6"); ell(395,835,62,26,"#f3ead6");
  // torso: black tracksuit jacket, gold zip + stripes
  rr(185,390,270,285,58,"#20202b"); rr(205,410,230,245,44,"#2a2a38");
  rr(314,405,12,260,6,"#d9a441");
  rr(205,455,230,18,9,"#7b2d8b"); rr(205,485,230,10,5,"#f5d76e");
  // arms: left holds tasbih, right rests with gavel
  c.strokeStyle="#20202b"; c.lineWidth=62;
  c.beginPath(); c.moveTo(205,450); c.quadraticCurveTo(120,560,175,665); c.stroke();
  c.beginPath(); c.moveTo(435,450); c.quadraticCurveTo(525,555,470,660); c.stroke();
  c.strokeStyle="#f5d76e"; c.lineWidth=10;
  c.beginPath(); c.moveTo(185,470); c.quadraticCurveTo(125,565,172,650); c.stroke();
  ell(178,682,36,32,"#c98a5e"); ell(468,678,36,32,"#c98a5e"); // hands
  // tasbih loop in left hand
  for (let i=0;i<22;i++){ const a=i/22*Math.PI*2;
    ell(178+Math.cos(a)*46, 742+Math.sin(a)*62, 11,11, i%4?"#7a3b12":"#d9a441"); }
  ell(178,812,13,18,"#c23b2e");
  // gavel in right hand
  c.save(); c.translate(468,678); c.rotate(-0.7); rr(-10,-95,20,105,9,"#7a4a22");
  rr(-52,-135,104,48,14,"#9a6228"); rr(-52,-122,104,10,5,"#d9a441"); c.restore();
  // neck + head + ears
  rr(292,350,56,62,18,"#b97a4e");
  ell(218,272,26,38,"#c98a5e"); ell(422,272,26,38,"#c98a5e");
  ell(320,268,108,122,"#d9a06b");
  // beard + moustache
  c.fillStyle="#3a2a1c"; c.beginPath(); c.ellipse(320,352,92,72,0,0,Math.PI); c.fill();
  ell(320,382,66,48,"#453322"); ell(320,330,58,20,"#2c1e12");
  // grin with teeth
  rr(278,338,84,30,15,"#fffdf5"); c.strokeStyle="#8e2f45"; c.lineWidth=5;
  c.beginPath(); c.roundRect(278,338,84,30,15); c.stroke();
  c.beginPath(); c.moveTo(320,340); c.lineTo(320,366); c.stroke();
  // nose + cheeks
  ell(320,306,17,24,"#c98a5e"); ell(248,322,24,15,"rgba(220,120,90,.45)"); ell(392,322,24,15,"rgba(220,120,90,.45)");
  // purple sunglasses with reflections
  rr(205,228,104,58,24,"#5b1e8f"); rr(331,228,104,58,24,"#5b1e8f");
  rr(218,238,78,38,18,"#8e3fd1"); rr(344,238,78,38,18,"#8e3fd1");
  c.strokeStyle="#2c0f4a"; c.lineWidth=12;
  c.beginPath(); c.moveTo(309,248); c.lineTo(331,248); c.stroke();
  c.beginPath(); c.moveTo(205,245); c.lineTo(218,262); c.moveTo(435,245); c.lineTo(422,262); c.stroke();
  c.strokeStyle="rgba(255,255,255,.85)"; c.lineWidth=9;
  c.beginPath(); c.moveTo(232,272); c.lineTo(262,240); c.moveTo(358,272); c.lineTo(388,240); c.stroke();
  // raised brows above glasses
  c.strokeStyle="#2c1e12"; c.lineWidth=11;
  c.beginPath(); c.moveTo(222,212); c.quadraticCurveTo(258,196,296,210); c.stroke();
  c.beginPath(); c.moveTo(344,210); c.quadraticCurveTo(382,196,418,212); c.stroke();
  // red fez + tassel
  c.fillStyle="#c1272d"; c.beginPath();
  c.moveTo(238,205); c.lineTo(258,78); c.quadraticCurveTo(320,58,382,78); c.lineTo(402,205);
  c.quadraticCurveTo(320,228,238,205); c.fill();
  ell(320,80,62,17,"#e03434"); rr(238,188,164,20,9,"#8e1b20");
  c.strokeStyle="#f5d76e"; c.lineWidth=7;
  c.beginPath(); c.moveTo(382,82); c.quadraticCurveTo(438,120,428,190); c.stroke();
  ell(428,205,15,24,"#f5d76e");
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4; return tex;
}
const fhamateur = new THREE.Mesh(
  new THREE.PlaneGeometry(1.28, 1.76),
  new THREE.MeshBasicMaterial({ map: fhamateurTexture(), transparent: true, alphaTest: 0.05 }));
fhamateur.position.set(0, 1.02, -1.28); scene.add(fhamateur);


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
  cat.position.y = 0.5 + Math.sin(t * 2.2) * 0.008;   // breathing on her chair
  catTail.rotation.x = Math.sin(t * 1.8) * 0.35;      // lazy tail flicks
  swayers.forEach(({ g, p, a }) => { g.rotation.x = Math.sin(t * 1.4 + p) * a; g.rotation.z = Math.cos(t * 1.1 + p) * a * 0.6; });
  fhamateur.position.y = 1.02 + Math.sin(t * 1.6) * 0.015 + Math.sin(Math.min(1, gavelHit) * Math.PI) * 0.05;
  fhamateur.rotation.z = Math.sin(t * 0.8) * 0.018;
  fhamateur.rotation.y = Math.sin(t * 0.45) * 0.06;
  updateBirds(t);
  updateGossip(t);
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
