// camera grammar per shot (like the reference study): zoom % (apparent size change of the subject), roll, static, whips
import * as THREE from 'three';
export default async function (studio, a) {
  const E = await import(`../episodes/${a.ep}.js`), S = E.SHOT_LIST, T = E.TOTAL; let first = true; const rows = []; let t = 0; let whipFrames = 0;
  const run = async (tt) => { await E.default(studio, { t: tt, frame: first ? 0 : 1, warm: 1 }); first = false; };
  const sample = () => { const c = studio.camera; c.updateMatrixWorld(true); const d = new THREE.Vector3(); c.getWorldDirection(d);
    // apparent scale ~ 1 / (distance to the look target * tan(fov/2)); use the point 3 m ahead as proxy when no subject
    let best = null, bs = 0; for (const ch of Object.values(studio.characters)) { if (ch.isExtra) continue; let vis = true; for (let p = ch.root; p; p = p.parent) if (p.visible === false) vis = false; if (!vis) continue;
      const H = ch.J.head.getWorldPosition(new THREE.Vector3()), n = H.clone().project(c); if (n.z > 1 || Math.abs(n.x) > 1.1 || Math.abs(n.y) > 1.1) continue; const dist = H.distanceTo(c.position), sz = 1 / (dist * Math.tan(THREE.MathUtils.degToRad(c.fov / 2))); if (sz > bs) { bs = sz; best = sz; } }
    return { sz: best ?? 1 / (3 * Math.tan(THREE.MathUtils.degToRad(c.fov / 2))), pos: c.position.clone(), dir: d, roll: c.rotation.z };
  };
  for (let i = 0; i < S.length; i++) { const s = S[i], t1 = s.t1 ?? S[i + 1]?.t0 ?? T, dur = t1 - s.t0; if (dur < 0.3) continue;
    for (let tt = Math.max(0, s.t0 - 0.5); tt < s.t0 + 0.12 * dur; tt += 1 / 12) await run(tt); const A = sample();
    for (let tt = s.t0 + 0.12 * dur; tt < s.t0 + 0.88 * dur; tt += 1 / 6) { await run(tt); if ((studio.final?.uniforms?.uWhip?.value || studio.whip || 0) > 0.05) whipFrames++; } await run(s.t0 + 0.88 * dur); const B = sample();
    const zoom = (B.sz / A.sz - 1) * 100, move = A.pos.distanceTo(B.pos), turn = THREE.MathUtils.radToDeg(A.dir.angleTo(B.dir)), roll = Math.max(Math.abs(A.roll), Math.abs(B.roll)) * 57.3;
    rows.push({ id: s.id, zoom, move, turn, roll, stat: Math.abs(zoom) < 2 && move < 0.08 && turn < 1 }); }
  const n = rows.length, med = (arr) => arr.sort((x, y) => x - y)[Math.floor(arr.length / 2)];
  const pin = rows.filter((r) => r.zoom > 2).length, pout = rows.filter((r) => r.zoom < -2).length, stat = rows.filter((r) => r.stat).length, roll = rows.filter((r) => r.roll > 1).length;
  console.log(`CAM ${a.ep}: ${n} shots | push-in ${Math.round(pin / n * 100)}% | pull-out ${Math.round(pout / n * 100)}% | static ${Math.round(stat / n * 100)}% | roll>1deg ${Math.round(roll / n * 100)}% | median |zoom| ${med(rows.map((r) => Math.abs(r.zoom))).toFixed(1)}% | whip samples ${whipFrames}`);
  console.log('CAMSTATIC ' + rows.filter((r) => r.stat).map((r) => r.id).join(' '));
}
