// "Create" ഹാളിന്റെ set: stage-കൾ, പേരിന്റെ ബോർഡ്, ആഘോഷ നിമിഷം.
import * as THREE from 'three';

export function createStudio(kit, bursts) {
  const { mesh, mat, glowing, cyl, cube, ball, sprite, gold, cloth } = kit;
  const root = new THREE.Group();
  root.visible = false;
  kit.scene.add(root);
  const group = (parent = root) => { const g = new THREE.Group(); parent.add(g); return g; };
  const accent = mat(0xf2c75c, { emissive: 0x222222 }); // theme അനുസരിച്ച് നിറം മാറുന്നു
  const accent2 = mat(0xffffff, { emissive: 0x222222 });

  const base = group();
  mesh(cube(16, 0.6, 6), cloth, 0, 0.3, 0, base);
  mesh(cube(16.2, 0.14, 0.14), gold, 0, 0.6, 3.05, base);
  const aisle = mesh(cube(2.6, 0.06, 1), accent, 0, 0.02, 0, root);

  const stages = { arch: group(base), screen: group(base), tent: group(base), balloons: group(base) };

  // പൂക്കളുടെ വളയം
  mesh(new THREE.TorusGeometry(4.6, 0.14, 8, 60, Math.PI), gold, 0, 0.6, -1.5, stages.arch);
  for (let i = 0; i < 260; i++) {
    const a = Math.random() * Math.PI, r = 4.6 + (Math.random() - 0.5) * 1.4;
    mesh(ball(0.18 + Math.random() * 0.2), i % 3 ? accent : accent2, Math.cos(a) * r, 0.6 + Math.sin(a) * r, -1.5 + (Math.random() - 0.5) * 0.8, stages.arch);
  }
  // വലിയ screen
  mesh(cube(13, 6, 0.3), mat(0x14151f, { metalness: 0.4 }), 0, 3.9, -2.4, stages.screen);
  mesh(new THREE.PlaneGeometry(12.5, 5.5), accent, 0, 3.9, -2.2, stages.screen);
  for (const x of [-7.6, 7.6]) mesh(cube(0.4, 8, 0.4), gold, x, 4, -2.4, stages.screen);
  // കൂടാരം
  for (let i = 0; i < 12; i++) mesh(cube(1.25, 5.6, 0.2), i % 2 ? accent : accent2, -6.9 + i * 1.25, 3.4, -2.4, stages.tent);
  for (let i = 0; i < 9; i++) mesh(new THREE.ConeGeometry(0.85, 1.2, 4), gold, -6.6 + i * 1.65, 5.8, -2.15, stages.tent).rotation.x = Math.PI;
  for (const x of [-7.6, 7.6]) mesh(cyl(0.22, 0.22, 7.4, 8), gold, x, 3.7, -2.3, stages.tent);
  // balloon arch
  const balloons = [];
  for (let i = 0; i < 110; i++) {
    const a = (i / 110) * Math.PI, r = 5 + (Math.random() - 0.5) * 1.3;
    const b = mesh(ball(0.38 + Math.random() * 0.3), [accent, accent2, gold][i % 3], Math.cos(a) * r, 0.6 + Math.sin(a) * r, -1.4 + (Math.random() - 0.5), stages.balloons);
    balloons.push([b, b.position.y]);
  }

  // പേരിന്റെ ബോർഡ്: canvas-ൽ എഴുതി 3D-യിൽ ഒട്ടിക്കുന്നു
  const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 192 });
  const pen = canvas.getContext('2d');
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const board = mesh(new THREE.PlaneGeometry(17, 3.2), new THREE.MeshBasicMaterial({ map: texture, transparent: true, toneMapped: false }), 0, 8.6, 0, base);
  // Big screen stage-ൽ അതേ എഴുത്ത് screen-ലും
  mesh(new THREE.PlaneGeometry(12, 2.25), board.material, 0, 3.9, -2.15, stages.screen);
  let written = null;
  function write(name) {
    if (name === written) return;
    written = name;
    pen.clearRect(0, 0, 1024, 192);
    pen.fillStyle = 'rgba(12,9,30,.82)';
    pen.beginPath();
    pen.roundRect(8, 8, 1008, 176, 88);
    pen.fill();
    pen.fillStyle = '#ffe3a3';
    pen.textAlign = 'center';
    pen.textBaseline = 'middle';
    pen.font = "700 100px 'Cormorant Garamond', Georgia, serif";
    pen.fillText(name, 512, 102, 940);
    texture.needsUpdate = true;
  }

  // drag ചെയ്യുമ്പോൾ "ഇവിടെ വരും" എന്ന് കാണിക്കുന്ന തിളങ്ങുന്ന വളയം
  const marker = new THREE.Group();
  kit.scene.add(marker);
  mesh(new THREE.TorusGeometry(2.4, 0.16, 8, 48).rotateX(Math.PI / 2), glowing(0xffe08a, 2), 0, 0.3, 0, marker);
  sprite(0xffd45a, 7, 0.55, marker).position.y = 1;
  marker.visible = false;

  let D = 34, party = 0, next = 0;

  return {
    root,
    accent,
    mark(x, z) {
      marker.visible = x !== undefined;
      if (marker.visible) marker.position.set(x, 0, z);
    },
    layout(W, depth) {
      D = depth;
      base.position.set(0, 0, -D / 2 + 3.5);
      aisle.scale.z = D - 9;
      aisle.position.z = 3.5;
    },
    animate(t, dt, state) {
      accent.color.lerp(new THREE.Color(state.theme.accent), 0.1);
      accent2.color.lerp(new THREE.Color(state.theme.accent2), 0.1);
      for (const [id, g] of Object.entries(stages)) {
        const s = g.scale.x + ((state.stage === id ? 1 : 0) - g.scale.x) * Math.min(dt * 6, 1);
        g.scale.setScalar(Math.max(s, 0.001));
        g.visible = s > 0.02;
      }
      balloons.forEach(([b, y], i) => { b.position.y = y + Math.sin(t * 1.5 + i) * 0.08; });
      write(state.name || (state.stage === 'screen' ? 'Noor Events' : ''));
      board.visible = !!state.name && state.stage !== 'screen';
      marker.scale.setScalar(1 + Math.sin(t * 6) * 0.08);
      if (party > 0) {
        party -= dt;
        next -= dt;
        if (next <= 0) {
          next = 0.35;
          const colors = [state.theme.accent, state.theme.accent2, 0xffd35c];
          bursts.burst((Math.random() - 0.5) * 26, 7 + Math.random() * 8, -D / 2 + 2 + Math.random() * 10, colors[Math.floor(Math.random() * 3)], { count: 130, speed: 9, size: 0.7, gravity: 3 });
        }
      }
    },
    moment() {
      party = 5;
      next = 0;
      return { seconds: 4, view: () => [6, 11, D / 2 + 20, 0, 5, -D / 2 + 6] };
    },
  };
}
