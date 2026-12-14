import { useEffect, useRef, useState } from "react";
import * as THREE from "three";

// ─────────────────────────────────────────────────────────────────────────────
// EDIT THESE to tweak how the two characters look (colours are hex strings).
// Character 0 walks on the left, character 1 on the right.
// ─────────────────────────────────────────────────────────────────────────────
const CHARACTERS = [
  {
    skin: "#c98f6b",
    hair: "#1d1416",
    kurta: "#f08fa6",
    dupatta: "#fbf7f4", // set to null for no dupatta
    pants: "#f7f3ee",
    shoe: "#c77a95",
    glasses: "#222222",
    earrings: true,
    lanyard: false,
  },
  {
    skin: "#cf9570",
    hair: "#1d1416",
    kurta: "#e48a95",
    dupatta: "#c9677a",
    pants: "#8e1f3a",
    shoe: "#8a8a78",
    glasses: "#c9a86a",
    earrings: false,
    lanyard: true,
  },
];

const SPACING_HELD = 0.86;
const SPACING_FREE = 1.3;
const SPACING_HUG = 0.5;
const SHOULDER_X = 0.27;
const ARM_REACH = 0.57;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;

// ── helpers ──────────────────────────────────────────────────────────────────
const std = (color, rough = 0.85) =>
  new THREE.MeshStandardMaterial({ color, roughness: rough });

function mesh(geo, mat, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
}

function emojiTexture(emoji) {
  const c = document.createElement("canvas");
  c.width = c.height = 64;
  const g = c.getContext("2d");
  g.font = "46px serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(emoji, 32, 36);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// deterministic pseudo-random so the world looks the same every time
function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

// ── character (a small joint hierarchy = the "rig") ─────────────────────────
// Modelled facing +z. Local -x is the character's RIGHT, +x is LEFT.
function makeCharacter(c) {
  const skin = std(c.skin, 0.7);
  const kurta = std(c.kurta);
  const pants = std(c.pants);
  const hair = std(c.hair, 0.6);
  const shoe = std(c.shoe);
  const dark = std("#2a1a1a", 0.5);
  const gold = std("#e8b84a", 0.3);

  const root = new THREE.Group();
  const hips = new THREE.Group();
  hips.position.y = 0.93;
  root.add(hips);

  // torso (kurta)
  const body = mesh(new THREE.CylinderGeometry(0.22, 0.3, 0.86, 24), kurta, 0, 0.1, 0);
  body.scale.z = 0.75;
  const shoulders = mesh(new THREE.SphereGeometry(0.23, 20, 14), kurta, 0, 0.53, 0);
  shoulders.scale.set(1.05, 0.42, 0.78);
  const neck = mesh(new THREE.CylinderGeometry(0.06, 0.07, 0.12, 12), skin, 0, 0.62, 0);
  hips.add(body, shoulders, neck);

  // dupatta: neck wrap + front panel
  if (c.dupatta) {
    const d = std(c.dupatta, 0.9);
    const wrap = mesh(new THREE.TorusGeometry(0.22, 0.05, 8, 28), d, 0, 0.52, 0);
    wrap.rotation.x = Math.PI / 2;
    wrap.scale.set(1.05, 0.8, 1);
    const front = mesh(new THREE.BoxGeometry(0.13, 0.6, 0.03), d, 0.1, 0.22, 0.2);
    front.rotation.z = 0.06;
    const back = mesh(new THREE.BoxGeometry(0.14, 0.55, 0.03), d, -0.1, 0.24, -0.2);
    hips.add(wrap, front, back);
  }
  if (c.lanyard) {
    const red = std("#c0222e", 0.6);
    const strap = mesh(new THREE.BoxGeometry(0.025, 0.46, 0.01), red, 0, 0.32, 0.2);
    const card = mesh(new THREE.BoxGeometry(0.07, 0.1, 0.01), std("#ffffff"), 0, 0.05, 0.21);
    hips.add(strap, card);
  }

  // head
  const head = new THREE.Group();
  head.position.y = 0.82;
  hips.add(head);
  const skull = mesh(new THREE.SphereGeometry(0.2, 28, 20), skin, 0, 0, 0);
  skull.scale.y = 1.05;
  const cap = mesh(
    new THREE.SphereGeometry(0.215, 28, 16, 0, Math.PI * 2, 0, Math.PI / 2),
    hair,
    0,
    0.01,
    -0.02
  );
  cap.rotation.x = -0.7;
  const bun = mesh(new THREE.SphereGeometry(0.1, 16, 12), hair, 0, -0.03, -0.2);
  head.add(skull, cap, bun);

  for (const sx of [-1, 1]) {
    head.add(mesh(new THREE.SphereGeometry(0.024, 10, 8), dark, sx * 0.07, 0.01, 0.186));
    const ring = mesh(
      new THREE.TorusGeometry(0.062, 0.009, 8, 24),
      std(c.glasses, 0.4),
      sx * 0.075,
      0.012,
      0.2
    );
    head.add(ring);
    if (c.earrings) head.add(mesh(new THREE.SphereGeometry(0.02, 8, 8), gold, sx * 0.2, -0.07, 0));
  }
  head.add(mesh(new THREE.BoxGeometry(0.03, 0.008, 0.008), std(c.glasses, 0.4), 0, 0.02, 0.205));
  const smile = mesh(new THREE.TorusGeometry(0.045, 0.006, 6, 16, Math.PI), dark, 0, -0.06, 0.19);
  smile.rotation.z = Math.PI;
  head.add(smile);
  head.add(mesh(new THREE.SphereGeometry(0.013, 8, 8), std("#d62839", 0.4), 0, 0.075, 0.2));

  // arms: shoulder -> elbow (rotatable joints)
  const arms = {};
  for (const [key, sx] of [["R", -1], ["L", 1]]) {
    const shoulder = new THREE.Group();
    shoulder.position.set(sx * SHOULDER_X, 0.5, 0);
    shoulder.rotation.order = "YXZ";
    const upper = mesh(new THREE.CapsuleGeometry(0.055, 0.2, 6, 10), kurta, 0, -0.15, 0);
    const elbow = new THREE.Group();
    elbow.position.y = -0.3;
    const fore = mesh(new THREE.CapsuleGeometry(0.042, 0.16, 6, 10), skin, 0, -0.12, 0);
    const hand = mesh(new THREE.SphereGeometry(0.05, 12, 10), skin, 0, -0.27, 0);
    elbow.add(fore, hand);
    shoulder.add(upper, elbow);
    hips.add(shoulder);
    arms[key] = { shoulder, elbow, sx };
  }

  // legs: hip -> knee
  const legs = {};
  for (const [key, sx] of [["R", -1], ["L", 1]]) {
    const hip = new THREE.Group();
    hip.position.set(sx * 0.09, -0.02, 0);
    const thigh = mesh(new THREE.CapsuleGeometry(0.07, 0.3, 6, 10), pants, 0, -0.22, 0);
    const knee = new THREE.Group();
    knee.position.y = -0.44;
    const shin = mesh(new THREE.CapsuleGeometry(0.055, 0.28, 6, 10), pants, 0, -0.2, 0);
    const foot = mesh(new THREE.BoxGeometry(0.11, 0.05, 0.24), shoe, 0, -0.43, 0.05);
    knee.add(shin, foot);
    hip.add(thigh, knee);
    hips.add(hip);
    legs[key] = { hip, knee };
  }

  root.position.y = -0.03;
  return { root, hips, head, arms, legs };
}

function poseCharacter(ch, idx, s) {
  const p = s.phase;
  const w = s.walk;
  const hold = s.hold * (1 - s.hug);
  const hug = s.hug;

  // legs (opposite phase each side)
  ch.legs.R.hip.rotation.x = -Math.sin(p) * 0.6 * w;
  ch.legs.R.knee.rotation.x = Math.max(0, Math.cos(p)) * 0.8 * w;
  ch.legs.L.hip.rotation.x = Math.sin(p) * 0.6 * w;
  ch.legs.L.knee.rotation.x = Math.max(0, -Math.cos(p)) * 0.8 * w;

  const bob = Math.abs(Math.sin(p)) * 0.035 * w;
  ch.hips.position.y = 0.93 + bob + Math.sin(s.t * 2) * 0.004;

  // arm swing, then blend into hold-hands / hug
  const swing = { R: Math.sin(p) * 0.5 * w, L: -Math.sin(p) * 0.5 * w };
  const inner = idx === 0 ? "R" : "L";
  const holdSwing = Math.sin(p) * 0.15 * w;
  const a = Math.asin(clamp((s.spacing / 2 - SHOULDER_X) / ARM_REACH, 0, 0.9));

  for (const key of ["R", "L"]) {
    const arm = ch.arms[key];
    let x = swing[key];
    let z = 0;
    let y = 0;
    let elbow = -0.1 * w;
    if (key === inner) {
      x = lerp(x, -0.2 + holdSwing, hold);
      z = arm.sx * a * hold;
      elbow = lerp(elbow, -0.25, hold);
    }
    x = lerp(x, -1.3, hug);
    y = -arm.sx * 0.8 * hug;
    elbow = lerp(elbow, -0.3, hug);
    arm.shoulder.rotation.set(x, y, z);
    arm.elbow.rotation.x = elbow;
  }

  ch.hips.rotation.x = -0.1 * hug;
  ch.head.rotation.z = (idx === 0 ? 0.14 : -0.14) * hug + Math.sin(s.t * 1.3 + idx) * 0.02;
  ch.head.rotation.y = Math.sin(s.t * 0.8 + idx * 2) * 0.05 * (1 - hug);
}

// ── world ────────────────────────────────────────────────────────────────────
function buildWorld(scene, scroll) {
  const L = 36;
  const rand = rng(7);

  const ground = mesh(new THREE.PlaneGeometry(80, 60), std("#d5ecc8", 1), 0, 0, 0);
  ground.rotation.x = -Math.PI / 2;
  const path = mesh(new THREE.PlaneGeometry(80, 3.4), std("#f3dccb", 1), 0, 0.003, 0);
  path.rotation.x = -Math.PI / 2;
  scene.add(ground, path);

  const stoneMat = std("#e9cdb9", 1);
  const stoneGeo = new THREE.BoxGeometry(0.5, 0.01, 0.3);
  for (let i = 0; i < 30; i++) {
    const m = new THREE.Mesh(stoneGeo, stoneMat);
    m.position.y = 0.01;
    scene.add(m);
    scroll.push({ obj: m, base: (i / 30) * L - L / 2, z: (rand() - 0.5) * 2.6, k: 1 });
  }

  // cherry-blossom trees on the far side
  const trunkMat = std("#8a6a58");
  const leafMats = [std("#f6b6cc"), std("#f4a4bf"), std("#fbc9d9")];
  for (let i = 0; i < 14; i++) {
    const t = new THREE.Group();
    t.add(mesh(new THREE.CylinderGeometry(0.1, 0.16, 1.5, 8), trunkMat, 0, 0.75, 0));
    const lm = leafMats[i % 3];
    t.add(mesh(new THREE.SphereGeometry(0.85, 14, 10), lm, 0, 1.9, 0));
    t.add(mesh(new THREE.SphereGeometry(0.6, 12, 8), lm, 0.5, 1.6, 0.2));
    t.add(mesh(new THREE.SphereGeometry(0.55, 12, 8), lm, -0.45, 1.7, -0.2));
    const s = 0.85 + rand() * 0.6;
    t.scale.setScalar(s);
    scene.add(t);
    scroll.push({ obj: t, base: (i / 14) * L - L / 2 + rand(), z: -(2.8 + rand() * 3.5), k: 1 });
  }

  // flowers on both sides of the path
  const stem = new THREE.CylinderGeometry(0.012, 0.012, 0.25, 5);
  const stemMat = std("#6fae6a");
  const bloomGeo = new THREE.SphereGeometry(0.06, 8, 6);
  const blooms = [std("#f26b92"), std("#ffd25e"), std("#ffffff"), std("#c7a6f0")];
  for (let i = 0; i < 46; i++) {
    const f = new THREE.Group();
    f.add(mesh(stem, stemMat, 0, 0.125, 0));
    f.add(new THREE.Mesh(bloomGeo, blooms[i % 4]).translateY(0.27));
    const side = i % 2 ? 1 : -1;
    scene.add(f);
    scroll.push({
      obj: f,
      base: rand() * L - L / 2,
      z: side * (1.9 + rand() * (side > 0 ? 0.8 : 1.6)),
      k: 1,
    });
  }

  // clouds (slower parallax)
  const cloudMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true, opacity: 0.85 });
  for (let i = 0; i < 8; i++) {
    const c = new THREE.Group();
    for (let j = 0; j < 3; j++) {
      c.add(mesh(new THREE.SphereGeometry(0.8 + rand() * 0.5, 10, 8), cloudMat, j * 0.9, rand() * 0.3, 0));
    }
    c.position.y = 6 + rand() * 2;
    scene.add(c);
    scroll.push({ obj: c, base: (i / 8) * L - L / 2, z: -14 - rand() * 4, k: 0.2 });
  }
  return L;
}

// ── React component ──────────────────────────────────────────────────────────
export default function CoupleScene() {
  const mountRef = useRef(null);
  const ctrl = useRef({ walk: false, hold: true, hug: false });
  const [ui, setUi] = useState({ walk: false, hold: true, hug: false });
  const [steps, setSteps] = useState(0);

  const toggle = (key) => {
    ctrl.current[key] = !ctrl.current[key];
    setUi({ ...ctrl.current });
  };

  useEffect(() => {
    const onKey = (e) => {
      if (e.code === "Space") { e.preventDefault(); toggle("walk"); }
      else if (e.key === "h" || e.key === "H") toggle("hold");
      else if (e.key === "g" || e.key === "G") toggle("hug");
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    const mount = mountRef.current;
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xfdeaf0, 12, 32);

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(4.4, 1.55, 3.3);
    camera.lookAt(0.1, 1.0, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";

    scene.add(new THREE.HemisphereLight(0xfff1f5, 0xcfe8c5, 1.0));
    const sun = new THREE.DirectionalLight(0xffffff, 1.2);
    sun.position.set(3, 6, 4);
    scene.add(sun);

    const scroll = [];
    const L = buildWorld(scene, scroll);

    const chars = CHARACTERS.map((cfg) => {
      const ch = makeCharacter(cfg);
      scene.add(ch.root);
      const shadow = mesh(
        new THREE.CircleGeometry(0.38, 20),
        new THREE.MeshBasicMaterial({ color: 0x000000, transparent: true, opacity: 0.14 }),
        0,
        0.008,
        0
      );
      shadow.rotation.x = -Math.PI / 2;
      scene.add(shadow);
      ch.shadow = shadow;
      return ch;
    });

    // floating hearts
    const heartTex = ["💗", "💕", "✨", "💖"].map(emojiTexture);
    const hearts = Array.from({ length: 14 }, (_, i) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: heartTex[i % 4], transparent: true, depthWrite: false })
      );
      sp.visible = false;
      scene.add(sp);
      return { sp, life: 0, vy: 0 };
    });
    let heartTimer = 0;

    const state = { phase: 0, walk: 0, hold: 1, hug: 0, spacing: SPACING_HELD, t: 0 };
    let offset = 0;
    let stepAcc = 0;
    let lastSteps = 0;

    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 400;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.fov = w / h < 1.1 ? 52 : 38;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const c = ctrl.current;
      state.t += dt;

      const k = 1 - Math.exp(-dt * 6);
      state.walk = lerp(state.walk, c.walk && !c.hug ? 1 : 0, k);
      state.hold = lerp(state.hold, c.hold ? 1 : 0, k);
      state.hug = lerp(state.hug, c.hug ? 1 : 0, 1 - Math.exp(-dt * 4));
      const free = lerp(SPACING_FREE, SPACING_HELD, state.hold);
      state.spacing = lerp(free, SPACING_HUG, state.hug);

      state.phase += dt * 5 * state.walk;
      const speed = 1.5 * state.walk;
      offset += dt * speed;
      stepAcc += dt * speed;
      const nowSteps = Math.floor(stepAcc / 0.9);
      if (nowSteps !== lastSteps) { lastSteps = nowSteps; setSteps(nowSteps); }

      for (const s of scroll) {
        const rel = ((((s.base - offset * s.k) % L) + L) % L) - L / 2;
        s.obj.position.x = rel;
        s.obj.position.z = s.z;
      }

      chars.forEach((ch, i) => {
        const zSign = i === 0 ? -1 : 1;
        ch.root.position.z = zSign * state.spacing / 2;
        const target = i === 0 ? 0 : Math.PI;
        ch.root.rotation.y = lerp(Math.PI / 2, target, state.hug);
        ch.shadow.position.z = ch.root.position.z;
        poseCharacter(ch, i, state);
      });

      // hearts while hugging
      heartTimer -= dt;
      if (state.hug > 0.9 && heartTimer <= 0) {
        heartTimer = 0.35;
        const h = hearts.find((x) => x.life <= 0);
        if (h) {
          h.life = 1.8;
          h.vy = 0.5 + Math.random() * 0.3;
          h.sp.position.set((Math.random() - 0.5) * 0.5, 2.0, (Math.random() - 0.5) * 0.4);
          h.sp.visible = true;
        }
      }
      for (const h of hearts) {
        if (h.life <= 0) continue;
        h.life -= dt;
        h.sp.position.y += h.vy * dt;
        h.sp.scale.setScalar(0.35 + (1.8 - h.life) * 0.1);
        h.sp.material.opacity = clamp(h.life / 0.8, 0, 1);
        if (h.life <= 0) h.sp.visible = false;
      }

      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          if (o.material.map) o.material.map.dispose();
          o.material.dispose();
        }
      });
      renderer.dispose();
      if (renderer.domElement.parentNode === mount) mount.removeChild(renderer.domElement);
    };
  }, []);

  const btn = (on) =>
    `font-body text-sm font-semibold px-4 py-2 rounded-full transition-all active:scale-95 ${
      on ? "bg-blush-deep text-white shadow-soft" : "bg-white/80 text-ink/70 border border-blush/60"
    }`;

  return (
    <div>
      <div
        ref={mountRef}
        className="w-full rounded-2xl overflow-hidden"
        style={{
          height: "min(58vh, 440px)",
          background: "linear-gradient(180deg, #fde3ec 0%, #fff4ea 55%, #e9f6df 100%)",
        }}
      />
      <div className="flex flex-wrap items-center justify-center gap-2.5 mt-4">
        <button className={btn(ui.walk)} onClick={() => toggle("walk")}>
          {ui.walk ? "⏸ stop" : "🚶‍♀️ walk"}
        </button>
        <button className={btn(ui.hold)} onClick={() => toggle("hold")}>
          🤝 hold hands
        </button>
        <button className={btn(ui.hug)} onClick={() => toggle("hug")}>
          🤗 hug
        </button>
      </div>
      <p className="font-hand text-base text-ink/55 text-center mt-3">
        {steps > 0 ? `💗 ${steps} steps together` : "press walk, then try the hug 🌸"}
        <span className="hidden sm:inline text-ink/30"> · space / H / G</span>
      </p>
    </div>
  );
}
