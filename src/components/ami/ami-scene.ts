/**
 * Ami, built in code with Three.js: a sugar-flocked plush creature (mint head,
 * lilac belly, glowing antenna bulbs, little peach wings) hugging a soft cloud.
 *
 * Browser-only. Import it dynamically from a client component; nothing here
 * runs during server rendering.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { mergeVertices } from "three/addons/utils/BufferGeometryUtils.js";
import type { AmiState } from "@/components/kids/ami-mascot";
import type { AmiAction } from "@/components/ami/actions";

export type AmiSceneOptions = {
  /** Let a drag spin Ami around (springs back on release). */
  interactive?: boolean;
  /** Ground shadow tint; pick one that suits the surface behind the canvas. */
  shadowColor?: string;
  /** Extra room above the head, e.g. for the raised waving arm. */
  headroom?: number;
  onTap?: () => void;
};


export type AmiSceneController = {
  setState: (state: AmiState) => void;
  play: (action: AmiAction) => void;
  setTalking: (talking: boolean) => void;
  /** Mouth movement without audio, roughly one open per syllable. */
  mouthText: (text: string) => void;
  wave: () => void;
  /** Dress Ami up: one accessory id per slot (see lib/pet/catalog), or nothing. */
  setOutfit: (outfit: AmiOutfit) => void;
  dispose: () => void;
};

export type AmiOutfit = { head?: string; face?: string; neck?: string };

type Rgb = THREE.Color;
type Sample = { s: number; r: number; d: number };
type Arm = { side: number; geo: THREE.BufferGeometry; pts: THREE.Vector3[]; curve: THREE.CatmullRomCurve3 };

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smoothstep = (e0: number, e1: number, x: number) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const easeOutBack = (t: number) => { const c1 = 1.5, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
const easeInOut = (t: number) => (t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
function mulberry32(a: number) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const syllables = (text: string) => Math.max(1, (text.toLowerCase().match(/[aeiouyаеёиоуыэюя]+/g) || []).length);

export function createAmiScene(container: HTMLElement, options: AmiSceneOptions = {}): AmiSceneController {
  const { interactive = false, shadowColor = "#1d625f", headroom = 0, onTap } = options;
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* -------------------------------------------------------------- renderer */
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setClearColor(0x000000, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%;outline:none;touch-action:pan-y";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.32;

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  const target = new THREE.Vector3(0, 2.3 + headroom / 2, 0);

  scene.add(new THREE.HemisphereLight(0xffffff, 0x4fa9a6, .55));
  const key = new THREE.DirectionalLight(0xfff7ef, 3.3);
  key.position.set(8, 5.5, 3.4);
  key.target.position.set(0, 2, 0);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  Object.assign(key.shadow.camera, { left: -3.6, right: 3.6, top: 5.6, bottom: -1.2, near: 2, far: 22 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.035;
  scene.add(key, key.target);
  const fill = new THREE.DirectionalLight(0xe6f6ff, 0.3);
  fill.position.set(-6, 3, 5);
  scene.add(fill);
  const rim = new THREE.DirectionalLight(0xffffff, 1.1);
  rim.position.set(-2.5, 5, -7);
  scene.add(rim);

  /* -------------------------------------------------------------- textures: sugar-flock grain */
  const disposables: { dispose: () => void }[] = [envRT, pmrem];
  function makeCanvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, colorSpace: THREE.ColorSpace = THREE.SRGBColorSpace, wrap = false) {
    const c = document.createElement("canvas"); c.width = w; c.height = h;
    draw(c.getContext("2d")!, w, h);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = colorSpace;
    if (wrap) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = maxAniso; }
    disposables.push(t);
    return t;
  }
  const rnd = mulberry32(20261208);
  const dotWrapped = (g: CanvasRenderingContext2D, S: number, x: number, y: number, r: number) => {
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const cx = x + ox, cy = y + oy;
      if (cx < -r || cx > S + r || cy < -r || cy > S + r) continue;
      g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
    }
  };
  const grainTex = makeCanvasTex(512, 512, (g, S) => {
    g.fillStyle = "rgb(234,234,234)"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 7000; i++) { const v = (206 + rnd() * 49) | 0; g.fillStyle = `rgb(${v},${v},${v})`; dotWrapped(g, S, rnd() * S, rnd() * S, 1.4 + rnd() * 3.2); }
  }, THREE.NoColorSpace, true);
  const sparkTex = makeCanvasTex(512, 512, (g, S) => {
    g.fillStyle = "#000"; g.fillRect(0, 0, S, S);
    for (let i = 0; i < 1500; i++) { const v = (120 + rnd() * 135) | 0; g.fillStyle = `rgb(${v},${v},${v})`; dotWrapped(g, S, rnd() * S, rnd() * S, 0.9 + rnd() * 1.7); }
  }, THREE.SRGBColorSpace, true);
  const haloTex = makeCanvasTex(128, 128, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,250,215,.95)"); gr.addColorStop(.22, "rgba(255,236,160,.5)");
    gr.addColorStop(.55, "rgba(255,228,140,.12)"); gr.addColorStop(1, "rgba(255,228,140,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const blobTex = makeCanvasTex(256, 256, (g, w) => {
    const gr = g.createRadialGradient(w / 2, w / 2, 0, w / 2, w / 2, w / 2);
    gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(.45, "rgba(255,255,255,.45)"); gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr; g.fillRect(0, 0, w, w);
  });
  const TILE = 2.0;

  const track = <T extends { dispose: () => void }>(x: T) => { disposables.push(x); return x; };
  const fuzzMat = track(new THREE.MeshPhysicalMaterial({
    vertexColors: true, map: grainTex, bumpMap: grainTex, bumpScale: 1.6,
    emissive: 0xffffff, emissiveMap: sparkTex, emissiveIntensity: 0.16, roughness: 0.8,
    sheen: 0.75, sheenRoughness: 0.45, sheenColor: new THREE.Color("#f4fff9"),
  }));

  const C = {
    mintTop: new THREE.Color("#cdeed9"), mint: new THREE.Color("#a9dcbe"), lav: new THREE.Color("#c3bcd9"),
    lavDeep: new THREE.Color("#c3afcf"), blush: new THREE.Color("#f1b2b4"), wing: new THREE.Color("#ecd6bf"),
  };
  function setColors(geo: THREE.BufferGeometry, fn: (x: number, y: number, z: number, out: Rgb) => void) {
    const p = geo.attributes.position, col = new Float32Array(p.count * 3), c = new THREE.Color();
    for (let i = 0; i < p.count; i++) { fn(p.getX(i), p.getY(i), p.getZ(i), c); col[i * 3] = c.r; col[i * 3 + 1] = c.g; col[i * 3 + 2] = c.b; }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3));
  }
  function softExtrude(shape: THREE.Shape, opts: THREE.ExtrudeGeometryOptions) {
    let g: THREE.BufferGeometry = new THREE.ExtrudeGeometry(shape, opts);
    g.deleteAttribute("normal"); g.deleteAttribute("uv");
    g = mergeVertices(g, 1e-4);
    const p = g.attributes.position, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) { uv[i * 2] = p.getX(i) / TILE; uv[i * 2 + 1] = p.getY(i) / TILE; }
    g.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    g.computeVertexNormals();
    return g;
  }

  /* -------------------------------------------------------------- rig */
  const rig = new THREE.Group();      // lean, hop, spin, look-at
  const torso = new THREE.Group();    // breathing
  rig.add(torso);
  scene.add(rig);
  const pickables: THREE.Object3D[] = [];
  function addMesh<T extends THREE.Mesh>(mesh: T, parent: THREE.Object3D = torso) {
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh); pickables.push(mesh);
    disposables.push(mesh.geometry);
    return mesh;
  }

  /* body: one continuous gumdrop volume */
  const BODY_Z = 0.9;
  const bodyCtrl = [[0, .6], [.6, .615], [1.0, .66], [1.19, .74], [1.29, .95], [1.37, 1.15], [1.4, 1.38], [1.395, 1.8], [1.375, 2.4], [1.36, 2.98], [1.33, 3.18], [1.28, 3.39], [1.19, 3.59], [1.045, 3.79], [.82, 3.98], [.5, 4.115], [0, 4.165]];
  const prof = new THREE.SplineCurve(bodyCtrl.map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(180);
  prof.forEach((p) => { p.x = Math.max(0, p.x); });
  prof[0].x = 0; prof[prof.length - 1].x = 0;
  const radiusAt = (y: number) => {
    let best = 0;
    for (let i = 0; i < prof.length - 1; i++) {
      const a = prof[i], b = prof[i + 1];
      if ((y - a.y) * (y - b.y) <= 0 && a.y !== b.y) best = Math.max(best, a.x + (b.x - a.x) * (y - a.y) / (b.y - a.y));
    }
    return best;
  };
  const zFront = (x: number, y: number) => { const r = radiusAt(y); return BODY_Z * Math.sqrt(Math.max(0, r * r - x * x)); };
  const frontNormal = (x: number, y: number) => new THREE.Vector3(x, 0, zFront(x, y) / (BODY_Z * BODY_Z)).normalize();
  const CHEEK = { x: .8, y: 2.76, z: 0 };
  CHEEK.z = zFront(CHEEK.x, CHEEK.y);

  const bodyGeo = new THREE.LatheGeometry(prof, 200, Math.PI, Math.PI * 2);
  bodyGeo.scale(1, 1, BODY_Z);
  {
    const arc = [0];
    for (let i = 1; i < prof.length; i++) arc.push(arc[i - 1] + prof[i].distanceTo(prof[i - 1]));
    const uv = bodyGeo.attributes.uv, P = prof.length;
    for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 4, arc[i % P] / TILE);
  }
  setColors(bodyGeo, (x, y, z, out) => {
    out.copy(C.lav).lerp(C.mint, smoothstep(1.3, 2.05, y));
    out.lerp(C.mintTop, smoothstep(3.2, 4.1, y) * .55);
    for (const s of [-1, 1]) {
      const dx = x - s * CHEEK.x, dy = (y - CHEEK.y) * 1.08, dz = z - CHEEK.z;
      const k = 1 - smoothstep(.04, .26, Math.sqrt(dx * dx + dy * dy + dz * dz));
      if (k > 0) out.lerp(C.blush, k * .62);
    }
  });
  addMesh(new THREE.Mesh(bodyGeo, fuzzMat));

  /* legs */
  const legProf = new THREE.SplineCurve([[0, 0], [.26, 0], [.38, .04], [.45, .12], [.485, .25], [.49, .45], [.48, .8], [.4, .95], [0, 1.0]].map(([r, y]) => new THREE.Vector2(r, y))).getSpacedPoints(60);
  legProf.forEach((p) => { p.x = Math.max(0, p.x); }); legProf[0].x = 0; legProf[legProf.length - 1].x = 0;
  for (const s of [-1, 1]) {
    const g = new THREE.LatheGeometry(legProf, 64);
    const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2, uv.getY(i) * 1.3 / TILE);
    setColors(g, (x, y, z, out) => { out.copy(C.lavDeep).lerp(C.lav, smoothstep(.2, .8, y) * .6); });
    addMesh(new THREE.Mesh(g, fuzzMat)).position.set(s * .67, 0, .02);
  }

  /* -------------------------------------------------------------- tapered tubes (arms, antennae, smile) */
  const REF = new THREE.Vector3(0, 0, 1);
  function capsuleSamples(L: number, R0: number, R1: number, nb: number, nc: number, startCap: boolean, endCap: boolean): Sample[] {
    const out: Sample[] = [], s0 = startCap ? R0 : 0, s1 = endCap ? L - R1 : L;
    if (startCap) for (let k = 0; k < nc; k++) { const f = k / nc * Math.PI / 2; out.push({ s: R0 * (1 - Math.cos(f)), r: R0 * Math.sin(f), d: f < 1e-4 ? 40 : Math.min(40, Math.cos(f) / Math.sin(f)) }); }
    for (let i = 0; i <= nb; i++) { const t = i / nb; out.push({ s: s0 + (s1 - s0) * t, r: R0 + (R1 - R0) * t, d: (R1 - R0) / Math.max(1e-4, s1 - s0) }); }
    if (endCap) for (let k = nc - 1; k >= 0; k--) { const f = k / nc * Math.PI / 2; out.push({ s: L - R1 * (1 - Math.cos(f)), r: R1 * Math.sin(f), d: f < 1e-4 ? -40 : -Math.min(40, Math.cos(f) / Math.sin(f)) }); }
    return out;
  }
  function createTubeGeometry(rings: number, radial: number) {
    const g = new THREE.BufferGeometry(), n = rings * (radial + 1);
    for (const [name, size] of [["position", 3], ["normal", 3], ["color", 3], ["uv", 2]] as const)
      g.setAttribute(name, new THREE.BufferAttribute(new Float32Array(n * size), size).setUsage(THREE.DynamicDrawUsage));
    const idx: number[] = [];
    for (let i = 0; i < rings - 1; i++) for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j, b = (i + 1) * (radial + 1) + j, c = b + 1, d = a + 1;
      idx.push(a, d, b, b, d, c);
    }
    g.setIndex(idx);
    g.userData = { radial };
    return g;
  }
  const _P = new THREE.Vector3(), _T = new THREE.Vector3(), _Tp = new THREE.Vector3(), _N = new THREE.Vector3(), _B = new THREE.Vector3(), _ax = new THREE.Vector3(), _dir = new THREE.Vector3(), _nn = new THREE.Vector3(), _col = new THREE.Color();
  function writeTube(geo: THREE.BufferGeometry, curve: THREE.Curve<THREE.Vector3>, samples: Sample[], colorFn: (t: number, out: Rgb) => void) {
    const radial = geo.userData.radial as number;
    const pos = geo.attributes.position.array as Float32Array, nor = geo.attributes.normal.array as Float32Array;
    const col = geo.attributes.color.array as Float32Array, uv = geo.attributes.uv.array as Float32Array;
    const L = curve.getLength();
    let v = 0;
    for (let i = 0; i < samples.length; i++) {
      const { s, r, d } = samples[i];
      const u = clamp(s / L, 0, 1);
      curve.getPointAt(u, _P);
      curve.getTangentAt(u, _T).normalize();
      if (i === 0) { _B.crossVectors(_T, REF).normalize(); _N.crossVectors(_B, _T).normalize(); }
      else {
        _ax.crossVectors(_Tp, _T); const len = _ax.length();
        if (len > 1e-6) _N.applyAxisAngle(_ax.divideScalar(len), Math.acos(clamp(_Tp.dot(_T), -1, 1)));
        _B.crossVectors(_T, _N).normalize(); _N.crossVectors(_B, _T).normalize();
      }
      _Tp.copy(_T);
      colorFn(s / L, _col);
      for (let j = 0; j <= radial; j++) {
        const th = j / radial * Math.PI * 2, c = Math.cos(th), sn = Math.sin(th);
        _dir.set(_N.x * c + _B.x * sn, _N.y * c + _B.y * sn, _N.z * c + _B.z * sn);
        _nn.copy(_dir).addScaledVector(_T, -d).normalize();
        pos[v * 3] = _P.x + _dir.x * r; pos[v * 3 + 1] = _P.y + _dir.y * r; pos[v * 3 + 2] = _P.z + _dir.z * r;
        nor[v * 3] = _nn.x; nor[v * 3 + 1] = _nn.y; nor[v * 3 + 2] = _nn.z;
        col[v * 3] = _col.r; col[v * 3 + 1] = _col.g; col[v * 3 + 2] = _col.b;
        uv[v * 2] = j / radial; uv[v * 2 + 1] = s / TILE;
        v++;
      }
    }
    for (const k of ["position", "normal", "color", "uv"]) geo.attributes[k].needsUpdate = true;
    geo.computeBoundingSphere();
  }

  /* -------------------------------------------------------------- arms: rebuilt each frame so they bend like plush */
  // Arm poses as five control points for Ami's left-side arm; the right side mirrors x.
  const POSES = {
    rest: [[1.0, 2.62, .05], [1.18, 2.3, .55], [1.22, 1.92, .88], [1.0, 1.7, 1.16], [.52, 1.73, 1.3]],
    up: [[1.0, 2.66, .05], [1.38, 2.8, .32], [1.74, 3.14, .42], [1.88, 3.62, .42], [1.82, 4.1, .38]],
    cheer: [[1.0, 2.66, .05], [1.42, 2.95, .25], [1.78, 3.45, .3], [1.95, 3.95, .3], [2.0, 4.4, .28]],
    clap: [[1.0, 2.62, .05], [1.25, 2.45, .6], [1.08, 2.42, 1.2], [.68, 2.48, 1.55], [.3, 2.52, 1.68]],
    point: [[1.0, 2.66, .05], [1.42, 2.78, .4], [1.78, 2.9, .72], [2.05, 3.0, 1.0], [2.22, 3.1, 1.28]],
    chin: [[1.0, 2.62, .05], [1.3, 2.3, .6], [1.25, 2.3, 1.1], [.98, 2.55, 1.35], [.58, 2.78, 1.38]],
    wide: [[1.0, 2.62, .05], [1.4, 2.55, .35], [1.75, 2.62, .45], [1.98, 2.82, .45], [2.12, 3.06, .42]],
  } as const;
  type PoseName = keyof typeof POSES;
  type ArmCmd = { pose: PoseName; b: number; sway?: number; support?: number };
  const ARM_ARC = [0, .16, .28, .34, .36];
  const ARM_NB = 36, ARM_NC = 14, ARM_RAD = 24;
  const armColor = (t: number, out: Rgb) => { out.copy(C.mint).lerp(C.lavDeep, smoothstep(.5, .93, t)); };
  function makeArm(side: number): Arm {
    const geo = createTubeGeometry(ARM_NB + 1 + ARM_NC, ARM_RAD);
    addMesh(new THREE.Mesh(geo, fuzzMat)).frustumCulled = false;
    const pts = POSES.rest.map(([x, y, z]) => new THREE.Vector3(x * side, y, z));
    return { side, geo, pts, curve: new THREE.CatmullRomCurve3(pts, false, "centripetal") };
  }
  const _tgt = new THREE.Vector3();
  function poseArm(arm: Arm, cmd: ArmCmd, dt: number) {
    const R = POSES.rest, P = POSES[cmd.pose], b = cmd.b, sway = cmd.sway ?? 0, support = cmd.support ?? 0;
    const arcK = Math.sin(Math.PI * clamp(b, 0, 1));
    const k = 1 - Math.exp(-dt * 16); // smooth toward the target so interrupted moves never snap
    for (let i = 0; i < 5; i++) {
      let x = R[i][0] + (P[i][0] - R[i][0]) * b; let y = R[i][1] + (P[i][1] - R[i][1]) * b; let z = R[i][2] + (P[i][2] - R[i][2]) * b;
      x += arcK * ARM_ARC[i] * .55; z += arcK * ARM_ARC[i];
      if (i === 4) { x += sway * .34; y -= Math.abs(sway) * .06; }
      if (i === 3) x += sway * .13;
      if (i >= 3) { x += support * .1; y += support * .05; }
      arm.pts[i].lerp(_tgt.set(x * arm.side, y, z), k);
    }
    arm.curve.updateArcLengths();
    writeTube(arm.geo, arm.curve, capsuleSamples(arm.curve.getLength(), .34, .33, ARM_NB, ARM_NC, false, true), armColor);
  }
  const WAVE_SIDE = -1; // Ami's right hand (viewer's left)
  const armWave = makeArm(WAVE_SIDE);
  const armHold = makeArm(-WAVE_SIDE);

  /* -------------------------------------------------------------- face */
  const eyeMat = track(new THREE.MeshPhysicalMaterial({ color: 0x08080c, roughness: .12, clearcoat: 1, clearcoatRoughness: .05, envMapIntensity: 1.4 }));
  const eyeGeo = track(new THREE.SphereGeometry(.128, 40, 28));
  const eyes: THREE.Object3D[] = [];
  const eyeHome: THREE.Vector3[] = [];
  for (const s of [-1, 1]) {
    const x = s * .59, y = 3.07, n = frontNormal(x, y);
    const pos = new THREE.Vector3(x, y, zFront(x, y)).addScaledVector(n, -.04);
    const pivot = new THREE.Group();
    pivot.position.copy(pos);
    pivot.lookAt(pos.clone().add(n));
    const eye = new THREE.Mesh(eyeGeo, eyeMat);
    eye.scale.set(1, 1.04, .72);
    pivot.add(eye);
    torso.add(pivot);
    eyes.push(pivot); eyeHome.push(pos.clone());
  }
  const SMILE = { cy: 3.093, R: .283, a: THREE.MathUtils.degToRad(62) };
  const smileY = (x: number) => SMILE.cy - Math.sqrt(Math.max(0, SMILE.R * SMILE.R - x * x));
  {
    const pts: THREE.Vector3[] = [];
    for (let i = 0; i <= 16; i++) {
      const a = -SMILE.a + 2 * SMILE.a * i / 16, x = SMILE.R * Math.sin(a), y = SMILE.cy - SMILE.R * Math.cos(a);
      pts.push(new THREE.Vector3(x, y, zFront(x, y) + .004));
    }
    const curve = new THREE.CatmullRomCurve3(pts);
    const smp = capsuleSamples(curve.getLength(), .026, .026, 40, 8, true, true);
    const geo = createTubeGeometry(smp.length, 14);
    writeTube(geo, curve, smp, (t, o) => { o.set(0.01, 0.01, 0.012); });
    torso.add(new THREE.Mesh(geo, track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .35 }))));
    disposables.push(geo);
  }
  const MOUTH_N = 24, MW = .2;
  const mouthGeo = track(new THREE.BufferGeometry());
  {
    const n = (MOUTH_N + 1) * 2;
    mouthGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(n * 3), 3).setUsage(THREE.DynamicDrawUsage));
    const col = new Float32Array(n * 3), dark = new THREE.Color("#3a1526"), pink = new THREE.Color("#d9647f"), c = new THREE.Color();
    const idx: number[] = [];
    for (let i = 0; i <= MOUTH_N; i++) {
      const x = -1 + 2 * i / MOUTH_N;
      dark.toArray(col, i * 6);
      c.copy(dark).lerp(pink, .75 * (1 - x * x)).toArray(col, i * 6 + 3);
      if (i < MOUTH_N) { const a = i * 2, b = a + 1, cc = a + 2, d = a + 3; idx.push(a, b, cc, cc, b, d); }
    }
    mouthGeo.setAttribute("color", new THREE.BufferAttribute(col, 3));
    mouthGeo.setIndex(idx);
  }
  const mouth = new THREE.Mesh(mouthGeo, track(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .75, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 })));
  mouth.visible = false;
  torso.add(mouth);
  function setMouth(open: number) {
    mouth.visible = open > .02;
    if (!mouth.visible) return;
    const p = mouthGeo.attributes.position.array as Float32Array;
    for (let i = 0; i <= MOUTH_N; i++) {
      const x = -MW + 2 * MW * i / MOUTH_N;
      const yt = smileY(x) + .006;
      const yb = yt - open * .2 * Math.pow(Math.max(0, 1 - (x / MW) ** 2), .75);
      p.set([x, yt, zFront(x, yt) + .016, x, yb, zFront(x, yb) + .016], i * 6);
    }
    mouthGeo.attributes.position.needsUpdate = true;
    mouthGeo.computeVertexNormals();
    mouthGeo.computeBoundingSphere();
  }

  /* -------------------------------------------------------------- antennae with glowing bulbs */
  const bulbMat = track(new THREE.MeshStandardMaterial({ color: 0xfff8d8, emissive: 0xffeb94, emissiveIntensity: 1.45, roughness: .45, map: grainTex }));
  const bulbGeo = track(new THREE.SphereGeometry(.2, 36, 24));
  const antennae: { s: number; grp: THREE.Group; halo: THREE.Sprite; ang: number; vel: number }[] = [];
  for (const s of [-1, 1]) {
    const grp = new THREE.Group();
    grp.position.set(s * .62, 3.96, 0);
    torso.add(grp);
    const pts = [[0, 0, 0], [s * .08, .24, 0], [s * .22, .48, -.01], [s * .4, .71, -.02]].map(([x, y, z]) => new THREE.Vector3(x, y, z));
    const curve = new THREE.CatmullRomCurve3(pts);
    const smp = capsuleSamples(curve.getLength(), .095, .042, 26, 0, false, false);
    const geo = createTubeGeometry(smp.length, 16);
    writeTube(geo, curve, smp, (t, o) => { o.copy(C.mint).lerp(C.mintTop, t * .6); });
    addMesh(new THREE.Mesh(geo, fuzzMat), grp);
    const bulb = new THREE.Mesh(bulbGeo, bulbMat);
    bulb.position.copy(pts[3]);
    grp.add(bulb); pickables.push(bulb);
    const halo = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: haloTex, color: 0xffe18a, transparent: true, depthWrite: false, opacity: .75 })));
    halo.scale.setScalar(1.3);
    halo.position.copy(pts[3]);
    grp.add(halo);
    const light = new THREE.PointLight(0xffe7a0, .55, 3.2, 2);
    light.position.copy(pts[3]);
    grp.add(light);
    antennae.push({ s, grp, halo, ang: 0, vel: 0 });
  }

  /* -------------------------------------------------------------- wings */
  const wingShape = new THREE.Shape();
  wingShape.moveTo(0, .18);
  wingShape.bezierCurveTo(.2, .36, .5, .42, .72, .34);
  wingShape.bezierCurveTo(.93, .27, .99, .07, .86, 0);
  wingShape.bezierCurveTo(.97, -.11, .9, -.29, .72, -.27);
  wingShape.bezierCurveTo(.66, -.41, .42, -.43, .34, -.3);
  wingShape.bezierCurveTo(.2, -.36, .06, -.26, 0, -.18);
  wingShape.lineTo(0, .18);
  const wingGeo = track(softExtrude(wingShape, { depth: .03, bevelEnabled: true, bevelThickness: .04, bevelSize: .035, bevelSegments: 6, curveSegments: 32 }));
  wingGeo.translate(0, 0, -.015);
  const wingTip = new THREE.Color("#fff1e6");
  setColors(wingGeo, (x, y, z, out) => { out.copy(C.wing).lerp(wingTip, smoothstep(.55, .95, x) * .5); });
  const wingMat = track(new THREE.MeshPhysicalMaterial({ vertexColors: true, map: grainTex, bumpMap: grainTex, bumpScale: 1, roughness: .62, sheen: .8, sheenColor: new THREE.Color("#fff8f0"), emissive: 0xf7d2b8, emissiveIntensity: .04, transparent: true, opacity: .94, side: THREE.DoubleSide }));
  const wings: { s: number; mesh: THREE.Mesh }[] = [];
  for (const s of [-1, 1]) {
    const w = new THREE.Mesh(wingGeo, wingMat);
    w.castShadow = true;
    w.position.set(s * .85, 2.6, -.45);
    w.scale.set(s * 1.06, .9, 1);
    w.rotation.set(0, s * .3, s * .15, "YZX");
    torso.add(w);
    wings.push({ s, mesh: w });
  }

  /* -------------------------------------------------------------- the glowing cloud Ami hugs */
  const cloud = new THREE.Group();
  const CLOUD_HOME = new THREE.Vector3(0, 1.97, 1.6);
  cloud.position.copy(CLOUD_HOME);
  torso.add(cloud);
  const cloudMat = track(new THREE.MeshPhysicalMaterial({ color: 0xf0e5b8, emissive: 0xf0d980, emissiveIntensity: .22, map: grainTex, bumpMap: grainTex, bumpScale: 1, roughness: .55, sheen: .6, sheenColor: new THREE.Color("#fffbe2") }));
  {
    // outline is a union of round lobes; every lobe swells into its own dome (p-norm blend keeps creases soft)
    const lobes = [[-.45, -.1, .2], [0, 0, .34], [.42, -.06, .22], [-.27, -.15, .21], [.25, -.15, .21]];
    const C0 = [-.01, -.08], NT = 200, NR = 22;
    const inside = (x: number, y: number) => lobes.some(([cx, cy, r]) => (x - cx) ** 2 + (y - cy) ** 2 <= r * r);
    const height = (x: number, y: number, a: number) => {
      let s = 0;
      for (const [cx, cy, r] of lobes) { const q = 1 - ((x - cx) ** 2 + (y - cy) ** 2) / (r * r); if (q > 0) s += (a * r * Math.sqrt(q)) ** 4; }
      return Math.pow(s, .25);
    };
    const edge: number[] = [];
    for (let i = 0; i < NT; i++) {
      const th = i / NT * Math.PI * 2, dx = Math.cos(th), dy = Math.sin(th);
      let t = .9; while (t > 0 && !inside(C0[0] + dx * t, C0[1] + dy * t)) t -= .0015;
      edge.push(t);
    }
    const sm = edge.map((_, i) => { let s = 0; for (let k = -2; k <= 2; k++) s += edge[(i + k + NT) % NT]; return s / 5; });
    const rows = 2 * NR - 1, pos: number[] = [], idx: number[] = [];
    pos.push(C0[0], C0[1], height(C0[0], C0[1], .55));
    for (let k = 1; k <= rows; k++) {
      const front = k < NR, rim = k === NR;
      const rho = Math.sin((front || rim ? k : 2 * NR - k) / NR * Math.PI / 2);
      for (let i = 0; i < NT; i++) {
        const th = i / NT * Math.PI * 2, x = C0[0] + Math.cos(th) * sm[i] * rho, y = C0[1] + Math.sin(th) * sm[i] * rho;
        pos.push(x, y, rim ? 0 : front ? height(x, y, .55) : -height(x, y, .36));
      }
    }
    pos.push(C0[0], C0[1], -height(C0[0], C0[1], .36));
    const row = (k: number, i: number) => 1 + (k - 1) * NT + ((i + NT) % NT), last = 1 + rows * NT;
    for (let i = 0; i < NT; i++) idx.push(0, row(1, i), row(1, i + 1));
    for (let k = 1; k < rows; k++) for (let i = 0; i < NT; i++) {
      const a = row(k, i), b = row(k, i + 1), c = row(k + 1, i + 1), d = row(k + 1, i);
      idx.push(a, d, c, a, c, b);
    }
    for (let i = 0; i < NT; i++) idx.push(row(rows, i), last, row(rows, i + 1));
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    const uv: number[] = []; for (let i = 0; i < pos.length; i += 3) uv.push(pos[i] / TILE * 1.6, pos[i + 1] / TILE * 1.6);
    geo.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    geo.setIndex(idx);
    geo.computeVertexNormals();
    addMesh(new THREE.Mesh(geo, cloudMat), cloud);
    const glow = new THREE.Sprite(track(new THREE.SpriteMaterial({ map: haloTex, color: 0xfff0a0, transparent: true, depthWrite: false, opacity: .3 })));
    glow.scale.set(2.1, 1.5, 1);
    glow.position.set(0, 0, -.12);
    cloud.add(glow);
    const cl = new THREE.PointLight(0xffeaa0, .22, 2.4, 2);
    cl.position.set(0, 0, -.05);
    cloud.add(cl);
  }

  /* -------------------------------------------------------------- soft ground shadows */
  const planeGeo = track(new THREE.PlaneGeometry(1, 1));
  for (const [sx, sz, x, z, o] of [[4.2, 2.4, -.75, -.25, .22], [2.9, 1.5, -.05, .02, .34]]) {
    const blob = new THREE.Mesh(planeGeo, track(new THREE.MeshBasicMaterial({ map: blobTex, color: new THREE.Color(shadowColor), transparent: true, opacity: o, depthWrite: false })));
    blob.rotation.x = -Math.PI / 2;
    blob.scale.set(sx, sz, 1);
    blob.position.set(x, .004, z);
    rig.add(blob);
  }

  /* -------------------------------------------------------------- framing */
  let fitW = 0, fitH = 0;
  function fit() {
    const w = container.clientWidth, h = container.clientHeight;
    if (w < 2 || h < 2) return;
    fitW = w; fitH = h;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    const tv = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    const d = Math.max((5.4 + headroom) / 2 / tv, 5.3 / 2 / (tv * camera.aspect));
    camera.position.set(0, target.y + .35, d);
    camera.lookAt(target);
    camera.updateProjectionMatrix();
  }
  fit();

  /* -------------------------------------------------------------- behaviour */
  let state: AmiState = "idle";
  let action: { name: AmiAction; t: number } | null = null;
  let hopT = -1, hopCount = 0; // happy / proud / excited hops
  let talking = false, talkT = 0, mouthSyl = 0, mouthT = -1;
  let nextBlink = 1.6, blinkT = -1;
  let spin = 0, spinVel = 0, dragging = false, dragX = 0, baseY = 0;
  let cloudUpS = 0, cloudShiftS = 0, idleFor = 0;
  const pointer = { x: 0, y: 0, inside: false };
  let elapsed = 0;

  const DURATION: Record<AmiAction, number> = { wave: 2.9, clap: 2.4, cheer: 2.2, point: 2.8, think: 3, dance: 3.9, twirl: 1.7, nod: 1.3, shake: 1.4, sleepy: 4.4 };
  const env = (g: number, rise: number, hold: number, fall: number) => smoothstep(0, rise, g) * (1 - smoothstep(rise + hold, rise + hold + fall, g));

  function kick(power: number) { for (const a of antennae) a.vel += a.s * power; }
  function play(name: AmiAction) {
    action = { name, t: 0 }; idleFor = 0;
    if (name === "wave" || name === "cheer" || name === "dance") kick(2.4);
    if (name === "wave") blinkT = 0;
  }
  function hop(count: number) { hopT = 0; hopCount = count; kick(2); idleFor = 0; }

  const tick = (dt: number) => {
    elapsed += dt;
    const t = elapsed, idleK = reduceMotion ? .3 : 1;
    const br = Math.sin(t * 2.1) * idleK;
    torso.scale.set(1 - .006 * br, 1 + .012 * br, 1 - .006 * br);

    // ---- action timeline: arm poses, body, face and cloud targets
    const L: ArmCmd = { pose: "rest", b: 0 }; // the waving side (viewer's left)
    const Rr: ArmCmd = { pose: "rest", b: 0 };
    let actHop = 0, spinY = 0, nodX = 0, shakeY = 0, tiltZ = 0, lidMin = 1, yawn = 0, glance = 0, lean = 0;
    let cloudUp = 0, cloudShift = 0, flap = 0;
    if (action) {
      action.t += dt;
      const g = action.t;
      switch (action.name) {
        case "wave": {
          const b = g < .45 ? easeOutBack(g / .45) : g < 2.35 ? 1 : g < 2.9 ? 1 - easeInOut((g - 2.35) / .55) : 0;
          const e = smoothstep(.28, .55, g) * (1 - smoothstep(2.05, 2.4, g));
          Object.assign(L, { pose: "up", b, sway: e * Math.sin((g - .28) * Math.PI * 2 * 1.9) });
          const lb = clamp(b, 0, 1);
          Rr.support = .6 * lb; cloudShift = lb; tiltZ = -WAVE_SIDE * .055 * lb; flap = e;
          break;
        }
        case "clap": {
          const e = env(g, .3, 1.6, .4);
          const b = e * (.72 + .28 * Math.sin(g * Math.PI * 2 * 2.5));
          Object.assign(L, { pose: "clap", b }); Object.assign(Rr, { pose: "clap", b });
          actHop = Math.max(0, Math.sin(g * Math.PI * 2 * 2.5)) * .05 * e; cloudUp = e;
          break;
        }
        case "cheer": {
          const e = env(g, .3, 1.4, .45), sw = .12 * Math.sin(g * Math.PI * 2 * 4) * e;
          Object.assign(L, { pose: "cheer", b: e, sway: sw }); Object.assign(Rr, { pose: "cheer", b: e, sway: -sw });
          actHop = Math.abs(Math.sin(g * Math.PI * 1.8)) * .2 * e; cloudUp = e; flap = e;
          break;
        }
        case "point": {
          const e = env(g, .35, 1.9, .45);
          Object.assign(Rr, { pose: "point", b: e, sway: .06 * Math.sin(g * Math.PI * 2 * 1.5) * e });
          L.support = .6 * e; cloudShift = -e; shakeY = .22 * e; glance = .02 * e;
          break;
        }
        case "think": {
          const e = env(g, .4, 2, .5);
          Object.assign(Rr, { pose: "chin", b: e });
          L.support = .6 * e; cloudShift = -e; tiltZ = -.09 * e; glance = .05 * e;
          break;
        }
        case "dance": {
          const e = env(g, .3, 3, .5), w = g * Math.PI * 2 * 1.6;
          Object.assign(L, { pose: "wide", b: e * (.5 + .5 * Math.sin(w)) }); Object.assign(Rr, { pose: "wide", b: e * (.5 + .5 * Math.sin(w + Math.PI)) });
          tiltZ = .12 * Math.sin(w) * e; actHop = Math.abs(Math.sin(w)) * .13 * e; shakeY = .25 * Math.sin(w / 2) * e; cloudUp = e; flap = e;
          break;
        }
        case "twirl": {
          const k = clamp(g / 1.4, 0, 1), e = env(g, .2, 1.1, .3);
          spinY = Math.PI * 2 * easeInOut(k); actHop = Math.sin(Math.PI * k) * .28;
          Object.assign(L, { pose: "wide", b: .6 * e }); Object.assign(Rr, { pose: "wide", b: .6 * e }); cloudUp = e; flap = e;
          break;
        }
        case "nod": nodX = .14 * Math.sin(g * Math.PI * 2 * 2.3) * env(g, .15, .85, .25); break;
        case "shake": shakeY = .22 * Math.sin(g * Math.PI * 2 * 2.6) * env(g, .15, .95, .25); break;
        case "sleepy": {
          const e = env(g, .6, 2.8, .7), s = env(g, 1, .9, .7);
          lidMin = 1 - .78 * e; yawn = env(g, .9, 1, .5) * .95; lean = -.06 * s;
          Object.assign(L, { pose: "cheer", b: .55 * s }); Object.assign(Rr, { pose: "cheer", b: .55 * s }); cloudUp = s;
          break;
        }
      }
      if (g > DURATION[action.name]) action = null;
    }
    poseArm(armWave, L, dt);
    poseArm(armHold, Rr, dt);

    // hops from state changes
    let hopY = 0;
    if (hopT >= 0) {
      hopT += dt;
      const k = hopT / .55;
      if (k < hopCount) { hopY = Math.sin(Math.PI * (k % 1)) * (state === "happy" ? .22 : .38); flap = Math.max(flap, 1); }
      else hopT = -1;
    }

    // posture per state
    const st = state;
    let sLean = 0, sTilt = 0, sNod = 0, bob = 0;
    if (st === "listening") { sLean = .09; sTilt = Math.sin(t * 1.4) * .02; }
    else if (st === "thinking") { sTilt = .1; sNod = -.05; }
    else if (st === "curious") { sTilt = Math.sin(t * 2.2) * .09; }
    else if (st === "supportive") { sTilt = Math.sin(t * 1.1) * .04; bob = Math.sin(t * 1.1) * .03; }
    rig.rotation.z += ((tiltZ + sTilt) - rig.rotation.z) * Math.min(1, dt * 6);
    const tx = sLean + sNod + lean + (pointer.inside && !dragging ? pointer.y * .06 : 0);
    rig.rotation.x += (tx - rig.rotation.x) * Math.min(1, dt * 4);
    rig.rotation.x += nodX * .25;
    rig.position.y = hopY + actHop + bob * idleK;

    // drag spin springs back; otherwise follow the pointer a little
    if (!dragging) { spinVel += (-spin * 30 - spinVel * 6) * dt; spin += spinVel * dt; }
    const look = pointer.inside && !dragging ? pointer.x * .3 : 0;
    baseY += (spin + look - baseY) * Math.min(1, dt * (dragging ? 18 : 4));
    rig.rotation.y = baseY + spinY + shakeY;

    // the cloud rests in the hands, slides into the free hand, and floats above the head when both hands are busy
    cloudUpS += (cloudUp - cloudUpS) * Math.min(1, dt * 4);
    cloudShiftS += (cloudShift - cloudShiftS) * Math.min(1, dt * 8);
    const hoverY = 4.78 + Math.sin(t * 3) * .05;
    cloud.position.set(
      CLOUD_HOME.x - WAVE_SIDE * .2 * cloudShiftS * (1 - cloudUpS),
      THREE.MathUtils.lerp(CLOUD_HOME.y - .04 * Math.abs(cloudShiftS) + Math.sin(t * 2.1) * .006 * idleK, hoverY, cloudUpS),
      THREE.MathUtils.lerp(CLOUD_HOME.z, .95, cloudUpS),
    );
    cloud.rotation.z = WAVE_SIDE * -.1 * cloudShiftS + Math.sin(t * 2) * .12 * cloudUpS;
    cloud.scale.setScalar(1 - .15 * cloudUpS);

    // antennae springs: perk up when listening, wiggle when thinking
    const thinking = st === "thinking" || action?.name === "think";
    for (const a of antennae) {
      let tgt = .045 * Math.sin(t * 1.6 + a.s * 1.3) * idleK;
      if (st === "listening") tgt += -a.s * .12;
      if (thinking) tgt += .12 * Math.sin(t * 7 + a.s);
      a.vel += (-55 * (a.ang - tgt) - 4.2 * a.vel) * dt;
      a.ang += a.vel * dt;
      a.grp.rotation.z = a.ang;
      a.halo.material.opacity = .68 + .1 * Math.sin(t * 2.4 + a.s);
    }
    const glowBoost = st === "listening" || st === "supportive" ? .35 : 0;
    bulbMat.emissiveIntensity = (1.4 + glowBoost + .15 * Math.sin(t * 2.4)) * (lidMin < .9 ? .7 : 1);

    for (const w of wings) w.mesh.rotation.y = w.s * (.3 + .07 * Math.sin(t * 3.1) * idleK + .22 * flap * Math.sin(t * 15));

    // eyes: blink, sleepy lids, glance up while thinking
    if (blinkT < 0 && t > nextBlink) blinkT = 0;
    let lid = 1;
    if (blinkT >= 0) {
      blinkT += dt;
      lid = 1 - .92 * Math.sin(Math.PI * clamp(blinkT / .16, 0, 1));
      if (blinkT > .16) { blinkT = -1; nextBlink = t + 2.4 + Math.random() * 3; }
    }
    const lookUp = (st === "thinking" ? .05 : 0) + glance;
    eyes.forEach((e, i) => { e.scale.y = Math.min(lid, lidMin); e.position.y = eyeHome[i].y + lookUp; });

    // mouth: live while the voice speaks, else syllable-timed; a yawn opens it wide
    let open = 0;
    if (talking) { talkT += dt; open = (.45 + .45 * Math.abs(Math.sin(talkT * 11))) * (.75 + .25 * Math.sin(talkT * 3.7)); }
    else if (mouthT >= 0) {
      mouthT += dt; const k = mouthT / .19;
      if (k < mouthSyl) open = Math.sin(Math.PI * (k % 1)) * .9; else mouthT = -1;
    }
    setMouth(Math.max(open, yawn));

    // a long quiet spell makes Ami a little sleepy
    if (!action && hopT < 0 && !talking && !pointer.inside && state === "idle") { idleFor += dt; if (idleFor > 45 && !reduceMotion) play("sleepy"); }
    else idleFor = 0;
  };

  /* -------------------------------------------------------------- loop, visibility, input */
  const clock = new THREE.Clock();
  let visible = true, raf = 0, disposed = false;
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), 1 / 20);
    if (!visible || document.hidden) return;
    if (container.clientWidth !== fitW || container.clientHeight !== fitH) fit();
    tick(dt);
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);
  const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { rootMargin: "120px" });
  io.observe(container);

  const ray = new THREE.Raycaster(), ndc = new THREE.Vector2();
  let down: { x: number; y: number; t: number } | null = null;
  const onDown = (e: PointerEvent) => {
    down = { x: e.clientX, y: e.clientY, t: performance.now() };
    if (interactive) { dragging = true; dragX = e.clientX; }
  };
  const onMove = (e: PointerEvent) => {
    const r = canvas.getBoundingClientRect();
    pointer.x = (e.clientX - r.left) / r.width * 2 - 1;
    pointer.y = (e.clientY - r.top) / r.height * 2 - 1;
    pointer.inside = true;
    if (dragging && down) { spin += (e.clientX - dragX) * .012; dragX = e.clientX; }
  };
  const onUp = (e: PointerEvent) => {
    dragging = false;
    if (!down) return;
    const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y), dt = performance.now() - down.t;
    down = null;
    if (moved > 6 || dt > 450 || !onTap) return;
    const r = canvas.getBoundingClientRect();
    ndc.set((e.clientX - r.left) / r.width * 2 - 1, -(e.clientY - r.top) / r.height * 2 + 1);
    ray.setFromCamera(ndc, camera);
    if (ray.intersectObjects(pickables, false).length) onTap();
  };
  const onLeave = () => { pointer.inside = false; dragging = false; };
  canvas.addEventListener("pointerdown", onDown);
  canvas.addEventListener("pointermove", onMove);
  window.addEventListener("pointerup", onUp);
  canvas.addEventListener("pointerleave", onLeave);
  if (onTap || interactive) canvas.style.cursor = interactive ? "grab" : "pointer";

  /* ------------------------------------------------------------ wardrobe */
  // Accessories are felt toys like Ami: soft matte fabric with the same grain.
  const felt = (color: string, extra: THREE.MeshPhysicalMaterialParameters = {}) => track(new THREE.MeshPhysicalMaterial({ color, map: grainTex, bumpMap: grainTex, bumpScale: .6, roughness: .72, sheen: .7, sheenColor: new THREE.Color("#ffffff"), ...extra }));
  const geo = <T extends THREE.BufferGeometry>(g: T) => track(g);
  const HEAD_TOP = 4.165;
  const builders: Record<string, () => THREE.Object3D> = {
    "party-hat": () => {
      const g = new THREE.Group();
      const cone = new THREE.Mesh(geo(new THREE.ConeGeometry(.42, .95, 40, 1, true)), felt("#c9b6f2", { side: THREE.DoubleSide }));
      cone.position.y = .47; g.add(cone);
      for (const [y, r, c] of [[.18, .36, "#ffd98f"], [.5, .2, "#9fdcbc"]] as const) { const ring = new THREE.Mesh(geo(new THREE.TorusGeometry(r, .045, 10, 40)), felt(c)); ring.rotation.x = Math.PI / 2; ring.position.y = y; g.add(ring); }
      const pom = new THREE.Mesh(geo(new THREE.SphereGeometry(.14, 20, 14)), felt("#ffb3c7")); pom.position.y = .98; g.add(pom);
      g.position.set(-.05, HEAD_TOP - .1, .05); g.rotation.z = .12; return g;
    },
    bow: () => {
      const g = new THREE.Group(); const m = felt("#ff9fb8");
      for (const s of [-1, 1]) { const lobe = new THREE.Mesh(geo(new THREE.SphereGeometry(.26, 24, 16)), m); lobe.scale.set(1.1, .7, .45); lobe.position.x = s * .28; lobe.rotation.z = s * .35; g.add(lobe); }
      const knot = new THREE.Mesh(geo(new THREE.SphereGeometry(.12, 16, 12)), m); knot.scale.set(1, 1, .8); g.add(knot);
      g.position.set(.42, HEAD_TOP - .12, .25); g.rotation.set(-.3, 0, -.35); return g;
    },
    flower: () => {
      const g = new THREE.Group(); const petal = felt("#fffaf0");
      for (let i = 0; i < 7; i++) { const p = new THREE.Mesh(geo(new THREE.SphereGeometry(.13, 16, 12)), petal); const a = i / 7 * Math.PI * 2; p.scale.set(1.25, .7, .45); p.position.set(Math.cos(a) * .18, Math.sin(a) * .18, 0); p.rotation.z = a; g.add(p); }
      const mid = new THREE.Mesh(geo(new THREE.SphereGeometry(.11, 16, 12)), felt("#ffd45e")); mid.position.z = .04; g.add(mid);
      g.position.set(-.48, HEAD_TOP - .2, .42); g.rotation.set(-.6, -.3, .2); return g;
    },
    beanie: () => {
      const g = new THREE.Group(); const m = felt("#c9b6f2");
      const cap = new THREE.Mesh(geo(new THREE.SphereGeometry(.92, 40, 24, 0, Math.PI * 2, 0, Math.PI * .42)), m); cap.scale.set(1.08, .9, .98); g.add(cap);
      const cuff = new THREE.Mesh(geo(new THREE.TorusGeometry(.92, .12, 12, 48)), felt("#b49fe6")); cuff.rotation.x = Math.PI / 2; cuff.scale.set(1.08, .98, 1); cuff.position.y = .2; g.add(cuff);
      const pom = new THREE.Mesh(geo(new THREE.SphereGeometry(.22, 20, 14)), felt("#fff3d6")); pom.position.y = .88; g.add(pom);
      g.position.set(0, HEAD_TOP - .78, .02); return g;
    },
    headphones: () => {
      const g = new THREE.Group(); const band = felt("#9fdcbc"); const cup = felt("#fff3d6");
      const arc = new THREE.Mesh(geo(new THREE.TorusGeometry(1.32, .075, 12, 48, Math.PI)), band); g.add(arc);
      for (const s of [-1, 1]) { const c = new THREE.Mesh(geo(new THREE.CylinderGeometry(.3, .3, .22, 32)), cup); c.rotation.z = Math.PI / 2; c.position.set(s * 1.34, 0, 0); g.add(c); const pad = new THREE.Mesh(geo(new THREE.CylinderGeometry(.24, .24, .06, 28)), band); pad.rotation.z = Math.PI / 2; pad.position.set(s * 1.47, 0, 0); g.add(pad); }
      g.position.set(0, 3.2, .05); return g;
    },
    crown: () => {
      const g = new THREE.Group(); const gold = track(new THREE.MeshPhysicalMaterial({ color: "#f3c143", metalness: .85, roughness: .3, clearcoat: .6 }));
      const ring = new THREE.Mesh(geo(new THREE.CylinderGeometry(.46, .5, .22, 40, 1, true)), gold); (ring.material as THREE.Material).side = THREE.DoubleSide; g.add(ring);
      for (let i = 0; i < 5; i++) { const a = i / 5 * Math.PI * 2; const spike = new THREE.Mesh(geo(new THREE.ConeGeometry(.1, .26, 16)), gold); spike.position.set(Math.sin(a) * .46, .22, Math.cos(a) * .46); g.add(spike); const gem = new THREE.Mesh(geo(new THREE.SphereGeometry(.055, 12, 10)), felt(i % 2 ? "#9fdcbc" : "#ff9fb8")); gem.position.set(Math.sin(a) * .5, 0, Math.cos(a) * .5); g.add(gem); }
      g.position.set(0, HEAD_TOP - .02, 0); g.rotation.x = -.08; return g;
    },
    glasses: () => {
      const g = new THREE.Group(); const frame = track(new THREE.MeshPhysicalMaterial({ color: "#8fb8ee", roughness: .35, clearcoat: .8 }));
      for (const s of [-1, 1]) { const x = s * .59, y = 3.07, n = frontNormal(x, y); const r = new THREE.Mesh(geo(new THREE.TorusGeometry(.24, .04, 12, 40)), frame); r.position.set(x, y, zFront(x, y)).addScaledVector(n, .12); r.lookAt(r.position.clone().add(n)); g.add(r); }
      const bridge = new THREE.Mesh(geo(new THREE.TorusGeometry(.17, .035, 10, 24, Math.PI)), frame); bridge.position.set(0, 3.12, zFront(0, 3.12) + .1); g.add(bridge);
      return g;
    },
    "star-glasses": () => {
      const g = new THREE.Group(); const frame = track(new THREE.MeshPhysicalMaterial({ color: "#ffd45e", roughness: .35, clearcoat: .8 })); const lens = track(new THREE.MeshPhysicalMaterial({ color: "#c9b6f2", transparent: true, opacity: .55, roughness: .1 }));
      const star = new THREE.Shape(); for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? .13 : .3; const p = [Math.cos(a) * r, Math.sin(a) * r] as const; if (i) star.lineTo(...p); else star.moveTo(...p); } star.closePath();
      const sg = geo(new THREE.ExtrudeGeometry(star, { depth: .05, bevelEnabled: true, bevelSize: .03, bevelThickness: .02, bevelSegments: 2 }));
      for (const s of [-1, 1]) { const x = s * .59, y = 3.07, n = frontNormal(x, y); const m = new THREE.Mesh(sg, frame); m.position.set(x, y, zFront(x, y)).addScaledVector(n, .1); m.lookAt(m.position.clone().add(n)); g.add(m); const l = new THREE.Mesh(sg, lens); l.scale.setScalar(.7); l.position.copy(m.position).addScaledVector(n, .05); l.quaternion.copy(m.quaternion); g.add(l); }
      return g;
    },
    "bow-tie": () => {
      const g = new THREE.Group(); const m = felt("#8fb8ee");
      for (const s of [-1, 1]) { const w = new THREE.Mesh(geo(new THREE.ConeGeometry(.2, .36, 4)), m); w.rotation.z = s * Math.PI / 2; w.position.x = s * .19; w.scale.set(1, 1, .45); g.add(w); }
      const knot = new THREE.Mesh(geo(new THREE.SphereGeometry(.1, 14, 10)), felt("#fff3d6")); g.add(knot);
      g.position.set(0, 2.5, zFront(0, 2.5) + .06); return g;
    },
    scarf: () => {
      const g = new THREE.Group(); const m = felt("#ffb3c7");
      const loop = new THREE.Mesh(geo(new THREE.TorusGeometry(1.36, .11, 14, 64)), m); loop.rotation.x = Math.PI / 2; loop.scale.set(1, BODY_Z * 1.01, 1); g.add(loop);
      const tail = new THREE.Mesh(geo(new THREE.BoxGeometry(.28, .62, .1)), m); tail.position.set(.52, -.34, zFront(.52, 2.1) + .08); tail.rotation.z = .14; g.add(tail);
      for (const y of [-.12, -.3, -.48]) { const stripe = new THREE.Mesh(geo(new THREE.BoxGeometry(.29, .06, .11)), felt("#fff3d6")); stripe.position.set(.52 + y * -.14, -.34 + y + .34, zFront(.52, 2.1) + .085); stripe.rotation.z = .14; g.add(stripe); }
      g.position.y = 2.42; return g;
    },
  };
  const worn: Partial<Record<keyof AmiOutfit, { id: string; obj: THREE.Object3D }>> = {};
  function setOutfit(outfit: AmiOutfit) {
    for (const slot of ["head", "face", "neck"] as const) {
      const id = outfit[slot];
      if (worn[slot]?.id === id) continue;
      if (worn[slot]) { torso.remove(worn[slot]!.obj); delete worn[slot]; }
      const build = id ? builders[id] : undefined;
      if (id && build) { const obj = build(); obj.traverse((o) => { if ((o as THREE.Mesh).isMesh) { o.castShadow = true; } }); torso.add(obj); worn[slot] = { id, obj }; kick(1.2); }
    }
  }

  return {
    setOutfit,
    setState(next) {
      if (next === state) return;
      state = next;
      if (next === "greeting") play("wave");
      else if (next === "happy") hop(2);
      else if (next === "excited") { hop(2); play("cheer"); }
      else if (next === "proud") play("cheer");
      else if (next === "thinking") play("think");
      else if (next === "listening" || next === "curious") kick(1.4);
    },
    play,
    setTalking(next) { talking = next; if (next) talkT = 0; },
    mouthText(text) { mouthSyl = syllables(text); mouthT = 0; },
    wave: () => play("wave"),
    dispose() {
      if (disposed) return;
      disposed = true;
      cancelAnimationFrame(raf);
      io.disconnect();
      canvas.removeEventListener("pointerdown", onDown);
      canvas.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      canvas.removeEventListener("pointerleave", onLeave);
      for (const arm of [armWave, armHold]) arm.geo.dispose();
      for (const d of disposables) d.dispose();
      renderer.dispose();
      renderer.forceContextLoss();
      canvas.remove();
    },
  };
}
