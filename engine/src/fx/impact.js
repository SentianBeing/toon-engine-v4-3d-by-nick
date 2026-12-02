// IMPACT FRAMES + 2D EMANATA (2026-11-30): the reference punctuates big beats - a shout gets a white impact flash, radial speed
// lines and a camera punch-in with shake; reactions get hand-drawn 2D marks next to the head ("!!", anger vein, "?", sweat
// drop, sparkles). Everything is driven by the script timing, so it lands on the exact word.
//   const IMPACTS = buildImpacts(TM, SPEAK);        // once per episode
//   impactFx(studio, t, IMPACTS, cast);             // every frame, AFTER the camera + frameGuard, before rendering
// Sources: (1) a SHOUTED word (THEO, HERE, BLINKING...) in a spoken line -> 'shout' on the speaker; a shouted word in narration
// -> a lighter 'punch'; (2) the directed line moods (fx/linefaces.js) -> the matching 2D mark on that character;
// (3) IMPACT_EXTRA below for hand-picked beats.
import * as THREE from 'three';
import { LINE_FACES } from './linefaces.js';

const INK = '#141834', PI = Math.PI;
const clamp01 = (x) => Math.max(0, Math.min(1, x)), sm = (x) => { x = clamp01(x); return x * x * (3 - 2 * x); }, outE = (x) => 1 - (1 - clamp01(x)) ** 3;
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

// hand-picked extra beats: line id -> [{ fx, who?, word? }]   (fx: shout | punch | shock | anger | ask | sweat | sparkle | heart)
export const IMPACT_EXTRA = {
  S16: [{ fx: 'shock', who: 'brad', word: 'pillar' }],          // Brad walks into the pillar
  S12: [{ fx: 'shock', who: 'theo', word: 'Frozen' }],
  T20: [{ fx: 'punch', word: 'back' }],                         // the pigeon gives the fry back
  U18: [{ fx: 'punch', word: 'BUILDING' }],
  V08: [{ fx: 'punch', who: 'mia', word: 'Stay' }],             // the low voice
  W14: [{ fx: 'shock', who: 'nick', word: 'NICK' }],
  X13: [{ fx: 'punch', word: 'Snap' }],
  R06: [{ fx: 'punch', word: 'Snap' }],
  // new hook
};
const MOOD_FX = { shock: 'shock', annoyed: 'anger', ask: 'ask', love: 'heart', laugh: 'sparkle' };   // (faces already draw their own sweat drops)
const norm = (w) => w.toLowerCase().replace(/[^a-z']/g, '');

export function buildImpacts(TM, SPEAK = {}) {
  const ev = [];
  for (const l of TM.lines) {
    const who = SPEAK[l.id] || null; let last = -9;
    for (const w of l.words || []) {
      const raw = w.w.replace(/["“”.,!?…-]/g, '');
      const shouted = raw.length >= 3 && raw === raw.toUpperCase() && /[A-Z]{3}/.test(raw) && !/^(AM|PM|OK|ONE|WISH|WILLOW)$/.test(raw);
      if (shouted && w.s - last > 0.8) { ev.push({ fx: who ? 'shout' : 'punch', who, t0: w.s - 0.04, d: who ? 0.6 : 0.4 }); last = w.s; }
    }
    for (const e of IMPACT_EXTRA[l.id] || []) { const w = (l.words || []).find((x) => e.word && norm(x.w).startsWith(norm(e.word))); ev.push({ fx: e.fx, who: e.who || who, t0: (w ? w.s : l.start) - 0.04, d: e.fx === 'punch' ? 0.4 : 0.9 }); }
    const D = LINE_FACES[l.id]; if (D) for (const [c, m] of Object.entries(D)) { const fx = MOOD_FX[m]; if (fx && !ev.some((e) => e.who === c && Math.abs(e.t0 - l.start) < 0.6 && e.fx === fx)) ev.push({ fx, who: c, t0: l.start + 0.1, d: Math.min(1.6, Math.max(0.9, l.end - l.start)) }); }
  }
  return ev;
}

let cv = null, g = null, lastFlash = 0;
function canvas() {
  if (typeof document === 'undefined') return null;
  if (!cv) { cv = document.getElementById('fxov'); if (!cv) { cv = document.createElement('canvas'); cv.id = 'fxov'; cv.style.cssText = 'position:fixed;left:0;top:0;width:100vw;height:100vh;pointer-events:none;z-index:150'; document.body.appendChild(cv); } g = cv.getContext('2d'); }
  if (cv.width !== innerWidth || cv.height !== innerHeight) { cv.width = innerWidth; cv.height = innerHeight; }
  return cv;
}
function headScreen(studio, ch, W, H) {
  const c = studio.camera; ch.root.updateMatrixWorld(true); const P = ch.J.head.localToWorld(new THREE.Vector3(0, ch.p.headR * 0.92, 0)), p = P.clone().project(c);
  const top = P.clone().add(new THREE.Vector3(0, ch.p.headR, 0)).project(c);
  return { x: (p.x * 0.5 + 0.5) * W, y: (-p.y * 0.5 + 0.5) * H, r: Math.abs(top.y - p.y) * 0.5 * H, ok: p.z < 1 && Math.abs(p.x) < 1.15 && Math.abs(p.y) < 1.2 };
}
const visible = (o) => { for (let p = o; p; p = p.parent) if (p.visible === false) return false; return true; };

// ---- 2D marks (size r = head radius on screen)
function speedLines(cx, cy, W, H, k, s) { seed = 7 + s; g.save(); g.strokeStyle = 'rgba(255,255,255,0.9)'; g.lineCap = 'round'; const R = Math.hypot(W, H) * 0.55;
  for (let i = 0; i < 46; i++) { const a = rnd() * PI * 2, r0 = R * (0.42 + rnd() * 0.2) * (1 - 0.15 * k), r1 = R * 1.05; g.lineWidth = H * (0.003 + rnd() * 0.006); g.globalAlpha = 0.75 * (1 - k) + 0.1;
    g.beginPath(); g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); g.stroke(); } g.restore(); }
function textMark(x, y, size, txt, k, color = '#ffd23f', rot = -0.15) { g.save(); g.globalAlpha = clamp01(k * 4) * (1 - sm((k - 0.75) / 0.25)); g.translate(x, y); g.rotate(rot); const s = 0.6 + 0.5 * outE(k * 3) - 0.1 * clamp01(k * 3 - 1); g.scale(s, s);
  g.font = `${size}px "Permanent Marker", Fredoka, sans-serif`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = size * 0.16; g.strokeStyle = INK; g.strokeText(txt, 0, 0); g.fillStyle = color; g.fillText(txt, 0, 0); g.restore(); }
function anger(x, y, r, k) { g.save(); g.globalAlpha = clamp01(k * 4) * (1 - sm((k - 0.75) / 0.25)); g.translate(x, y); const s = r * 0.32 * (0.8 + 0.2 * Math.sin(k * 40)); g.strokeStyle = '#e8243c'; g.lineWidth = s * 0.32; g.lineCap = 'round';
  for (const [a, b] of [[0, 1], [1, 2], [2, 3], [3, 0]]) { const A = a * PI / 2 + PI / 4, B = b * PI / 2 + PI / 4; g.beginPath(); g.moveTo(Math.cos(A) * s * 0.25, Math.sin(A) * s * 0.25); g.quadraticCurveTo(Math.cos((A + B) / 2) * s * 1.2 * (b === 0 ? -1 : 1), Math.sin((A + B) / 2) * s * 1.2 * (b === 0 ? -1 : 1), Math.cos(B) * s * 0.25, Math.sin(B) * s * 0.25); g.stroke(); } g.restore(); }
function sweat(x, y, r, k) { g.save(); const S = r * 0.34, yy = y + k * r * 0.35; g.globalAlpha = clamp01(k * 4) * (1 - sm((k - 0.8) / 0.2)); g.fillStyle = '#bfe6ff'; g.strokeStyle = INK; g.lineWidth = Math.max(2, r * 0.03);
  g.beginPath(); g.moveTo(x, yy - S); g.quadraticCurveTo(x + S * 0.75, yy + S * 0.1, x, yy + S * 0.5); g.quadraticCurveTo(x - S * 0.75, yy + S * 0.1, x, yy - S); g.fill(); g.stroke(); g.restore(); }
function sparkles(x, y, r, k, t, s) { seed = 31 + s; g.save(); for (let i = 0; i < 6; i++) { const a = rnd() * PI * 2, d = r * (1.25 + rnd() * 0.5), ph = rnd() * 6, S = r * 0.13 * (0.5 + 0.6 * Math.max(0, Math.sin(t * 8 + ph))) * clamp01(k * 4) * (1 - sm((k - 0.8) / 0.2));
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d * 0.8; g.fillStyle = '#fff6b0'; g.strokeStyle = INK; g.lineWidth = Math.max(1.5, r * 0.02); g.beginPath();
    for (let j = 0; j < 8; j++) { const an = j / 8 * PI * 2, rr = j % 2 ? S * 0.3 : S; g.lineTo(px + Math.cos(an) * rr, py + Math.sin(an) * rr); } g.closePath(); g.fill(); g.stroke(); } g.restore(); }
function heart(x, y, r, k) { g.save(); const S = r * 0.22 * (0.85 + 0.15 * Math.sin(k * 25)); g.globalAlpha = clamp01(k * 4) * (1 - sm((k - 0.8) / 0.2)); g.translate(x, y - k * r * 0.3); g.fillStyle = '#ff5c8a'; g.strokeStyle = INK; g.lineWidth = Math.max(2, r * 0.025);
  g.beginPath(); g.moveTo(0, S * 0.35); g.bezierCurveTo(-S * 1.2, -S * 0.5, -S * 0.4, -S * 1.2, 0, -S * 0.45); g.bezierCurveTo(S * 0.4, -S * 1.2, S * 1.2, -S * 0.5, 0, S * 0.35); g.fill(); g.stroke(); g.restore(); }

export function impactFx(studio, t, events, cast) {
  if (globalThis.__classic) return;   /* __classic (2026-12-01, user: kill the rules added after the 'feel everything your crush felt' video; keep the framing) */
  const C = canvas(); const fu = studio.final?.uniforms; if (fu?.uFlash) { fu.uFlash.value -= lastFlash; lastFlash = 0; }
  if (!C) return; const W = C.width, H = C.height; g.clearRect(0, 0, W, H);
  if (!events || globalThis.__noimpact) return;
  const cam = studio.camera; let punch = 0, shake = 0, flash = 0;
  for (let i = 0; i < events.length; i++) { const e = events[i]; if (t < e.t0 || t > e.t0 + e.d) continue; const k = (t - e.t0) / e.d;
    const ch = e.who && cast?.[e.who]; const hs = ch && visible(ch.root) ? headScreen(studio, ch, W, H) : null;
    if (e.fx === 'shout') { flash = Math.max(flash, (k < 0.07 ? 0.55 : 0) + 0.18 * (1 - sm(k / 0.25))); punch = Math.max(punch, 1 - sm(k / 0.9)); shake = Math.max(shake, 1 - sm(k / 0.5));
      speedLines(hs?.ok ? hs.x : W / 2, hs?.ok ? hs.y : H / 2, W, H, k, i); if (hs?.ok) textMark(hs.x + hs.r * 1.25, hs.y - hs.r * 1.15, hs.r * 0.9, '!!', k, '#ffd23f', 0.18); }
    else if (e.fx === 'punch') { punch = Math.max(punch, 0.7 * (1 - sm(k))); shake = Math.max(shake, 0.4 * (1 - sm(k / 0.5))); }
    else if (!hs?.ok) continue;
    else if (e.fx === 'shock') { if (k < 0.5) speedLines(hs.x, hs.y, W, H, k * 2, i); textMark(hs.x + hs.r * 1.2, hs.y - hs.r * 1.2, hs.r * 0.9, '!', k, '#ffd23f', 0.15); shake = Math.max(shake, 0.35 * (1 - sm(k / 0.3))); }
    else if (e.fx === 'anger') anger(hs.x + hs.r * 0.75, hs.y - hs.r * 0.75, hs.r, k);
    else if (e.fx === 'ask') textMark(hs.x + hs.r * 1.15, hs.y - hs.r * 1.1, hs.r * 0.8, '?', k, '#ffffff', 0.2);
    else if (e.fx === 'sweat') sweat(hs.x + hs.r * 0.95, hs.y - hs.r * 0.45, hs.r, k);
    else if (e.fx === 'sparkle') sparkles(hs.x, hs.y, hs.r, k, t, i);
    else if (e.fx === 'heart') heart(hs.x + hs.r * 1.1, hs.y - hs.r * 1.0, hs.r, k);
  }
  if (punch > 0.001 || shake > 0.001) { cam.fov = cam.fov * (1 - 0.13 * outE(punch)); const a = shake * 0.06; cam.position.x += Math.sin(t * 71) * a; cam.position.y += Math.cos(t * 59) * a * 0.8; cam.rotation.z += Math.sin(t * 47) * shake * 0.012; cam.updateProjectionMatrix(); cam.updateMatrixWorld(true); }
  if (fu?.uFlash && flash > 0) { fu.uFlash.value += flash; lastFlash = flash; }
}
