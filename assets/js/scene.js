/* =========================================================
   فرحة بحري — مشهد three.js
   علبة هدية بتتفتح مع السكرول: الشريطة بتتفك، الغطا بيطلع
   ويتشال على جنب، وبعدها التوزيعات بتطلع من العلبة وبتترتب
   على طبق، والطبق بيكتمل.
   الأداء: پولي قليل، بدون ظلال، dpr محدود، رسم بيتوقف
   لما المشهد يخرج من الشاشة.
   ========================================================= */

import * as THREE from '../../vendor/three.module.min.js';

function boot() {
  const wrap = document.getElementById('sceneWrap');
  const canvas = document.getElementById('scene');
  const track = document.getElementById('heroTrack');
  const root = document.documentElement;
  if (!wrap || !canvas || !track) return;

  /* ---------- WebGL gate ---------- */
  function webglAvailable() {
    try {
      const c = document.createElement('canvas');
      const gl = c.getContext('webgl2') || c.getContext('webgl') || c.getContext('experimental-webgl');
      return !!gl;
    } catch (e) { return false; }
  }
  if (!webglAvailable()) return; // fallback SVG stays visible

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = window.matchMedia('(pointer: coarse)').matches;
  const maxDPR = () => Math.min(window.devicePixelRatio || 1, coarse ? 1.75 : 2);

  /* ---------- renderer / scene / camera ---------- */
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance'
    });
  } catch (e) { return; }

  renderer.setPixelRatio(maxDPR());
  renderer.setClearColor(0x000000, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 40);

  /* ---------- tiny gradient environment (cheap reflections) ---------- */
  (function env() {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 64;
    const g = c.getContext('2d');
    const grad = g.createLinearGradient(0, 0, 0, 64);
    grad.addColorStop(0, '#fff3dc');
    grad.addColorStop(0.42, '#e6d2b2');
    grad.addColorStop(0.72, '#6b5747');
    grad.addColorStop(1, '#1a1310');
    g.fillStyle = grad; g.fillRect(0, 0, 32, 64);
    const tex = new THREE.CanvasTexture(c);
    tex.mapping = THREE.EquirectangularReflectionMapping;
    tex.colorSpace = THREE.SRGBColorSpace;
    scene.environment = tex;
  })();

  /* ---------- lights ---------- */
  const hemi = new THREE.HemisphereLight(0xfff2dd, 0x17241f, 1.15);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xffe6c2, 2.3);
  key.position.set(3.4, 7.5, 4.6);
  scene.add(key);

  const rim = new THREE.DirectionalLight(0x9fd0c4, 0.85);
  rim.position.set(-5, 3.2, -4);
  scene.add(rim);

  const glow = new THREE.PointLight(0xffb469, 0, 7, 2);
  glow.position.set(0, 1.0, 0);
  scene.add(glow);

  /* ---------- palette ---------- */
  const C = {
    box: 0xF1E2C9,
    boxSide: 0xE6D2B4,
    lid: 0xEDD9BC,
    ribbon: 0xD6A94A,
    gold: 0xD6A94A,
    terra: 0xC0553A,
    teal: 0x134B43,
    cream: 0xF7EFE0,
    table: 0x16302A,
    dark: 0x2A1D16
  };

  const mat = (color, opts = {}) => new THREE.MeshStandardMaterial(Object.assign({
    color, roughness: 0.62, metalness: 0.04
  }, opts));

  const group = new THREE.Group();
  scene.add(group);

  /* ---------- هالة دافية ورا المشهد ---------- */
  (function halo() {
    const c = document.createElement('canvas');
    c.width = c.height = 256;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(128, 128, 8, 128, 128, 126);
    rg.addColorStop(0, 'rgba(214,169,74,.30)');
    rg.addColorStop(0.34, 'rgba(192,85,58,.10)');
    rg.addColorStop(0.62, 'rgba(0,0,0,0)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 256, 256);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(7, 7),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })
    );
    m.position.set(0, 1.7, -3.4);
    scene.add(m);
  })();

  /* ---------- table ---------- */
  const table = new THREE.Mesh(
    new THREE.CylinderGeometry(3.1, 3.2, 0.14, 40),
    mat(C.table, { roughness: 0.85 })
  );
  table.position.y = -0.07;
  group.add(table);

  /* soft fake contact shadow */
  (function shadow() {
    const c = document.createElement('canvas');
    c.width = c.height = 128;
    const g = c.getContext('2d');
    const rg = g.createRadialGradient(64, 64, 6, 64, 64, 62);
    rg.addColorStop(0, 'rgba(0,0,0,.55)');
    rg.addColorStop(0.55, 'rgba(0,0,0,.22)');
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = rg; g.fillRect(0, 0, 128, 128);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    const m = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 5.4),
      new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false })
    );
    m.rotation.x = -Math.PI / 2;
    m.position.y = 0.011;
    group.add(m);
  })();

  /* ---------- gift box (مفتوحة من فوق: ٤ حيطان + قاع) ---------- */
  const W = 1.9, H = 1.1, T = 0.07;
  const boxMat = mat(C.box, { roughness: 0.7 });
  const boxMatSide = mat(C.boxSide, { roughness: 0.72 });
  const box = new THREE.Group();

  const bottom = new THREE.Mesh(new THREE.BoxGeometry(W, T, W), boxMatSide);
  bottom.position.y = T / 2;
  box.add(bottom);

  const wallFB = new THREE.Mesh(new THREE.BoxGeometry(W, H, T), boxMat);
  wallFB.position.set(0, H / 2, W / 2 - T / 2);
  const wallBK = wallFB.clone();
  wallBK.position.z = -(W / 2 - T / 2);
  const wallSD = new THREE.Mesh(new THREE.BoxGeometry(T, H, W - T * 2), boxMat);
  wallSD.position.set(W / 2 - T / 2, H / 2, 0);
  const wallSD2 = wallSD.clone();
  wallSD2.position.x = -(W / 2 - T / 2);
  box.add(wallFB, wallBK, wallSD, wallSD2);

  /* أرضية العلبة من جوه (غامقة) */
  const inner = new THREE.Mesh(
    new THREE.BoxGeometry(W - T * 2, 0.02, W - T * 2),
    mat(C.dark, { roughness: 0.95 })
  );
  inner.position.y = T + 0.01;
  box.add(inner);
  group.add(box);

  /* lid */
  const lidMat = mat(C.lid, { roughness: 0.66, transparent: true });
  const lidMatSide = mat(C.boxSide, { roughness: 0.7, transparent: true });
  const lid = new THREE.Group();
  const lidSlab = new THREE.Mesh(new THREE.BoxGeometry(2.02, 0.2, 2.02), lidMat);
  lid.add(lidSlab);
  const lidLip = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.08, 1.9), lidMatSide);
  lidLip.position.y = -0.13;
  lid.add(lidLip);
  lid.position.set(0, 1.2, 0);
  group.add(lid);

  /* ---------- ribbon ---------- */
  const ribbon = new THREE.Group();
  const ribbonMat = new THREE.MeshStandardMaterial({
    color: C.ribbon, roughness: 0.34, metalness: 0.55, transparent: true, opacity: 1
  });
  const strapA = new THREE.Mesh(new THREE.BoxGeometry(0.2, 1.36, 2.06), ribbonMat);
  strapA.position.y = 0.68;
  const strapB = new THREE.Mesh(new THREE.BoxGeometry(2.06, 1.36, 0.2), ribbonMat);
  strapB.position.y = 0.68;
  ribbon.add(strapA, strapB);

  const bow = new THREE.Group();
  const loopGeo = new THREE.TorusGeometry(0.17, 0.055, 5, 12, Math.PI * 1.5);
  const loopL = new THREE.Mesh(loopGeo, ribbonMat);
  loopL.rotation.set(Math.PI / 2, 0, 0.9);
  loopL.position.set(0.19, 1.4, 0);
  const loopR = new THREE.Mesh(loopGeo, ribbonMat);
  loopR.rotation.set(Math.PI / 2, 0, -0.9);
  loopR.position.set(-0.19, 1.4, 0);
  const knot = new THREE.Mesh(new THREE.IcosahedronGeometry(0.085, 0), ribbonMat);
  knot.position.set(0, 1.4, 0);
  bow.add(loopL, loopR, knot);
  ribbon.add(bow);
  group.add(ribbon);

  /* ---------- light beam out of the box ---------- */
  const beamMat = new THREE.MeshBasicMaterial({
    color: 0xffd9a0, transparent: true, opacity: 0, side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending, depthWrite: false
  });
  const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.9, 1.9, 16, 1, true), beamMat);
  beam.position.y = 1.95;
  group.add(beam);

  /* ---------- plate ---------- */
  const plate = new THREE.Mesh(
    new THREE.CylinderGeometry(1.5, 1.36, 0.1, 36),
    mat(C.cream, { roughness: 0.45, metalness: 0.12 })
  );
  plate.position.y = 1.5;
  plate.scale.setScalar(0.001);
  plate.visible = false;
  group.add(plate);

  /* ---------- items (توزيعات) ---------- */
  const itemGeos = [
    new THREE.BoxGeometry(0.26, 0.26, 0.26),
    new THREE.IcosahedronGeometry(0.15, 0),
    new THREE.OctahedronGeometry(0.17, 0),
    new THREE.TorusGeometry(0.15, 0.045, 4, 12, Math.PI * 1.35)
  ];
  const itemColors = [C.terra, C.gold, C.teal, C.cream, C.terra, C.teal];
  const itemMats = itemColors.map(c => new THREE.MeshStandardMaterial({
    color: c, roughness: 0.45, metalness: 0.18, transparent: true, opacity: 1
  }));

  const items = [];
  const N = 14;
  for (let i = 0; i < N; i++) {
    const geo = itemGeos[i % itemGeos.length];
    const m = new THREE.Mesh(geo, itemMats[i % itemMats.length]);
    const ring = i < 10;
    const idx = ring ? i : i - 10;
    const angle = ring ? (idx / 10) * Math.PI * 2 : (idx / 4) * Math.PI * 2 + 0.7;
    const radius = ring ? 1.08 : 0.42;
    const target = new THREE.Vector3(
      Math.cos(angle) * radius,
      1.62,
      Math.sin(angle) * radius
    );
    m.userData = {
      target,
      start: new THREE.Vector3((Math.random() - 0.5) * 0.35, 0.72, (Math.random() - 0.5) * 0.35),
      t0: 0.34 + (i % 10) * 0.017 + (ring ? 0 : 0.06),
      spin: (Math.random() - 0.5) * 3,
      phase: Math.random() * Math.PI * 2,
      baseY: 1.62
    };
    m.rotation.y = Math.random() * Math.PI;
    m.visible = false;
    items.push(m);
    group.add(m);
  }

  /* ---------- progress helpers ---------- */
  const clamp01 = v => v < 0 ? 0 : v > 1 ? 1 : v;
  const smooth = t => t * t * (3 - 2 * t);
  const seg = (p, a, b) => smooth(clamp01((p - a) / (b - a)));

  const state = { p: 0, target: 0, px: 0, py: 0, tpx: 0, tpy: 0 };

  function apply(p, time) {
    /* ribbon unties and drifts away */
    const r = seg(p, 0.02, 0.2);
    ribbon.visible = r < 0.999;
    ribbon.scale.setScalar(1 + 0.6 * r);
    ribbon.position.y = 0.45 * r;
    ribbon.rotation.y = 1.5 * r;
    ribbonMat.opacity = 1 - seg(p, 0.07, 0.2);
    bow.rotation.y = 2.2 * r;
    bow.scale.setScalar(1 - 0.4 * r);

    /* lid: بيرتفع ويتشال، وبيخف بعدها */
    const l1 = seg(p, 0.1, 0.38);
    const l2 = seg(p, 0.38, 0.7);
    lid.position.y = 1.2 + 1.15 * l1 + 0.5 * l2;
    lid.position.x = -1.0 * l2;
    lid.position.z = -0.55 * l2;
    lid.rotation.x = -0.55 * l1 - 0.3 * l2;
    lid.rotation.z = 0.28 * l2;
    lidMat.opacity = 1 - seg(p, 0.56, 0.8);
    lidMatSide.opacity = lidMat.opacity;
    lid.visible = lidMat.opacity > 0.02;

    /* warm glow from inside */
    glow.intensity = 0.8 + 9 * seg(p, 0.14, 0.46);

    /* light beam */
    const b = seg(p, 0.16, 0.44) * (1 - seg(p, 0.5, 0.72));
    beamMat.opacity = 0.13 * b;
    beam.scale.setScalar(0.55 + 0.6 * seg(p, 0.16, 0.44));

    /* plate grows in */
    const pl = seg(p, 0.28, 0.5);
    plate.visible = pl > 0.01;
    plate.scale.set(pl, pl * 0.9, pl);

    /* items rise out of the box and land on the plate */
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      const d = it.userData;
      const t = seg(p, d.t0, d.t0 + 0.34);
      it.visible = t > 0.02;
      if (!it.visible) continue;
      const s = 0.25 + 0.75 * t;
      it.scale.setScalar(s);
      const arc = Math.sin(t * Math.PI) * 0.55;
      it.position.set(
        d.start.x + (d.target.x - d.start.x) * t,
        d.start.y + (d.target.y - d.start.y) * t + arc,
        d.start.z + (d.target.z - d.start.z) * t
      );
      it.rotation.y = d.spin * (1 - t) + (reduceMotion ? 0 : Math.sin(time * 0.6 + d.phase) * 0.12 * t);
      if (!reduceMotion && t > 0.9) {
        it.position.y += Math.sin(time * 1.1 + d.phase) * 0.018;
      }
    }
  }

  /* ---------- sizing ---------- */
  function resize() {
    const w = Math.max(1, wrap.clientWidth);
    const h = Math.max(1, wrap.clientHeight);
    renderer.setPixelRatio(maxDPR());
    renderer.setSize(w, h, false);
    const aspect = w / h;
    camera.aspect = aspect;
    const portrait = aspect < 1;
    camera.fov = portrait ? 45 : 34;
    camera.position.set(0, portrait ? 2.5 : 2.3, portrait ? 5.15 : 5.45);
    camera.lookAt(0, 0.9, 0);
    camera.updateProjectionMatrix();
    renderer.render(scene, camera);
  }

  /* ---------- scroll ---------- */
  function readScroll() {
    const rect = track.getBoundingClientRect();
    const total = track.offsetHeight - window.innerHeight;
    state.target = clamp01(-rect.top / Math.max(total, 1));
  }

  /* ---------- loop ---------- */
  let raf = 0;
  let running = false;
  let last = 0;

  function frame(now) {
    if (!running) return;
    raf = requestAnimationFrame(frame);
    const t = now * 0.001;
    const dt = Math.min(0.05, t - last);
    last = t;

    readScroll();
    const k = reduceMotion ? 1 : Math.min(1, dt * 7);
    state.p += (state.target - state.p) * k;
    state.px += (state.tpx - state.px) * Math.min(1, dt * 4);
    state.py += (state.tpy - state.py) * Math.min(1, dt * 4);

    apply(state.p, t);

    group.rotation.y = -0.22 + 0.5 * state.p + state.px * 0.18;
    group.rotation.x = 0.015 + state.py * 0.05;

    renderer.render(scene, camera);
  }

  function start() {
    if (running) return;
    running = true;
    last = performance.now() * 0.001;
    raf = requestAnimationFrame(frame);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(raf);
  }

  /* ---------- wire up ---------- */
  root.classList.add('webgl-on');
  resize();
  readScroll();
  state.p = reduceMotion ? state.target : state.target;
  apply(state.p, 0);

  window.addEventListener('resize', resize, { passive: true });
  if (window.ResizeObserver) {
    new ResizeObserver(resize).observe(wrap);
  }

  if (!reduceMotion && !coarse) {
    wrap.addEventListener('pointermove', (e) => {
      const r = wrap.getBoundingClientRect();
      state.tpx = ((e.clientX - r.left) / r.width - 0.5) * 2;
      state.tpy = ((e.clientY - r.top) / r.height - 0.5) * 2;
    }, { passive: true });
    wrap.addEventListener('pointerleave', () => { state.tpx = 0; state.tpy = 0; });
  }

  if ('IntersectionObserver' in window) {
    new IntersectionObserver((entries) => {
      entries.forEach(en => en.isIntersecting ? start() : stop());
    }, { threshold: 0 }).observe(wrap);
  } else {
    start();
  }

  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : start();
  });

  if (reduceMotion) {
    state.p = state.target;
    apply(state.p, 0);
    renderer.render(scene, camera);
    stop();
  }
}

try {
  boot();
} catch (err) {
  // keep the static fallback; never break the page
  document.documentElement.classList.remove('webgl-on');
}
