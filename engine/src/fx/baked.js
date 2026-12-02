// BAKED AO (2026-11-30): soft contact shadows baked in Blender (tools/blender_bake_ao.py), applied to a live engine set.
//   export:  tagBakeNames(root, dynamicParts) -> node tools/export_set.mjs ... -> blender bake -> assets/baked/<set>_ao.glb
//   use:     await applyBakedAO(root, '/assets/baked/room_ao.glb', dynamicParts)   (same builder, same order -> same names)
// The set keeps its own toon materials, lights and moving props; each static mesh gets the baked geometry (+ lightmap UV)
// and an AO term multiplied into its final shading, so corners / under-furniture / contact areas darken softly.
import * as THREE from 'three';
const skip = (o, dyn) => { for (let p = o; p; p = p.parent) if (dyn.includes(p) || p.isLight) return true; return false; };
function staticMeshes(root, dyn = []) {
  const out = []; root.traverse((o) => { if (o.isMesh && !o.userData.isOutline && o.name !== 'outline' && !skip(o, dyn) && o.visible) out.push(o); }); return out;
}
export function tagBakeNames(root, dyn = []) {
  staticMeshes(root, dyn).forEach((m, i) => { m.name = 'bk' + i; });
  root.traverse((o) => { if (o.userData.isOutline || o.name === 'outline') o.visible = false; });
}
const CACHE = new Map();
async function loadGLB(url) {
  if (!CACHE.has(url)) CACHE.set(url, (async () => { const { GLTFLoader } = await import('three/addons/loaders/GLTFLoader.js'); return new GLTFLoader().loadAsync(url); })());
  return CACHE.get(url);
}
export async function applyBakedAO(root, url, dyn = [], { strength = 1, list = null } = {}) {
  let g; try { g = await loadGLB(url); } catch (e) { console.warn('baked AO missing', url); return 0; }
  const byName = new Map(); g.scene.traverse((o) => { if (o.isMesh) byName.set(o.name.replace(/_\d+$/, ''), o); });
  let atlas = null; g.scene.traverse((o) => { if (o.isMesh && !atlas) atlas = o.material.occlusionMap || o.material.aoMap || null; });
  if (!atlas) { console.warn('no AO atlas in', url); return 0; }
  atlas.flipY = false; atlas.channel = 1; atlas.colorSpace = THREE.NoColorSpace;
  let n = 0;
  (list || staticMeshes(root, dyn)).forEach((m, i) => {
    const b = byName.get('bk' + i); if (!b || !b.geometry.attributes.uv1) return;
    const geo = m.geometry.clone(); const bg = b.geometry;
    if (bg.attributes.position.count !== geo.attributes.position.count) { geo.dispose(); m.geometry = bg.clone(); }   // importer re-split verts: take baked geometry
    else { geo.setAttribute('uv1', bg.attributes.uv1); m.geometry = geo; }
    const mat = (m.material.isMaterial ? m.material : null); if (!mat) return;
    const mm = mat.clone(); const prev = mat.onBeforeCompile, key = mat.customProgramCacheKey?.() || '';
    mm.onBeforeCompile = (sh, r) => { prev?.call(mm, sh, r);
      sh.uniforms.uBakeAO = { value: atlas }; sh.uniforms.uBakeK = { value: strength }; sh.uniforms.globalThis_aoDbg = { value: globalThis.__aoDbg ? 1 : 0 };
      sh.vertexShader = sh.vertexShader.replace('#include <uv_pars_vertex>', '#include <uv_pars_vertex>\nattribute vec2 uv1; varying vec2 vBakeUv;').replace('#include <uv_vertex>', '#include <uv_vertex>\nvBakeUv = uv1;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <uv_pars_fragment>', '#include <uv_pars_fragment>\nuniform sampler2D uBakeAO; uniform float uBakeK; uniform float globalThis_aoDbg; varying vec2 vBakeUv;')
        .replace('#include <opaque_fragment>', '{ float ao = texture2D(uBakeAO, vBakeUv).r; ao = mix(1.0, pow(ao, 1.6), uBakeK); outgoingLight *= mix(vec3(0.34,0.28,0.32), vec3(1.0), ao); if (globalThis_aoDbg > 0.5) outgoingLight = vec3(ao); }\n#include <opaque_fragment>'); };
    mm.customProgramCacheKey = () => key + '|bakeAO'; m.material = mm; n++;
  });
  return n;
}

// Nick's dorm room (yandere p3/p6/p7/p8/p9): wrap the builder call -> bakeNickRoom(buildNickRoom(ROOM)); then `await bakePending()`
// once after build() in the episode's default export. The mesh list is captured at build time (same state as the export).
const PENDING = [];
export const nickRoomDyn = (R) => [R.duvet, R.lamp, R.clock, R.curtL, R.curtR, R.knob?.parent].filter(Boolean);
export function bakeNickRoom(R) {
  if (globalThis.__noao) return R;
  const dyn = nickRoomDyn(R), list = staticMeshes(R.root, dyn);
  PENDING.push(applyBakedAO(R.root, '/assets/baked/room_ao.glb', dyn, { list }).then((n) => console.log('bakedAO room', n, '/', list.length)));
  return R;
}
export async function bakePending() { while (PENDING.length) await PENDING.shift(); }
