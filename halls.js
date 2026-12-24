// Corporate-ഉം Majlis-ഉം. sets.js പോലെ തന്നെ: scene.js തരുന്ന kit ഉപയോഗിച്ച് ഓരോ ഹാളിന്റെയും "set".
// ഓരോന്നും തരുന്നത്: root, layout(W, D), animate(t, dt, state), moment() → camera എവിടെ നിൽക്കണം.
import * as THREE from 'three';

// canvas-ൽ വരച്ച ചിത്രം 3D പ്രതലത്തിൽ ഒട്ടിക്കാൻ (texture)
function painted(w, h, draw) {
  const canvas = Object.assign(document.createElement('canvas'), { width: w, height: h });
  const g = canvas.getContext('2d');
  draw(g, w, h);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return { g, texture, w, h };
}

const grow = (o, to, dt) => {
  const s = o.scale.x + (to - o.scale.x) * Math.min(dt * 4, 1);
  o.scale.setScalar(Math.max(s, 0.001));
  o.visible = s > 0.02;
};

// ---------- CORPORATE ----------
export function createCorporate(kit, bursts) {
  const { mesh, mat, glowing, cyl, cube, ball, sprite } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };
  const black = mat(0x14151f, { metalness: 0.4, roughness: 0.4 });
  const chrome = mat(0xc9d2e3, { metalness: 0.9, roughness: 0.2 });
  const neon = glowing(0x3aa0ff, 1.6);

  // stage-ഉം LED screen-ഉം
  const stage = group();
  mesh(cube(20, 0.8, 7), black, 0, 0.4, 0, stage);
  mesh(cube(20.2, 0.14, 0.14), neon, 0, 0.8, 3.55, stage);
  for (let i = 0; i < 2; i++) mesh(cube(5 - i, 0.27, 0.8), black, 0, 0.55 - i * 0.27, 3.9 + i * 0.8, stage);
  const screen = painted(640, 280, () => {});
  const screenMat = new THREE.MeshBasicMaterial({ map: screen.texture, toneMapped: false });
  mesh(cube(14.4, 6.6, 0.3), black, 0, 4.6, -3.1, stage);
  mesh(new THREE.PlaneGeometry(14, 6.2), screenMat, 0, 4.6, -2.9, stage);
  const wings = [-1, 1].map(side => { // level 3 മുതൽ വശങ്ങളിലെ screen-കൾ
    const g = group(stage);
    g.position.set(side * 10.4, 4, -2);
    g.rotation.y = -side * 0.45;
    mesh(cube(4.4, 5, 0.25), black, 0, 0, 0, g);
    mesh(new THREE.PlaneGeometry(4, 4.6), screenMat, 0, 0, 0.14, g);
    return g;
  });

  // podium-ഉം പ്രസംഗകനും
  mesh(cube(1.3, 1.5, 0.8), chrome, -6.5, 1.55, 1.5, stage);
  mesh(cube(0.9, 0.12, 0.05), neon, -6.5, 1.9, 1.93, stage);
  mesh(new THREE.CapsuleGeometry(0.38, 1.1, 4, 12), mat(0x1c2740), -6.5, 1.9, 0.6, stage);
  mesh(ball(0.3), mat(0xc08a66), -6.5, 3.1, 0.6, stage);

  // പുതിയ product: countdown കഴിയുമ്പോൾ പൊങ്ങിവരുന്നു
  mesh(cyl(1.3, 1.5, 0.7, 32), chrome, 0, 1.15, 1, stage);
  mesh(new THREE.TorusGeometry(1.35, 0.07, 8, 48).rotateX(Math.PI / 2), neon, 0, 1.52, 1, stage);
  const product = group(stage);
  product.position.set(0, 3, 1);
  const gem = mesh(new THREE.IcosahedronGeometry(0.9, 0), mat(0x9fd8ff, { metalness: 0.9, roughness: 0.12, emissive: 0x16466e, flatShading: true }), 0, 0, 0, product);
  const orbits = [1.5, 1.9].map((r, i) => mesh(new THREE.TorusGeometry(r, 0.04, 8, 64), i ? chrome : neon, 0, 0, 0, product));
  sprite(0x66c2ff, 6, 0.4, product);

  // truss-ഉം spotlight-കളും
  const truss = group();
  const towers = [-1, 1].map(side => mesh(cube(0.5, 11, 0.5), chrome, side * 12, 5.5, 0, truss));
  const bar = mesh(cube(24.5, 0.5, 0.5), chrome, 0, 11, 0, truss);
  const beamGeo = new THREE.ConeGeometry(1.7, 11, 24, 1, true).translate(0, -5.5, 0);
  const beams = Array.from({ length: 8 }, (_, i) => {
    const g = group(truss);
    g.position.set((i - 3.5) * 3, 10.8, 0);
    const color = [0x4aa8ff, 0x9b7bff, 0x45e0d0, 0xffffff][i % 4];
    mesh(cyl(0.3, 0.2, 0.55), black, 0, 0, 0, g);
    mesh(beamGeo, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.09, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }), 0, 0, 0, g);
    sprite(color, 1.6, 0.8, g);
    return g;
  });

  // നടവഴിയിലെ നീല LED വരകൾ
  const aisle = mesh(cube(2.8, 0.06, 1), mat(0x1b2036), 0, 0.03, 0, root);
  const strips = [-1.5, 1.5].map(x => mesh(cube(0.1, 0.1, 1), neon, x, 0.06, 0, root));

  let D = 34, show = 9, drawn = 0, popped = false;

  function paint(t) {
    const { g, w, h, texture } = screen;
    const bg = g.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, '#071230');
    bg.addColorStop(1, '#2a1260');
    g.fillStyle = bg;
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 32; i++) { // താളത്തിൽ പൊങ്ങുന്ന വരകൾ
      const bh = 20 + Math.abs(Math.sin(t * 1.6 + i * 0.5)) * 55;
      g.fillStyle = `hsla(${195 + i * 3}, 90%, 62%, .55)`;
      g.fillRect(i * 20 + 3, h - bh, 13, bh);
    }
    g.fillStyle = '#fff';
    g.textAlign = 'center';
    g.textBaseline = 'middle';
    if (show < 3) {
      g.font = '700 190px Manrope, sans-serif';
      g.fillText(String(3 - Math.floor(show)), w / 2, h / 2);
    } else {
      g.font = '700 70px Manrope, sans-serif';
      g.fillText(show < 9 ? 'WELCOME' : 'NOOR EVENTS', w / 2, h * 0.4);
      g.font = '400 26px Manrope, sans-serif';
      g.fillText(show < 9 ? 'The new chapter begins' : 'Annual gathering', w / 2, h * 0.62);
    }
    texture.needsUpdate = true;
  }

  return {
    root,
    layout(W, depth) {
      D = depth;
      stage.position.set(0, 0, -D / 2 + 3.5);
      truss.position.set(0, 0, -D / 2 + 6);
      for (const m of [aisle, ...strips]) { m.scale.z = D - 8; m.position.z = 4; }
    },
    animate(t, dt, { level }) {
      show += dt;
      if (t - drawn > 0.07 || t < drawn) { paint(t); drawn = t; } // screen സെക്കൻഡിൽ ~14 തവണ മതി
      wings.forEach(w => grow(w, level >= 3 ? 1 : 0, dt));
      towers.forEach(m => { m.visible = level >= 2; });
      bar.visible = level >= 2;
      const lit = level < 2 ? 0 : Math.min(level + 2, 8);
      beams.forEach((b, i) => {
        grow(b, i < lit ? 1 : 0, dt);
        const speed = show < 9 ? 4 : 0.7;
        b.rotation.z = Math.sin(t * speed + i) * 0.35;
        b.rotation.x = 0.2 + Math.sin(t * speed * 0.8 + i * 1.7) * 0.25;
      });
      grow(product, show < 3 ? 0 : 0.55 + level * 0.09, dt);
      gem.rotation.y = t * 0.8;
      orbits.forEach((o, i) => o.rotation.set(t * (0.5 + i * 0.3), t * 0.4, 0));
      if (show >= 3 && !popped) {
        popped = true;
        for (const x of [-9, -4, 4, 9]) {
          bursts.burst(x, 2, -D / 2 + 7, x % 2 ? 0x66c2ff : 0xffd35c, { count: 140, speed: 12, size: 0.6, gravity: 5, life: 3 });
        }
      }
    },
    moment() {
      show = 0;
      popped = false;
      return { seconds: 8, view: () => [4, 8, -D / 2 + 25, 0, 4, -D / 2 + 3] };
    },
  };
}

// ---------- MAJLIS ----------
export function createMajlis(kit, bursts) {
  const { mesh, mat, glowing, cyl, cube, ball, sprite, gold } = kit;
  const root = new THREE.Group();
  kit.scene.add(root);
  const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };

  // സദു: ബെഡൂയിൻ നെയ്ത്തിന്റെ ചുവപ്പ്-കറുപ്പ്-വെള്ള രൂപങ്ങൾ
  const sadu = painted(128, 128, (g, w, h) => {
    const band = (y, bh, c) => { g.fillStyle = c; g.fillRect(0, y, w, bh); };
    band(0, h, '#8f1d28'); band(8, 10, '#17121a'); band(110, 10, '#17121a'); band(22, 4, '#efe4cf'); band(102, 4, '#efe4cf');
    for (let x = 0; x < w; x += 32) {
      for (const [r, c] of [[30, '#efe4cf'], [21, '#17121a'], [11, '#d9822b']]) {
        g.fillStyle = c;
        g.beginPath(); g.moveTo(x + 16, 64 - r); g.lineTo(x + 16 + r / 2, 64); g.lineTo(x + 16, 64 + r); g.lineTo(x + 16 - r / 2, 64); g.fill();
      }
    }
  }).texture;
  const cloth = (rx, ry) => {
    const map = sadu.clone();
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(rx, ry);
    return new THREE.MeshStandardMaterial({ map, roughness: 0.9, side: THREE.DoubleSide });
  };
  const wall = cloth(9, 2), runner = cloth(1, 8), cushion = cloth(1, 1);
  const wood = mat(0x4a2b18);

  // നടുവിലെ പരവതാനി
  const carpet = mesh(cube(3, 0.08, 1), runner, 0, 0.04, 0, root);

  // കൂടാരം: പിന്നിലെ തുണിമതിൽ, തൂണുകൾ, മുകളിലെ ത്രികോണ അലങ്കാരം
  const tent = group(), drapes = group();
  // തലപ്പത്തെ ഇരിപ്പിടം (ആതിഥേയൻ)
  const head = group();
  mesh(cube(13, 0.5, 4), mat(0x5a1420), 0, 0.25, 0, head);
  mesh(cube(12, 0.7, 1.6), cushion, 0, 0.85, -0.7, head);
  mesh(cube(12, 1.5, 0.5), cushion, 0, 1.7, -1.7, head);
  for (const x of [-6, -3, 0, 3, 6]) mesh(cyl(0.42, 0.42, 1.5), gold, x, 1.5, -0.8, head).rotation.x = Math.PI / 2;
  const person = (x, y, z, robe, parent) => {
    const g = group(parent);
    g.position.set(x, y, z);
    mesh(new THREE.CapsuleGeometry(0.38, 0.8, 4, 12), mat(robe), 0, 0.8, 0, g);
    mesh(ball(0.29), mat(0xc08a66), 0, 1.8, 0, g);
    mesh(cyl(0.31, 0.36, 0.2), mat(0xf6f2e8), 0, 2.02, 0, g); // ghutra
    mesh(new THREE.TorusGeometry(0.27, 0.05, 6, 20).rotateX(Math.PI / 2), mat(0x111111), 0, 2.14, 0, g);
    return g;
  };
  person(-1.5, 0.9, -0.6, 0xf4f1ea, head);
  person(1.5, 0.9, -0.6, 0x6b4a2e, head);

  // ബുഖൂർ (mabkhara): പുക ഉയരുന്നു
  const smoke = [];
  const burners = Array.from({ length: 8 }, (_, i) => {
    const g = group();
    mesh(cyl(0.32, 0.12, 0.6, 4), wood, 0, 0.3, 0, g);
    mesh(cyl(0.14, 0.14, 0.5, 8), gold, 0, 0.85, 0, g);
    mesh(cyl(0.48, 0.22, 0.45, 4), wood, 0, 1.3, 0, g);
    mesh(cyl(0.3, 0.3, 0.08, 4), glowing(0xff6a1a, 2), 0, 1.55, 0, g);
    for (let k = 0; k < 5; k++) smoke.push({ s: sprite(0xd8d2e6, 0.6, 0, g, false), t: k / 5 + i * 0.13 });
    return g;
  });

  // വജാർ: തീയും ദല്ലകളും
  const fire = group();
  mesh(new THREE.TorusGeometry(1.5, 0.3, 8, 28).rotateX(Math.PI / 2), mat(0x6a5a50), 0, 0.2, 0, fire);
  const flames = Array.from({ length: 9 }, (_, i) => {
    const f = sprite(i % 2 ? 0xff7a1a : 0xffc24d, 1.2, 0.7, fire);
    f.position.set(Math.cos(i * 2.4) * 0.6, 0.6, Math.sin(i * 2.4) * 0.6);
    return f;
  });
  const dallah = new THREE.LatheGeometry([[0, 0], [0.45, 0], [0.55, 0.15], [0.3, 0.55], [0.22, 0.75], [0.36, 1.05], [0.3, 1.15], [0.08, 1.35], [0, 1.45]].map(p => new THREE.Vector2(...p)), 24);
  const pots = Array.from({ length: 5 }, (_, i) => {
    const a = i * 1.25 + 0.4;
    const p = mesh(dallah, gold, Math.cos(a) * 2.3, 0, Math.sin(a) * 2.3, fire);
    p.scale.setScalar(0.8 + (i % 2) * 0.4);
    return p;
  });

  // level 4: ഫാൽക്കൺ; level 5: ഒട്ടകങ്ങൾ
  const falcon = group();
  mesh(cyl(0.12, 0.4, 2, 8), wood, 0, 1, 0, falcon);
  mesh(cube(1.2, 0.14, 0.25), wood, 0, 2.05, 0, falcon);
  mesh(new THREE.CapsuleGeometry(0.34, 0.6, 4, 12), mat(0x6b4f36), 0, 2.7, 0, falcon);
  mesh(ball(0.26), mat(0xd9c7a3), 0, 3.35, 0.05, falcon);
  mesh(new THREE.ConeGeometry(0.1, 0.28, 8), gold, 0, 3.3, 0.34, falcon).rotation.x = Math.PI / 2;
  for (const x of [-0.34, 0.34]) mesh(cube(0.12, 0.9, 0.45), mat(0x4f3926), x, 2.65, -0.1, falcon);

  const fur = mat(0xb98a55);
  const camels = [-1, 1].map(side => {
    const g = group();
    const body = mesh(ball(1.3), fur, 0, 2.6, 0, g);
    body.scale.set(0.75, 0.75, 1.35);
    mesh(ball(0.7), fur, 0, 3.45, -0.1, g);
    mesh(cube(1.7, 0.2, 1.3), cushion, 0, 3.75, -0.1, g);
    for (const x of [-0.55, 0.55]) for (const z of [-1, 1]) mesh(cyl(0.16, 0.12, 2.2, 8), fur, x, 1.1, z, g);
    mesh(cyl(0.22, 0.34, 2.2, 8), fur, 0, 3.6, 1.9, g).rotation.x = 0.55;
    const headBall = mesh(ball(0.42), fur, 0, 4.6, 2.65, g);
    headBall.scale.set(0.8, 0.8, 1.35);
    g.userData.side = side;
    return g;
  });

  // ഗഹ്‌വ വിളമ്പുന്നയാൾ
  const server = person(0, 0, 0, 0xf4f1ea, root);
  mesh(dallah, gold, 0.55, 0.95, 0.25, server).scale.setScalar(0.6);

  let D = 34, walk = null, puffTime = 0;
  const startZ = () => D / 2 - 1, endZ = () => -D / 2 + 6.5;

  function layout(W, depth) {
    D = depth;
    carpet.scale.z = D - 4;
    carpet.position.z = 2;
    head.position.set(0, 0, -D / 2 + 3.5);
    fire.position.set(0, 0, D / 2 + 3.5);
    falcon.position.set(-9, 0, -D / 2 + 4);
    camels.forEach(c => { c.position.set(c.userData.side * (W / 2 - 2), 0, D / 2 + 6); c.rotation.y = -c.userData.side * 0.7; });
    burners.forEach((g, i) => g.position.set(i % 2 ? 2.4 : -2.4, 0, -D / 2 + 8 + Math.floor(i / 2) * ((D - 10) / 4)));
    if (walk === null) server.position.set(-2.8, 0, endZ() + 0.5);

    tent.clear();
    drapes.clear();
    const span = W - 4, back = -D / 2 + 0.6;
    mesh(new THREE.PlaneGeometry(span, 6), wall, 0, 3, back, tent);
    const posts = Math.ceil(span / 6) + 1;
    for (let i = 0; i < posts; i++) {
      const x = -span / 2 + (i * span) / (posts - 1);
      mesh(cyl(0.18, 0.22, 7.6, 8), wood, x, 3.8, back + 0.3, tent);
      mesh(ball(0.3), gold, x, 7.75, back + 0.3, tent);
    }
    for (let x = -span / 2 + 0.8; x < span / 2; x += 1.6) {
      mesh(new THREE.ConeGeometry(0.8, 1.1, 4), mat(0xefe4cf), x, 5.7, back + 0.15, tent).rotation.x = Math.PI;
    }
    for (const side of [-1, 1]) { // വശങ്ങളിലെ തുണി (level 3 മുതൽ)
      const flap = mesh(new THREE.PlaneGeometry(D * 0.45, 5), wall, side * (W / 2 - 1.6), 2.5, -D / 2 + D * 0.22 + 0.6, drapes);
      flap.rotation.y = Math.PI / 2;
    }
  }

  return {
    root, layout,
    animate(t, dt, { level, heritage }) {
      drapes.visible = level >= 3;
      const lit = Math.min(2 + level, 8);
      burners.forEach((g, i) => grow(g, i < lit ? 1 : 0, dt));
      grow(falcon, level >= 4 ? 1 : 0, dt);
      camels.forEach(c => grow(c, level >= 5 ? 1 : 0, dt));
      pots.forEach((p, i) => { p.visible = heritage || i < level; });
      const thick = walk === null ? 1 : 2.4; // സ്വീകരണ സമയത്ത് പുക കൂടും
      for (const p of smoke) {
        const k = (p.t + t * 0.22) % 1;
        p.s.position.set(Math.sin(k * 7 + p.t * 5) * 0.3 * k, 1.7 + k * 3.2 * thick, Math.cos(k * 5 + p.t) * 0.2 * k);
        p.s.scale.setScalar((0.35 + k * 1.3) * thick);
        p.s.material.opacity = 0.28 * Math.sin(k * Math.PI);
      }
      flames.forEach((f, i) => {
        const k = Math.abs(Math.sin(t * 5 + i * 1.9));
        f.scale.set(0.9, 1 + k * 1.1, 1);
        f.position.y = 0.4 + k * 0.5;
      });
      if (walk !== null) {
        walk += dt;
        const k = Math.min(walk / 9, 1);
        server.position.set(0, Math.abs(Math.sin(walk * 5)) * 0.07, startZ() + (endZ() - startZ()) * k);
        server.rotation.y = Math.PI;
        puffTime -= dt;
        if (puffTime <= 0 && k < 1) {
          puffTime = 0.5;
          bursts.burst(0, 1.5, server.position.z, 0xffd58a, { count: 30, speed: 3, size: 0.35, gravity: -1 });
        }
        if (k >= 1) {
          walk = null;
          server.rotation.y = 0;
          bursts.burst(0, 4, endZ() - 3, 0xffd35c, { count: 140, speed: 8, gravity: 2 });
        }
      }
    },
    moment() {
      walk = 0;
      return { seconds: 9, view: () => [6, 6, server.position.z + 13, 0, 2, server.position.z - 4] };
    },
  };
}
