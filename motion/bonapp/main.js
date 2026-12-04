// Scène 3D : iPhone en titane qui flotte, écran = enregistrements BonApp.
// Rendu image par image (window.renderAt(t)) pour un export vidéo parfaitement fluide.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { FullScreenQuad } from 'three/addons/postprocessing/Pass.js';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
import { FPS, DURATION, stateAt, screenAt, TAPS, END, EASE } from './timeline.js';

const params = new URLSearchParams(location.search);
const SCALE = parseFloat(params.get('scale') || '1');
const W = Math.round(1080 * SCALE);
const H = Math.round(1920 * SCALE);
document.documentElement.style.setProperty('--s', SCALE);

// ── Dimensions du téléphone (mm, proches d'un iPhone 15 Pro) ────────────────
const BODY = { w: 71.6, h: 147.6, d: 8.25, r: 12.2, bevel: 1.6 };
const GLASS = { w: BODY.w - 2.6, h: BODY.h - 2.6, r: BODY.r - 1.3 };
const SCR = { w: 66.0, h: 142.8, r: 9.6 };
const FRONT_Z = BODY.d / 2;

// ── Renderer ────────────────────────────────────────────────────────────────
const canvas = document.getElementById('gl');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(W, H, false);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.autoClear = true;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(28, W / H, 10, 4000);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
scene.environmentIntensity = 0.85;

const key = new THREE.DirectionalLight(0xffe7d6, 2.2);
key.position.set(-300, 420, 520);
const rim = new THREE.DirectionalLight(0xff6436, 4.0);
rim.position.set(460, 160, -260);
const rim2 = new THREE.DirectionalLight(0xffb68f, 2.0);
rim2.position.set(-460, -220, -180);
scene.add(key, rim, rim2);

// ── Fond : brun profond BonApp, halo braise derrière le téléphone ───────────
const bgMat = new THREE.ShaderMaterial({
  uniforms: { res: { value: new THREE.Vector2(W, H) }, glow: { value: new THREE.Vector2() }, time: { value: 0 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }`,
  fragmentShader: /* glsl */ `
    uniform vec2 res; uniform vec2 glow; uniform float time; varying vec2 vUv;
    vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
    void main(){
      vec2 p = vUv; float aspect = res.x / res.y;
      vec2 q = p - vec2(0.5 + glow.x, 0.55 + glow.y); q.x *= aspect;
      float d = length(q);
      vec3 col = lin(vec3(0.071, 0.047, 0.039));                       // #120C0A
      col += lin(vec3(0.30, 0.12, 0.07)) * exp(-d * d * 4.5) * 0.55;    // halo braise
      vec2 q2 = p - vec2(0.18 - glow.x * 0.6, 0.86); q2.x *= aspect;
      col += lin(vec3(0.42, 0.13, 0.06)) * exp(-dot(q2, q2) * 9.0) * 0.22; // reflet rouge haut gauche
      float band = exp(-pow((p.y - 0.2) * 5.0, 2.0));
      col += lin(vec3(0.20, 0.09, 0.06)) * band * 0.12;                 // ligne d'horizon douce
      gl_FragColor = vec4(col, 1.0);
    }`,
  depthTest: false,
  depthWrite: false,
});
const bg = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), bgMat);
bg.frustumCulled = false;
bg.renderOrder = -10;
scene.add(bg);

// ── Géométrie du téléphone ──────────────────────────────────────────────────
function roundedRect(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2;
  const y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y);
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0, false);
  s.lineTo(x + w, y + h - r);
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2, false);
  s.lineTo(x + r, y + h);
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI, false);
  s.lineTo(x, y + r);
  s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI, false);
  return s;
}
function planeShape(w, h, r, seg = 48) {
  const g = new THREE.ShapeGeometry(roundedRect(w, h, r), seg);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + w / 2) / w, (pos.getY(i) + h / 2) / h);
  return g;
}

const phone = new THREE.Group();
scene.add(phone);

const titanium = new THREE.MeshPhysicalMaterial({
  color: 0x8a7b70, metalness: 1, roughness: 0.27, clearcoat: 0.5, clearcoatRoughness: 0.18,
});
{
  const b = BODY.bevel;
  let g = new THREE.ExtrudeGeometry(roundedRect(BODY.w - 2 * b, BODY.h - 2 * b, BODY.r - b), {
    depth: BODY.d - 2 * b, bevelEnabled: true, bevelThickness: b, bevelSize: b, bevelSegments: 10, curveSegments: 64,
  });
  g.deleteAttribute('uv');
  g.deleteAttribute('normal');
  g = mergeVertices(g, 1e-3);
  g.computeVertexNormals();
  g.translate(0, 0, -(BODY.d - 2 * b) / 2);
  phone.add(new THREE.Mesh(g, titanium));
}
// verre noir de la face avant (la bordure autour de l'écran)
const glassMat = new THREE.MeshPhysicalMaterial({ color: 0x030303, roughness: 0.12, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.04 });
const glass = new THREE.Mesh(planeShape(GLASS.w, GLASS.h, GLASS.r), glassMat);
glass.position.z = FRONT_Z + 0.04;
phone.add(glass);

// écran (texture canvas mise à jour à chaque image)
const SCW = 1170;
const SCH = 2532;
const screenCanvas = document.createElement('canvas');
screenCanvas.width = SCW;
screenCanvas.height = SCH;
const sctx = screenCanvas.getContext('2d', { willReadFrequently: true });
const screenTex = new THREE.CanvasTexture(screenCanvas);
screenTex.colorSpace = THREE.SRGBColorSpace;
screenTex.anisotropy = renderer.capabilities.getMaxAnisotropy();
screenTex.minFilter = THREE.LinearMipmapLinearFilter;
screenTex.generateMipmaps = true;
const screen = new THREE.Mesh(planeShape(SCR.w, SCR.h, SCR.r), new THREE.MeshBasicMaterial({ map: screenTex }));
screen.position.z = FRONT_Z + 0.08;
phone.add(screen);

// reflet du verre (bande lumineuse qui glisse quand le téléphone tourne)
const sheenMat = new THREE.ShaderMaterial({
  uniforms: { off: { value: 0 }, amt: { value: 0.07 } },
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
  fragmentShader: /* glsl */ `
    uniform float off; uniform float amt; varying vec2 vUv;
    void main(){
      float x = vUv.x * 0.55 + vUv.y * 0.9 + off;
      float band = exp(-pow((fract(x * 0.5) - 0.5) * 7.0, 2.0));
      float band2 = exp(-pow((fract(x * 0.5 + 0.17) - 0.5) * 26.0, 2.0)) * 0.6;
      gl_FragColor = vec4(vec3(1.0, 0.96, 0.92) * (band + band2) * amt, 1.0);
    }`,
  transparent: true,
  blending: THREE.AdditiveBlending,
  depthWrite: false,
});
const sheen = new THREE.Mesh(planeShape(GLASS.w, GLASS.h, GLASS.r), sheenMat);
sheen.position.z = FRONT_Z + 0.12;
phone.add(sheen);

// dos en verre dépoli + bloc photo
const backMat = new THREE.MeshPhysicalMaterial({ color: 0x5c4c43, roughness: 0.55, metalness: 0.1, clearcoat: 0.3 });
const back = new THREE.Mesh(planeShape(GLASS.w, GLASS.h, GLASS.r), backMat);
back.rotation.y = Math.PI;
back.position.z = -FRONT_Z - 0.04;
phone.add(back);
{
  const cx = BODY.w / 2 - 4.2 - 17.5;
  const cy = BODY.h / 2 - 4.2 - 17.5;
  const plate = new THREE.Mesh(new RoundedBoxGeometry(35, 35, 1.6, 6, 7.5), backMat);
  plate.position.set(cx, cy, -FRONT_Z - 0.6);
  phone.add(plate);
  const ringMat = titanium;
  const lensMat = new THREE.MeshPhysicalMaterial({ color: 0x05070a, roughness: 0.05, metalness: 0.2, clearcoat: 1, clearcoatRoughness: 0.02, iridescence: 0.6 });
  for (const [dx, dy] of [[7.8, 8.2], [7.8, -8.2], [-7.8, 0]]) {
    const ring = new THREE.Mesh(new THREE.CylinderGeometry(6.6, 6.9, 2.2, 48), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(cx - dx, cy + dy, -FRONT_Z - 1.6);
    phone.add(ring);
    const lens = new THREE.Mesh(new THREE.CircleGeometry(5.2, 48), lensMat);
    lens.rotation.y = Math.PI;
    lens.position.set(cx - dx, cy + dy, -FRONT_Z - 2.72);
    phone.add(lens);
  }
}
// boutons latéraux
function button(x, y, len) {
  const m = new THREE.Mesh(new RoundedBoxGeometry(1.6, len, 2.6, 4, 0.7), titanium);
  m.position.set(x, y, 0);
  phone.add(m);
}
button(-BODY.w / 2 - 0.15, BODY.h / 2 - 29, 6.5);
button(-BODY.w / 2 - 0.15, BODY.h / 2 - 47, 11);
button(-BODY.w / 2 - 0.15, BODY.h / 2 - 60, 11);
button(BODY.w / 2 + 0.15, BODY.h / 2 - 51, 17);

// ── Rendu post : accumulation (flou de mouvement) + profondeur de champ ────
const rtOpts = { type: THREE.HalfFloatType, depthBuffer: false };
const sceneRT = new THREE.WebGLRenderTarget(W, H, {
  type: THREE.HalfFloatType, samples: 4, depthTexture: new THREE.DepthTexture(W, H, THREE.FloatType),
});
const accumRT = new THREE.WebGLRenderTarget(W, H, rtOpts);
const dofRT = new THREE.WebGLRenderTarget(W, H, rtOpts);

const VS = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const addQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, weight: { value: 1 } },
  vertexShader: VS,
  fragmentShader: /* glsl */ `uniform sampler2D tDiffuse; uniform float weight; varying vec2 vUv;
    void main(){ gl_FragColor = vec4(texture2D(tDiffuse, vUv).rgb * weight, 1.0); }`,
  blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor,
  depthTest: false, depthWrite: false,
}));
const dofQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: {
    tColor: { value: null }, tDepth: { value: null }, near: { value: 10 }, far: { value: 4000 },
    focus: { value: 400 }, aperture: { value: 0 }, maxBlur: { value: 24 }, res: { value: new THREE.Vector2(W, H) },
  },
  vertexShader: VS,
  fragmentShader: /* glsl */ `
    #include <packing>
    uniform sampler2D tColor; uniform sampler2D tDepth;
    uniform float near, far, focus, aperture, maxBlur; uniform vec2 res; varying vec2 vUv;
    float dist(vec2 uv){ return -perspectiveDepthToViewZ(texture2D(tDepth, uv).x, near, far); }
    float coc(float d){ return clamp(aperture * abs(1.0 / focus - 1.0 / d), 0.0, maxBlur); }
    void main(){
      float dc = dist(vUv);
      float cc = coc(dc);
      vec3 sum = texture2D(tColor, vUv).rgb; float wsum = 1.0;
      if (cc > 0.6) {
        const int N = 40;
        for (int i = 1; i < N; i++) {
          float r = sqrt(float(i) / float(N)) * cc;
          float a = float(i) * 2.39996323;
          vec2 suv = vUv + vec2(cos(a), sin(a)) * r / res;
          float ds = dist(suv);
          float w = (ds >= dc - 1.0 || coc(ds) >= r) ? 1.0 : 0.0;
          sum += texture2D(tColor, suv).rgb * w; wsum += w;
        }
      }
      gl_FragColor = vec4(sum / wsum, 1.0);
    }`,
  depthTest: false, depthWrite: false,
}));
const outQuad = new FullScreenQuad(new THREE.ShaderMaterial({
  uniforms: { tDiffuse: { value: null }, time: { value: 0 }, fade: { value: 1 }, res: { value: new THREE.Vector2(W, H) } },
  vertexShader: VS,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse; uniform float time; uniform float fade; uniform vec2 res; varying vec2 vUv;
    vec3 toSRGB(vec3 c){ return mix(c * 12.92, 1.055 * pow(c, vec3(1.0/2.4)) - 0.055, step(0.0031308, c)); }
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
    void main(){
      vec3 c = toSRGB(clamp(texture2D(tDiffuse, vUv).rgb, 0.0, 1.0));
      vec2 q = vUv - 0.5; q.x *= res.x / res.y;
      c *= 1.0 - smoothstep(0.38, 1.1, length(q)) * 0.5;
      c += (hash(floor(vUv * res) + fract(time * 7.13) * 91.0) - 0.5) * 0.022;
      gl_FragColor = vec4(c * fade, 1.0);
    }`,
  depthTest: false, depthWrite: false,
}));

// ── Application d'un état de la timeline ───────────────────────────────────
const D2R = Math.PI / 180;
const tmpV = new THREE.Vector3();
function applyState(s) {
  phone.rotation.set(s.rx * D2R, s.ry * D2R, s.rz * D2R, 'YXZ');
  phone.position.set(s.px, s.py, 0);
  phone.updateMatrixWorld(true);
  const target = phone.localToWorld(tmpV.set((s.tu - 0.5) * SCR.w, (0.5 - s.tv) * SCR.h, FRONT_Z));
  const az = s.az * D2R;
  const el = s.el * D2R;
  camera.position.set(
    target.x + Math.sin(az) * Math.cos(el) * s.dist,
    target.y + Math.sin(el) * s.dist,
    target.z + Math.cos(az) * Math.cos(el) * s.dist,
  );
  camera.up.set(Math.sin(s.roll * D2R), Math.cos(s.roll * D2R), 0);
  camera.lookAt(target);
  camera.setViewOffset(W, H, 0, s.shift * H, W, H);
  camera.updateProjectionMatrix();
  camera.updateMatrixWorld(true);
  sheenMat.uniforms.off.value = s.ry * 0.012 + s.rx * 0.01;
  bgMat.uniforms.glow.value.set(-Math.sin(s.ry * D2R) * 0.05, -s.shift * 0.4);
}

// Déplacement (en px) des coins du téléphone sur un demi-intervalle d'image → nb de sous-images
const CORNERS = [[-1, -1], [1, -1], [-1, 1], [1, 1], [0, 0]].map(
  ([x, y]) => new THREE.Vector3((x * BODY.w) / 2, (y * BODY.h) / 2, FRONT_Z),
);
function project(s) {
  applyState(s);
  return CORNERS.map((c) => c.clone().applyMatrix4(phone.matrixWorld).project(camera));
}
function motionSamples(t) {
  const sh = 0.5 / FPS;
  const a = project(stateAt(t - sh / 2));
  const b = project(stateAt(t + sh / 2));
  let m = 0;
  for (let i = 0; i < a.length; i++) {
    const dx = ((a[i].x - b[i].x) * W) / 2;
    const dy = ((a[i].y - b[i].y) * H) / 2;
    m = Math.max(m, Math.hypot(dx, dy));
  }
  return Math.min(40, Math.max(1, Math.ceil(m / (2.5 * SCALE))));
}

// ── Écran : images des enregistrements + barre d'état + taps ───────────────
const cache = new Map();
const pending = new Map();
let manifest = null;
function framePath(src, i) {
  const n = Math.min(manifest[src].count, Math.max(1, i));
  return `cache/frames/${src}/${String(n).padStart(4, '0')}.jpg`;
}
function loadImg(url) {
  if (cache.has(url)) return Promise.resolve(cache.get(url));
  if (pending.has(url)) return pending.get(url);
  const p = new Promise((res, rej) => {
    const im = new Image();
    im.onload = () => im.decode().then(() => res(im), () => res(im));
    im.onerror = rej;
    im.src = url;
  }).then((im) => {
    cache.set(url, im);
    pending.delete(url);
    if (cache.size > 24) cache.delete(cache.keys().next().value);
    return im;
  });
  pending.set(url, p);
  return p;
}

function rr(ctx, x0, y0, x1, y1, r) {
  ctx.beginPath();
  ctx.roundRect(x0 * SCW, y0 * SCH, (x1 - x0) * SCW, (y1 - y0) * SCH, r * SCW);
}

function drawStatusBar() {
  // couleur prise juste sous la barre d'état d'origine (cache le point rouge d'enregistrement)
  const sample = sctx.getImageData(0, Math.round(SCH * 0.058), SCW, 6).data;
  let r = 0, g = 0, b = 0, n = 0;
  for (let i = 0; i < sample.length; i += 16) { r += sample[i]; g += sample[i + 1]; b += sample[i + 2]; n++; }
  r /= n; g /= n; b /= n;
  const top = SCH * 0.052;
  sctx.fillStyle = `rgb(${r | 0},${g | 0},${b | 0})`;
  sctx.fillRect(0, 0, SCW, top);
  const grad = sctx.createLinearGradient(0, top, 0, top + SCH * 0.01);
  grad.addColorStop(0, `rgba(${r | 0},${g | 0},${b | 0},1)`);
  grad.addColorStop(1, `rgba(${r | 0},${g | 0},${b | 0},0)`);
  sctx.fillStyle = grad;
  sctx.fillRect(0, top, SCW, SCH * 0.01);
  const lum = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  const fg = lum > 0.5 ? '#111' : '#fff';
  const cy = SCH * 0.0335;
  sctx.fillStyle = fg;
  sctx.font = `600 ${SCW * 0.045}px "DM Sans"`;
  sctx.textAlign = 'center';
  sctx.textBaseline = 'middle';
  sctx.fillText('9:41', SCW * 0.165, cy + 2);
  // réseau
  const bx = SCW * 0.735;
  for (let i = 0; i < 4; i++) {
    const h = SCW * (0.012 + i * 0.0055);
    sctx.beginPath();
    sctx.roundRect(bx + i * SCW * 0.0105, cy + SCW * 0.016 - h, SCW * 0.0075, h, 3);
    sctx.fill();
  }
  // wifi
  const wx = SCW * 0.815;
  const wy = cy + SCW * 0.014;
  sctx.lineCap = 'round';
  sctx.strokeStyle = fg;
  sctx.lineWidth = SCW * 0.0062;
  for (const rad of [0.026, 0.016]) {
    sctx.beginPath();
    sctx.arc(wx, wy, SCW * rad, -Math.PI * 0.75, -Math.PI * 0.25);
    sctx.stroke();
  }
  sctx.beginPath();
  sctx.arc(wx, wy - SCW * 0.002, SCW * 0.005, 0, Math.PI * 2);
  sctx.fill();
  // batterie
  const tx = SCW * 0.86;
  sctx.globalAlpha = 0.4;
  sctx.lineWidth = SCW * 0.0028;
  sctx.beginPath();
  sctx.roundRect(tx, cy - SCW * 0.0125, SCW * 0.058, SCW * 0.027, SCW * 0.008);
  sctx.stroke();
  sctx.fillRect(tx + SCW * 0.061, cy - SCW * 0.004, SCW * 0.004, SCW * 0.009);
  sctx.globalAlpha = 1;
  sctx.beginPath();
  sctx.roundRect(tx + SCW * 0.0045, cy - SCW * 0.008, SCW * 0.04, SCW * 0.018, SCW * 0.004);
  sctx.fill();
  // Dynamic Island
  sctx.fillStyle = '#000';
  sctx.beginPath();
  sctx.roundRect(SCW * 0.34, SCH * 0.0125, SCW * 0.32, SCH * 0.0425, SCH * 0.02125);
  sctx.fill();
}

function drawTaps(t) {
  for (const tap of TAPS) {
    const dt = t - tap.t;
    if (dt < -0.05) continue;
    // bouton pressé
    if (tap.press && dt >= 0 && dt < 0.35) {
      const k = dt < 0.08 ? dt / 0.08 : 1 - (dt - 0.08) / 0.27;
      const p = tap.press;
      sctx.fillStyle = `rgba(0,0,0,${0.22 * k})`;
      rr(sctx, p.x0, p.y0, p.x1, p.y1, p.r);
      sctx.fill();
    }
    // contour lumineux autour de l'élément choisi
    if (tap.ring && dt > 0.05) {
      const inA = EASE.outCubic(Math.min(1, (dt - 0.05) / 0.25));
      const outA = t > tap.until ? Math.max(0, 1 - (t - tap.until) / 0.12) : 1;
      const a = inA * outA;
      if (a > 0) {
        const g = tap.ring;
        sctx.save();
        sctx.strokeStyle = g.color;
        sctx.globalAlpha = a;
        sctx.lineWidth = g.width * SCW;
        if (g.glow) { sctx.shadowColor = g.color; sctx.shadowBlur = 40; }
        const grow = (1 - inA) * 0.01;
        rr(sctx, g.x0 - grow, g.y0 - grow * 0.46, g.x1 + grow, g.y1 + grow * 0.46, g.r);
        sctx.stroke();
        if (g.glow) { sctx.shadowBlur = 90; sctx.globalAlpha = a * 0.6; sctx.stroke(); }
        sctx.restore();
      }
    }
    // cercle de toucher (style indicateur iOS de l'inspiration)
    if (dt >= 0 && dt < 0.75) {
      const x = tap.u * SCW;
      const y = tap.v * SCH;
      const R = SCW * 0.052;
      const pr = dt < 0.1 ? 0.7 + 3 * dt : 1;
      const fillA = dt < 0.28 ? 0.5 : Math.max(0, 0.5 * (1 - (dt - 0.28) / 0.3));
      sctx.save();
      sctx.shadowColor = 'rgba(0,0,0,0.35)';
      sctx.shadowBlur = 18;
      sctx.fillStyle = `rgba(255,255,255,${fillA})`;
      sctx.beginPath();
      sctx.arc(x, y, R * pr, 0, Math.PI * 2);
      sctx.fill();
      const rp = EASE.outCubic(Math.min(1, dt / 0.6));
      sctx.strokeStyle = `rgba(255,255,255,${0.85 * (1 - rp)})`;
      sctx.lineWidth = SCW * 0.006;
      sctx.beginPath();
      sctx.arc(x, y, R * (1 + 1.5 * rp), 0, Math.PI * 2);
      sctx.stroke();
      sctx.restore();
    }
  }
}

async function drawScreen(t) {
  const { src, sec, speed } = screenAt(t);
  const m = manifest[src];
  const frame = (sec - m.from) * m.fps + 1;
  // lecture accélérée : image la plus proche (net) · ralenti : fondu entre deux images (fluide)
  const blend = speed * (m.fps / FPS) < 1.5;
  const i0 = blend ? Math.floor(frame) : Math.round(frame);
  const fr = blend ? frame - i0 : 0;
  const imA = await loadImg(framePath(src, i0));
  const imB = fr > 0.02 ? await loadImg(framePath(src, i0 + 1)) : null;
  for (let k = 2; k < 6; k++) loadImg(framePath(src, i0 + k)).catch(() => {});
  sctx.globalAlpha = 1;
  sctx.drawImage(imA, 0, 0, SCW, SCH);
  if (imB) {
    sctx.globalAlpha = fr;
    sctx.drawImage(imB, 0, 0, SCW, SCH);
    sctx.globalAlpha = 1;
  }
  drawStatusBar();
  drawTaps(t);
  screenTex.needsUpdate = true;
}

// ── Carte de fin (DOM, animée image par image) ─────────────────────────────
const endEls = [...document.querySelectorAll('#end .in')];
function drawEnd(t) {
  endEls.forEach((el, i) => {
    const x = Math.min(1, Math.max(0, (t - END.start - i * END.stagger) / 0.7));
    const e = EASE.outCubic(x);
    el.style.opacity = String(Math.min(1, x * 1.6));
    el.style.transform = `translateY(${(1 - e) * 46 * SCALE}px) scale(${0.96 + 0.04 * e})`;
    el.style.filter = `blur(${(1 - e) * 10 * SCALE}px)`;
  });
  const glowX = Math.min(1, Math.max(0, (t - END.start - 0.55) / 1.4));
  document.getElementById('cta').style.setProperty('--shine', `${-30 + glowX * 160}%`);
}

// ── Rendu d'une image ──────────────────────────────────────────────────────
async function renderAt(t) {
  await drawScreen(t);
  const n = motionSamples(t);
  const sh = 0.5 / FPS;
  const times = [];
  for (let i = 0; i < n; i++) if (n === 1 || i !== Math.floor(n / 2)) times.push(t + (n === 1 ? 0 : ((i + 0.5) / n - 0.5) * sh));
  if (n > 1) times.push(t + ((Math.floor(n / 2) + 0.5) / n - 0.5) * sh); // image centrale en dernier (sa profondeur sert au flou)
  renderer.setRenderTarget(accumRT);
  renderer.setClearColor(0x000000, 1);
  renderer.clear();
  let center = null;
  for (const ti of times) {
    const s = stateAt(ti);
    center = s;
    applyState(s);
    bgMat.uniforms.time.value = ti;
    renderer.setRenderTarget(sceneRT);
    renderer.clear();
    renderer.render(scene, camera);
    addQuad.material.uniforms.tDiffuse.value = sceneRT.texture;
    addQuad.material.uniforms.weight.value = 1 / times.length;
    renderer.setRenderTarget(accumRT);
    renderer.autoClear = false;
    addQuad.render(renderer);
    renderer.autoClear = true;
  }
  const u = dofQuad.material.uniforms;
  u.tColor.value = accumRT.texture;
  u.tDepth.value = sceneRT.depthTexture;
  u.focus.value = center.dist;
  u.aperture.value = center.ap * 5200 * SCALE;
  u.maxBlur.value = 22 * SCALE;
  renderer.setRenderTarget(dofRT);
  dofQuad.render(renderer);
  outQuad.material.uniforms.tDiffuse.value = dofRT.texture;
  outQuad.material.uniforms.time.value = t;
  outQuad.material.uniforms.fade.value = Math.min(1, t / 0.15);
  renderer.setRenderTarget(null);
  outQuad.render(renderer);
  drawEnd(t);
  renderer.getContext().finish();
  await new Promise((r) => requestAnimationFrame(() => r()));
  return n;
}

// ── Démarrage ──────────────────────────────────────────────────────────────
async function init() {
  manifest = await (await fetch('cache/frames/manifest.json')).json();
  await Promise.all([
    document.fonts.load('600 40px "DM Sans"'),
    document.fonts.load('700 40px "DM Sans"'),
    document.fonts.load('500 40px "DM Sans"'),
    document.fonts.load('700 40px "Caveat"'),
  ]);
  await document.fonts.ready;
  window.renderAt = renderAt;
  window.DURATION = DURATION;
  window.FPS = FPS;
  window.__ready = true;
  const tq = params.get('t');
  if (tq !== null) await renderAt(parseFloat(tq));
  if (params.get('play') !== null) {
    let f = 0;
    const loop = async () => { await renderAt(f / FPS); f = (f + 1) % Math.round(DURATION * FPS); setTimeout(loop, 0); };
    loop();
  }
}
init();
