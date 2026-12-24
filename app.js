// ആശയം: STATE മാറുന്നു → ഹാളും (scene.js) എഴുത്തും അപ്പോൾത്തന്നെ പുതുങ്ങുന്നു.
const state = { occasion: 'wedding', guests: 150, pack: 0, tableService: false, extras: new Set(['gahwa']), time: 'ghabga' };
const MAX = 1500;
const TEXT = {
  wedding: { times: ['Sunset', 'Night'], moment: 'Grand entrance' },
  ramadan: { times: ['Iftar, sunset', 'Ghabga, night'], moment: 'Fire the iftar cannon' },
  corporate: { times: ['Afternoon', 'Evening'], moment: 'Launch countdown' },
  majlis: { times: ['Sunset', 'Night'], moment: 'Welcome with gahwa' },
};

const $ = id => document.getElementById(id);
const pack = () => PACKAGES[state.occasion][state.pack];
// തിരഞ്ഞെടുത്തവ + package-ൽ തന്നെ ഉള്ളവ
const stations = () => new Set([...state.extras, ...(pack().includes || [])]);
// premium level (1 → 6): package-ന്റെ tier + ഓരോ രണ്ട് extras-നും ഒന്ന്
const level = () => Math.min(6, pack().tier + Math.floor((state.extras.size + (state.tableService ? 1 : 0)) / (state.occasion === 'ramadan' ? 1 : 2)));

function drawPackages() {
  $('package').innerHTML = PACKAGES[state.occasion].map((p, i) => `
    <button type="button" class="pack" data-pack="${i}" aria-pressed="${i === state.pack}">
      <b>${p.name}</b><span aria-hidden="true">${'◆'.repeat(p.tier)}</span>
      <small>${p.min} guests or more</small>
      <small class="items">${p.items.join(', ')}</small>
    </button>`).join('');
}

function drawExtras() {
  $('extras').innerHTML = EXTRAS.map(e => {
    const included = pack().includes?.includes(e.id);
    return `<label class="toggle-row">
      <span><b>${e.name}</b>${included ? '<small>Comes with this package</small>' : ''}</span>
      <input type="checkbox" role="switch" value="${e.id}" ${included || state.extras.has(e.id) ? 'checked' : ''} ${included ? 'disabled' : ''}>
    </label>`;
  }).join('');
}

let hall = null;
function update() {
  $('guests').value = $('slider').value = state.guests;
  document.querySelector('.occasions a').href = `create.html?guests=${state.guests}`; // Create-ലേക്ക് എണ്ണം കൂടെ പോകുന്നു
  const n = level();
  $('levelName').textContent = ['', 'Classic', 'Elegant', 'Premium', 'Grand', 'Royal', 'Royal'][n] + ' setup';
  $('dots').innerHTML = [1, 2, 3, 4, 5, 6].map(i => `<i class="${i <= n ? 'on' : ''}"></i>`).join('');
  $('summary').textContent = `${pack().name}, ${state.guests} guests, ${state.tableService ? 'buffet and table service' : 'buffet'}`;
  hall?.update({ ...state, extras: stations(), level: n, heritage: !!pack().heritage });
}

function setGuests(value) {
  const floor = Math.min(...PACKAGES[state.occasion].map(p => p.min));
  state.guests = Math.min(MAX, Math.max(floor, Math.round(value) || floor));
  // ആളുകൾ കുറഞ്ഞാൽ, അവർക്ക് പറ്റുന്ന package-ലേക്ക് മാറുന്നു
  if (state.guests < pack().min) {
    state.pack = PACKAGES[state.occasion].findLastIndex(p => p.min <= state.guests);
    drawPackages();
    drawExtras();
  }
  update();
}

function setOccasion(id) {
  state.occasion = id;
  state.pack = 0;
  document.querySelectorAll('[data-occasion]').forEach(b => b.setAttribute('aria-pressed', b.dataset.occasion === id));
  document.querySelectorAll('[data-time]').forEach((b, i) => { b.textContent = TEXT[id].times[i]; });
  $('moment').textContent = TEXT[id].moment;
  $('slider').min = Math.min(...PACKAGES[id].map(p => p.min));
  $('range').textContent = `${$('slider').min} to ${MAX} guests`;
  drawPackages();
  drawExtras();
  setGuests(state.guests);
}

document.addEventListener('click', e => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if (d.occasion) setOccasion(d.occasion);
  if (d.add) setGuests(state.guests + Number(d.add));
  if (d.turn) { hall?.turn(Number(d.turn)); $('hint').classList.add('gone'); }
  if (b.id === 'moment') {
    if (state.occasion === 'ramadan') document.querySelector('[data-time="iftar"]').click(); // പീരങ്കി പൊട്ടുന്നത് ഇഫ്താർ സമയത്ത്
    hall?.moment();
  }
  if (d.time) {
    state.time = d.time;
    document.querySelectorAll('[data-time]').forEach(x => x.setAttribute('aria-pressed', x === b));
    update();
  }
  if (d.pack) {
    state.pack = Number(d.pack);
    state.guests = Math.max(state.guests, pack().min); // minimum-ലേക്ക് ഉയർത്തുന്നു
    drawPackages();
    drawExtras();
    update();
  }
});
$('slider').addEventListener('input', e => setGuests(Number(e.target.value)));
$('guests').addEventListener('change', e => setGuests(Number(e.target.value)));
// ഫോണിൽ keyboard വരുമ്പോൾ: ഹാൾ ചെറുതാക്കി, നമ്പർ അതിന് തൊട്ടുതാഴെ കൊണ്ടുവരുന്നു
$('guests').addEventListener('focus', e => {
  const input = e.target;
  document.querySelector('.app').classList.add('typing');
  setTimeout(() => {
    input.select(); // പുതിയ നമ്പർ പഴയതിന്റെ സ്ഥാനത്ത് വരും
    if (matchMedia('(max-width: 699px)').matches) {
      scrollBy(0, input.getBoundingClientRect().top - document.querySelector('.stage').offsetHeight - 40);
    }
  }, 300);
});
$('guests').addEventListener('blur', () => document.querySelector('.app').classList.remove('typing'));
$('guests').addEventListener('keydown', e => { if (e.key === 'Enter') e.target.blur(); });
$('tableService').addEventListener('change', e => { state.tableService = e.target.checked; update(); });
$('extras').addEventListener('change', e => {
  e.target.checked ? state.extras.add(e.target.value) : state.extras.delete(e.target.value);
  update();
  hall?.look(e.target.checked ? e.target.value : null); // പുതിയ station-ലേക്ക് camera
});
$('scene').addEventListener('pointerdown', () => $('hint').classList.add('gone'));

// create.html-ൽ നിന്ന് തിരിച്ചുവരുമ്പോൾ തൊട്ട ഹാൾ തന്നെ തുറക്കുന്നു
const query = new URLSearchParams(location.search);
const wanted = query.get('hall');
state.guests = Number(query.get('guests')) || state.guests;
setOccasion(Object.hasOwn(TEXT, wanted) ? wanted : state.occasion);
try {
  const { createHall } = await import('./scene.js');
  hall = createHall($('scene'));
  update();
} catch (err) {
  console.error(err);
  $('scene').innerHTML = '<p>The 3D view could not load. Check the internet connection.</p>';
}
