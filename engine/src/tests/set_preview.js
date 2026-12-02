// Set preview stills: a.set = builder key, a.cam = [pos, target, fov, roll], a.cast = [[factory, markKey | [x,z,rot], expr, opts]]
import * as THREE from 'three';
import * as WB from '../env/westbrook.js';
import * as WR from '../env/westbrook_rooms.js';
import * as WT from '../env/westbrook_town.js';
const B = { hall: WB.buildWBHallway, class: WR.buildWBClassroom, cafe: WR.buildWBCafeteria, locker: WR.buildWBLockerRoom, office: WR.buildWBOffice, campus: WR.buildWBCampus, porch: WT.buildPorch, kitchen: WT.buildKitchen, bedroom: WT.buildBedroom, thrift: WT.buildThrift, bus: WT.buildBusInterior, apt: WT.buildApartment, walk: WT.buildWalkHome };
export default async function (studio, a) {
  if (studio.bg) studio.bg.visible = false;
  const S = B[a.set](0); S.root.visible = true; studio.scene.add(S.root);
  (a.cast || []).forEach(([f, m, e, o], i) => {
    const ch = studio.add(f, { id: 'p' + i, ...(o || {}) });
    const mk = typeof m === 'string' ? S.marks[m] : { p: new THREE.Vector3(m[0], 0, m[1]), rot: m[2] || 0 };
    ch.root.position.copy(mk.p); if (m.length > 3) ch.root.position.y = m[3]; ch.root.rotation.y = mk.rot; if (e && ch.setExpression) ch.setExpression(e);
  });
  const [pos, tgt, fov = 40, roll = 0] = a.cam;
  studio.setCamera({ pos, target: tgt, fov, roll });
  for (let i = 0; i < 3; i++) { S.update(i * 0.04); studio.render(0.04); }
}
