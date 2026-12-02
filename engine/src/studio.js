// Studio: renderer, lights, backgrounds, post FX, and a scriptable shot API.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { setOutlineResolution, canvasTex, litFromBasic } from './toon.js';
import { createNerd } from './characters/nerd.js';
import { createCheerleader } from './characters/cheerleader.js';
import { createBestie } from './characters/bestie.js';
import { createBlonde } from './characters/blonde.js';
import { createPerson, CAST } from './characters/person.js';
import { createTheo } from './characters/theo.js';
import { buildJockHair } from './characters/jockhair.js';
import { bangShadowOutline } from './characters/animehair.js';
import { POSES } from './rig.js';
import { DOF } from './fx/dof.js';
import { InkEdges } from './fx/inkedges.js';
import { Collisions } from './fx/collide.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { attachEnv } from './outfits/real.js';
import { addMotes } from './fx/motes.js';

export const FACTORY = {
  nerd: createNerd,
  cheerleader: createCheerleader,
  bestie: createBestie,
  blonde: createBlonde,
  bestie_bride: (o = {}) => createBestie({ ...o, outfit: 'wedding' }),
  cheerleader_bride: (o = {}) => createCheerleader({ ...o, outfit: 'wedding', pompoms: false }),
  cheerleader_casual: (o = {}) => createCheerleader({ ...o, outfit: 'casual', pompoms: false }),
};
for (const k in CAST) FACTORY[k] = (o = {}) => createPerson({ ...CAST[k], ...o });
// "Bully" episode: MC taller ("Pencil"), Jackie = the blonde rig ~0.92x MC, Brody = red-haired variant
FACTORY.mcTall = (o = {}) => createNerd({ ...o, p: { thigh: 0.78, shin: 0.76, ...(o.p || {}) } });
// MC redesign (2026-11-26): brown spiky anime hair + taller build (long legs, longer torso and arms)
const MC2_P = { thigh: 0.9, shin: 0.88, torsoLen: 1.06, upperArm: 0.56, foreArm: 0.52 };
FACTORY.mc2 = (o = {}) => createNerd({ hair: 'anime', ...o, p: { ...MC2_P, ...(o.p || {}) } });
FACTORY.theoS74 = (o = {}) => createTheo(o);
// swap the plain cap hair for the textured blonde jock cut (+ a short drawn shadow under the quiff)
function bradHair(ch, o = {}) {
  const old = ch.root.getObjectByName('hair'); const head = old.parent; head.remove(old);
  buildJockHair(head, ch.p.headR, o.hairColors || {});
  return ch;
}
// Brad (style v2): broad jock but not inflated - wide chest/shoulders, normal-thick arms; black leather + shades over a heather tee
FACTORY.bradS74 = (o = {}) => bradHair(createPerson({ ...CAST.jake, id: o.id || 'brad', outfit: 'teeCrew', over: 'leather', sunglasses: true, hair: 'quiff', jeans: true,
  buildOverride: { T: 1.14, r: 0.48, th: 0.9, sh: 0.98, ua: 0.6, fa: 0.54, armR: 0.135, legR: 0.15, headR: 0.5 }, ...o,
  colors: { hair: '#f2d888', top: '#b9bdc6', graphic: '', pants: '#2b2f3a', shoe: '#1a1a1e', ...(o.colors || {}) } }), o);   // spiky black hair + green beanie + shiny blue jacket
FACTORY.mc2NoHat = (o = {}) => createNerd({ hair: 'anime', beanie: false, ...o, p: { ...MC2_P, ...(o.p || {}) } });
// generic anime girl on the person rig; pick a girlhair.js style with o.hair (longStraight | twinTails | ponytail | bob | wavyLong | sideBun | hime)
FACTORY.girl = (o = {}) => createPerson({ id: o.id || 'girl', build: 'female', hair: 'softBangs', outfit: 'teeSkirt', shoe: 'sneaker', skirtLen: 0.6, fringeLift: 16, ...o,
  colors: { hair: '#2e2b4e', top: '#e86aa0', accent: '#ffffff', pants: '#2b3350', skirt: '#2b3350', shoe: '#ffffff', ribbon: '#ff4f8a', print: '', ...(o.colors || {}) },
  face: { anim: o.animFace !== false, eyeType: 'anime', lashes: true, eyeR: 0.092, eyeX: 0.33, eyeY: -0.12, browY: 0.08, mouthY: -0.45, blushDefault: 0, /* spacing measured from the reference neutral face */ irisDark: '#2a1d4a', irisLight: '#8a6ad8', ...(o.face || {}) } });
FACTORY.mcTee = (o = {}) => createNerd({ ...o, colors: { hoodie: '#e9e9ee', hoodieDark: '#c9c9d2', hoodieLine: '#8a8a96', string: '#e9e9ee', aglet: '#e9e9ee', ...(o.colors || {}) }, p: { thigh: 0.78, shin: 0.76 } });   // hoodie off
FACTORY.jackie = (o = {}) => { const ch = createBlonde({ outfit: 'duck', ...o, p: { thigh: 0.74, shin: 0.72, ...(o.p || {}) } }); ch.name = 'jackie'; return ch; };
// Nina = the bestie rig (blonde high ponytail) in a film-club outfit: mustard tee, dark denim, paint-splattered sneakers
FACTORY.nina = (o = {}) => {
  const ch = createBestie({ ...o, outfitColors: { tee: '#f2b33d', teeDark: '#d8952a', teeLine: '#9a6418', print: '#ffffff', denim: '#3a5a9a', denimDark: '#2a467e', denimLine: '#c9d6f2', sock: '#f6f6f3', sockStripe: '#e2493c', shoe: '#f4f5f7', shoeAccent: '#7b5cc4', ...(o.outfitColors || {}) } });
  ch.name = 'nina'; ch.spec = { id: 'nina', name: 'Nina Alvarez', role: 'film club' };
  // paint splats on her sneakers
  const cols = ['#e2493c', '#3f7fd6', '#43a85a', '#f2c94c', '#e86aa0'];
  for (const s of ['L', 'R']) for (let i = 0; i < 6; i++) { const d = new THREE.Mesh(new THREE.SphereGeometry(0.028, 8, 6), new THREE.MeshBasicMaterial({ color: cols[(i + (s === 'L' ? 0 : 2)) % 5] })); d.scale.y = 0.4; d.position.set((Math.sin(i * 2.1) * 0.06), 0.05 + (i % 3) * 0.035, 0.08 + Math.cos(i * 1.7) * 0.12); ch.J['ankle_' + s].add(d); }
  return ch;
};

const FinalShader = {
  uniforms: { tDiffuse: { value: null }, uRes: { value: new THREE.Vector2(1920, 1080) }, uCA: { value: 1.6 }, uVig: { value: 0.35 }, uGrain: { value: 0.025 }, uTime: { value: 0 },
    uSat: { value: 1 }, uGrade: { value: 0 }, uTint: { value: new THREE.Color(1, 1, 1) }, uExposure: { value: 1 }, uFrost: { value: 0 }, uFade: { value: 0 }, uRewind: { value: 0 }, uFlash: { value: 0 }, uWhip: { value: 0 }, uGlitch: { value: 0 }, uLid: { value: 0 } },
  vertexShader: `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);} `,
  fragmentShader: /* glsl */`
    uniform sampler2D tDiffuse; uniform vec2 uRes; uniform float uCA, uVig, uGrain, uTime, uSat, uExposure, uFrost, uFade, uRewind, uFlash, uGrade, uWhip, uGlitch, uLid; uniform vec3 uTint; varying vec2 vUv;
    float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime) * 43758.5453); }
    float n1(float x){ return fract(sin(x * 91.7 + floor(uTime * 24.0) * 7.3) * 43758.5); }
    void main(){
      vec2 uv = vUv;
      // VHS rewind: horizontal tearing bands + jitter
      if (uRewind > 0.0) {
        float band = step(0.82, n1(floor(uv.y * 40.0)));
        uv.x += (n1(floor(uv.y * 160.0)) - 0.5) * 0.012 * uRewind + band * 0.03 * uRewind;
        uv.y = fract(uv.y + uRewind * 0.004 * sin(uTime * 40.0));
      }
      // digital glitch (2026-11-28, yandere teleport): torn row blocks shoved sideways, row jitter, pixelated cells
      float gRow = floor(uv.y * 26.0), gT = floor(uTime * 24.0);
      if (uGlitch > 0.0) {
        float r = n1(gRow * 1.7 + 0.37);
        float blk = step(1.0 - 0.45 * uGlitch, r);
        uv.x += (n1(gRow + 3.1) - 0.5) * 0.22 * uGlitch * blk;
        uv.x += (n1(floor(uv.y * 240.0) + 9.0) - 0.5) * 0.012 * uGlitch;
        vec2 cell = floor(uv * vec2(16.0, 9.0));
        float pix = step(1.0 - 0.14 * uGlitch, fract(sin(dot(cell, vec2(5.1, 9.7)) + gT * 1.37) * 4375.85));
        uv = mix(uv, (floor(uv * vec2(64.0, 36.0)) + 0.5) / vec2(64.0, 36.0), pix);
      }
      vec2 c = uv - 0.5;
      float ca = uCA * (1.0 + uRewind * 4.0);
      vec2 off = c * length(c) * 2.0 * ca / uRes * (uRes.y / 1080.0) * 2.0 + vec2(ca, 0.0) / uRes * 0.6;
      vec4 col = texture2D(tDiffuse, uv);
      // whip pan: heavy horizontal motion blur (uWhip = blur length as a fraction of the screen width, signed = direction)
      if (abs(uWhip) > 0.001) { vec4 acc = vec4(0.0); for (int i = 0; i < 24; i++) { float k = (float(i) / 23.0 - 0.5) * uWhip; acc += texture2D(tDiffuse, vec2(uv.x + k, uv.y)); } col = acc / 24.0; }
      if (abs(uWhip) <= 0.001) { col.r = texture2D(tDiffuse, uv + off).r; col.b = texture2D(tDiffuse, uv - off).b; }
      if (uGlitch > 0.0) {   // hard RGB split + inverted slivers + cyan/magenta cast + scanlines
        float sp = 0.018 * uGlitch * (0.5 + n1(gRow + 5.0));
        col.r = texture2D(tDiffuse, uv + vec2(sp, 0.0)).r; col.b = texture2D(tDiffuse, uv - vec2(sp, 0.002 * uGlitch)).b;
        float inv = step(1.0 - 0.06 * uGlitch, n1(gRow * 3.3 + 11.0));
        col.rgb = mix(col.rgb, 1.0 - col.rgb, inv);
        col.rgb = mix(col.rgb, col.rgb * mix(vec3(1.25, 0.7, 1.3), vec3(0.6, 1.2, 1.3), step(0.5, n1(gRow + 21.0))), 0.35 * uGlitch * step(0.6, n1(gRow + 13.0)));
        col.rgb *= 1.0 - 0.18 * uGlitch * step(0.5, fract(uv.y * uRes.y * 0.25));
      }
      col.rgb *= uExposure * uTint;
      float l = dot(col.rgb, vec3(0.299, 0.587, 0.114));
      col.rgb = mix(vec3(l), col.rgb, uSat);
      // grade: softer contrast, warm peach highlights, lifted violet shadows
      if (uGrade > 0.0) {
        vec3 gc = col.rgb; float L = dot(gc, vec3(0.299, 0.587, 0.114));
        gc *= vec3(0.96, 0.89, 0.97);                                         // light mauve wash
        gc = mix(gc, gc * vec3(1.12, 1.0, 0.88), smoothstep(0.5, 1.0, L) * 0.6); // warm the highlights
        gc = gc / (1.0 + gc * 0.25) * 1.18;                                   // soft shoulder: whites never clip
        gc = mix(vec3(dot(gc, vec3(0.299, 0.587, 0.114))), gc, 0.95);
        col.rgb = mix(col.rgb, gc, uGrade);
      }
      // frost: icy blue creeping in from the edges
      float edge = smoothstep(0.25, 0.85, length(c * vec2(1.0, 0.8)));
      float crystals = step(0.6, h(floor(uv * uRes / 3.0) * 0.37)) * edge;
      col.rgb = mix(col.rgb, vec3(0.78, 0.9, 1.0), uFrost * (edge * 0.7 + crystals * 0.25));
      col.rgb = mix(col.rgb, col.rgb * vec3(0.85, 0.95, 1.12), uFrost * 0.6);
      float v = smoothstep(0.85, 0.25, length(c * vec2(1.0, 0.85)));
      col.rgb *= mix(1.0 - uVig, 1.0, v);
      if (uRewind > 0.0) col.rgb += (step(0.97, h(vec2(uv.y * 300.0, uTime))) * 0.25 + sin(uv.y * uRes.y * 1.5) * 0.03) * uRewind;
      col.rgb += (h(uv * uRes) - 0.5) * uGrain;
      col.rgb += uFlash;
      if (uLid > 0.001) {   // POV eyelids: curved upper/lower lids closing over the frame, soft dark edge, a little red skin glow when shut
        float cx = vUv.x - 0.5, lid = clamp(uLid, 0.0, 1.0);
        float topE = 1.0 - lid * 0.56 - cx * cx * 0.9 * lid, botE = lid * 0.5 + cx * cx * 0.7 * lid;   // almond opening: widest in the middle
        float m = smoothstep(topE - 0.05, topE + 0.03, vUv.y) + 1.0 - smoothstep(botE - 0.03, botE + 0.05, vUv.y);
        col.rgb = mix(col.rgb, vec3(0.05, 0.01, 0.02), clamp(m, 0.0, 1.0));
        col.rgb *= 1.0 - 0.35 * smoothstep(0.6, 1.0, lid) * (1.0 - clamp(m, 0.0, 1.0));
      }
      col.rgb *= 1.0 - uFade;
      gl_FragColor = col;
    }`,
};

export class Studio {
  constructor(container, { width, height, interactive = true } = {}) {
    this.w = width || container.clientWidth; this.h = height || container.clientHeight;
    const r = this.renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
    r.setPixelRatio(1); r.setSize(this.w, this.h);
    r.outputColorSpace = THREE.SRGBColorSpace;
    container.appendChild(r.domElement);
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(30, this.w / this.h, 0.05, 200);
    this.camera.position.set(0, 2.2, 9); this.roll = 0;
    // lighting: strong ambient + one soft key = very gentle cel shading like the reference
    this.ambient = new THREE.AmbientLight('#ffffff', 2.55); this.scene.add(this.ambient);
    const key = new THREE.DirectionalLight('#ffffff', 0.7); key.position.set(-3, 6, 5); this.scene.add(key);
    if (['dusk', 'ref'].includes(new URLSearchParams(location.search).get('look'))) {
      // dusk rig: low lavender ambient + warm-sky / violet-ground hemisphere fill, a warm key that casts soft shadows
      // (kept 3/4 front-left of whatever the camera looks at, so faces always get a lit side and a shaded side), pink rim from behind
      this.ambient.color.set('#cdb6ea'); this.ambient.intensity = 0.5;
      this.hemi = new THREE.HemisphereLight('#ffe0c0', '#5e3f96', 0.8); this.scene.add(this.hemi);
      key.color.set('#ffd0a2'); key.intensity = 2.1;
      key.castShadow = true; key.shadow.mapSize.set(2048, 2048); const sc = key.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.near = 0.5; sc.far = 60;
      key.shadow.bias = -0.0005; key.shadow.normalBias = 0.035; key.shadow.radius = 5; this.scene.add(key.target);
      this.rim = new THREE.DirectionalLight('#ff9fd0', 0.55); this.scene.add(this.rim); this.scene.add(this.rim.target);
      r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFSoftShadowMap;
      if (new URLSearchParams(location.search).get('dbg')) { this.ambient.intensity = 0; this.hemi.intensity = 0; this.rim.intensity = 0; key.intensity = 2.5; }
      if (new URLSearchParams(location.search).get('look') === 'ref') {   // REF: faces stay bright white; warmth lives in the sets, shadows lean blue-violet
        key.color.set('#fff0e2'); key.intensity = 2.0; this.ambient.color.set('#dcd8f4'); this.ambient.intensity = 0.62; this.hemi.color.set('#fff1e2'); this.hemi.groundColor.set('#6a5aa8');
      }
      this.dusk = { key, f: new THREE.Vector3(), rt: new THREE.Vector3(), tg: new THREE.Vector3(), up: new THREE.Vector3(0, 1, 0) };
    }
    this.characters = {};
    this.collisions = new Collisions(this); this.collisions.on = false;   // hitboxes OFF for every render (user 2026-12-01: they bend arms / wiggle hands)
    this.composer = new EffectComposer(r, new THREE.WebGLRenderTarget(this.w, this.h, { samples: 4, type: THREE.HalfFloatType }));
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    if (new URLSearchParams(location.search).get('look') === 'ref' && new URLSearchParams(location.search).get('ink') !== '0') {   // interior ink contours (ref linework); ?ink=0 turns off
      this.ink = new InkEdges(r, this.scene, this.camera, this.w, this.h); this.composer.addPass(this.ink.pass);
    }
    // depth of field is off: the user prefers the crisp look (blur read as "low quality")
    // DOF is OPT-IN PER SHOT (2026-11-28): off (crisp) unless a scene sets studio.dofAmt > 0 - used for reference-style
    // over-the-shoulder shots (soft foreground shoulder, sharp speaker). The user disliked blanket blur, so never default it on.
    this.dof = null; this.dofAmt = 0;
    if (new URLSearchParams(location.search).get('look') === 'ref') { this.dof = new DOF(r, this.scene, this.camera, this.w, this.h); this.dof.pass.enabled = false; this.dof.pass.uniforms.uMaxR.value = 16 * this.h / 1080; this.composer.addPass(this.dof.pass); }
    if (new URLSearchParams(location.search).get('look') === 'ref') {   // HD glow on highlights (rims, shine, lamps)
      this.bloom = new UnrealBloomPass(new THREE.Vector2(this.w, this.h), 0.26, 0.45, 0.97); this.composer.addPass(this.bloom);   // threshold .97: only real highlights glow; whites/skin no longer bleed over the ink lines (was .32/.55/.82)
    }
    this.final = new ShaderPass(FinalShader); this.final.uniforms.uRes.value.set(this.w, this.h);
    this.composer.addPass(this.final);
    if (this.bloom) {   // REF preset: clean HD image, no fringe/grain, whites stay white, slightly richer colour
      const u = this.final.uniforms; u.uCA.value = 0; u.uGrain.value = 0; u.uVig.value = 0.2; u.uSat.value = 1.18; u.uExposure.value = 1.06; u.uTint.value.setRGB(1.035, 1.0, 0.95); this.satBase = 1.18;   /* 2026-11-29: warmer, richer grade (reference) */
      this.refLook = true;
      if (new URLSearchParams(location.search).get('motes') !== '0') this.motes = addMotes(this.scene, { count: 3200, box: 8, color: '#fff6ea', size: 15, opacity: 1.0, day: true });   // floating dust motes, ALWAYS on, reference-SUBTLE: tiny faint warm-white specks you notice only if you look (user 2026-11-29); ?motes=0 off
    }
    this.composer.addPass(new OutputPass());
    setOutlineResolution(this.w, this.h);
    if (interactive) { this.controls = new OrbitControls(this.camera, r.domElement); this.controls.target.set(0, 1.7, 0); this.controls.update(); }
    this.clock = new THREE.Clock();
    this.setBackground('studio');
  }

  setBackground(kind) {
    if (this.bg) this.scene.remove(this.bg);
    this.bg = new THREE.Group(); this.scene.add(this.bg);
    if (kind === 'studio') {
      this.scene.background = canvasTex(64, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#dfe5ee'); g.addColorStop(1, '#b9c4d3');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshBasicMaterial({ color: '#c9d1dc' }));
      floor.rotation.x = -Math.PI / 2; this.bg.add(floor);
    } else if (kind === 'warm') {   // warm studio backdrop for character stills: cream-peach to dusty mauve
      this.scene.background = canvasTex(64, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#fbe3c8'); g.addColorStop(0.6, '#efc3b0'); g.addColorStop(1, '#c99aa8');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
      });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 64), new THREE.MeshBasicMaterial({ color: '#d9a9a4' }));
      floor.rotation.x = -Math.PI / 2; this.bg.add(floor);
    } else if (kind === 'night') {
      this.scene.background = canvasTex(512, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0c1634'); g.addColorStop(1, '#1d2f5c');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 160; i++) { ctx.fillStyle = `rgba(255,255,255,${0.4 + Math.random() * 0.6})`; ctx.fillRect(Math.random() * w, Math.random() * h * 0.8, 1.5, 1.5); }
      });
      const turfTex = canvasTex(1024, 1024, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, '#9fd6a4'); g.addColorStop(0.35, '#58a965'); g.addColorStop(1, '#255d33');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 7;
        for (const x of [0.2, 0.62]) { ctx.beginPath(); ctx.moveTo(w * x, 0); ctx.lineTo(w * x, h); ctx.stroke(); }
      });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshBasicMaterial({ map: turfTex }));
      floor.rotation.x = -Math.PI / 2; this.bg.add(floor);
    }
    else if (kind === 'storm') {
      // dark, wet night: blue-grey sky, soaked ground with puddles, falling rain, lightning
      this.scene.background = canvasTex(256, 512, (ctx, w, h) => {
        const g = ctx.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#0d121c'); g.addColorStop(0.6, '#232c3d'); g.addColorStop(1, '#313b4e');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 9; i++) { ctx.fillStyle = 'rgba(60,70,90,0.35)'; ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h * 0.4, 60 + Math.random() * 60, 20 + Math.random() * 15, 0, 0, 7); ctx.fill(); }
      });
      const ground = canvasTex(1024, 1024, (ctx, w, h) => {
        const g = ctx.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2);
        g.addColorStop(0, '#4a5246'); g.addColorStop(0.5, '#343b33'); g.addColorStop(1, '#1b201c');
        ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
        for (let i = 0; i < 14; i++) { ctx.fillStyle = 'rgba(120,140,170,0.35)'; ctx.beginPath(); ctx.ellipse(Math.random() * w, Math.random() * h, 20 + Math.random() * 50, 8 + Math.random() * 20, Math.random() * 3, 0, 7); ctx.fill(); }
        for (let i = 0; i < 500; i++) { ctx.strokeStyle = Math.random() < 0.5 ? 'rgba(70,110,60,0.8)' : 'rgba(50,80,45,0.8)'; ctx.lineWidth = 2; const x = Math.random() * w, y = Math.random() * h; ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + (Math.random() - 0.5) * 6, y - 8 - Math.random() * 8); ctx.stroke(); }
      });
      const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 64), new THREE.MeshBasicMaterial({ map: ground }));
      floor.rotation.x = -Math.PI / 2; this.bg.add(floor);
      const N = 1400, pos = new Float32Array(N * 6);
      for (let i = 0; i < N; i++) { const x = (Math.random() - 0.5) * 14, y = Math.random() * 7, z = (Math.random() - 0.5) * 10; pos.set([x, y, z, x - 0.04, y + 0.28, z], i * 6); }
      const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      this.rain = new THREE.LineSegments(rg, new THREE.LineBasicMaterial({ color: '#b9c8e6', transparent: true, opacity: 0.55 }));
      this.rain.frustumCulled = false; this.bg.add(this.rain);
    }
    if (kind !== 'storm') this.rain = null;
    if (!this.dusk) { this.ambient.color.set(kind === 'storm' ? '#c3cde6' : '#ffffff'); this.ambient.intensity = kind === 'storm' ? 1.9 : 2.55; }
    this.flash = 0; this.stormT = 1.0;
    // blob shadows under characters
    this.shadowMat = new THREE.MeshBasicMaterial({ map: canvasTex(128, 128, (ctx, w, h) => {
      const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(10,20,40,0.35)'); g.addColorStop(1, 'rgba(10,20,40,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }), transparent: true, depthWrite: false });
  }

  add(name, opts = {}) {
    // PROPORTION PREVIEW (2026-11-30, globalThis.__propTweak): reference-matched cast - legs +6%, head (+hair) -6%
    // APPROVED 2026-11-30: head -10% / legs +10% is the DEFAULT for the cast (set globalThis.__propTweak = 0 to get the old proportions)
    if (globalThis.__propTweak === undefined || globalThis.__propTweak === true) globalThis.__propTweak = 0.1;
    const PT = globalThis.__propTweak > 0 && ['mc2', 'mc2NoHat', 'girl', 'theoS74'].includes(name);
    const PK = globalThis.__propTweak;   // 0.1 = head -10% / legs +10%
    if (PT && name.startsWith('mc2')) opts = { ...opts, p: { thigh: 0.9 * (1 + PK), shin: 0.88 * (1 + PK), ...(opts.p || {}) } };
    if (PT && name === 'girl') opts = { ...opts, buildOverride: { th: 0.82 * (1 + PK), sh: 0.8 * (1 + PK), ...(opts.buildOverride || {}) } };
    if (!FACTORY[name]) throw new Error(`studio.add: unknown character '${name}'. Known: ${Object.keys(FACTORY).join(', ')}`);
    const ch = FACTORY[name](opts);
    if (PT) { const k = 1 - PK; for (const c of ch.J.head.children) { c.scale.multiplyScalar(k); c.position.multiplyScalar(k); } ch.p.headR *= k; }
    ch.root.position.x = opts.x || 0; ch.root.rotation.y = opts.rotY || 0;
    this.scene.add(ch.root);
    if (!this._realEnv) { const pm = new THREE.PMREMGenerator(this.renderer); this._realEnv = pm.fromScene(new RoomEnvironment(), 0.03).texture; pm.dispose(); }
    attachEnv(ch.root, this._realEnv);   // photo-real garments / sunglasses reflect a soft room
    const blob = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 0.8), this.shadowMat);
    blob.rotation.x = -Math.PI / 2; blob.position.y = 0.005; ch.root.add(blob);
    this.characters[opts.id || name] = ch;
    return ch;
  }
  // Swap a character's outfit at runtime (rebuilds it in place, keeps placement/anim/expression).
  // e.g. studio.setOutfit('bestie', 'wedding')  |  studio.setOutfit('bestie', 'tee')
  setOutfit(id, outfit) {
    const old = this.characters[id]; if (!old) return null;
    const base = old.name.startsWith('bestie') ? 'bestie' : old.name.startsWith('cheerleader') ? 'cheerleader' : old.name;
    const ch = FACTORY[base]({ outfit });
    ch.root.position.copy(old.root.position); ch.root.rotation.copy(old.root.rotation);
    ch.setExpression(old.expression); ch.anim = old.anim; ch.time = old.time; ch.basePose = old.basePose;
    const blob = old.root.children.find(c => c.material === this.shadowMat); if (blob) ch.root.add(blob);
    this.scene.remove(old.root); this.scene.add(ch.root); this.characters[id] = ch;
    return ch;
  }
  clear() { for (const k in this.characters) { this.scene.remove(this.characters[k].root); this.scene.remove(this.characters[k].skeleton); } this.characters = {}; }

  setCamera({ pos, target, fov, roll = 0 }) {
    if (fov) { this.camera.fov = fov; this.camera.updateProjectionMatrix(); }
    this.camera.position.set(...pos);
    this.camera.up.set(0, 1, 0);
    this.camera.lookAt(new THREE.Vector3(...target));
    if (this.controls) { this.controls.target.set(...target); }
    this.roll = roll;
    if (this.dof) this.dof.focus = Math.max(0.5, this.camera.position.distanceTo(new THREE.Vector3(...target)));
    this.camera.rotateZ(THREE.MathUtils.degToRad(roll));
  }

  // dusk: lights follow the shot; every mesh casts/receives; unlit set textures become lit toon materials
  duskUpdate() {
    const D = this.dusk, cam = this.camera; cam.getWorldDirection(D.f); D.rt.crossVectors(D.f, D.up).normalize();
    D.tg.copy(cam.position).addScaledVector(D.f, 7); D.tg.y = Math.max(1.5, D.tg.y * 0.5);
    D.key.target.position.copy(D.tg); if (this.sunDir) { D.key.position.copy(D.tg).addScaledVector(this.sunDir, 45); const sc = D.key.shadow.camera; if (sc.right !== 30) { sc.left = -30; sc.right = 30; sc.top = 30; sc.bottom = -30; sc.far = 110; sc.updateProjectionMatrix(); D.key.shadow.mapSize.set(4096, 4096); D.key.shadow.map?.dispose(); D.key.shadow.map = null; } } else if (D.key.shadow.camera.right !== 12) { const sc = D.key.shadow.camera; sc.left = -12; sc.right = 12; sc.top = 12; sc.bottom = -12; sc.far = 60; sc.updateProjectionMatrix(); }
    if (!this.sunDir) D.key.position.copy(D.tg).addScaledVector(D.rt, -7).addScaledVector(D.f, -6).add(new THREE.Vector3(0, 10, 0));   // no sunDir: camera-relative key (interiors)
    this.rim.target.position.copy(D.tg); this.rim.position.copy(D.tg).addScaledVector(D.rt, 5).addScaledVector(D.f, 9).add(new THREE.Vector3(0, 5, 0));
    this.scene.traverseVisible((o) => {
      if (!o.isMesh && !o.isInstancedMesh) return;
      const m = o.material; if (!m || Array.isArray(m) && !m.length) return;
      const one = Array.isArray(m) ? m[0] : m;
      const outline = one.isShaderMaterial || one.side === THREE.BackSide;
      if (outline) { o.castShadow = o.receiveShadow = false; return; }
      if (!o.userData.duskDone) {
        o.userData.duskDone = true;
        const conv = (mm) => (mm.isMeshBasicMaterial && mm.map && o.name !== 'faceShell' && !mm.transparent && !o.userData.keepBasic ? litFromBasic(mm) : mm);
        o.material = Array.isArray(m) ? m.map(conv) : conv(m);
      }
      const solid = !one.transparent && o.name !== 'faceShell';
      if (o.userData.duskR === undefined) { const g = o.geometry; if (!g.boundingSphere) g.computeBoundingSphere(); const sc = new THREE.Vector3(); o.getWorldScale(sc); o.userData.duskR = g.boundingSphere ? g.boundingSphere.radius * Math.max(sc.x, sc.y, sc.z) : 99; }
      o.castShadow = o.userData.forceCast ? true : solid && o.userData.duskR < 2.2 && !o.isInstancedMesh && !o.userData.noCast;   // forceCast: outdoor trees / columns / lamps cast real sun shadows   // noCast: open jacket shells (would self-shadow the shirt inside)   // characters + props cast; walls/ceilings/floors never block the key
      o.receiveShadow = o.name !== 'faceShell' && !o.userData.noRecv;   // heads/hair: shadow map is too coarse for faces (drawn hair shadow instead)
    });
  }
  render(dt = 0) {
    for (const k in this.characters) this.characters[k].update(dt);
    this.final.uniforms.uTime.value += dt;
    if (this.motes) this.motes.update(this.camera, this.final.uniforms.uTime.value, this.h);
    if (this.rain) {
      const a = this.rain.geometry.attributes.position.array;
      for (let i = 0; i < a.length; i += 6) { let y = a[i + 1] - dt * 9; if (y < 0) y += 7; a[i + 1] = y; a[i + 4] = y + 0.28; a[i] = a[i + 3] + 0.04; }
      this.rain.geometry.attributes.position.needsUpdate = true;
      // lightning: a quick double flash every few seconds
      this.stormT += dt; const ph = this.stormT % 4.2;
      const f = (ph > 3.6 && ph < 3.68) || (ph > 3.76 && ph < 3.82) ? 1 : 0;
      this.ambient.intensity = 1.9 + f * 1.6;
    }
    if (this.dusk) this.duskUpdate();
    if (this.dof) { const on = this.dofAmt > 0.01; this.dof.pass.enabled = on; if (on) { this.dof.pass.uniforms.uAmt.value = this.dofAmt; this.dof.renderDepth(); } }
    this.collisions.solve();
    if (this.ink) this.ink.render();
    this.composer.render();
    this.collisions.restore();
  }

  loop() {
    const tick = () => {
      requestAnimationFrame(tick);
      if (this.controls) this.controls.update();
      this.render(Math.min(this.clock.getDelta(), 0.05));
    };
    tick();
  }
}

export { POSES };
