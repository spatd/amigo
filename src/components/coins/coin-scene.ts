/**
 * The Ami coin as a real 3D object: a lathe-turned coin with a raised rim and
 * Ami's silhouette stamped on both faces, in polished metal. Browser-only.
 */
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { CoinTone } from "@/components/coins/ami-coin";

const METAL: Record<CoinTone, { color: string; emboss: string }> = {
  gold: { color: "#f3c143", emboss: "#e0a92a" },
  mint: { color: "#86d9b2", emboss: "#58b98f" },
  lilac: { color: "#c6b2f0", emboss: "#9f86dc" },
};

export type CoinSceneController = { celebrate: () => void; dispose: () => void };

export function createCoinScene(container: HTMLElement, tone: CoinTone = "gold", count = 1): CoinSceneController {
  const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0, 0);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  const canvas = renderer.domElement;
  canvas.style.cssText = "display:block;width:100%;height:100%";
  canvas.setAttribute("aria-hidden", "true");
  container.appendChild(canvas);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const env = pmrem.fromScene(new RoomEnvironment(), 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 1.1;
  const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 4, 5); scene.add(key);
  scene.add(new THREE.HemisphereLight(0xffffff, 0x4fa9a6, .6));

  const camera = new THREE.PerspectiveCamera(30, 1, .1, 50);
  camera.position.set(0, 0, 7.2);

  // coin body: rim, recessed field, rounded edge (lathe around Y, then turned to face the camera)
  const profile = [[0, -.07], [.74, -.07], [.79, -.12], [.95, -.12], [1, -.08], [1, .08], [.95, .12], [.79, .12], [.74, .07], [0, .07]].map(([x, y]) => new THREE.Vector2(x, y));
  const bodyGeo = new THREE.LatheGeometry(profile, 96);
  bodyGeo.rotateX(Math.PI / 2);
  const m = METAL[tone];
  const metal = new THREE.MeshPhysicalMaterial({ color: m.color, metalness: 1, roughness: .26, clearcoat: .6, clearcoatRoughness: .2 });
  const stamp = new THREE.MeshPhysicalMaterial({ color: m.emboss, metalness: 1, roughness: .38 });

  // Ami silhouette (gumdrop body + two antenna bulbs), extruded as a raised stamp
  const s = new THREE.Shape();
  s.moveTo(-.4, -.32);
  s.lineTo(-.4, -.05);
  s.bezierCurveTo(-.4, .32, -.22, .46, 0, .46);
  s.bezierCurveTo(.22, .46, .4, .32, .4, -.05);
  s.lineTo(.4, -.32);
  s.bezierCurveTo(.4, -.46, -.4, -.46, -.4, -.32);
  const bulbs = [[-.34, .7], [.34, .7]] as const;
  const stampGeo = new THREE.ExtrudeGeometry(s, { depth: .03, bevelEnabled: true, bevelThickness: .02, bevelSize: .02, bevelSegments: 3, curveSegments: 24 });
  const bulbGeo = new THREE.CylinderGeometry(.11, .11, .05, 24); bulbGeo.rotateX(Math.PI / 2);
  const stalkGeo = new THREE.BoxGeometry(.06, .3, .04);
  const eyeGeo = new THREE.CylinderGeometry(.045, .045, .03, 16); eyeGeo.rotateX(Math.PI / 2);
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: "#5c3f08", metalness: .6, roughness: .5 });

  function makeCoin() {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(bodyGeo, metal));
    for (const side of [1, -1]) {
      const face = new THREE.Group();
      face.position.z = side * .07;
      if (side < 0) face.rotation.y = Math.PI;
      const body = new THREE.Mesh(stampGeo, stamp); body.position.y = -.1; face.add(body);
      for (const [bx, by] of bulbs) {
        const b = new THREE.Mesh(bulbGeo, stamp); b.position.set(bx, by - .1, .025); face.add(b);
        const st = new THREE.Mesh(stalkGeo, stamp); st.position.set(bx * .62, by - .27, .02); st.rotation.z = -Math.sign(bx) * .45; face.add(st);
      }
      for (const ex of [-.15, .15]) { const e = new THREE.Mesh(eyeGeo, eyeMat); e.position.set(ex, .08, .055); face.add(e); }
      g.add(face);
    }
    g.scale.setScalar(1.25);
    return g;
  }

  const coins: { g: THREE.Group; phase: number; x: number }[] = [];
  for (let i = 0; i < count; i++) {
    const g = makeCoin();
    const x = count === 1 ? 0 : (i - (count - 1) / 2) * 1.4;
    g.position.x = x;
    scene.add(g);
    coins.push({ g, phase: i * 1.3, x });
  }

  let w = 0, h = 0;
  const fit = () => {
    const cw = container.clientWidth, ch = container.clientHeight;
    if (cw < 2 || ch < 2 || (cw === w && ch === h)) return;
    w = cw; h = ch;
    renderer.setSize(cw, ch, false);
    camera.aspect = cw / ch;
    // whole row (spacing 1.4, coin diameter 2.5 plus hop/tilt margin) must fit horizontally
    const span = (count - 1) * 1.4 + 3;
    camera.position.z = Math.max(5.6, span / (2 * Math.tan(THREE.MathUtils.degToRad(15)) * camera.aspect) + .5);
    camera.updateProjectionMatrix();
  };

  let boost = 0, hop = 0, t = 0, raf = 0, visible = true;
  const clock = new THREE.Clock();
  const loop = () => {
    raf = requestAnimationFrame(loop);
    const dt = Math.min(clock.getDelta(), .05);
    if (!visible || document.hidden) return;
    fit();
    t += dt;
    boost = Math.max(0, boost - dt * 1.6);
    hop = Math.max(0, hop - dt * 1.8);
    const speed = reduce ? .25 : .9 + boost * 9;
    for (const c of coins) {
      c.g.rotation.y += dt * speed;
      c.g.position.y = Math.sin(t * 1.8 + c.phase) * .08 + Math.sin(Math.PI * Math.min(1, 1 - hop)) * .6 * (hop > 0 ? 1 : 0);
      c.g.rotation.x = Math.sin(t * 1.2 + c.phase) * .12;
    }
    renderer.render(scene, camera);
  };
  raf = requestAnimationFrame(loop);
  const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
  io.observe(container);

  return {
    celebrate() { boost = 1; hop = 1; },
    dispose() {
      cancelAnimationFrame(raf); io.disconnect();
      for (const x of [bodyGeo, stampGeo, bulbGeo, stalkGeo, eyeGeo, metal, stamp, eyeMat, env, pmrem]) x.dispose();
      renderer.dispose(); renderer.forceContextLoss(); canvas.remove();
    },
  };
}
