// 3D ഹാൾ. അടിസ്ഥാനം: SCENE (ലോകം) + CAMERA (കണ്ണ്) + LIGHT (വെളിച്ചം) + MESH (രൂപം).
// MESH = geometry (ആകൃതി) + material (നിറം).
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { createBursts, createWedding, createCannon, createPalms } from './sets.js';
import { createCorporate, createMajlis } from './halls.js';
import { createStudio } from './studio.js';

export function createHall(box) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  box.append(renderer.domElement);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.5, 900);
  const controls = new OrbitControls(camera, renderer.domElement); // drag = തിരിക്കുക, scroll/pinch = zoom
  controls.enableDamping = true;
  controls.maxPolarAngle = Math.PI * 0.48; // തറയ്ക്ക് താഴേക്ക് പോകരുത്
  controls.minDistance = 7;
  controls.maxDistance = 190;
  controls.autoRotate = !calm;
  controls.autoRotateSpeed = 0.8;

  // ---------- വെളിച്ചം ----------
  const sky = new THREE.HemisphereLight(0x8c86d6, 0x2a1a14, 1.3);
  const moonLight = new THREE.DirectionalLight(0xbfd0ff, 0.9);
  moonLight.position.set(-20, 40, 15);
  const warm = new THREE.PointLight(0xffb45e, 420, 90, 1.7);
  warm.position.set(0, 9, 0);
  scene.add(sky, moonLight, warm);

  // ---------- ചെറിയ സഹായികൾ ----------
  const mat = (color, extra = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...extra });
  const glowing = (color, power = 1.4) => mat(color, { emissive: color, emissiveIntensity: power });
  const cyl = (rt, rb, h, seg = 20) => new THREE.CylinderGeometry(rt, rb, h, seg);
  const cube = (w, h, d) => new THREE.BoxGeometry(w, h, d);
  const ball = r => new THREE.SphereGeometry(r, 16, 12);
  function mesh(geo, material, x = 0, y = 0, z = 0, parent = scene) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    parent.add(m);
    return m;
  }
  const brass = mat(0xd9a94f, { metalness: 0.65, roughness: 0.3 });
  const gold = mat(0xf2c75c, { metalness: 0.8, roughness: 0.2, emissive: 0x3a2500 });
  const steel = mat(0xcfd3da, { metalness: 0.7, roughness: 0.25 });
  const cloth = mat(0xf4ecdc);
  const wood = mat(0x5a3522);
  const red = mat(0x8e1f3a);

  // മൃദുവായ വട്ടം: നക്ഷത്രം, വിളക്കിന്റെ പ്രഭ, ആവി, പുക എല്ലാത്തിനും
  const dotCanvas = Object.assign(document.createElement('canvas'), { width: 64, height: 64 });
  const g2 = dotCanvas.getContext('2d');
  const grad = g2.createRadialGradient(32, 32, 0, 32, 32, 32);
  grad.addColorStop(0, 'rgba(255,255,255,1)');
  grad.addColorStop(1, 'rgba(255,255,255,0)');
  g2.fillStyle = grad;
  g2.fillRect(0, 0, 64, 64);
  const dot = new THREE.CanvasTexture(dotCanvas);
  function sprite(color, size, opacity, parent, additive = true) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({
      map: dot, color, opacity, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    }));
    s.scale.setScalar(size);
    parent.add(s);
    return s;
  }

  // ---------- തറയും ആകാശവും ----------
  mesh(cyl(150, 150, 0.4, 64), mat(0x1d1836), 0, -0.45);
  const rug = mesh(cube(1, 0.2, 1), mat(0x4a1c3c), 0, -0.1);
  const rugEdge = mesh(cube(1, 0.16, 1), brass, 0, -0.14);

  const starPos = [];
  for (let i = 0; i < 600; i++) {
    const a = Math.random() * Math.PI * 2, r = 250, h = 0.08 + Math.random() * 0.9;
    starPos.push(Math.cos(a) * r * Math.sqrt(1 - h * h), r * h, Math.sin(a) * r * Math.sqrt(1 - h * h));
  }
  const starGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(starPos, 3));
  const stars = new THREE.Points(starGeo, new THREE.PointsMaterial({ map: dot, size: 2.4, transparent: true, depthWrite: false }));
  scene.add(stars);

  // ചന്ദ്രക്കല: രണ്ട് വട്ടങ്ങൾ ചേർത്ത ഒരു പരന്ന ആകൃതി
  const moonShape = new THREE.Shape();
  moonShape.absarc(0, 0, 5, Math.PI * 0.35, Math.PI * 1.65, false);
  moonShape.quadraticCurveTo(-3.2, 0, 5 * Math.cos(Math.PI * 0.35), 5 * Math.sin(Math.PI * 0.35));
  const moon = mesh(new THREE.ShapeGeometry(moonShape, 48), new THREE.MeshBasicMaterial({ color: 0xffe9b0, side: THREE.DoubleSide }));
  sprite(0xffd98a, 26, 0.35, moon);

  // ---------- കമാനങ്ങളുള്ള മതിൽ ----------
  const archShape = new THREE.Shape();
  archShape.moveTo(-2.5, 0); archShape.lineTo(2.5, 0); archShape.lineTo(2.5, 8); archShape.lineTo(-2.5, 8);
  const hole = new THREE.Path();
  hole.moveTo(-1.6, 0); hole.lineTo(-1.6, 4);
  hole.quadraticCurveTo(-1.6, 6, 0, 6.9);
  hole.quadraticCurveTo(1.6, 6, 1.6, 4);
  hole.lineTo(1.6, 0);
  archShape.holes.push(hole);
  const archGeo = new THREE.ExtrudeGeometry(archShape, { depth: 0.8, bevelEnabled: false });
  const wall = new THREE.Group();
  scene.add(wall);

  // ---------- ഫാനൂസ് (വിളക്കുകൾ) ----------
  const lanterns = [];
  const glassColors = [0xffa53d, 0xff6f5e, 0x59d0c0, 0xffd060];
  for (let i = 0; i < 18; i++) {
    const g = new THREE.Group();
    const length = 1 + Math.random() * 2.5;
    mesh(cyl(0.02, 0.02, length, 5), brass, 0, -length / 2, 0, g);
    const body = new THREE.Group();
    body.position.y = -length;
    g.add(body);
    mesh(new THREE.ConeGeometry(0.55, 0.55, 6), brass, 0, 0.1, 0, body);
    mesh(cyl(0.45, 0.3, 0.9, 6), glowing(glassColors[i % 4]), 0, -0.6, 0, body);
    mesh(new THREE.ConeGeometry(0.3, 0.35, 6), brass, 0, -1.2, 0, body).rotation.x = Math.PI;
    sprite(glassColors[i % 4], 2.4, 0.3, body).position.y = -0.6;
    g.userData = { fx: Math.random() - 0.5, fz: Math.random() - 0.5, phase: Math.random() * 6 };
    scene.add(g);
    lanterns.push(g);
  }

  // ---------- ടേബിളുകളും അതിഥികളും ----------
  // InstancedMesh: ഒരേ രൂപം ആയിരക്കണക്കിന് തവണ, വേഗത്തിൽ വരയ്ക്കാൻ
  const MAX_T = 150;
  function instances(geo, material, count) {
    const m = new THREE.InstancedMesh(geo, material, count);
    m.frustumCulled = false;
    m.count = 0;
    scene.add(m);
    return m;
  }
  const around = (n, radius, i, turn = 0) => {
    const a = (i / n) * Math.PI * 2 + turn;
    return [Math.cos(a) * radius, Math.sin(a) * radius];
  };
  // [mesh, ഒരു ടേബിളിൽ എത്ര എണ്ണം, i-ാമത്തേത് എവിടെ]
  const parts = [
    [instances(cyl(1.05, 1.15, 0.85), cloth, MAX_T), 1, () => [0, 0.43, 0]],
    [instances(cyl(0.45, 0.45, 0.06), brass, MAX_T), 1, () => [0, 0.89, 0]],   // ഈന്തപ്പഴത്തട്ട്
    [instances(ball(0.11), mat(0x3d1c0e), MAX_T * 9), 9, i => { const [x, z] = around(8, 0.27, i); return i === 8 ? [0, 1.05, 0] : [x, 0.98, z]; }],
    [instances(cyl(0.09, 0.07, 0.3, 10), mat(0xffffff), MAX_T * 5), 5, i => { const [x, z] = around(5, 0.72, i, 0.3); return [x, 1.01, z]; }], // ലബൻ ഗ്ലാസ്
    [instances(cube(0.55, 0.16, 0.55), wood, MAX_T * 10), 10, i => { const [x, z] = around(10, 1.65, i); return [x, 0.45, z]; }],
    [instances(new THREE.CapsuleGeometry(0.25, 0.45, 4, 10), mat(0xffffff), MAX_T * 10), 10, i => { const [x, z] = around(10, 1.6, i); return [x, 0.95, z]; }],
    [instances(ball(0.21), mat(0xc08a66), MAX_T * 10), 10, i => { const [x, z] = around(10, 1.56, i); return [x, 1.6, z]; }],
  ];
  const bodies = parts[5][0];
  // ഏത് ഹാളിൽ ഏത് ഭാഗം: part = [mesh, എണ്ണം, സ്ഥലം, level, ഹാളുകൾ]
  const SEATED = ['wedding', 'ramadan', 'corporate', 'create-round'];
  const FLOOR = ['majlis', 'create-majlis'];
  // ഏത് തരം ഇരിപ്പിടം: Create-ൽ അത് ആൾ തിരഞ്ഞെടുക്കുന്നു
  const key = () => (state.occasion === 'create' ? `create-${state.seating}` : state.occasion);
  for (const p of parts) p.push(0, SEATED);
  const tableCloth = mat(0xf4ecdc);
  parts[0][0].material = tableCloth;
  // majlis: താഴ്ന്ന മേശ, വട്ടത്തളികയിൽ ഭക്ഷണം, നിലത്തെ തലയണ
  const low = (geo, material, per, at) => parts.push([instances(geo, material, MAX_T * per), per, at, 0, FLOOR]);
  low(cyl(1.15, 1.15, 0.22, 24), wood, 1, () => [0, 0.24, 0]);
  low(cyl(0.75, 0.75, 0.08, 24), brass, 1, () => [0, 0.4, 0]);
  low(new THREE.SphereGeometry(0.46, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2), mat(0xf0c96a), 1, () => [0, 0.43, 0]);
  low(cyl(0.08, 0.06, 0.16, 8), mat(0xffffff), 6, i => { const [x, z] = around(6, 0.92, i); return [x, 0.43, z]; });
  low(cube(0.75, 0.22, 0.75), red, 8, i => { const [x, z] = around(8, 1.75, i); return [x, 0.12, z]; });
  const sitting = instances(new THREE.CapsuleGeometry(0.29, 0.34, 4, 10), mat(0xffffff), MAX_T * 8);
  parts.push([sitting, 8, i => { const [x, z] = around(8, 1.72, i); return [x, 0.66, z]; }, 0, FLOOR]);
  // നീളൻ മേശ: ഇരുവശത്തും 4 പേർ വീതം
  const long = (geo, material, per, at) => parts.push([instances(geo, material, MAX_T * per), per, at, 0, ['create-long']]);
  const seat = (y, i, back) => [-1.35 + (i % 4) * 0.9, y, (i < 4 ? -1 : 1) * back];
  long(cube(3.8, 0.85, 1.3), tableCloth, 1, () => [0, 0.43, 0]);
  long(cube(3.8, 0.04, 0.35), brass, 1, () => [0, 0.88, 0]);
  long(cyl(0.09, 0.07, 0.3, 10), mat(0xffffff), 8, i => seat(1.01, i, 0.42));
  long(cube(0.55, 0.16, 0.55), wood, 8, i => seat(0.45, i, 1.15));
  long(new THREE.CapsuleGeometry(0.25, 0.45, 4, 10), mat(0x9a8fb8), 8, i => seat(0.95, i, 1.12));
  long(ball(0.21), mat(0xc08a66), 8, i => seat(1.6, i, 1.1));
  low(ball(0.21), mat(0xc08a66), 8, i => { const [x, z] = around(8, 1.68, i); return [x, 1.24, z]; });
  const robes = [0xf2efe8, 0x23202e, 0x2f6e73, 0x8e1f3a, 0xd9c7a3].map(c => new THREE.Color(c));
  const suits = [0x3a5a9a, 0xe8e6e0, 0x6a7690, 0xc9d6f2, 0x8a3a58].map(c => new THREE.Color(c));
  function dress(occasion) {
    const set = occasion === 'corporate' ? suits : robes;
    for (const [m, per] of [[bodies, 10], [sitting, 8]]) {
      for (let i = 0; i < MAX_T * per; i++) m.setColorAt(i, set[(i * 7 + Math.floor(i / per)) % set.length]);
      m.instanceColor.needsUpdate = true;
    }
  }
  // table service: ഓരോ ടേബിളിലും വിഭവങ്ങൾ
  const served = instances(new THREE.SphereGeometry(0.2, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel, MAX_T * 3);

  // ---------- PREMIUM അലങ്കാരം ----------
  // decor[1..6]: ഓരോ level-ഉം 0-ൽ നിന്ന് 1-ലേക്ക് മെല്ലെ വളരുന്നു
  const decor = [0, 0, 0, 0, 0, 0, 0];
  const add = (need, geo, material, per, at, on = [...SEATED, 'create-long']) => parts.push([instances(geo, material, MAX_T * per), per, at, need, on]);
  const candleAt = (y, i) => { const [x, z] = around(3, 0.62, i, 2.5); return [x, y, z]; };
  add(1, cyl(0.05, 0.05, 0.42, 8), mat(0xfff4dc), 3, i => candleAt(1.07, i));          // മെഴുകുതിരി
  add(1, ball(0.09), glowing(0xffb03a, 2.2), 3, i => candleAt(1.36, i));
  add(2, new THREE.TorusGeometry(1.08, 0.07, 8, 32).rotateX(Math.PI / 2), gold, 1, () => [0, 0.86, 0]);
  add(2, cube(0.5, 0.75, 0.1), gold, 10, i => { const [x, z] = around(10, 1.95, i); return [x, 0.95, z]; });
  const FLORAL = ['wedding', 'ramadan'];
  add(3, cyl(0.04, 0.12, 1.5, 10), gold, 1, () => [0, 1.6, 0], FLORAL);                  // പൂത്തണ്ട്
  const bloom = i => { const [x, z] = around(8, 0.34, i); return i === 8 ? [0, 2.62, 0] : [x, 2.4 + (i % 2) * 0.12, z]; };
  add(3, ball(0.2), mat(0xffe3ea, { emissive: 0x553038 }), 9, bloom, FLORAL);

  function group() {
    const g = new THREE.Group();
    g.visible = false;
    scene.add(g);
    return g;
  }
  // level 3: തൂങ്ങുന്ന ചെറുവിളക്കുകളുടെ മാല
  const fairy = group();
  const fairyMat = new THREE.PointsMaterial({ map: dot, color: 0xffd58a, size: 0.8, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending });
  const fairyGeo = new THREE.BufferGeometry();
  fairy.add(new THREE.Points(fairyGeo, fairyMat));

  // level 4: chandelier-കളും സ്വർണ്ണ കമാന അരികും
  const chandeliers = [0, 1, 2].map(() => {
    const g = group();
    mesh(cyl(0.04, 0.04, 6), gold, 0, 3, 0, g);
    for (const [r, y, n] of [[2.2, 0, 14], [1.4, 0.9, 9], [0.7, 1.7, 5]]) {
      mesh(new THREE.TorusGeometry(r, 0.09, 8, 40).rotateX(Math.PI / 2), gold, 0, y, 0, g);
      for (let i = 0; i < n; i++) {
        const [x, z] = around(n, r, i);
        mesh(ball(0.12), glowing(0xffe2a0, 2), x, y + 0.2, z, g);
        mesh(new THREE.OctahedronGeometry(0.14), steel, x, y - 0.3, z, g);
      }
    }
    sprite(0xffd88a, 8, 0.35, g);
    return g;
  });
  const trim = group();

  // level 5: ചുവപ്പ് പരവതാനിയും സ്വർണ്ണ വിളക്കുകാലുകളും
  const entrance = group();
  mesh(cube(5, 0.22, 11), mat(0xa30f2d), 0, -0.05, 5.5, entrance);
  for (const x of [-3, 3]) {
    mesh(cube(0.2, 0.24, 11), gold, x * 0.87, -0.05, 5.5, entrance);
    for (const z of [1.5, 5.5, 9.5]) {
      mesh(cyl(0.12, 0.3, 2.6), gold, x, 1.3, z, entrance);
      mesh(cyl(0.36, 0.26, 0.6, 6), glowing(0xffb14d), x, 2.9, z, entrance);
      sprite(0xffb14d, 2.6, 0.45, entrance).position.set(x, 2.9, z);
    }
  }

  // level 6: ജലധാരകളും സ്വർണ്ണ തരികളും
  const royal = group();
  const jets = [], fountains = [];
  const water = mat(0x7fd6e8, { emissive: 0x1f6f80, roughness: 0.15 });
  for (const side of [-1, 1]) {
    const g = new THREE.Group();
    royal.add(g);
    mesh(cyl(2.3, 2.5, 0.7, 32), gold, 0, 0.35, 0, g);
    mesh(cyl(2, 2, 0.1, 32), water, 0, 0.74, 0, g);
    mesh(cyl(0.25, 0.4, 1.6), gold, 0, 1.4, 0, g);
    mesh(cyl(0.9, 0.3, 0.3, 24), gold, 0, 2.3, 0, g);
    for (let i = 0; i < 60; i++) {
      const s = sprite(0xbff3ff, 0.32, 0.85, g);
      jets.push({ s, a: (i % 10) / 10 * Math.PI * 2, t: i / 60 });
    }
    fountains.push({ g, side });
  }
  const goldGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 350 }, () => [Math.random() - 0.5, Math.random() * 16, Math.random() - 0.5]).flat(), 3));
  const goldDust = new THREE.Points(goldGeo, new THREE.PointsMaterial({ map: dot, color: 0xffd35c, size: 0.45, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
  royal.add(goldDust);

  const tables = []; // ഓരോ ടേബിളിന്റെയും സ്ഥലവും വലിപ്പവും (scale 0 → 1)
  const dummy = new THREE.Object3D();
  let servedScale = 0;
  function placeAll() {
    for (const [m, per, at, need, on] of parts) {
      const d = !on.includes(key()) ? 0 : need ? decor[need] : 1; // premium അലങ്കാരം: 0 → 1
      m.visible = d > 0.02;
      if (!m.visible) continue;
      tables.forEach((t, k) => {
        for (let i = 0; i < per; i++) {
          const [x, y, z] = at(i);
          dummy.position.set(t.x + x * t.s, y * t.s, t.z + z * t.s);
          dummy.scale.setScalar(Math.max(t.s * d, 0.001));
          dummy.updateMatrix();
          m.setMatrixAt(k * per + i, dummy.matrix);
        }
      });
      m.count = tables.length * per;
      m.instanceMatrix.needsUpdate = true;
    }
    tables.forEach((t, k) => {
      for (let i = 0; i < 3; i++) {
        const [x, z] = around(3, 0.68, i, 1.6);
        dummy.position.set(t.x + x, key().endsWith('majlis') ? 0.44 : 0.9, t.z + z);
        dummy.scale.setScalar(Math.max(t.s * servedScale, 0.001));
        dummy.updateMatrix();
        served.setMatrixAt(k * 3 + i, dummy.matrix);
      }
    });
    served.count = tables.length * 3;
    served.instanceMatrix.needsUpdate = true;
  }

  // ---------- ആവി / പുക ----------
  const puffs = [];
  function steam(parent, x, y, z, color = 0xffffff, size = 0.7, rise = 2) {
    for (let i = 0; i < 4; i++) {
      const s = sprite(color, size, 0, parent, false);
      puffs.push({ s, x, y, z, size, rise, t: i / 4 });
    }
  }

  // ---------- BUFFET ----------
  const buffets = [];
  for (let n = 0; n < 6; n++) {
    const g = new THREE.Group();
    mesh(cube(2, 1.1, 9), red, 0, 0.55, 0, g);
    mesh(cube(2.2, 0.12, 9.2), cloth, 0, 1.16, 0, g);
    for (let i = 0; i < 5; i++) {
      const z = -3.4 + i * 1.7;
      mesh(cube(1.3, 0.3, 1.2), steel, 0, 1.36, z, g);
      const lid = mesh(cyl(0.55, 0.55, 1.2), steel, -0.25, 1.55, z, g);
      lid.rotation.x = Math.PI / 2;
      lid.scale.x = 0.75;
      mesh(ball(0.1), brass, -0.25, 2.02, z, g);
      mesh(ball(0.14), glowing(0xff8a2a), 0.85, 1.32, z, g);
      if (i % 2 === 0) steam(g, 0.3, 1.7, z, 0xffffff, 0.7, 1.6);
    }
    g.userData.s = 0;
    scene.add(g);
    buffets.push(g);
  }

  // ---------- LIVE STATIONS ----------
  const stations = {};
  const spin = [], flames = [];
  function station(id) {
    const g = new THREE.Group();
    g.userData.s = 0;
    g.scale.setScalar(0.001);
    scene.add(g);
    stations[id] = g;
    return g;
  }
  const chef = (g, x, z, hat = true) => {
    mesh(new THREE.CapsuleGeometry(0.34, 0.9, 4, 12), cloth, x, 1.1, z, g);
    mesh(ball(0.27), mat(0xc08a66), x, 2.1, z, g);
    if (hat) mesh(cyl(0.24, 0.2, 0.45), cloth, x, 2.5, z, g);
  };

  const gahwa = station('gahwa'); // ദല്ല
  mesh(cyl(1.3, 1.4, 0.9), wood, 0, 0.45, 0, gahwa);
  const dallah = new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.55, 0.15], [0.3, 0.55], [0.22, 0.75], [0.36, 1.05], [0.3, 1.15], [0.08, 1.35], [0, 1.45]].map(p => new THREE.Vector2(...p)), 24);
  mesh(dallah, gold, 0, 0.9, 0, gahwa);
  const spout = mesh(cyl(0.04, 0.1, 0.8), gold, 0.5, 1.75, 0, gahwa);
  spout.rotation.z = -0.9;
  for (let i = 0; i < 6; i++) { const [x, z] = around(6, 0.9, i); mesh(cyl(0.11, 0.08, 0.18), cloth, x, 1.0, z, gahwa); }
  steam(gahwa, 0.85, 2.1, 0, 0xffffff, 0.5, 1.4);
  chef(gahwa, -1.8, 0, false);

  const shawarma = station('shawarma');
  mesh(cube(3, 1.1, 1.6), wood, 0, 0.55, 0, shawarma);
  mesh(cube(1.8, 2.4, 0.2), steel, 0, 2.3, -0.6, shawarma);
  mesh(cube(1.5, 2, 0.05), glowing(0xff5a1f, 1.1), 0, 2.3, -0.47, shawarma);
  const meat = new THREE.Group();
  meat.position.set(0, 2.2, 0.05);
  shawarma.add(meat);
  mesh(cyl(0.6, 0.28, 1.7, 9), mat(0x9a4a22, { flatShading: true }), 0, 0, 0, meat);
  mesh(cyl(0.04, 0.04, 2.5), steel, 0, 0.1, 0, meat);
  spin.push(meat);
  chef(shawarma, 1.9, 0.2);
  steam(shawarma, 0, 3.2, 0, 0xddccbb, 0.8, 1.8);

  const grill = station('grill');
  mesh(cube(3.6, 0.9, 1.6), mat(0x22222a, { metalness: 0.6 }), 0, 0.95, 0, grill);
  for (const x of [-1.6, 1.6]) mesh(cube(0.15, 0.6, 1.3), mat(0x22222a), x, 0.3, 0, grill);
  mesh(cube(3.3, 0.08, 1.3), glowing(0xff4a12), 0, 1.42, 0, grill);
  for (let i = 0; i < 7; i++) {
    const x = -1.4 + i * 0.47;
    mesh(cyl(0.025, 0.025, 1.6), steel, x, 1.56, 0, grill).rotation.x = Math.PI / 2;
    for (let k = -1; k <= 1; k++) mesh(cube(0.22, 0.16, 0.22), mat(0x7a2f14), x, 1.58, k * 0.33, grill);
    const f = sprite(0xff7a1a, 0.8, 0.8, grill);
    f.position.set(x, 1.65, (i % 2 - 0.5) * 0.6);
    flames.push(f);
  }
  chef(grill, 0, -1.4);
  steam(grill, -0.7, 2, 0, 0x999999, 1.4, 3.4);
  steam(grill, 0.8, 2, 0, 0x999999, 1.4, 3.4);

  const vip = station('vip'); // സ്വർണ്ണ buffet setup
  mesh(cube(4.4, 1.1, 2), red, 0, 0.55, 0, vip);
  mesh(cube(4.6, 0.12, 2.2), gold, 0, 1.16, 0, vip);
  for (const x of [-1.4, 0, 1.4]) {
    mesh(new THREE.SphereGeometry(0.6, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), gold, x, 1.3, 0, vip);
    mesh(cyl(0.68, 0.68, 0.16), gold, x, 1.28, 0, vip);
    mesh(ball(0.12), gold, x, 1.98, 0, vip);
  }
  const vipGlow = sprite(0xffd45a, 6, 0.3, vip);
  vipGlow.position.y = 1.8;

  // ---------- WAITERS (നടക്കുന്നവർ) ----------
  const waiters = [];
  for (let i = 0; i < 14; i++) {
    const g = new THREE.Group();
    mesh(new THREE.CapsuleGeometry(0.3, 0.85, 4, 12), mat(0x14121c), 0, 1.0, 0, g);
    mesh(cube(0.34, 0.5, 0.1), cloth, 0, 1.2, 0.27, g);
    mesh(ball(0.24), mat(0xc08a66), 0, 1.95, 0, g);
    mesh(cyl(0.42, 0.42, 0.05), brass, 0.52, 1.75, 0.15, g);
    mesh(new THREE.SphereGeometry(0.22, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), steel, 0.52, 1.78, 0.15, g);
    g.userData = { s: 0, lane: i, speed: 1.6 + (i % 3) * 0.3, off: i * 7.3 };
    g.visible = false;
    scene.add(g);
    waiters.push(g);
  }

  // ---------- occasion sets (sets.js) ----------
  const kit = { scene, mesh, mat, glowing, cyl, cube, ball, sprite, gold, cloth, dot };
  const bursts = createBursts(kit);
  const wedding = createWedding(kit, bursts);
  const cannon = createCannon(kit, bursts);
  const palms = createPalms(kit);
  const corporate = createCorporate(kit, bursts);
  const majlis = createMajlis(kit, bursts);
  const studio = createStudio(kit, bursts);
  const sets = { corporate, majlis, create: studio };
  const FLOWERS = ['create-round', 'create-long'];
  add(3, ball(0.3), studio.accent, 3, i => [[-0.25, 1.2, 0], [0.25, 1.2, 0.05], [0, 1.42, -0.05]][i], FLOWERS);

  // ---------- ഹാളിന്റെ അളവുകൾ (state അനുസരിച്ച്) ----------
  let far = false, W = 20, D = 16, cols = 4, rows = 3, state = null, firstTime = true;
  const GAP = 4.6;

  function layout(n) {
    const occ = state.occasion;
    const bride = occ === 'wedding';
    const aisle = { wedding: 3.4, corporate: 2.4, majlis: 2.2, ramadan: 0, create: 2.2 }[occ]; // നടുവിൽ നടവഴിക്ക് സ്ഥലം
    const staged = aisle > 0; // പിന്നിൽ stage / ഇരിപ്പിടം വേണ്ട ഹാളുകൾ
    cols = Math.ceil(Math.sqrt(n * 1.5));
    if (staged) cols += cols % 2;
    rows = Math.ceil(n / cols);
    W = cols * GAP + aisle * 2 + 13; // വശങ്ങളിൽ buffet-നും stations-നും സ്ഥലം
    D = Math.max(rows * GAP + (staged ? 18 : 8), staged ? 34 : 24);
    const before = tables.length;
    tables.length = Math.min(before, n);
    for (let k = 0; k < n; k++) {
      const col = k % cols;
      const x = (col - (cols - 1) / 2) * GAP + (staged ? (col < cols / 2 ? -aisle : aisle) : 0);
      const z = (Math.floor(k / cols) - (rows - 1) / 2) * GAP + (staged ? 3 : 0);
      if (!tables[k]) tables[k] = { x, z, s: 0, wait: Math.min((k - before) * 0.04, 1) };
      Object.assign(tables[k], { tx: x, tz: z });
    }
    rug.scale.set(W, 1, D);
    rugEdge.scale.set(W + 0.8, 1, D + 0.8);

    wall.clear();
    const count = Math.ceil(W / 5);
    for (let i = 0; i < count; i++) mesh(archGeo, mat(0xb99a78), (i - (count - 1) / 2) * 5, 0, -D / 2 - 1, wall);

    for (const l of lanterns) l.position.set(l.userData.fx * W, 14.5, l.userData.fz * D);
    moon.position.set(-W * 0.4, 14, -D / 2 - 40);

    const lights = [];
    for (let row = 0; row < 6; row++) {
      const z = (row / 5 - 0.5) * D;
      for (let i = 0; i <= 40; i++) lights.push((i / 40 - 0.5) * W, 11 - Math.sin((i / 40) * Math.PI) * 2.2, z);
    }
    fairyGeo.setAttribute('position', new THREE.Float32BufferAttribute(lights, 3));
    chandeliers.forEach((g, i) => g.position.set((i - 1) * W * 0.3, 9, i === 1 ? -D * 0.2 : D * 0.08));
    trim.clear();
    mesh(cube(count * 5, 0.45, 1), gold, 0, 8.2, -D / 2 - 0.6, trim);
    for (let i = 0; i < count; i++) mesh(ball(0.5), gold, (i - (count - 1) / 2) * 5, 8.8, -D / 2 - 0.6, trim);
    entrance.position.set(0, 0, D / 2);
    for (const f of fountains) f.g.position.set(f.side * 7.5, -0.2, D / 2 + 5);
    goldDust.scale.set(W, 1, D);
    wedding.layout(W, D);
    cannon.layout(W, D);
    palms.layout(W, D);
    wedding.root.visible = bride;
    cannon.root.visible = wall.visible = occ === 'ramadan';
    for (const [id, set] of Object.entries(sets)) {
      set.root.visible = occ === id;
      set.layout(W, D);
    }
    palms.show(occ !== 'corporate' && (occ !== 'create' || state.decor.has('palms')));
    for (const l of lanterns) l.visible = occ === 'ramadan' || occ === 'majlis' || (bride && state.heritage) || (occ === 'create' && state.decor.has('lanterns'));

    const right = W / 2 - 3;
    stations.gahwa.position.set(right, 0, -D / 2 + 3);
    stations.grill.position.set(right, 0, D / 2 - 3.5);
    stations.grill.rotation.y = -Math.PI / 2;
    stations.shawarma.position.set(right, 0, 0);
    stations.shawarma.rotation.y = -Math.PI / 2;
    stations.vip.position.set(-W / 2 + 6, 0, D / 2 - 1.8);
  }

  // ---------- CAMERA ----------
  const goal = { pos: new THREE.Vector3(), at: new THREE.Vector3(), on: false };
  function fly(px, py, pz, ax = 0, ay = 0, az = 0) {
    goal.pos.set(px, py, pz);
    goal.at.set(ax, ay, az);
    goal.on = true;
  }
  function fit() { // ഹാൾ മുഴുവൻ കാണാൻ വേണ്ട ദൂരം
    const half = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    return Math.min(Math.max(W / camera.aspect, D * 1.3) / (2 * half), 170);
  }
  function home() {
    const d = fit();
    const front = far ? 1 : 0; // മുന്നിൽ പരവതാനിയും ജലധാരയും ഉണ്ടെങ്കിൽ പിന്നോട്ട് നീങ്ങുന്നു
    const side = state.occasion === 'ramadan' ? 0.32 : 0.16;
    fly(d * (side + front * 0.06), d * (0.42 + front * 0.12), d * (0.85 + front * 0.22), 0, 3.5 - front * 2, front * 5);
  }
  // പുതിയ station ഒന്ന് അടുത്ത് കാണിച്ചിട്ട്, ഹാൾ മുഴുവനിലേക്ക് തിരിച്ചുവരുന്നു
  let back, idle, turnLeft = 0;
  function look(id) {
    clearTimeout(back);
    const g = stations[id];
    if (!g) return home();
    controls.autoRotate = false;
    const { x, z } = g.position;
    fly(x - 9, 7, z + 8, x, 1.5, z);
    back = setTimeout(() => { home(); rest(); }, 2800);
  }
  function rest() { // 6 സെക്കൻഡ് തൊടാതിരുന്നാൽ വീണ്ടും തനിയെ തിരിയും
    clearTimeout(idle);
    idle = setTimeout(() => { controls.autoRotate = !calm; }, 6000);
  }
  function turn(dir) {
    goal.on = false;
    controls.autoRotate = false;
    turnLeft += dir * Math.PI / 4;
    rest();
  }
  // പ്രത്യേക നിമിഷം: wedding-ൽ entrance, Ramadan-ൽ പീരങ്കി
  let show_ = null;
  function moment() {
    clearTimeout(back);
    clearTimeout(idle);
    controls.autoRotate = false;
    if (state.occasion === 'wedding') {
      const e = wedding.entrance();
      show_ = { seconds: e.seconds, age: 0, view: () => [7, 7, e.at() + 15, 0, 2.5, e.at() - 4] };
    } else if (sets[state.occasion]) {
      show_ = { ...sets[state.occasion].moment(), age: 0 };
    } else {
      const d = fit();
      fly(W / 2 - 14, 9, D / 2 + 20, W / 2 - 1, 4, D / 2 - 4); // പീരങ്കിയിലേക്ക്
      setTimeout(() => cannon.fire(), 900);
      back = setTimeout(() => { home(); rest(); }, 5000);
    }
  }
  controls.addEventListener('start', () => {
    show_ = null;
    goal.on = false;
    controls.autoRotate = false;
    clearTimeout(back);
    clearTimeout(idle);
  });
  controls.addEventListener('end', rest);

  // ---------- STATE-ൽ നിന്ന് ----------
  function update(next) {
    const n = Math.ceil(next.guests / 10);
    const switched = !state || state.occasion !== next.occasion;
    const resized = switched || tables.length !== n || state.heritage !== next.heritage;
    state = { ...next, extras: new Set(next.extras), decor: new Set(next.decor) };
    if (next.occasion === 'create' && !resized) { // അലങ്കാരം മാറിയാൽ camera അനങ്ങണ്ട
      palms.show(state.decor.has('palms'));
      for (const l of lanterns) l.visible = state.decor.has('lanterns');
    }
    if (switched) { show_ = null; dress(next.occasion); }
    if (resized) {
      layout(n);
      if (firstTime) {
        resize();
        const d = fit();
        camera.position.set(d * 0.8, d * 0.9, d * 1.2);
        firstTime = false;
      }
    }
    const big = state.level >= 5;
    if (resized || big !== far) { far = big; home(); }
  }

  // ---------- ANIMATION LOOP: സെക്കൻഡിൽ 60 തവണ ----------
  const ease = (from, to, dt, speed = 4) => from + (to - from) * (1 - Math.exp(-dt * speed));
  const looks = {
    ramadan: {
      iftar:  { sky: 0xc7674a, hemi: 0xffc9a0, moon: 0xffa66b, stars: 0.1, warm: 240, power: 1.6 },
      ghabga: { sky: 0x100d24, hemi: 0x8c86d6, moon: 0xbfd0ff, stars: 1, warm: 420, power: 1.3 },
    },
    wedding: {
      iftar:  { sky: 0xd98a8f, hemi: 0xffd9c9, moon: 0xffc9a0, stars: 0.15, warm: 220, power: 1.7 },
      ghabga: { sky: 0x190d22, hemi: 0xc59ad0, moon: 0xffd9e6, stars: 1, warm: 380, power: 1.4 },
    },
    corporate: {
      iftar:  { sky: 0x3f6ea8, hemi: 0xdbe9ff, moon: 0xfff0d8, stars: 0.05, warm: 180, power: 2 },
      ghabga: { sky: 0x070b1c, hemi: 0xaebcff, moon: 0xdde8ff, stars: 0.8, warm: 380, power: 2 },
    },
    majlis: {
      iftar:  { sky: 0xd08a4e, hemi: 0xffd6a0, moon: 0xffb066, stars: 0.1, warm: 260, power: 1.7 },
      ghabga: { sky: 0x141029, hemi: 0xb08a80, moon: 0xbfd0ff, stars: 1, warm: 440, power: 1.3 },
    },
  };
  const colours = { // [തറവിരി: സാധാരണ, premium, royal], മേശവിരി
    wedding: { rug: [0x3d2a3a, 0x55283f, 0x6b1a38], table: 0xf4ecdc },
    ramadan: { rug: [0x3b2444, 0x5a1838, 0x6e0f2c], table: 0xf4ecdc },
    corporate: { rug: [0x343b5c, 0x2f417a, 0x35348a], table: 0xf2f5ff },
    majlis: { rug: [0x5a2a22, 0x6e1f22, 0x7c1a24], table: 0xf4ecdc },
  };
  scene.background = new THREE.Color(looks.ramadan.ghabga.sky);
  scene.fog = new THREE.Fog(looks.ramadan.ghabga.sky, 90, 320);
  const tmp = new THREE.Color();
  const clock = new THREE.Clock();

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    const t = calm ? 0 : clock.elapsedTime;
    if (!state) return;

    const mood = state.occasion === 'create' ? state.theme : null;
    const L = mood ? { sky: mood.sky, hemi: mood.hemi, moon: 0xffe9d0, stars: 0.8, warm: 320, power: 1.6 } : looks[state.occasion][state.time];
    const has = id => !!mood && state.decor.has(id);
    scene.background.lerp(tmp.set(L.sky), 1 - Math.exp(-dt * 2));
    scene.fog.color.copy(scene.background);
    sky.color.lerp(tmp.set(L.hemi), 0.05);
    moonLight.color.lerp(tmp.set(L.moon), 0.05);
    sky.intensity = ease(sky.intensity, L.power, dt, 2);
    warm.intensity = ease(warm.intensity, L.warm, dt, 2) + Math.sin(t * 7) * 4;
    stars.material.opacity = ease(stars.material.opacity, L.stars, dt, 2);

    for (const tb of tables) {
      tb.x = ease(tb.x, tb.tx, dt, 5);
      tb.z = ease(tb.z, tb.tz, dt, 5);
      tb.wait -= dt;
      if (tb.wait <= 0) tb.s = ease(tb.s, 1, dt, 7);
    }
    servedScale = ease(servedScale, state.tableService ? 1 : 0, dt);
    const level = state.level;
    // Create-ൽ level അല്ല, ആൾ തിരഞ്ഞെടുത്തതാണ് തീരുമാനിക്കുന്നത്: [_, മെഴുകുതിരി, സ്വർണ്ണ അരിക്, പൂക്കൾ, chandelier, പരവതാനി, ജലധാര]
    const want = mood && [0, has('candles'), true, has('flowers'), has('chandeliers'), has('carpet'), has('fountain')];
    for (let i = 1; i <= 6; i++) decor[i] = ease(decor[i], (want ? want[i] : level >= i) ? 1 : 0, dt, 3);
    const show = (g, d) => { g.visible = d > 0.02; g.scale.setScalar(Math.max(d, 0.001)); };
    fairy.visible = mood ? has('fairy') : decor[3] > 0.02 && state.occasion !== 'corporate';
    fairyMat.opacity = (mood ? 1 : decor[3]) * (0.85 + Math.sin(t * 3) * 0.15);
    for (const g of chandeliers) show(g, state.occasion === 'corporate' ? 0 : decor[4]);
    trim.visible = decor[4] > 0.5 && state.occasion === 'ramadan';
    entrance.visible = decor[5] > 0.02 && (state.occasion === 'ramadan' || !!mood);
    entrance.scale.z = Math.max(decor[5], 0.001); // പരവതാനി വിരിയുന്നു
    royal.visible = decor[6] > 0.02;
    for (const f of fountains) f.g.scale.setScalar(Math.max(decor[6], 0.001));
    for (const j of jets) {
      const k = (j.t + t * 0.7) % 1;
      j.s.position.set(Math.cos(j.a) * k * 1.7, 2.4 + k * 3.4 - k * k * 5, Math.sin(j.a) * k * 1.7);
    }
    goldDust.position.y = -((t * 0.8) % 4);
    goldDust.material.opacity = decor[6];
    const paint = mood ? { rug: [mood.rug, mood.rug, mood.rug], table: mood.cloth } : colours[state.occasion];
    rug.material.color.lerp(tmp.set(paint.rug[level >= 5 ? 2 : level >= 3 ? 1 : 0]), 0.04);
    tableCloth.color.lerp(tmp.set(paint.table), 0.08);
    sets[state.occasion]?.animate(t, dt, state);
    if (wedding.root.visible) wedding.animate(t, dt, state);
    cannon.animate(dt);
    palms.animate(t);
    bursts.animate(dt);
    if (show_) { // Grand entrance: camera വധൂവരന്മാരെ പിന്തുടരുന്നു
      show_.age += dt;
      fly(...show_.view());
      if (show_.age > show_.seconds + 2.5) { show_ = null; home(); rest(); }
    }
    placeAll();

    // buffet എപ്പോഴും ഉണ്ട്; ആളുകൾ കൂടുമ്പോൾ വരികളും കൂടും
    const lines = Math.min(Math.ceil(state.guests / 250), 6);
    const perSide = Math.max(1, Math.floor((D - 4) / 10));
    buffets.forEach((g, i) => {
      g.userData.s = ease(g.userData.s, i < lines ? 1 : 0, dt);
      g.visible = g.userData.s > 0.02;
      g.scale.setScalar(Math.max(g.userData.s, 0.001));
      const column = Math.floor(i / perSide);
      const inColumn = Math.min(perSide, lines - column * perSide);
      g.position.set(-W / 2 + 3 + column * 2.8, 0, (i % perSide - (inColumn - 1) / 2) * 10);
    });

    for (const [id, g] of Object.entries(stations)) {
      g.userData.s = ease(g.userData.s, state.extras.has(id) ? 1 : 0, dt);
      g.visible = g.userData.s > 0.02;
      g.scale.setScalar(Math.max(g.userData.s, 0.001) * 1.15);
    }

    // table service → കൂടുതൽ waiters ഭക്ഷണവുമായി നടക്കും
    const active = (state.tableService ? 8 : 2) + (state.extras.has('waiters') ? 4 : 0);
    waiters.forEach((w, i) => {
      w.userData.s = ease(w.userData.s, i < Math.min(active, waiters.length) ? 1 : 0, dt);
      w.visible = w.userData.s > 0.02;
      w.scale.setScalar(Math.max(w.userData.s, 0.001));
      const lane = (i * 3) % Math.max(cols - 1, 1);
      const x = cols > 1 ? (lane - (cols - 2) / 2) * GAP : GAP / 2;
      const span = rows * GAP + 2;
      const p = (t * w.userData.speed + w.userData.off) % (span * 2);
      w.position.set(x, Math.abs(Math.sin(t * 7 + i)) * 0.08, p < span ? p - span / 2 : span * 1.5 - p);
      w.rotation.y = p < span ? 0 : Math.PI;
    });

    for (const l of lanterns) l.rotation.z = Math.sin(t * 1.1 + l.userData.phase) * 0.06;
    for (const m of spin) m.rotation.y = t * 1.3;
    flames.forEach((f, i) => f.scale.set(0.7, 0.8 + Math.sin(t * 11 + i * 2) * 0.35, 1));
    for (const p of puffs) {
      const k = (p.t + t * 0.28) % 1;
      p.s.position.set(p.x + Math.sin(k * 6 + p.t * 9) * 0.2, p.y + k * p.rise, p.z);
      p.s.scale.setScalar(p.size * (0.5 + k));
      p.s.material.opacity = 0.3 * Math.sin(k * Math.PI);
    }
    vipGlow.material.opacity = 0.25 + Math.sin(t * 2.5) * 0.1;

    if (goal.on) {
      camera.position.lerp(goal.pos, 1 - Math.exp(-dt * 2.6));
      controls.target.lerp(goal.at, 1 - Math.exp(-dt * 2.6));
      if (camera.position.distanceTo(goal.pos) < 0.2) goal.on = false;
    }
    if (Math.abs(turnLeft) > 0.001) { // അമ്പ് ബട്ടൺ: 45° മെല്ലെ തിരിക്കുന്നു
      const step = turnLeft * (1 - Math.exp(-dt * 6));
      camera.position.sub(controls.target).applyAxisAngle(camera.up, step).add(controls.target);
      turnLeft -= step;
    }
    controls.update();
    renderer.render(scene, camera);
  }

  function resize() {
    const w = box.clientWidth || 1, h = box.clientHeight || 1;
    renderer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(box);
  renderer.setAnimationLoop(frame);

  // drag ചെയ്യുമ്പോൾ ആ സാധനം വരാൻ പോകുന്ന സ്ഥലം തിളങ്ങുന്നു
  function spot(id) {
    if (!id) return studio.mark();
    const back = -D / 2 + 4;
    const at = stations[id]?.position
      || (['arch', 'screen', 'tent', 'balloons'].includes(id) && { x: 0, z: back })
      || ((id === 'carpet' || id === 'fountain') && { x: id === 'fountain' ? 7.5 : 0, z: D / 2 + 4 })
      || { x: 0, z: 3 };
    studio.mark(at.x, at.z);
    goal.on = false;
    controls.autoRotate = false;
    home();
    rest();
  }
  // ഹാളിന്റെ ചിത്രം: വരച്ച ഉടൻ തന്നെ canvas-ൽ നിന്ന് എടുക്കണം
  function picture() {
    renderer.render(scene, camera);
    return renderer.domElement.toDataURL('image/png');
  }

  return { update, look, turn, moment, spot, picture };
}
