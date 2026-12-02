import * as THREE from 'three';
import P from '../episodes/yandere_p5.js';
export default async function (studio) { let f = true; for (let t = 12.0; t < 12.85; t += 1 / 24) { await P(studio, { t, frame: f ? 0 : 1, warm: 1 }); f = false; }
  const n = studio.characters.nick.root.position, out = [];
  studio.scene.traverseVisible((o) => { if (!o.isMesh || o.name === 'outline') return; const p = new THREE.Vector3(); o.getWorldPosition(p); if (Math.abs(p.x - 0) < 1.2 && Math.abs(p.z - n.z) < 1.5 && p.y < 0.5) { let k = o.parent, anc = []; while (k && anc.length < 4) { anc.push(k.name || k.type); k = k.parent; } o.geometry.computeBoundingSphere(); if (o.geometry.boundingSphere.radius < 2) out.push([anc.join('<'), o.geometry.type, +o.geometry.boundingSphere.radius.toFixed(2), p.toArray().map((v) => +v.toFixed(2)), o.material?.color?.getHexString()]); } });
  console.log('DBG ' + JSON.stringify(out.filter((x) => !/ankle|knee|hip|foot|toe/.test(x[0])))); }
