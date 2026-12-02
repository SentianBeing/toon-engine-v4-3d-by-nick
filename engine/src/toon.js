// Toon rendering core: cel materials + screen-space inverted-hull ink outlines.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';

export const INK = new THREE.Color('#1b2142');

// 3-step ramp: soft shadow, lit, tiny highlight. Values tuned to the reference's
// very gentle shading (shadow side only ~15% darker).
function makeRamp() {
  const data = new Uint8Array([60, 60, 60, 255, 255, 255, 255, 255, 255, 255, 255, 255]);
  const tex = new THREE.DataTexture(data, 3, 1, THREE.RGBAFormat);
  tex.minFilter = tex.magFilter = THREE.NearestFilter;
  tex.needsUpdate = true;
  return tex;
}
const RAMP = makeRamp();
// "dusk" look: smooth 4-step gradient shading (soft falloff into a purple-tinted shadow) instead of a hard cel step
export const LOOK = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('look')) || '';
// 'ref' = HD toon preset (thick clean navy ink, soft wrap shading, rim light, bloom). It builds on the dusk light rig.
export const REF = LOOK === 'ref';
if (LOOK === 'dusk' || REF) { RAMP.image = { data: new Uint8Array([46, 46, 46, 255, 120, 120, 120, 255, 205, 205, 205, 255, 255, 255, 255, 255]), width: 4, height: 1 }; RAMP.minFilter = RAMP.magFilter = THREE.LinearFilter; RAMP.needsUpdate = true; }
const SOFT_RAMP = (() => { const t = makeRamp(); t.image.data.set([150, 150, 150, 255, 255, 255, 255, 255, 255, 255, 255, 255]); t.needsUpdate = true; return t; })();

export function toonMat(color, opts = {}) {
  const m = new THREE.MeshToonMaterial({
    color: new THREE.Color(color),
    gradientMap: opts.soft ? SOFT_RAMP : RAMP,
    map: opts.map || null,
    side: opts.side ?? THREE.FrontSide,
    transparent: !!opts.transparent,
    alphaTest: opts.alphaTest ?? 0,
  });
  if (opts.map) m.map.colorSpace = THREE.SRGBColorSpace;
  if (REF && !opts.noRim) refShading(m);
  return m;
}
// HD toon shading: cool navy tint in the core shadow + a soft warm-white fresnel rim (the "polished" edge glow)
export function refShading(m) {
  m.onBeforeCompile = (sh) => {
    sh.fragmentShader = sh.fragmentShader.replace('#include <opaque_fragment>', `
      { vec3 Nn = normalize(normal); vec3 Vv = normalize(vViewPosition);
        float fr = pow(1.0 - clamp(dot(Nn, Vv), 0.0, 1.0), 3.0);
        float lum = dot(outgoingLight, vec3(0.299, 0.587, 0.114)), base = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114)) + 1e-3;
        float shade = clamp(1.0 - lum / base, 0.0, 1.0);
        outgoingLight = mix(outgoingLight, outgoingLight * vec3(0.78, 0.82, 1.12), shade * 0.6);
        outgoingLight += vec3(1.0, 0.93, 0.85) * fr * 0.28 * (0.4 + 0.6 * base); }
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey = () => 'refShading';
}

// ---- Outline (inverted hull, constant pixel width, slight hand-drawn wobble) ----
const outlineUniforms = {
  uResolution: { value: new THREE.Vector2(1920, 1080) },
  uWidth: { value: 3.2 },             // px at 1080p
  uColor: { value: REF ? new THREE.Color('#121735') : INK },
  uWob: { value: REF ? 0.0 : 1.0 },   // REF: clean uniform line, no marker wobble
};
export function setOutlineResolution(w, h) {
  outlineUniforms.uResolution.value.set(w, h);
  outlineUniforms.uWidth.value = (REF ? 9.5 : 3.2) * (h / 1080);   // REF: 9.5 px @1080 matches the reference's ink weight (was 7)
}

const outlineMaterialCache = new Map();
export function outlineMat(scale = 1) {
  if (outlineMaterialCache.has(scale)) return outlineMaterialCache.get(scale);
  const m = new THREE.ShaderMaterial({
    uniforms: { ...outlineUniforms, uScale: { value: scale } },
    side: THREE.BackSide,
    vertexShader: /* glsl */`
      #include <common>
      #include <skinning_pars_vertex>
      uniform vec2 uResolution; uniform float uWidth; uniform float uScale; uniform float uWob;
      void main(){
        vec3 pos = position; vec3 nrm = normal;
        #ifdef USE_INSTANCING
          pos = (instanceMatrix * vec4(position, 1.0)).xyz; nrm = mat3(instanceMatrix) * normal;
        #endif
        #ifdef USE_SKINNING
          { vec3 transformed = pos; vec3 objectNormal = nrm;   /* bendable arms (bendarm.js): hull bends with the skin */
            #include <skinbase_vertex>
            #include <skinnormal_vertex>
            #include <skinning_vertex>
            pos = transformed; nrm = objectNormal; }
        #endif
        vec4 clip = projectionMatrix * modelViewMatrix * vec4(pos,1.0);
        vec3 nView = normalize(normalMatrix * nrm);
        vec2 dir = (projectionMatrix * vec4(nView,0.0)).xy;
        float l = length(dir); dir = l > 1e-5 ? dir / l : vec2(0.0);
        // wobble: ink line varies a little in thickness like a marker stroke
        float wob = mix(1.0, 0.78 + 0.44 * (0.5 + 0.5 * sin(dot(position, vec3(23.1, 17.7, 29.3)))), uWob);
        clip.xy += dir * (uWidth * uScale * wob) * 2.0 / uResolution * max(clip.w, 0.0);  // no flip behind the camera
        clip.z += 0.00002 * clip.w;
        gl_Position = clip;
      }`,
    fragmentShader: /* glsl */`
      uniform vec3 uColor;
      void main(){ gl_FragColor = vec4(uColor,1.0); }`,
  });
  outlineMaterialCache.set(scale, m);
  return m;
}

// Builds a smooth-normal copy of a geometry for the hull (avoids cracks at hard edges)
export function hullGeometry(geo) {
  let g = geo.clone();
  g.deleteAttribute('uv'); if (g.attributes.uv1) g.deleteAttribute('uv1');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-4);
  g.computeVertexNormals();
  return g;
}

// mesh(geo, material, {outline: true|false, outlineScale})
export function toonMesh(geo, mat, opts = {}) {
  const mesh = new THREE.Mesh(geo, mat);
  mesh.castShadow = false;
  if (opts.outline !== false) {
    const hull = new THREE.Mesh(hullGeometry(geo), outlineMat(opts.outlineScale ?? 1));
    hull.name = 'outline';
    hull.renderOrder = -1;
    hull.userData.isOutline = true;
    mesh.add(hull);
  }
  return mesh;
}

// ---- Hand-drawn canvas helpers (marker-pen wobble) ----
let seed = 1337;
export function rand() { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }
export function resetSeed(s) { seed = s; }

// Draw a polyline through pts with slight jitter, round caps -> looks hand inked
export function inkPath(ctx, pts, { width = 6, color = '#2a2a33', jitter = 0.8, close = false, fill = null } = {}) {
  ctx.save();
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = color; ctx.lineWidth = width;
  ctx.beginPath();
  const J = () => (rand() - 0.5) * jitter;
  ctx.moveTo(pts[0][0] + J(), pts[0][1] + J());
  for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i][0] + J(), pts[i][1] + J());
  if (close) ctx.closePath();
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (width > 0) ctx.stroke();
  ctx.restore();
}

// Sample a parametric curve into points
export function curve(fn, n = 24) {
  const out = [];
  for (let i = 0; i <= n; i++) out.push(fn(i / n));
  return out;
}

export function canvasTex(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const ctx = c.getContext('2d');
  draw(ctx, w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.canvas = c;
  return t;
}

// Geometry detail scale (1 = hero quality). Crowd bakes temporarily lower it.
export const DETAIL = { k: 1 };
export const seg = (n, min = 6) => Math.max(min, Math.round(n * DETAIL.k));

// dusk look: turn an unlit (MeshBasic) textured set material into a lit toon material so walls/floors shade and take shadows
const _litCache = new Map();
export function litFromBasic(m) {
  if (_litCache.has(m)) return _litCache.get(m);
  const t = new THREE.MeshToonMaterial({ map: m.map, color: m.color.clone(), gradientMap: SOFT_RAMP2, transparent: m.transparent, opacity: m.opacity, side: m.side, alphaTest: m.alphaTest, depthWrite: m.depthWrite });
  _litCache.set(m, t); return t;
}
const SOFT_RAMP2 = (() => { const t = new THREE.DataTexture(new Uint8Array([120, 120, 120, 255, 190, 190, 190, 255, 255, 255, 255, 255]), 3, 1, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t; })();
