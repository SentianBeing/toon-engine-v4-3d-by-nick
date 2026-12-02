// Casual outfit: white puff-sleeve blouse (Peter Pan collar, blue ribbon bow),
// mint A-line flared skirt, white flats, bare legs. Works on the slim female body.
import * as THREE from 'three';
import { toonMat, toonMesh, canvasTex, inkPath, resetSeed } from '../toon.js';
import { latheBody, ball } from '../parts.js';

export const CASUAL_COLORS = {
  blouse: '#f5f6f8', blouseLine: '#b9bfcc', ribbon: '#4b5fd6', ribbonDark: '#3443a8',
  skirt: '#9ddcc6', skirtDark: '#79c2aa', skirtLine: '#4f9a82', shoe: '#f4f5f7', shoeSole: '#c9ced8',
};

const smooth = (a, b, x) => { const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function buildCasualOutfit(J, p, colors = {}) {
  const C = { ...CASUAL_COLORS, ...colors };
  const T = p.torsoLen;

  // ---- blouse body: front pleat tucks + centre placket ----
  const blouseTex = canvasTex(1024, 1024, (ctx, w, h) => {
    resetSeed(31);
    ctx.fillStyle = C.blouse; ctx.fillRect(0, 0, w, h);
    const cx = w * 0.5;
    inkPath(ctx, [[cx, h * 0.12], [cx + 3, h]], { width: 3, color: C.blouseLine, jitter: 1.5 });             // placket
    for (const dx of [-70, -40, 40, 70]) inkPath(ctx, [[cx + dx, h * 0.22], [cx + dx * 1.15, h * 0.97]], { width: 2.5, color: C.blouseLine, jitter: 1.5 }); // tucks
    for (const dx of [-250, 250]) inkPath(ctx, [[cx + dx, h * 0.2], [cx + dx, h]], { width: 2.5, color: C.blouseLine }); // side seams
  });
  const torso = latheBody([
    [0.0, 0.0], [0.24, 0.0], [0.25, 0.15], [0.26, 0.45], [0.275, 0.72], [0.27, 0.86], [0.225, 0.95], [0.1, 1.0], [0.0, 1.0],
  ].map(([r, y]) => [r, y * T]), toonMat('#ffffff', { map: blouseTex }), { zScale: 0.72 });
  torso.position.y = -T * 0.5;
  J.chest.add(torso);

  // ---- Peter Pan collar: two rounded flat flaps meeting at the front ----
  for (const s of [-1, 1]) {
    const flap = toonMesh(new THREE.SphereGeometry(1, 32, 16), toonMat(C.blouse), { outlineScale: 0.8 });
    flap.scale.set(0.15, 0.03, 0.115);
    flap.position.set(s * 0.1, T * 0.44, 0.15);
    flap.rotation.set(0.75, s * -0.45, s * -0.12);
    J.chest.add(flap);
  }
  // collar band around the back of the neck
  const band = toonMesh(new THREE.TorusGeometry(0.105, 0.028, 10, 32, Math.PI * 1.25), toonMat(C.blouse), { outlineScale: 0.8 });
  band.rotation.set(Math.PI / 2, 0, Math.PI * 0.875 + Math.PI);
  band.position.set(0, T * 0.49, 0.0);
  J.chest.add(band);

  // ---- blue ribbon bow with two long tails ----
  const bow = new THREE.Group();
  const rib = toonMat(C.ribbon), ribD = toonMat(C.ribbonDark);
  const knot = toonMesh(new THREE.SphereGeometry(0.03, 16, 12), ribD, { outlineScale: 0.7 }); bow.add(knot);
  for (const s of [-1, 1]) {
    const loop = toonMesh(new THREE.SphereGeometry(1, 20, 12), rib, { outlineScale: 0.7 });
    loop.scale.set(0.06, 0.035, 0.018); loop.position.set(s * 0.06, 0.008, -0.005); loop.rotation.z = s * -0.25;
    bow.add(loop);
    const tail = toonMesh(new THREE.BoxGeometry(0.05, 0.3, 0.012).translate(0, -0.15, 0), rib, { outlineScale: 0.7 });
    tail.position.set(s * 0.012, -0.01, 0.0); tail.rotation.z = s * 0.16; tail.rotation.x = -0.12;
    bow.add(tail);
  }
  bow.position.set(0, T * 0.4, 0.225);
  bow.rotation.x = -0.15;
  bow.scale.setScalar(1.45);
  J.chest.add(bow);

  // ---- puff sleeves with cuff bands (follow the upper arm) ----
  for (const s of ['L', 'R']) {
    const puff = toonMesh(new THREE.SphereGeometry(1, 28, 18), toonMat(C.blouse));
    puff.scale.set(0.15, 0.17, 0.14); puff.position.y = -0.1;
    J['shoulder_' + s].add(puff);
    const cuff = toonMesh(new THREE.TorusGeometry(0.088, 0.02, 10, 28), toonMat(C.blouse), { outlineScale: 0.8 });
    cuff.rotation.x = Math.PI / 2; cuff.position.y = -0.245; cuff.scale.setScalar(1.12);
    J['shoulder_' + s].add(cuff);
  }

  // ---- mint A-line flared skirt with soft folds ----
  const skirtTex = canvasTex(1024, 512, (ctx, w, h) => {
    resetSeed(41);
    ctx.fillStyle = C.skirt; ctx.fillRect(0, 0, w, h);
    // fold lines start under the waistband and fan out to the hem
    for (let i = 0; i < 10; i++) {
      const x = (i + 0.5) / 10 * w;
      inkPath(ctx, [[x, h * 0.22 + (i % 2) * 30], [x + ((i % 3) - 1) * 8, h]], { width: 3, color: C.skirtLine, jitter: 2 });
    }
    ctx.fillStyle = C.skirtDark; ctx.fillRect(0, 0, w, h * 0.05);   // waist seam shadow
  });
  const folds = 9;
  const skirt = latheBody(
    [[0.0, -0.82], [0.62, -0.82], [0.61, -0.79], [0.42, -0.4], [0.29, -0.1], [0.25, 0.0], [0.245, 0.05], [0.0, 0.05]],
    toonMat('#ffffff', { map: skirtTex }),
    { zScale: 0.82, rows: 48, segments: 96, displace: (a, y) => 1 + 0.07 * Math.sin(a * folds) * smooth(-0.1, -0.75, y) },
  );
  skirt.position.y = p.pelvisH;
  J.hips.add(skirt);
  return { skirt };
}

// White flats: low shoe, slightly pointed, no laces
export function flatShoe(colors = {}) {
  const C = { ...CASUAL_COLORS, ...colors };
  const g = new THREE.Group();
  const upper = toonMesh(new THREE.SphereGeometry(0.5, 32, 18), toonMat(C.shoe));
  const pz = upper.geometry.attributes.position;
  for (let i = 0; i < pz.count; i++) if (pz.getY(i) < -0.1) pz.setY(i, -0.1 - (pz.getY(i) + 0.1) * 0.15);
  upper.geometry.computeVertexNormals();
  upper.scale.set(0.135, 0.1, 0.31); upper.position.set(0, 0.04, 0.05);
  g.add(upper);
  const sole = toonMesh(new THREE.BoxGeometry(0.13, 0.018, 0.3), toonMat(C.shoeSole), { outlineScale: 0.6 });
  sole.position.set(0, 0.012, 0.05);
  g.add(sole);
  // opening of the flat (skin shows): small dark-ish oval line drawn as a ring
  const rim = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.007, 6, 24), new THREE.MeshBasicMaterial({ color: '#9aa2b2' }));
  rim.rotation.x = Math.PI / 2; rim.scale.set(1, 1.5, 1); rim.position.set(0, 0.085, 0.0);
  g.add(rim);
  return g;
}
