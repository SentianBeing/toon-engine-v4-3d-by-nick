// export Nick's dorm room (static parts only - moving props are tagged and skipped) for the Blender bake
import { buildNickRoom } from '../env/yandere_p3_sets.js';
import { tagBakeNames } from '../fx/baked.js';
export default async function (studio) {
  const R = buildNickRoom(0); R.root.visible = true;
  const dyn = [R.duvet, R.lamp, R.clock, R.curtL, R.curtR, R.knob?.parent].filter(Boolean);
  R.root.traverse((o) => { if (o.isLight) o.visible = false; });
  for (const d of dyn) d.visible = false;   // moving / switchable parts stay live in the engine
  tagBakeNames(R.root, dyn);                 // bk0..N on static meshes; outlines hidden (they would self-occlude in the bake)
  R.root.updateMatrixWorld(true); return R.root;
}
