import * as THREE from 'three';
export default async function (studio) {
  for (const type of ['mc2NoHat', 'girl', 'bradS74', 'theoS74', 'gupta', 'tanner']) {
    const ch = studio.add(type, { id: 'x_' + type }); ch.root.updateMatrixWorld(true);
    const sl = ch.J.shoulder_L.getWorldPosition(new THREE.Vector3()), sr = ch.J.shoulder_R.getWorldPosition(new THREE.Vector3());
    const lc = ch.J.chest.worldToLocal(sl.clone()), rc = ch.J.chest.worldToLocal(sr.clone());
    const fwdW = ch.J.chest.localToWorld(new THREE.Vector3(0, 0, 1)).sub(ch.J.chest.localToWorld(new THREE.Vector3()));
    console.log('AXES', type, 'shoulderL chest-local x', lc.x.toFixed(2), 'shoulderR', rc.x.toFixed(2), 'world sL.x', sl.x.toFixed(2), 'chest+z world', fwdW.toArray().map((v) => v.toFixed(2)).join(','));
    studio.scene.remove(ch.root);
  }
}
