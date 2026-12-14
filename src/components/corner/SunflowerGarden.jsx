import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";

const DEFAULT_MESSAGES = [
  "you're my sunflower 🌻",
  "always turning towards you ☀️",
  "you make ordinary days golden ✨",
];

const FLOWER_COUNT = 52;
const GARDEN_RADIUS = 9;

function rng(seed) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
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

function sunTexture() {
  const c = document.createElement("canvas");
  c.width = c.height = 128;
  const g = c.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 4, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,250,220,1)");
  grad.addColorStop(0.25, "rgba(255,226,140,0.85)");
  grad.addColorStop(1, "rgba(255,200,100,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  return new THREE.CanvasTexture(c);
}

export default function SunflowerGarden({ messages }) {
  const mountRef = useRef(null);
  const [note, setNote] = useState("");
  const msgs = messages?.length ? messages : DEFAULT_MESSAGES;
  const msgsRef = useRef(msgs);
  msgsRef.current = msgs;

  useEffect(() => {
    const mount = mountRef.current;
    const rand = rng(11);
    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0xffecc9, 14, 46);

    const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 120);
    camera.position.set(7.5, 3.6, 9.5);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    mount.appendChild(renderer.domElement);
    renderer.domElement.style.display = "block";
    renderer.domElement.style.touchAction = "none";

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.7, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 4;
    controls.maxDistance = 17;
    controls.maxPolarAngle = Math.PI / 2.08;
    controls.autoRotate = true;
    controls.autoRotateSpeed = 0.6;
    let resumeTimer = 0;
    controls.addEventListener("start", () => {
      controls.autoRotate = false;
      clearTimeout(resumeTimer);
    });
    controls.addEventListener("end", () => {
      resumeTimer = setTimeout(() => (controls.autoRotate = true), 4000);
    });

    // light
    scene.add(new THREE.HemisphereLight(0xfff4d6, 0x9ccf6b, 1.0));
    const sunLight = new THREE.DirectionalLight(0xffe2b0, 1.5);
    sunLight.position.set(-8, 12, -6);
    scene.add(sunLight);
    const sunSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: sunTexture(), transparent: true, depthWrite: false, fog: false })
    );
    sunSprite.scale.set(16, 16, 1);
    sunSprite.position.set(-26, 15, -36);
    scene.add(sunSprite);

    // ground + grass tufts
    const ground = new THREE.Mesh(
      new THREE.CircleGeometry(60, 48),
      new THREE.MeshStandardMaterial({ color: "#8dc863", roughness: 1 })
    );
    ground.rotation.x = -Math.PI / 2;
    scene.add(ground);

    const GRASS = 2600;
    const grass = new THREE.InstancedMesh(
      new THREE.ConeGeometry(0.04, 0.45, 3),
      new THREE.MeshStandardMaterial({ color: "#ffffff", roughness: 1 }),
      GRASS
    );
    const gm = new THREE.Object3D();
    const gc = new THREE.Color();
    for (let i = 0; i < GRASS; i++) {
      const a = rand() * Math.PI * 2;
      const r = Math.sqrt(rand()) * 22;
      gm.position.set(Math.cos(a) * r, 0.18, Math.sin(a) * r);
      gm.rotation.set((rand() - 0.5) * 0.4, rand() * 6, (rand() - 0.5) * 0.4);
      gm.scale.set(1, 0.6 + rand() * 1.1, 1);
      gm.updateMatrix();
      grass.setMatrixAt(i, gm.matrix);
      grass.setColorAt(i, gc.setHSL(0.25 + rand() * 0.06, 0.5, 0.32 + rand() * 0.14));
    }
    scene.add(grass);

    // shared flower assets
    const stemMat = new THREE.MeshStandardMaterial({ color: "#5c9a3c", roughness: 0.9 });
    const leafMat = new THREE.MeshStandardMaterial({ color: "#6fb04a", roughness: 0.9, side: THREE.DoubleSide });
    const discMat = new THREE.MeshStandardMaterial({ color: "#4a2a12", roughness: 0.95 });
    const ringMat = new THREE.MeshStandardMaterial({ color: "#8a5a22", roughness: 0.9 });
    const petalGeo = new THREE.SphereGeometry(0.5, 8, 6);
    const petalMatA = new THREE.MeshStandardMaterial({ color: "#ffc61a", roughness: 0.6 });
    const petalMatB = new THREE.MeshStandardMaterial({ color: "#f5a400", roughness: 0.6 });
    const discGeo = new THREE.SphereGeometry(0.3, 20, 12);
    const ringGeo = new THREE.TorusGeometry(0.2, 0.035, 6, 20);
    const stemGeo = new THREE.CylinderGeometry(0.045, 0.06, 1, 7);
    const leafGeo = new THREE.SphereGeometry(0.5, 8, 6);

    const makePetals = (count, len, mat, rOffset, zOffset, rotOffset) => {
      const im = new THREE.InstancedMesh(petalGeo, mat, count);
      const o = new THREE.Object3D();
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + rotOffset;
        o.position.set(Math.cos(a) * rOffset, Math.sin(a) * rOffset, zOffset);
        o.rotation.set(0, 0, a - Math.PI / 2);
        o.scale.set(0.17, len, 0.04);
        // petal extends outward along local +y after rotation, so shift by half length
        o.translateY(len * 0.5);
        o.updateMatrix();
        im.setMatrixAt(i, o.matrix);
      }
      return im;
    };

    const flowers = [];
    const discs = [];
    const positions = [{ x: 0, z: 0, hero: true }];
    let tries = 0;
    while (positions.length < FLOWER_COUNT && tries < 4000) {
      tries++;
      const a = rand() * Math.PI * 2;
      const r = 1.6 + Math.sqrt(rand()) * GARDEN_RADIUS;
      const x = Math.cos(a) * r;
      const z = Math.sin(a) * r;
      if (positions.every((p) => Math.hypot(p.x - x, p.z - z) > 1.25)) positions.push({ x, z });
    }

    positions.forEach((p, idx) => {
      const scale = p.hero ? 1.5 : 0.85 + rand() * 0.5;
      const height = (p.hero ? 3.9 : 2.2 + rand() * 1.5);
      const g = new THREE.Group();
      g.position.set(p.x, 0, p.z);

      const stem = new THREE.Mesh(stemGeo, stemMat);
      stem.scale.set(scale, height, scale);
      stem.position.y = height / 2;
      g.add(stem);

      for (const side of [-1, 1]) {
        const leaf = new THREE.Mesh(leafGeo, leafMat);
        leaf.scale.set(0.5 * scale, 0.05, 0.22 * scale);
        leaf.position.set(side * 0.28 * scale, height * (side > 0 ? 0.35 : 0.5), 0);
        leaf.rotation.z = side * -0.5;
        g.add(leaf);
      }

      const head = new THREE.Group();
      head.position.y = height;
      head.scale.setScalar(scale);
      const disc = new THREE.Mesh(discGeo, discMat);
      disc.scale.z = 0.4;
      const ring = new THREE.Mesh(ringGeo, ringMat);
      ring.position.z = 0.1;
      const pa = makePetals(21, 0.42, petalMatA, 0.28, -0.02, 0);
      const pb = makePetals(21, 0.36, petalMatB, 0.26, -0.05, Math.PI / 21);
      // invisible, larger tap target so flowers are easy to hit on a phone
      const hit = new THREE.Mesh(
        new THREE.CircleGeometry(0.75, 16),
        new THREE.MeshBasicMaterial({ visible: false, side: THREE.DoubleSide })
      );
      hit.position.z = 0.15;
      hit.userData.flower = idx;
      head.add(pb, pa, disc, ring, hit);
      g.add(head);

      scene.add(g);
      discs.push(hit);
      flowers.push({ g, head, phase: rand() * 6.28, pop: 0, scale });
    });

    // bees + butterflies
    const wingGeo = new THREE.PlaneGeometry(0.12, 0.08);
    const makeFlyer = (bodyColor, wingColor, size) => {
      const f = new THREE.Group();
      f.add(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.06 * size, 8, 6),
          new THREE.MeshStandardMaterial({ color: bodyColor, roughness: 0.6 })
        )
      );
      const wm = new THREE.MeshBasicMaterial({ color: wingColor, side: THREE.DoubleSide, transparent: true, opacity: 0.85 });
      const wl = new THREE.Mesh(wingGeo, wm);
      const wr = new THREE.Mesh(wingGeo, wm);
      wl.scale.setScalar(size * 1.4);
      wr.scale.setScalar(size * 1.4);
      wl.position.set(-0.07 * size, 0.03, 0);
      wr.position.set(0.07 * size, 0.03, 0);
      f.add(wl, wr);
      scene.add(f);
      return { f, wl, wr };
    };
    const flyers = [];
    for (let i = 0; i < 9; i++) {
      const bee = i < 5;
      const fl = makeFlyer(bee ? "#f2b705" : "#ff8fb1", bee ? "#ffffff" : "#ffd1e1", bee ? 1 : 1.8);
      flyers.push({
        ...fl,
        bee,
        cx: (rand() - 0.5) * 12,
        cz: (rand() - 0.5) * 12,
        r: 1 + rand() * 2.5,
        speed: (bee ? 1.1 : 0.55) + rand() * 0.5,
        y: 1.5 + rand() * 2.2,
        phase: rand() * 6.28,
      });
    }

    // floating emoji
    const tex = ["🌻", "💛", "✨", "🌼"].map(emojiTexture);
    const floaters = Array.from({ length: 16 }, (_, i) => {
      const sp = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: tex[i % 4], transparent: true, depthWrite: false })
      );
      sp.visible = false;
      scene.add(sp);
      return { sp, life: 0, vy: 0 };
    });

    // tap detection (ignore drags)
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    let down = null;
    let noteTimer = 0;
    let msgIdx = 0;
    const onDown = (e) => { down = { x: e.clientX, y: e.clientY }; };
    const onUp = (e) => {
      if (!down) return;
      const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
      down = null;
      if (moved > 6) return;
      const rect = renderer.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - rect.left) / rect.width) * 2 - 1, -((e.clientY - rect.top) / rect.height) * 2 + 1);
      ray.setFromCamera(ndc, camera);
      const hit = ray.intersectObjects(discs, false)[0];
      if (!hit) return;
      const f = flowers[hit.object.userData.flower];
      f.pop = 1;
      const wp = new THREE.Vector3();
      f.head.getWorldPosition(wp);
      for (let k = 0; k < 4; k++) {
        const h = floaters.find((x) => x.life <= 0);
        if (!h) break;
        h.life = 1.8;
        h.vy = 0.6 + Math.random() * 0.5;
        h.sp.position.set(wp.x + (Math.random() - 0.5) * 0.8, wp.y + 0.5, wp.z + (Math.random() - 0.5) * 0.8);
        h.sp.visible = true;
      }
      const list = msgsRef.current;
      setNote(list[msgIdx++ % list.length]);
      clearTimeout(noteTimer);
      noteTimer = setTimeout(() => setNote(""), 2800);
    };
    renderer.domElement.addEventListener("pointerdown", onDown);
    renderer.domElement.addEventListener("pointerup", onUp);

    const resize = () => {
      const w = mount.clientWidth || 600;
      const h = mount.clientHeight || 400;
      renderer.setSize(w, h);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(mount);

    const clock = new THREE.Clock();
    const tgt = new THREE.Vector3();
    let raf = 0;
    const frame = () => {
      raf = requestAnimationFrame(frame);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;
      controls.update();

      for (const f of flowers) {
        f.g.rotation.z = Math.sin(t * 1.1 + f.phase) * 0.035;
        f.g.rotation.x = Math.cos(t * 0.9 + f.phase) * 0.03;
        tgt.copy(camera.position);
        tgt.x += Math.sin(t * 0.4 + f.phase) * 2;
        f.head.lookAt(tgt);
        f.head.rotateX(0.22); // slight bashful droop
        if (f.pop > 0) {
          f.pop = Math.max(0, f.pop - dt * 1.4);
          f.head.scale.setScalar(f.scale * (1 + Math.sin(f.pop * Math.PI) * 0.35));
        }
      }

      for (const b of flyers) {
        const a = t * b.speed + b.phase;
        b.f.position.set(
          b.cx + Math.cos(a) * b.r,
          b.y + Math.sin(a * 2.3) * 0.3,
          b.cz + Math.sin(a) * b.r
        );
        b.f.rotation.y = -a;
        const flap = Math.sin(t * (b.bee ? 60 : 14) + b.phase) * (b.bee ? 0.9 : 1.0);
        b.wl.rotation.z = flap;
        b.wr.rotation.z = -flap;
      }

      for (const h of floaters) {
        if (h.life <= 0) continue;
        h.life -= dt;
        h.sp.position.y += h.vy * dt;
        h.sp.scale.setScalar(0.45 + (1.8 - h.life) * 0.15);
        h.sp.material.opacity = Math.min(1, Math.max(0, h.life / 0.8));
        if (h.life <= 0) h.sp.visible = false;
      }
      renderer.render(scene, camera);
    };
    frame();

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(resumeTimer);
      clearTimeout(noteTimer);
      ro.disconnect();
      renderer.domElement.removeEventListener("pointerdown", onDown);
      renderer.domElement.removeEventListener("pointerup", onUp);
      controls.dispose();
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

  return (
    <div>
      <div className="relative">
        <div
          ref={mountRef}
          className="w-full rounded-2xl overflow-hidden cursor-grab active:cursor-grabbing"
          style={{
            height: "min(62vh, 480px)",
            background: "linear-gradient(180deg, #ffd9a8 0%, #ffeccb 45%, #fff6e2 100%)",
          }}
        />
        {note && (
          <div className="pointer-events-none absolute left-1/2 top-4 -translate-x-1/2 font-hand text-xl text-ink bg-white/85 px-5 py-1.5 rounded-full shadow-soft whitespace-nowrap">
            {note}
          </div>
        )}
      </div>
      <p className="font-hand text-base text-ink/55 text-center mt-3">
        drag to look around · scroll or pinch to zoom · tap a sunflower 🌻
      </p>
    </div>
  );
}
