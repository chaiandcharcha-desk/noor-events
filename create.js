// Create: mood ഒന്ന് തൊട്ടാൽ ഹാൾ മുഴുവൻ ഒരുങ്ങും; പിന്നെ ഇഷ്ടമുള്ളത് drag / tap ചെയ്ത് മാറ്റാം.
import { createHall } from './scene.js';

const MOODS = {
  gold:    { name: 'Royal Gold', accent: 0xf2c75c, accent2: 0xfff4dc, rug: 0x5a1838, cloth: 0xf4ecdc, sky: 0x140d24, hemi: 0xb89ad0,
             stage: 'arch', seating: 'round', decor: ['chandeliers', 'candles', 'flowers', 'carpet'] },
  rose:    { name: 'Rose Garden', accent: 0xf27d9d, accent2: 0xfff1f4, rug: 0x6a3550, cloth: 0xfff0f3, sky: 0x2b1530, hemi: 0xffc4dc,
             stage: 'arch', seating: 'round', decor: ['flowers', 'fairy', 'candles'] },
  desert:  { name: 'Desert Night', accent: 0xc4472f, accent2: 0xefe4cf, rug: 0x6e2a20, cloth: 0xf1dfc0, sky: 0x161030, hemi: 0xd0a080,
             stage: 'tent', seating: 'majlis', decor: ['lanterns', 'palms', 'fairy'] },
  emerald: { name: 'Emerald', accent: 0x1fa978, accent2: 0xf2c75c, rug: 0x0f3b34, cloth: 0xeef7ef, sky: 0x071c22, hemi: 0x8fd6c0,
             stage: 'arch', seating: 'long', decor: ['chandeliers', 'candles', 'palms', 'fountain'] },
  pop:     { name: 'Party Pop', accent: 0x35b8ff, accent2: 0xff5fa2, rug: 0x35206e, cloth: 0xfff6c9, sky: 0x120f3a, hemi: 0xa9a0ff,
             stage: 'balloons', seating: 'round', decor: ['fairy', 'lanterns'] },
  white:   { name: 'Clean White', accent: 0x8fb3e8, accent2: 0xffffff, rug: 0xb8c2d6, cloth: 0xffffff, sky: 0x6d8fc4, hemi: 0xffffff,
             stage: 'screen', seating: 'long', decor: ['flowers'] },
};

// [id, icon, പേര്]; one = ഒന്നേ തിരഞ്ഞെടുക്കാൻ പറ്റൂ
const TRAY = [
  { key: 'stage', title: 'Stage', one: true, items: [['arch', '💐', 'Flower arch'], ['screen', '📺', 'Big screen'], ['tent', '⛺', 'Tent'], ['balloons', '🎈', 'Balloons']] },
  { key: 'seating', title: 'Seating', one: true, items: [['round', '⭕', 'Round tables'], ['long', '➖', 'Long tables'], ['majlis', '🛋️', 'Floor majlis']] },
  { key: 'decor', title: 'Decoration', items: [['chandeliers', '👑', 'Chandeliers'], ['lanterns', '🏮', 'Lanterns'], ['fairy', '✨', 'Fairy lights'], ['candles', '🕯️', 'Candles'],
    ['flowers', '🌸', 'Table flowers'], ['fountain', '⛲', 'Fountains'], ['carpet', '🟥', 'Red carpet'], ['palms', '🌴', 'Palm trees']] },
  { key: 'food', title: 'Food and service', items: [['gahwa', '☕', 'Gahwa'], ['shawarma', '🥙', 'Shawarma'], ['grill', '🍢', 'Live grill'], ['vip', '🍽️', 'Gold buffet'], ['service', '🤵', 'Table service']] },
];

const state = { mood: 'gold', stage: 'arch', seating: 'round', decor: new Set(), food: new Set(['gahwa']), guests: 150, name: '' };
// മറ്റ് ഹാളിൽ തിരഞ്ഞെടുത്ത എണ്ണം (slider-ന്റെ പരിധിക്കുള്ളിൽ)
const asked = Number(new URLSearchParams(location.search).get('guests'));
if (asked) state.guests = Math.min(1500, Math.max(30, Math.round(asked)));
const $ = id => document.getElementById(id);
const hall = createHall($('scene'));

function update() {
  const look = MOODS[state.mood];
  hall.update({
    occasion: 'create', time: 'ghabga', guests: state.guests, name: state.name,
    stage: state.stage, seating: state.seating, decor: state.decor, theme: look,
    extras: state.food, tableService: state.food.has('service'),
    level: state.decor.has('carpet') || state.decor.has('fountain') ? 5 : 3, // camera എത്ര പിന്നോട്ട് നിൽക്കണം
  });
  document.querySelectorAll('.mood').forEach(b => b.setAttribute('aria-pressed', b.dataset.mood === state.mood));
  document.querySelectorAll('.chip').forEach(b => {
    const { key, id } = b.dataset;
    b.setAttribute('aria-pressed', state[key] instanceof Set ? state[key].has(id) : state[key] === id);
  });
  $('slider').value = state.guests;
  $('count').textContent = state.guests;
  $('banner').textContent = state.name; // ഫോണിലും വ്യക്തമായി വായിക്കാൻ
  document.querySelectorAll('.occasions a[href^="./"]').forEach(a => {
    a.href = `./?hall=${a.textContent.toLowerCase()}&guests=${state.guests}`;
  });
}

function pickMood(id) {
  const m = MOODS[id];
  Object.assign(state, { mood: id, stage: m.stage, seating: m.seating, decor: new Set(m.decor) });
  update();
}

// drop = ചേർക്കും; tap = ചേർക്കും / എടുത്തുമാറ്റും
function choose(key, id, fromDrop) {
  const set = state[key];
  if (!(set instanceof Set)) state[key] = id;
  else if (set.has(id) && !fromDrop) set.delete(id);
  else set.add(id);
  update();
}

$('moods').innerHTML = Object.entries(MOODS).map(([id, m]) => {
  const hex = n => '#' + n.toString(16).padStart(6, '0');
  return `<button type="button" class="mood" data-mood="${id}" style="background:linear-gradient(150deg, ${hex(m.accent)}, ${hex(m.rug)} 75%)">${m.name}</button>`;
}).join('');
$('tray').innerHTML = TRAY.map(g => `<div class="group"><h3>${g.title}</h3><div class="chips">${g.items.map(([id, icon, name]) =>
  `<button type="button" class="chip" data-key="${g.key}" data-id="${id}"><i aria-hidden="true">${icon}</i>${name}</button>`).join('')}</div></div>`).join('');

$('moods').addEventListener('click', e => { const b = e.target.closest('.mood'); if (b) pickMood(b.dataset.mood); });

// ---------- DRAG AND DROP (mouse-ഉം വിരലും ഒരുപോലെ: pointer events) ----------
let drag = null;
const overHall = e => {
  const r = document.querySelector('.stage').getBoundingClientRect();
  return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
};
$('tray').addEventListener('pointerdown', e => {
  const chip = e.target.closest('.chip');
  if (!chip || e.button) return;
  chip.setPointerCapture(e.pointerId);
  drag = { chip, x: e.clientX, y: e.clientY, icon: null };
});
$('tray').addEventListener('pointermove', e => {
  if (!drag) return;
  if (!drag.icon) {
    if (Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    drag.icon = document.body.appendChild(Object.assign(document.createElement('div'), { className: 'ghost-chip', textContent: drag.chip.querySelector('i').textContent }));
    hall.spot(drag.chip.dataset.id);
  }
  drag.icon.style.left = `${e.clientX}px`;
  drag.icon.style.top = `${e.clientY}px`;
  document.querySelector('.stage').classList.toggle('dropping', overHall(e));
});
function endDrag(e, cancelled) {
  if (!drag) return;
  const { chip, icon } = drag;
  drag = null;
  icon?.remove();
  hall.spot(null);
  document.querySelector('.stage').classList.remove('dropping');
  if (cancelled) return;
  if (!icon) choose(chip.dataset.key, chip.dataset.id, false);
  else if (overHall(e)) choose(chip.dataset.key, chip.dataset.id, true);
}
$('tray').addEventListener('pointerup', e => endDrag(e, false));
$('tray').addEventListener('pointercancel', e => endDrag(e, true));
// keyboard (Enter / Space): pointer ഇല്ലാതെ വരുന്ന click
$('tray').addEventListener('click', e => {
  const chip = e.target.closest('.chip');
  if (chip && e.detail === 0) choose(chip.dataset.key, chip.dataset.id, false);
});

$('slider').addEventListener('input', e => { state.guests = Number(e.target.value); update(); });
$('name').addEventListener('input', e => { state.name = e.target.value.trim(); update(); });
$('celebrate').addEventListener('click', () => hall.moment());
$('surprise').addEventListener('click', () => {
  const pick = list => list[Math.floor(Math.random() * list.length)];
  const some = key => TRAY.find(g => g.key === key).items.map(i => i[0]).filter(() => Math.random() < 0.45);
  Object.assign(state, {
    mood: pick(Object.keys(MOODS)),
    stage: pick(['arch', 'screen', 'tent', 'balloons']),
    seating: pick(['round', 'long', 'majlis']),
    decor: new Set(some('decor')),
    food: new Set(some('food')),
  });
  update();
});

pickMood('gold');
