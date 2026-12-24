'use strict';
{
const K = 'kt1';
const OFF = 'https://world.openfoodfacts.org';
const OFF_FIELDS = 'code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_quantity_unit,product_quantity,product_quantity_unit';
const MEALS = [['fr', 'Frühstück'], ['mi', 'Mittagessen'], ['ab', 'Abendessen'], ['sn', 'Snacks']];
// Name, kcal, Eiweiß, Kohlenhydrate, Fett (pro 100 g), Portion in g, Portionsname
const RAW = [
  ['Hühnerbrust (roh)',110,23,0,1.5,150,'1 Filet'],
  ['Putenbrust (roh)',105,24,0,1,150,'1 Filet'],
  ['Rindfaschiertes 20 %',250,17,0,20,125,'1/4 Packung'],
  ['Lachs',200,20,0,13,125,'1 Filet'],
  ['Thunfisch (Dose, Wasser)',110,25,0,1,130,'1 Dose'],
  ['Ei',145,12.5,0.7,10,60,'1 Ei'],
  ['Eiklar',50,11,0.7,0.2,33,'1 Eiklar'],
  ['Skyr natur',63,11,4,0.2,250,'1 Becher'],
  ['Magertopfen',70,12,4,0.3,250,'1 Packung'],
  ['Joghurt 3,6 %',65,3.5,4.5,3.6,200,'1 Becher'],
  ['Milch 3,5 %',64,3.3,4.8,3.5,250,'1 Glas'],
  ['Milch 0,5 %',35,3.5,4.9,0.5,250,'1 Glas'],
  ['Gouda',360,25,0,28,20,'1 Scheibe'],
  ['Mozzarella',250,18,1,19,125,'1 Kugel'],
  ['Schinken',110,20,1,3,15,'1 Scheibe'],
  ['Haferflocken',370,13,59,7,60,'1 Portion'],
  ['Reis (roh)',350,7,78,0.6,80,'1 Portion'],
  ['Reis (gekocht)',130,2.7,28,0.3,200,'1 Portion'],
  ['Nudeln (roh)',355,12,71,1.5,100,'1 Portion'],
  ['Nudeln (gekocht)',150,5.5,30,0.8,250,'1 Portion'],
  ['Kartoffeln',75,2,16,0.1,250,'1 Portion'],
  ['Vollkornbrot',220,8,40,2,50,'1 Scheibe'],
  ['Semmel',270,9,55,1.5,55,'1 Semmel'],
  ['Toastbrot',260,8,48,3.5,28,'1 Scheibe'],
  ['Banane',95,1.1,21,0.3,120,'1 Banane'],
  ['Apfel',52,0.3,12,0.2,150,'1 Apfel'],
  ['Beeren (TK)',40,1,8,0.4,125,'1 Schale'],
  ['Brokkoli',34,3,4,0.4,200,'1 Portion'],
  ['Paprika',30,1,5,0.3,150,'1 Paprika'],
  ['Gurke',15,0.6,2,0.1,100,'1/3 Gurke'],
  ['Tomate',18,0.9,3,0.2,100,'1 Tomate'],
  ['Avocado',160,2,2,15,80,'1/2 Avocado'],
  ['Olivenöl',884,0,0,100,10,'1 EL'],
  ['Butter',740,0.7,0.6,82,10,'1 Portion'],
  ['Erdnussbutter',600,25,15,50,15,'1 EL'],
  ['Nüsse gemischt',620,18,12,55,30,'1 Handvoll'],
  ['Whey Protein (Pulver)',380,75,8,6,30,'1 Scoop'],
  ['Proteinriegel',360,32,30,12,60,'1 Riegel'],
  ['Beef Jerky',300,45,12,6,25,'1 Packung'],
  ['Schnitzel paniert',250,20,12,14,180,'1 Schnitzel'],
  ['Pommes',290,3.5,36,15,150,'1 Portion'],
  ['Leberkässemmel',280,11,30,13,180,'1 Semmel'],
  ['Käsekrainer',300,12,1,28,150,'1 Stück'],
  ['Döner',215,11,20,10,350,'1 Döner'],
  ['Pizza Margherita',250,10,32,9,350,'1 Pizza'],
  ['Cola',42,0,10.6,0,500,'0,5 l'],
  ['Cola Zero',0.3,0,0,0,500,'0,5 l'],
  ['Red Bull',46,0,11,0,250,'1 Dose'],
  ['Orangensaft',45,0.7,10,0.2,250,'1 Glas'],
];
const DRINKS = /^(Milch|Cola|Red Bull|Orangensaft)/;
const BASE = RAW.map((r, i) => ({ id: 'b' + i, n: r[0], k: r[1], p: r[2], c: r[3], f: r[4], pg: r[5], pl: r[6], u: DRINKS.test(r[0]) ? 'ml' : 'g', base: 1 }));
const EXTRA = [['su', 'Zucker'], ['sa', 'gesättigtes Fett'], ['fi', 'Ballaststoffe'], ['sl', 'Salz']];

const $ = s => document.querySelector(s);
const r = Math.round, r1 = x => Math.round(x * 10) / 10;
const de = x => String(r1(x)).replace('.', ',');
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = v => { const x = parseFloat(String(v ?? '').trim().replace(',', '.')); return Number.isFinite(x) && x >= 0 ? x : null; };
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const ds = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const pd = s => { const [a, b, c] = s.split('-').map(Number); return new Date(a, b - 1, c); };
const addD = (s, n) => { const d = pd(s); d.setDate(d.getDate() + n); return ds(d); };
const today = () => ds(new Date());
const isDay = s => /^\d{4}-\d\d-\d\d$/.test(s);
const bare = c => String(c ?? '').replace(/\D/g, '').replace(/^0+/, '');

/* ---------- Daten ---------- */
const def = () => ({ days: {}, foods: {}, weights: {}, set: { k: 2400, p: 150, f: 70, goal: '2027-05-31' }, recent: [], backup: '' });

// Alles, was aus Speicher, Sicherung oder Internet kommt, auf saubere Zahlen und Texte bringen.
function cleanExtra(x) {
  const o = {};
  for (const [k] of EXTRA) { const v = num(x && x[k]); if (v != null) o[k] = v; }
  return Object.keys(o).length ? o : undefined;
}
function cleanFood(f) {
  if (!f || !f.id || !f.n || num(f.k) == null) return null;
  return { id: String(f.id), n: String(f.n).slice(0, 120), k: num(f.k), p: num(f.p) || 0, c: num(f.c) || 0, f: num(f.f) || 0,
    pg: num(f.pg) || 100, pl: String(f.pl || '1 Portion').slice(0, 40), u: f.u === 'ml' ? 'ml' : 'g', bc: String(f.bc || '').replace(/\D/g, ''), x: cleanExtra(f.x), off: f.off ? 1 : undefined };
}
function cleanEntry(e) {
  if (!e || num(e.k) == null) return null;
  return { id: String(e.id || uid()), m: MEALS.some(m => m[0] === e.m) ? e.m : 'sn', n: String(e.n || 'Eintrag').slice(0, 120), g: num(e.g) || 0, u: e.u === 'ml' ? 'ml' : 'g',
    k: num(e.k), p: num(e.p) || 0, c: num(e.c) || 0, f: num(e.f) || 0, x: cleanExtra(e.x) };
}
function clean(v) {
  const o = def();
  if (!v || typeof v !== 'object') return o;
  for (const [d, x] of Object.entries(v.days || {})) if (isDay(d) && x && Array.isArray(x.e)) o.days[d] = { d, e: x.e.map(cleanEntry).filter(Boolean) };
  for (const f of Object.values(v.foods || {})) { const c = cleanFood(f); if (c) o.foods[c.id] = c; }
  for (const [d, w] of Object.entries(v.weights || {})) { const kg = num(w && w.kg); if (isDay(d) && kg > 20 && kg < 300) o.weights[d] = { d, kg }; }
  const s = v.set || {};
  o.set = { k: num(s.k) || o.set.k, p: num(s.p) || o.set.p, f: num(s.f) || o.set.f, goal: isDay(s.goal) ? s.goal : o.set.goal };
  if (Array.isArray(v.recent)) o.recent = v.recent.map(String).slice(0, 20);
  if (isDay(v.backup)) o.backup = v.backup;
  return o;
}
let S = def();
try { S = clean(JSON.parse(localStorage.getItem(K))); } catch (e) { console.warn(e); }
function save() {
  try { localStorage.setItem(K, JSON.stringify(S)); return true; }
  catch (e) { toast('Speichern hat nicht geklappt. Mach bitte eine Sicherung.'); return false; }
}

let cur = today(), lastToday = cur, meal = 'fr', sel = null, tab = 'alle', offRes = null, editing = null;
const ents = d => (S.days[d] && S.days[d].e) || [];
const setE = (d, a) => { if (a.length) S.days[d] = { d, e: a }; else delete S.days[d]; save(); };
const tot = d => ents(d).reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
const cGoal = () => Math.max(0, r((S.set.k - S.set.p * 4 - S.set.f * 9) / 4));
const allFoods = () => [...Object.values(S.foods), ...BASE];
const label = d => {
  const t = today();
  if (d === t) return 'Heute';
  if (d === addD(t, -1)) return 'Gestern';
  if (d === addD(t, 1)) return 'Morgen';
  return pd(d).toLocaleDateString('de-AT', { weekday: 'short', day: 'numeric', month: 'numeric' });
};
let toastT;
function toast(s) { const t = $('#toast'); (dlg.open ? dlg : document.body).append(t); t.textContent = s; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 3500); }

/* ---------- Übersicht ---------- */
function renderSum() {
  const t = tot(cur), g = S.set, rest = r(g.k) - r(t.k), pct = Math.min(1, t.k / g.k);
  $('#rg').setAttribute('stroke-dasharray', pct * 326.7 + ' 400');
  $('#rg').setAttribute('stroke', rest < 0 ? 'var(--over)' : 'var(--blue)');
  $('#rg').style.visibility = pct ? '' : 'hidden';
  $('#rest').textContent = Math.abs(rest);
  $('#restl').textContent = rest < 0 ? 'kcal über Ziel' : 'kcal übrig';
  const m = [['Eiweiß', t.p, g.p, 'var(--blue)'], ['Kohlenhydrate', t.c, cGoal(), 'var(--cb)'], ['Fett', t.f, g.f, 'var(--fb)']];
  $('#macs').innerHTML = m.map(x => `<div class="mac"><div class="t"><span>${x[0]}</span><span>${r(x[1])} / ${r(x[2])} g</span></div><div class="bar"><i style="width:${Math.min(100, x[1] / (x[2] || 1) * 100)}%;background:${x[3]}"></i></div></div>`).join('');
  $('#kp').innerHTML = `<div><b>${r(t.k)}</b><span class="mut">gegessen</span></div><div><b>${r(g.k)}</b><span class="mut">Ziel</span></div><div><b>${t.k ? r(t.p * 4 / t.k * 100) : 0} %</b><span class="mut">kcal aus Eiweiß</span></div>`;
  const withX = ents(cur).filter(e => e.x);
  $('#extra').hidden = !withX.length;
  if (withX.length) $('#extra').textContent = EXTRA.map(([k, n]) => {
    const v = withX.filter(e => e.x[k] != null);
    return v.length ? `${n} ${de(v.reduce((a, e) => a + e.x[k], 0))} g` : '';
  }).filter(Boolean).join(' · ') + ` (bei ${withX.length} von ${ents(cur).length} Einträgen bekannt)`;
}
function renderMeals() {
  const e = ents(cur);
  $('#meals').innerHTML = MEALS.map(([id, n]) => {
    const l = e.filter(x => x.m === id), k = l.reduce((a, x) => a + x.k, 0);
    return `<div class="meal"><div class="mh"><h3>${n}</h3><span class="mut">${r(k)} kcal</span><button data-add="${id}" aria-label="${n} hinzufügen">+</button></div>${l.map(x => `<div class="en"><button class="ed" data-edit="${esc(x.id)}">${esc(x.n)}<small>${x.g ? de(x.g) + ' ' + x.u + ' · ' : ''}${r(x.k)} kcal · ${de(x.p)} g Eiweiß</small></button><button class="rm" data-del="${esc(x.id)}" aria-label="${esc(x.n)} löschen">✕</button></div>`).join('')}</div>`;
  }).join('');
  $('#copy').hidden = e.length > 0 || !ents(addD(cur, -1)).length;
  $('#copy').textContent = cur === today() ? 'Gestern übernehmen' : 'Vortag übernehmen';
}
function renderWeek() {
  const g = S.set.k, mx = g * 1.4, rows = [];
  let sk = 0, sp = 0, n = 0, inr = 0;
  $('#wkh').textContent = cur === today() ? 'Letzte 7 Tage' : '7 Tage bis ' + label(cur);
  for (let i = 6; i >= 0; i--) {
    const d = addD(cur, -i), t = tot(d);
    if (ents(d).length) { sk += t.k; sp += t.p; n++; if (Math.abs(t.k - g) <= 150) inr++; }
    rows.push(`<div class="wk"><span>${pd(d).toLocaleDateString('de-AT', { weekday: 'short' })}</span><div class="bar"><i style="width:${Math.min(100, t.k / mx * 100)}%;background:${t.k > g + 150 ? 'var(--over)' : 'var(--blue)'}"></i><span class="gl" style="left:${g / mx * 100}%"></span></div><span class="num">${r(t.k)}</span></div>`);
  }
  $('#week').innerHTML = rows.join('');
  const diff = r(g * n - sk);
  $('#wcards').innerHTML = `<div><b>${n ? r(sk / n) : '–'}</b><span class="mut">Ø kcal pro Tag</span></div><div><b>${n ? r(sp / n) + ' g' : '–'}</b><span class="mut">Ø Eiweiß</span></div><div><b>${n ? Math.abs(diff) : '–'}</b><span class="mut">kcal ${diff < 0 ? 'über' : 'unter'} dem Ziel gesamt</span></div><div><b>${inr} / 7</b><span class="mut">Tage im Ziel (±150)</span></div>`;
}

/* ---------- Gewicht ---------- */
const wlist = () => Object.values(S.weights).sort((a, b) => (a.d < b.d ? -1 : 1));
function avg7(l, i) { const s = l.filter(w => w.d <= l[i].d && w.d > addD(l[i].d, -7)); return s.reduce((a, w) => a + w.kg, 0) / s.length; }
function drawW() {
  const svg = $('#wsvg'), all = wlist(), l = all.slice(-60);
  svg.classList.toggle('empty', l.length < 2);
  const W = svg.clientWidth || 600, H = l.length < 2 ? 48 : 200;
  svg.setAttribute('viewBox', `0 0 ${W} ${H}`);
  if (l.length < 2) { svg.innerHTML = `<text x="0" y="28" fill="var(--mut)" font-size="14">Ab zwei Tagen erscheint hier deine Kurve.</text>`; return; }
  const a = l.map((w, i) => avg7(all, all.length - l.length + i)), vs = [...l.map(w => w.kg), ...a], lo = Math.min(...vs) - 0.5, hi = Math.max(...vs) + 0.5, t0 = +pd(l[0].d), t1 = +pd(l[l.length - 1].d);
  const X = d => 40 + (pd(d) - t0) / (t1 - t0) * (W - 50), Y = v => 10 + (hi - v) / (hi - lo) * (H - 34);
  svg.innerHTML = `<text x="0" y="${Y(hi - 0.5) + 4}" font-size="12" fill="var(--mut)">${de(hi - 0.5)}</text>` + (hi - lo > 1.3 ? `<text x="0" y="${Y(lo + 0.5) + 4}" font-size="12" fill="var(--mut)">${de(lo + 0.5)}</text>` : '') +
    l.map(w => `<circle cx="${X(w.d)}" cy="${Y(w.kg)}" r="3" fill="var(--mut)" opacity=".6"/>`).join('') +
    `<polyline fill="none" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" points="${l.map((w, i) => X(w.d) + ',' + Y(a[i])).join(' ')}"/><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="12" fill="var(--blue)">Linie = 7-Tage-Schnitt</text>`;
}
function renderW() {
  const l = wlist(), cw = S.weights[cur], sg = x => (r1(x) > 0 ? '+' : '') + de(x) + ' kg';
  $('#wkg').value = cw ? de(cw.kg) : '';
  let html = '';
  if (l.length) {
    const i = l.length - 1, now = avg7(l, i), wk = l.filter(w => w.d <= addD(l[i].d, -7)), prev = wk.length ? avg7(l, wk.length - 1) : null;
    html += `<div><b>${de(now)} kg</b><span class="mut">7-Tage-Schnitt</span></div><div><b>${prev == null ? '–' : sg(now - prev)}</b><span class="mut">zur Vorwoche</span></div><div><b>${sg(l[i].kg - l[0].kg)}</b><span class="mut">seit Start</span></div>`;
  }
  html += `<div><b>${Math.max(0, r((pd(S.set.goal) - pd(today())) / 864e5))}</b><span class="mut">Tage bis zum Ziel</span></div>`;
  $('#wst').innerHTML = html;
  drawW();
}
function renderSet() {
  $('#sk').value = S.set.k; $('#sp').value = S.set.p; $('#sf').value = S.set.f; $('#sg').value = S.set.goal;
  $('#blast').textContent = S.backup ? 'Letzte Sicherung: ' + pd(S.backup).toLocaleDateString('de-AT') : 'Noch keine Sicherung gemacht.';
}
function render() { $('#dlabel').textContent = label(cur); renderSum(); renderMeals(); renderWeek(); renderW(); }

/* ---------- Open Food Facts ---------- */
async function off(path) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 12000);
  try {
    const q = await fetch(OFF + path, { signal: ac.signal, credentials: 'omit' });
    if (q.status === 404) return null;
    if (!q.ok) throw new Error('HTTP ' + q.status);
    return await q.json();
  } finally { clearTimeout(t); }
}
function fromOff(p, code) {
  const nu = p.nutriments || {}, g = k => num(nu[k + '_100g']);
  const kj = g('energy-kj') ?? g('energy');
  const k = g('energy-kcal') ?? (kj != null ? kj / 4.184 : null);
  const brand = String(p.brands || '').split(',')[0].trim();
  let n = String(p.product_name_de || p.product_name || '').trim();
  if (brand && !n.toLowerCase().includes(brand.toLowerCase())) n = (n + ' ' + brand).trim();
  const sq = num(p.serving_quantity), pq = num(p.product_quantity);
  const small = pq && pq <= 500;
  const bc = String(p.code || code || '').replace(/\D/g, '');
  const f = { id: 'o' + bare(bc), n, k: k == null ? null : r1(k), p: g('proteins') || 0, c: g('carbohydrates') || 0, f: g('fat') || 0,
    pg: sq || (small ? pq : 100), pl: sq ? '1 Portion' : small ? 'Ganze Packung' : '',
    u: p.product_quantity_unit === 'ml' || p.serving_quantity_unit === 'ml' ? 'ml' : 'g', bc, off: 1,
    x: cleanExtra({ su: g('sugars'), sa: g('saturated-fat'), fi: g('fiber'), sl: g('salt') }) };
  f.miss = [['proteins', 'Eiweiß'], ['carbohydrates', 'Kohlenhydrate'], ['fat', 'Fett']].filter(m => g(m[0]) == null).map(m => m[1]);
  return f;
}
async function lookup(code) {
  code = code.replace(/\D/g, '');
  const own = Object.values(S.foods).find(f => f.bc && bare(f.bc) === bare(code));
  if (own) { sel = own; dRender(); return; }
  sel = { mode: 'info', title: 'Suche Produkt …', text: 'Barcode ' + code }; dRender();
  const mine = sel;
  try {
    const j = await off(`/api/v2/product/${encodeURIComponent(code)}.json?fields=${OFF_FIELDS}`);
    if (sel !== mine) return;
    const f = j && j.product ? fromOff(j.product, code) : null;
    if (f && f.k != null && f.n) sel = f;
    else sel = { mode: 'neu', pre: { n: f ? f.n : '', bc: code, p: f && f.p, c: f && f.c, f: f && f.f, u: f && f.u }, note: f ? 'Bei diesem Produkt fehlen Angaben in der Datenbank. Ergänze sie von der Packung.' : 'Dieses Produkt ist noch nicht in der Datenbank. Tipp die Werte einmal ab, beim nächsten Scan ist es da.' };
  } catch (e) {
    if (sel !== mine) return;
    sel = { mode: 'info', title: 'Datenbank nicht erreichbar', text: navigator.onLine === false ? 'Du bist gerade offline.' : 'Open Food Facts antwortet gerade nicht. Probier es gleich noch einmal.', retry: code };
  }
  dRender();
}
async function searchOff() {
  const q = $('#q').value.trim();
  if (q.length < 2) { toast('Gib zuerst einen Suchbegriff ein.'); return; }
  const st = offRes = { q, busy: 1, l: [] }; dRender();
  try {
    const j = await off(`/cgi/search.pl?search_terms=${encodeURIComponent(q)}&search_simple=1&action=process&json=1&page_size=24&sort_by=unique_scans_n&fields=${OFF_FIELDS}`);
    st.l = ((j && j.products) || []).map(p => fromOff(p)).filter(f => f.n && f.k != null && f.bc);
  } catch (e) { st.err = 1; }
  st.busy = 0;
  if (offRes === st && !sel) dRender();
}

/* ---------- Scanner ---------- */
let zx = null, stream = null, scanRun = 0;
function loadZx() {
  return zx || (zx = new Promise((ok, no) => {
    const s = document.createElement('script');
    s.src = 'vendor/zxing-reader.js';
    s.onload = () => {
      ZXingWASM.prepareZXingModule({ overrides: { locateFile: (p, pre) => (p.endsWith('.wasm') ? new URL('vendor/zxing_reader.wasm', document.baseURI).href : pre + p) } });
      ok(ZXingWASM);
    };
    s.onerror = () => { zx = null; s.remove(); no(new Error('Scanner nicht geladen')); };
    document.head.append(s);
  }));
}
async function read(img) {
  const z = await loadZx();
  const l = await z.readBarcodes(img, { formats: ['EAN13', 'EAN8', 'UPCA', 'UPCE'], tryHarder: true, maxNumberOfSymbols: 1 });
  const h = l.find(x => x.isValid !== false && /^\d{8,14}$/.test(x.text));
  return h ? h.text : null;
}
function stopScan() { scanRun++; if (stream) { stream.getTracks().forEach(t => t.stop()); stream = null; } }
async function startScan() {
  stopScan();
  sel = { mode: 'scan' }; dRender();
  const run = scanRun, v = $('#video'), fail = m => { $('.cam').hidden = true; $('#scmsg').textContent = m; $('#scmsg').className = 'err'; };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail('Dieser Browser gibt die Kamera nicht frei. Nimm ein Foto vom Barcode oder tipp die Nummer ein.');
  try {
    const s = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 1280 }, height: { ideal: 720 } } });
    if (run !== scanRun) { s.getTracks().forEach(t => t.stop()); return; }
    stream = s;
  } catch (e) {
    if (run !== scanRun) return;
    return fail(e.name === 'NotAllowedError' ? 'Die Kamera ist gesperrt. Erlaube sie in den Einstellungen für diese Seite, oder nimm ein Foto vom Barcode.' : 'Die Kamera lässt sich nicht öffnen. Nimm ein Foto vom Barcode oder tipp die Nummer ein.');
  }
  v.srcObject = stream;
  v.play().catch(() => {});
  const track = stream.getVideoTracks()[0], caps = track.getCapabilities ? track.getCapabilities() : {};
  if (caps.torch) {
    let on = false; const b = $('#torch'); b.hidden = false;
    b.onclick = async () => { try { await track.applyConstraints({ advanced: [{ torch: !on }] }); on = !on; b.textContent = on ? 'Licht aus' : 'Licht an'; } catch (e) { b.hidden = true; } };
  }
  const cv = document.createElement('canvas'), cx = cv.getContext('2d', { willReadFrequently: true });
  let last = null, n = 0;
  while (run === scanRun) {
    if (v.readyState >= 2 && v.videoWidth) {
      // abwechselnd nur die Mitte (schnell) und das ganze Bild (falls der Code schräg oder am Rand liegt)
      const full = ++n % 3 === 0, W = v.videoWidth, H = v.videoHeight, w = full ? W : r(W * 0.9), h = full ? H : r(H * 0.5);
      cv.width = w; cv.height = h;
      cx.drawImage(v, (W - w) / 2, (H - h) / 2, w, h, 0, 0, w, h);
      let code = null;
      try { code = await read(cx.getImageData(0, 0, w, h)); }
      catch (e) { if (run === scanRun) { stopScan(); fail('Der Scanner konnte nicht geladen werden. Prüf deine Verbindung oder tipp die Nummer ein.'); } return; }
      if (run !== scanRun) return;
      // zweimal derselbe Code, bevor wir ihn glauben
      if (code && code === last) { stopScan(); if (navigator.vibrate) navigator.vibrate(60); lookup(code); return; }
      if (code) last = code;
    }
    await new Promise(z => setTimeout(z, 90));
  }
}
$('#photo').addEventListener('change', async ev => {
  const file = ev.target.files[0]; ev.target.value = '';
  if (!file) return;
  stopScan();
  sel = { mode: 'info', title: 'Lese Foto …', text: '' }; dRender();
  const mine = sel;
  let code = null, err = 0;
  try { code = await read(file); } catch (e) { err = 1; }
  if (sel !== mine) return;
  if (code) return lookup(code);
  sel = { mode: 'info', title: err ? 'Foto konnte nicht gelesen werden' : 'Kein Barcode erkannt', text: 'Halt den Barcode gerade und scharf ins Bild, oder tipp die Nummer ein.', rescan: 1 };
  dRender();
});

/* ---------- Dialog ---------- */
const dlg = $('#dlg');
function openAdd(m) { meal = m; sel = null; editing = null; offRes = null; tab = 'alle'; $('#q').value = ''; dRender(); dlg.showModal(); $('#dbody').focus({ preventScroll: true }); dlg.scrollTop = 0; }
function list() {
  const q = $('#q').value.trim().toLowerCase();
  let l = tab === 'meine' ? Object.values(S.foods) : tab === 'zuletzt' ? S.recent.map(id => allFoods().find(f => f.id === id)).filter(Boolean) : allFoods();
  if (q) l = l.filter(f => f.n.toLowerCase().includes(q) || (f.bc && bare(q) && f.bc.includes(bare(q))));
  return l.slice(0, 80);
}
const src = f => (f.base ? 'Richtwert' : f.off ? 'Open Food Facts' : 'Eigenes');
const row = (f, a) => `<button class="it" ${a}><span>${esc(f.n)}<small>${src(f)}${f.pl ? ' · ' + esc(f.pl) : ''}</small></span><span class="mut">${r(f.k)} kcal/100 ${f.u || 'g'}</span></button>`;
const fld = (id, l, v, x = '') => `<div class="${x}"><label for="${id}">${l}</label><input id="${id}" ${id === 'nn' || id === 'xn' ? 'autocomplete="off"' : `inputmode="${id === 'nbc' ? 'numeric' : 'decimal'}"`} value="${esc(v ?? '')}"></div>`;
function dRender() {
  const b = $('#dbody'), m = sel && sel.mode;
  dlg.scrollTop = 0;
  $('.dh').classList.toggle('edit', !!editing);
  $('#q').hidden = $('#scan').hidden = !!editing;
  $('#close').style.marginLeft = editing ? 'auto' : '';
  if (m === 'scan') {
    b.innerHTML = `<div class="cam"><video id="video" muted playsinline autoplay></video><div class="fr"></div><button id="torch" hidden>Licht an</button></div>
    <p class="mut" id="scmsg">Halt den Barcode in den Rahmen, etwa 10 bis 20 cm entfernt.</p>
    <div class="wrow"><input id="code" inputmode="numeric" aria-label="Barcode-Nummer" placeholder="Barcode-Nummer eintippen"><button id="codego">Suchen</button></div>
    <div class="qb"><button id="foto">Foto vom Barcode</button><button id="back">Zurück</button></div>`;
  } else if (m === 'info') {
    b.innerHTML = `<h2>${esc(sel.title)}</h2><p class="mut">${esc(sel.text)}</p><div class="qb">${sel.retry ? `<button class="pri" id="retry">Nochmal versuchen</button><button id="manual">Selbst eintragen</button>` : ''}${sel.rescan ? `<button class="pri" id="rescan">Nochmal scannen</button>` : ''}<button id="back">Zurück</button></div>`;
  } else if (m === 'neu') {
    const p = sel.pre || {}, id = p.id || '';
    b.innerHTML = `<h2>${id ? 'Werte ändern' : 'Eigenes Lebensmittel'}</h2><p class="mut">${esc(sel.note || 'Werte von der Packung, pro 100 g oder 100 ml.')}</p>
    <div class="grid2">${fld('nn', 'Name', p.n, 'full')}${fld('nk', 'kcal pro 100', p.k)}${fld('np', 'Eiweiß g', p.p || '')}${fld('nc', 'Kohlenhydrate g', p.c || '')}${fld('nf', 'Fett g', p.f || '')}${fld('npg', 'Portion (g oder ml)', p.pg || 100)}${fld('nbc', 'Barcode (optional)', p.bc)}</div>
    <p class="err" id="nerr"></p><div class="qb"><button class="pri" id="nsave">Speichern</button><button id="back">Zurück</button></div>`;
  } else if (m === 'schnell') {
    b.innerHTML = `<h2>Schnell eintragen</h2><div class="grid2">${fld('xn', 'Bezeichnung', '', 'full')}${fld('xk', 'kcal', '')}${fld('xp', 'Eiweiß g (optional)', '')}</div>
    <p class="err" id="nerr"></p><div class="qb"><button class="pri" id="xsave">Eintragen</button><button id="back">Zurück</button></div>`;
  } else if (sel) {
    const f = sel, u = f.u || 'g';
    b.innerHTML = `<h2>${esc(f.n)}</h2><p class="mut">pro 100 ${u}: ${r(f.k)} kcal · ${de(f.p)} E · ${de(f.c)} KH · ${de(f.f)} F${editing ? '' : ' · ' + src(f)}</p>
    ${f.miss && f.miss.length ? `<p class="err">In der Datenbank fehlt: ${esc(f.miss.join(', '))}. Zählt als 0, bis du es unter „Werte ändern“ ergänzt.</p>` : ''}
    <label for="gr">Menge in ${u}</label><input id="gr" inputmode="decimal" enterkeyhint="done" value="${de(editing ? editing.g : f.pg || 100)}">
    ${editing ? '' : `<div class="qb">${f.pl ? `<button data-g="${f.pg}">${esc(f.pl)} (${de(f.pg)} ${u})</button><button data-g="${f.pg * 2}">Doppelt</button>` : ''}<button data-g="100">100 ${u}</button></div>`}
    <div class="pv" id="pv"></div>
    <div class="qb"><button class="pri" id="addgo">${editing ? 'Menge speichern' : 'Hinzufügen'}</button><button id="back">${editing ? 'Abbrechen' : 'Zurück'}</button>${editing || f.base ? '' : `<button id="fedit">Werte ändern</button>${S.foods[f.id] ? '<button id="fdel">Löschen</button>' : ''}`}</div>`;
    pv();
  } else {
    const l = list(), q = $('#q').value.trim(), o = offRes && offRes.q === q ? offRes : null;
    b.innerHTML = `<div class="tabs">${[['alle', 'Alle'], ['zuletzt', 'Zuletzt'], ['meine', 'Meine']].map(t => `<button data-tab="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}<button data-mode="neu">+ Eigenes</button><button data-mode="schnell">Schnell</button></div>` +
      (l.length ? l.map(f => row(f, `data-f="${esc(f.id)}"`)).join('') : `<p class="mut">${q ? 'Nichts in deiner Liste gefunden.' : tab === 'meine' ? 'Gescannte und eigene Produkte landen hier.' : 'Hier stehen deine letzten Lebensmittel.'}</p>`) +
      (q.length < 2 ? '' : !o ? `<button class="off" id="offgo">„${esc(q)}“ in der Produktdatenbank suchen</button>`
        : o.busy ? `<p class="mut">Suche in der Produktdatenbank …</p>`
        : o.err ? `<p class="err">Die Suche ist gerade nicht erreichbar.</p><button class="off" id="offgo">Nochmal versuchen</button>`
        : `<h2 style="margin-top:20px">Aus der Produktdatenbank</h2>` + (o.l.length ? o.l.map((f, i) => row(f, `data-o="${i}"`)).join('') : '<p class="mut">Keine Treffer. Leg es mit „+ Eigenes“ an.</p>'));
  }
}
function pv() {
  const m = (num($('#gr').value) || 0) / 100, f = sel;
  $('#pv').innerHTML = `<div><b>${r(f.k * m)}</b>kcal</div><div><b>${de(f.p * m)}</b>Eiweiß</div><div><b>${de(f.c * m)}</b>KH</div><div><b>${de(f.f * m)}</b>Fett</div>`;
}
const scaleX = (x, m) => { if (!x) return undefined; const o = {}; for (const k in x) o[k] = x[k] * m; return o; };
function addEntry(o) { setE(cur, [...ents(cur), { id: uid(), m: meal, ...o }]); render(); }
function bump(id) { S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 20); }
function back() {
  stopScan();
  if (editing) { dlg.close(); return; }
  sel = null; dRender();
}

function addGo() {
  const g = num($('#gr').value), f = sel, m = g / 100;
  if (!g) { toast('Gib eine Menge ein.'); return; }
  const v = { g, u: f.u || 'g', k: f.k * m, p: f.p * m, c: f.c * m, f: f.f * m, x: scaleX(f.x, m) };
  if (editing) { const id = editing.id; setE(cur, ents(cur).map(x => (x.id === id ? { ...x, ...v } : x))); render(); }
  else {
    if (f.off && !S.foods[f.id]) S.foods[f.id] = cleanFood(f);
    bump(f.id);
    addEntry({ n: f.n, ...v });
  }
  dlg.close();
}
$('#dbody').addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return;
  if (t.dataset.tab) { tab = t.dataset.tab; dRender(); }
  else if (t.dataset.mode) { const q = $('#q').value.trim(); sel = { mode: t.dataset.mode, pre: { n: /^\d+$/.test(q) ? '' : q } }; dRender(); }
  else if (t.dataset.f) { sel = allFoods().find(f => f.id === t.dataset.f); dRender(); }
  else if (t.dataset.o) { const f = offRes.l[+t.dataset.o]; sel = S.foods[f.id] || f; dRender(); }
  else if (t.dataset.g) { $('#gr').value = de(+t.dataset.g); pv(); }
  else if (t.id === 'back') back();
  else if (t.id === 'offgo') searchOff();
  else if (t.id === 'foto') $('#photo').click();
  else if (t.id === 'rescan') startScan();
  else if (t.id === 'retry') lookup(sel.retry);
  else if (t.id === 'manual') { sel = { mode: 'neu', pre: { bc: sel.retry } }; dRender(); }
  else if (t.id === 'codego') codeGo();
  else if (t.id === 'addgo') addGo();
  else if (t.id === 'fedit') { sel = { mode: 'neu', pre: sel }; dRender(); }
  else if (t.id === 'fdel') { delete S.foods[sel.id]; save(); sel = null; dRender(); toast('Aus deiner Liste gelöscht. Einträge im Tagebuch bleiben.'); }
  else if (t.id === 'nsave') {
    const n = $('#nn').value.trim(), k = num($('#nk').value), p = sel.pre || {};
    if (!n || k == null) { $('#nerr').textContent = 'Name und kcal brauche ich mindestens.'; return; }
    if (k > 905) { $('#nerr').textContent = 'Mehr als 900 kcal pro 100 g gibt es nicht. Hast du vielleicht kJ eingetippt?'; return; }
    const f = cleanFood({ ...p, id: p.id || 'u' + uid(), n, k, p: $('#np').value, c: $('#nc').value, f: $('#nf').value, pg: $('#npg').value, bc: $('#nbc').value, off: 0 });
    S.foods[f.id] = f; save(); sel = f; dRender();
  } else if (t.id === 'xsave') {
    const k = num($('#xk').value);
    if (!k) { $('#nerr').textContent = 'Trag die kcal ein.'; return; }
    addEntry({ n: $('#xn').value.trim() || 'Schnelleintrag', g: 0, u: 'g', k, p: num($('#xp').value) || 0, c: 0, f: 0 }); dlg.close();
  }
});
function codeGo() {
  const c = $('#code').value.replace(/\D/g, '');
  if (c.length < 8 || c.length > 14) { toast('Ein Barcode hat 8 bis 14 Ziffern.'); return; }
  stopScan(); lookup(c);
}
$('#dbody').addEventListener('input', ev => { if (ev.target.id === 'gr') pv(); });
$('#dbody').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return;
  if (ev.target.id === 'gr') addGo(); else if (ev.target.id === 'code') codeGo();
});
$('#q').addEventListener('input', () => { stopScan(); sel = null; dRender(); });
$('#q').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter') return;
  const q = ev.target.value.trim(); ev.target.blur();
  if (/^\d{8,14}$/.test(q)) lookup(q); else searchOff();
});
$('#scan').addEventListener('click', startScan);
$('#close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { stopScan(); sel = null; editing = null; $('#dbody').innerHTML = ''; document.body.append($('#toast')); });

/* ---------- Seite ---------- */
$('#meals').addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return;
  if (t.dataset.add) openAdd(t.dataset.add);
  if (t.dataset.del) { setE(cur, ents(cur).filter(x => x.id !== t.dataset.del)); render(); }
  if (t.dataset.edit) {
    const e = ents(cur).find(x => x.id === t.dataset.edit);
    if (!e.g) { toast('Schnelleinträge haben keine Menge. Lösch ihn und trag ihn neu ein.'); return; }
    const m = 100 / e.g;
    openAdd(e.m); editing = e;
    sel = { n: e.n, u: e.u, k: e.k * m, p: e.p * m, c: e.c * m, f: e.f * m, x: scaleX(e.x, m) };
    dRender();
  }
});
$('#copy').addEventListener('click', () => { setE(cur, ents(addD(cur, -1)).map(x => ({ ...x, id: uid() }))); render(); });
$('#prev').addEventListener('click', () => { cur = addD(cur, -1); render(); });
$('#next').addEventListener('click', () => { cur = addD(cur, 1); render(); });
$('#dlabel').addEventListener('click', () => { cur = today(); render(); });
$('#wsave').addEventListener('click', () => {
  const s = $('#wkg').value.trim(), kg = num(s);
  if (!s && S.weights[cur]) { delete S.weights[cur]; save(); renderW(); toast('Gewicht gelöscht.'); return; }
  if (!(kg > 20 && kg < 300)) { toast('Trag dein Gewicht in kg ein, z. B. 81,4.'); return; }
  S.weights[cur] = { d: cur, kg };
  if (save()) toast('Gewicht gespeichert.');
  renderW();
});
$('#ssave').addEventListener('click', () => {
  S.set = { k: num($('#sk').value) || S.set.k, p: num($('#sp').value) || S.set.p, f: num($('#sf').value) || S.set.f, goal: isDay($('#sg').value) ? $('#sg').value : S.set.goal };
  if (save()) toast('Ziele gespeichert.');
  renderSet(); render();
});

/* ---------- Sicherung ---------- */
$('#bsave').addEventListener('click', async () => {
  const name = `kalorien-sicherung-${today()}.json`;
  const file = new File([JSON.stringify({ app: 'kalorien', v: 1, ...S }, null, 1)], name, { type: 'application/json' });
  const touch = matchMedia('(pointer:coarse)').matches;
  try {
    if (touch && navigator.canShare && navigator.canShare({ files: [file] })) await navigator.share({ files: [file] });
    else {
      const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 10000);
    }
    S.backup = today(); save(); renderSet();
  } catch (e) { if (e.name !== 'AbortError') toast('Die Sicherung konnte nicht gespeichert werden.'); }
});
$('#bload').addEventListener('click', () => $('#bfile').click());
$('#bfile').addEventListener('change', async ev => {
  const file = ev.target.files[0]; ev.target.value = '';
  if (!file) return;
  let v;
  try { v = JSON.parse(await file.text()); } catch (e) { v = null; }
  if (!v || typeof v !== 'object' || !v.days || !v.foods || !v.weights) { toast('Das ist keine Sicherung von dieser App.'); return; }
  const o = clean(v), fresh = !Object.keys(S.days).length && !Object.keys(S.weights).length;
  let n = 0;
  for (const d in o.days) { const have = new Set(ents(d).map(e => e.id)), add = o.days[d].e.filter(e => !have.has(e.id)); n += add.length; if (add.length) S.days[d] = { d, e: [...ents(d), ...add] }; }
  S.foods = { ...o.foods, ...S.foods };
  S.weights = { ...o.weights, ...S.weights };
  S.recent = [...new Set([...S.recent, ...o.recent])].slice(0, 20);
  if (fresh) S.set = o.set;
  if (save()) toast(`Sicherung geladen: ${n} neue Einträge.`);
  renderSet(); render();
});

/* ---------- Start ---------- */
new ResizeObserver(drawW).observe($('#wsvg'));
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { if (sel && sel.mode === 'scan') back(); return; }
  // App lag über Nacht offen: auf den neuen Tag springen
  const t = today();
  if (t !== lastToday) { if (cur === lastToday && !dlg.open) cur = t; lastToday = t; render(); }
});
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
const ios = /iPhone|iPad|iPod/.test(navigator.userAgent), android = /Android/.test(navigator.userAgent);
let hid = false; try { hid = !!localStorage.getItem('hint'); } catch (e) {}
if (!standalone && (ios || android) && !hid) {
  $('#hinttxt').textContent = ios ? 'Tipp in Safari auf „Teilen“ und dann „Zum Home-Bildschirm“. Trag erst dort ein, weil die App eigene Daten hat, getrennt von Safari.' : 'Tipp im Browser-Menü auf „App installieren“ oder „Zum Startbildschirm“.';
  $('#hint').hidden = false;
}
$('#hintx').addEventListener('click', () => { $('#hint').hidden = true; try { localStorage.setItem('hint', '1'); } catch (e) {} });
if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(e => console.warn(e));
renderSet(); render();
}
