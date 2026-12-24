// ഓരോ occasion-ന്റെയും "set": Wedding-ന്റെ kosha, വധൂവരന്മാർ... Ramadan-ന്റെ പീരങ്കി...
// scene.js തരുന്ന സഹായികൾ (kit) ഉപയോഗിച്ചാണ് ഇവ ഉണ്ടാക്കുന്നത്.
import * as THREE from 'three';

// ---------- വെടിക്കെട്ട് / ഇതളുകൾ പൊട്ടുന്നത് ----------
export function createBursts(kit) {
  const live = [];
  function burst(x, y, z, color, { count = 90, speed = 7, size = 0.7, gravity = 4, life = 2.2 } = {}) {
    const pos = new Float32Array(count * 3);
    const vel = Array.from({ length: count }, () => new THREE.Vector3().randomDirection().multiplyScalar(speed * (0.4 + Math.random() * 0.6)));
    for (let i = 0; i < count; i++) pos.set([x, y, z], i * 3);
    const geo = new THREE.BufferGeometry().setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const points = new THREE.Points(geo, new THREE.PointsMaterial({ map: kit.dot, color, size, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
    points.frustumCulled = false;
    kit.scene.add(points);
    live.push({ points, vel, gravity, life, age: 0 });
  }
  function animate(dt) {
    for (let i = live.length - 1; i >= 0; i--) {
      const b = live[i];
      b.age += dt;
      const p = b.points.geometry.attributes.position;
      b.vel.forEach((v, k) => {
        v.y -= b.gravity * dt;
        v.multiplyScalar(1 - dt * 0.8);
        p.setXYZ(k, p.getX(k) + v.x * dt, p.getY(k) + v.y * dt, p.getZ(k) + v.z * dt);
      });
      p.needsUpdate = true;
      b.points.material.opacity = Math.max(1 - b.age / b.life, 0);
      if (b.age > b.life) {
        kit.scene.remove(b.points);
        b.points.geometry.dispose();
        b.points.material.dispose();
        live.splice(i, 1);
      }
    }
  }
  return { burst, animate };
}

// ---------- WEDDING ----------
export function createWedding(kit, bursts) {
  const { mesh, mat, glowing, cyl, cube, ball, sprite, gold, cloth, dot } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };
  const petalsPink = [0xfff1f4, 0xf7b8c8, 0xe8748f].map(c => mat(c, { emissive: c, emissiveIntensity: 0.18 }));
  const leaf = mat(0x3f6b45);

  // നടവഴി
  const aisle = mesh(cube(3.6, 0.08, 1), mat(0xf3e7d6), 0, 0.04, 0, root);
  const edges = [-2, 2].map(x => mesh(cube(0.14, 0.12, 1), gold, x, 0.06, 0, root));

  // KOSHA: പടികൾ, sofa, പൂക്കളുടെ വളയം
  const kosha = group();
  mesh(cube(13, 0.4, 5.5), mat(0xe9dccb), 0, 0.2, 0, kosha);
  mesh(cube(10, 0.4, 4), cloth, 0, 0.6, -0.4, kosha);
  mesh(cube(4, 0.6, 1.3), cloth, 0, 1.1, -0.8, kosha);
  mesh(cube(4, 1.6, 0.4), cloth, 0, 2, -1.4, kosha);
  for (const x of [-2.2, 2.2]) mesh(cyl(0.45, 0.45, 1.3), gold, x, 1.3, -0.8, kosha);
  mesh(new THREE.TorusGeometry(5, 0.16, 10, 60, Math.PI), gold, 0, 1, -2, kosha);
  mesh(new THREE.TorusGeometry(6, 0.1, 10, 60, Math.PI), gold, 0, 1, -2.4, kosha);

  // പൂക്കൾ: level കൂടുമ്പോൾ എണ്ണം കൂടും
  const blooms = [];
  for (let i = 0; i < 420; i++) {
    const a = Math.random() * Math.PI, r = 5 + (Math.random() - 0.5) * 1.5;
    const f = mesh(ball(0.2 + Math.random() * 0.2), i % 7 === 0 ? leaf : petalsPink[i % 3],
      Math.cos(a) * r, 1 + Math.sin(a) * r, -2 + (Math.random() - 0.5), kosha);
    blooms.push(f);
  }

  // വഴിയോരത്തെ പൂത്തൂണുകളും വിളക്കുകളും
  const pillars = [];
  for (let i = 0; i < 24; i++) {
    const g = group();
    mesh(cyl(0.16, 0.24, 1.8, 10), gold, 0, 0.9, 0, g);
    for (let k = 0; k < 11; k++) {
      const v = new THREE.Vector3().randomDirection().multiplyScalar(0.34);
      mesh(ball(0.19), petalsPink[k % 3], v.x, 2.1 + v.y * 0.7, v.z, g);
    }
    mesh(ball(0.1), glowing(0xffc069, 2), 0.45, 0.2, 0, g);
    sprite(0xffb14d, 1.4, 0.5, g).position.set(0.45, 0.25, 0);
    pillars.push(g);
  }

  // കേക്ക്: level അനുസരിച്ച് തട്ടുകൾ
  const cake = group();
  mesh(cyl(1.4, 1.5, 0.9), mat(0x7a1030), 0, 0.45, 0, cake);
  const tiers = Array.from({ length: 5 }, (_, i) => {
    const g = group(cake);
    const r = 1.05 - i * 0.18, y = 1.15 + i * 0.5;
    mesh(cyl(r, r, 0.48, 32), cloth, 0, y, 0, g);
    mesh(new THREE.TorusGeometry(r, 0.06, 8, 32).rotateX(Math.PI / 2), gold, 0, y - 0.2, 0, g);
    mesh(ball(0.13), petalsPink[2], r * 0.7, y + 0.3, r * 0.3, g);
    return g;
  });

  // ഖലീജി പൈതൃകം: ഇരുവശത്തും വലിയ ദല്ലയും തലയണകളും
  const heritage = group();
  const dallah = new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.55, 0.15], [0.3, 0.55], [0.22, 0.75], [0.36, 1.05], [0.3, 1.15], [0.08, 1.35], [0, 1.45]].map(p => new THREE.Vector2(...p)), 24);
  for (const x of [-8.5, 8.5]) {
    mesh(dallah, gold, x, 0, 0.5, heritage).scale.setScalar(2.4);
    for (let i = 0; i < 4; i++) mesh(cube(1.5, 0.5, 1), mat([0x8e1f3a, 0x1f5c63, 0xb5651d, 0x46245c][i]), x + (i % 2) * 1.6 - 0.8, 0.3, 2.4 + Math.floor(i / 2) * 1.2, heritage);
  }

  // വധൂവരന്മാർ
  const couple = group();
  const skin = mat(0xc08a66);
  const bride = group(couple);
  mesh(new THREE.ConeGeometry(0.85, 1.9, 24), mat(0xffffff, { emissive: 0x333333 }), -0.55, 0.95, 0, bride);
  mesh(ball(0.3), skin, -0.55, 2.15, 0, bride);
  mesh(new THREE.ConeGeometry(0.55, 1.6, 20, 1, true), mat(0xffffff, { transparent: true, opacity: 0.45, side: THREE.DoubleSide }), -0.55, 1.75, -0.2, bride);
  mesh(ball(0.3), petalsPink[1], -0.3, 1.4, 0.55, bride);
  const groom = group(couple);
  mesh(new THREE.CapsuleGeometry(0.4, 1.25, 4, 14), mat(0xf6f2e8), 0.55, 1.05, 0, groom);
  mesh(cube(0.9, 1.5, 0.12), mat(0x2b2118), 0.55, 1.15, -0.36, groom); // bisht
  mesh(ball(0.3), skin, 0.55, 2.3, 0, groom);
  mesh(cyl(0.33, 0.33, 0.14), cloth, 0.55, 2.52, 0, groom);
  const halo = sprite(0xfff0d0, 6, 0.25, couple);
  halo.position.y = 1.5;

  // വീഴുന്ന ഇതളുകൾ
  const petalGeo = new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(
    Array.from({ length: 700 }, () => [Math.random() - 0.5, Math.random() * 13, Math.random() - 0.5]).flat(), 3));
  const petals = new THREE.Points(petalGeo, new THREE.PointsMaterial({ map: dot, color: 0xffa9bd, size: 0.42, transparent: true, depthWrite: false }));
  root.add(petals);

  let D = 30, walk = null, nextFirework = 0, sparkle = 0;
  const startZ = () => D / 2 + 5, endZ = () => -D / 2 + 6;

  function layout(W, depth) {
    D = depth;
    for (const m of [aisle, ...edges]) m.scale.z = D + 4;
    aisle.position.z = 2;
    edges.forEach(e => { e.position.z = 2; });
    kosha.position.set(0, 0, -D / 2 + 3);
    pillars.forEach((g, i) => {
      const row = Math.floor(i / 2), z = -D / 2 + 8 + row * 4;
      g.position.set(i % 2 ? 2.7 : -2.7, 0, z);
      g.userData.fits = z < D / 2 + 5;
    });
    cake.position.set(9, 0, -D / 2 + 3.5);
    heritage.position.set(0, 0, -D / 2 + 3);
    petals.scale.set(Math.min(W, 34), 1, D);
    if (!walk) couple.position.set(0, 0, endZ() - 1.5);
  }

  function animate(t, dt, state) {
    const { level, heritage: old } = state;
    const ease = (o, to) => { const s = o.scale.x + (to - o.scale.x) * Math.min(dt * 4, 1); o.scale.setScalar(Math.max(s, 0.001)); o.visible = s > 0.02; };
    const shown = 60 + level * 60;
    blooms.forEach((f, i) => ease(f, i < shown ? 1 : 0));
    pillars.forEach(g => ease(g, g.userData.fits ? 0.75 + level * 0.06 : 0));
    tiers.forEach((g, i) => { g.visible = i < level; });
    heritage.visible = old;
    petals.geometry.setDrawRange(0, Math.min(700, 60 + level * level * 18));
    petals.position.y = -((t * 0.9) % 3);
    petals.rotation.y = Math.sin(t * 0.2) * 0.04;

    if (walk !== null) { // Grand entrance: 9 സെക്കൻഡ് നടത്തം
      walk += dt;
      const k = Math.min(walk / 9, 1);
      couple.position.set(0, Math.abs(Math.sin(walk * 5)) * 0.07, startZ() + (endZ() - startZ()) * k);
      sparkle -= dt;
      if (sparkle <= 0 && k < 1) {
        sparkle = 0.45;
        bursts.burst(0, 3.5, couple.position.z, 0xffa9bd, { count: 40, speed: 4, size: 0.4, gravity: 3 });
      }
      if (k >= 1) {
        walk = null;
        couple.position.set(0, 0.8, endZ() - 1.5);
        for (let i = 0; i < 6; i++) setTimeout(() => firework(), i * 350);
      }
    }
    if (level >= 6 && t > nextFirework) { firework(); nextFirework = t + 1.6; }
  }

  function firework() {
    if (!root.visible) return;
    const colors = [0xffd35c, 0xff6f91, 0x8fd3ff, 0xfff3d6];
    bursts.burst((Math.random() - 0.5) * 30, 10 + Math.random() * 7, -D / 2 - 6, colors[Math.floor(Math.random() * 4)], { count: 130, speed: 9, size: 0.8, gravity: 2.5 });
  }

  return {
    root, layout, animate,
    entrance() { walk = 0; return { seconds: 9, startZ: startZ(), endZ: endZ(), at: () => couple.position.z }; },
  };
}

// ---------- RAMADAN: ഇഫ്താർ പീരങ്കി ----------
export function createCannon(kit, bursts) {
  const { mesh, mat, cyl, cube, sprite, gold } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const iron = mat(0x2a2a32, { metalness: 0.8, roughness: 0.35 });
  mesh(cube(2.2, 0.5, 3), mat(0x5a3522), 0, 0.9, 0, root);
  for (const x of [-1.3, 1.3]) {
    mesh(new THREE.TorusGeometry(0.85, 0.14, 8, 28).rotateY(Math.PI / 2), gold, x, 0.95, 0, root);
    for (const a of [0, Math.PI / 4, Math.PI / 2, -Math.PI / 4]) mesh(cube(0.08, 1.6, 0.1), mat(0x5a3522), x, 0.95, 0, root).rotation.x = a;
  }
  const barrel = new THREE.Group();
  barrel.position.set(0, 1.5, 0);
  barrel.rotation.x = -0.35; // മുകളിലേക്ക് ചരിവ്
  root.add(barrel);
  mesh(cyl(0.34, 0.55, 3.4), iron, 0, 0, 0.4, barrel).rotation.x = Math.PI / 2;
  mesh(new THREE.TorusGeometry(0.36, 0.09, 8, 24), gold, 0, 0, 2.1, barrel);
  const flash = sprite(0xffc15a, 7, 0, barrel);
  flash.position.z = 3;
  let fired = 9;

  return {
    root,
    layout(W, D) { root.position.set(W / 2 + 1.5, 0, D / 2 - 1); root.rotation.y = 0.5; },
    fire() {
      fired = 0;
      root.updateMatrixWorld(true);
      const tip = barrel.localToWorld(new THREE.Vector3(0, 0, 2.8));
      bursts.burst(tip.x, tip.y, tip.z, 0xffb347, { count: 100, speed: 8, size: 1.1, gravity: 1 });
      bursts.burst(tip.x, tip.y, tip.z, 0x8a8a92, { count: 80, speed: 3, size: 2.4, gravity: -0.8, life: 3 });
      setTimeout(() => bursts.burst(tip.x - 8, 16, tip.z - 10, 0xffd35c, { count: 160, speed: 10, gravity: 2.5 }), 700);
    },
    animate(dt) {
      fired += dt;
      flash.material.opacity = Math.max(1 - fired * 4, 0);
      barrel.position.z = -Math.max(0.7 - fired * 0.8, 0) * (fired < 0.9 ? 1 : 0); // recoil
    },
  };
}

// ---------- ഈന്തപ്പനകൾ (രണ്ട് occasion-ലും) ----------
export function createPalms(kit) {
  const { mesh, mat, cyl, ball } = kit;
  const trunk = mat(0x6b4a2e), leaf = mat(0x2f7048, { side: THREE.DoubleSide });
  const palms = Array.from({ length: 6 }, () => {
    const g = new THREE.Group();
    kit.scene.add(g);
    mesh(cyl(0.3, 0.55, 8, 9), trunk, 0, 4, 0, g);
    const crown = new THREE.Group();
    crown.position.y = 8;
    g.add(crown);
    for (let i = 0; i < 9; i++) {
      const arm = new THREE.Group();
      arm.rotation.y = (i / 9) * Math.PI * 2;
      crown.add(arm);
      const blade = mesh(ball(1), leaf, 1.9, -0.25, 0, arm);
      blade.scale.set(2.1, 0.06, 0.42);
      blade.rotation.z = -0.38;
    }
    for (let i = 0; i < 5; i++) mesh(ball(0.22), mat(0xb5761f), Math.cos(i) * 0.45, -0.4, Math.sin(i) * 0.45, crown);
    g.userData.crown = crown;
    return g;
  });
  return {
    show(on) { palms.forEach(p => { p.visible = on; }); },
    layout(W, D) {
      palms.forEach((p, i) => p.position.set((i % 2 ? 1 : -1) * (W / 2 + 3), 0, (Math.floor(i / 2) - 1) * D * 0.38 - 2));
    },
    animate(t) { palms.forEach((p, i) => { p.userData.crown.rotation.z = Math.sin(t * 0.9 + i) * 0.04; }); },
  };
}
