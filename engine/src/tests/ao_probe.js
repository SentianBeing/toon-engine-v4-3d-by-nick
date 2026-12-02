import { buildNickRoom } from '../env/yandere_p3_sets.js';
import { nickRoomDyn } from '../fx/baked.js';
export default async function (studio) {
  const R = buildNickRoom(0); const dyn = nickRoomDyn(R); const rows = [];
  R.root.traverse((o) => { if (!o.isMesh || o.userData.isOutline || o.name === 'outline') return; let d = false; for (let p = o; p; p = p.parent) if (dyn.includes(p)) d = true;
    const b = new (o.geometry.boundingBox?.constructor || Object)(); o.geometry.computeBoundingBox(); const s = o.geometry.boundingBox.getSize(new o.position.constructor());
    rows.push(`${o.material.type} vis=${o.visible} dyn=${d} ${s.x.toFixed(1)}x${s.y.toFixed(1)}x${s.z.toFixed(1)} col=${o.material.color?.getHexString()}`); });
  console.log('N', rows.length); rows.forEach((r) => console.log(r));
}
