'use strict';
{
const K = 'kt1';
const OFF = 'https://world.openfoodfacts.org';
const OFF_SEARCH = 'https://search.openfoodfacts.org';
const OFF_FIELDS = 'code,product_name,product_name_de,brands,nutriments,serving_quantity,serving_quantity_unit,product_quantity,product_quantity_unit';
// Private Claude-Seite, die Essen per Foto und Beschreibung schätzt. Nur ihr Besitzer kann sie öffnen.
const GUESS_URL = 'https://claude.ai/artifact/KRCsJLCT4VYkqqfCUxpVos';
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
  // Neue Einträge nur hinten anfügen, die Position ist die ID. Optional: weitere Suchwörter, dann Zucker, ges. Fett, Salz.
  ['Buldak Ramen Hot Chicken (Samyang)',400,10,61.4,12.9,140,'1 Packung','samyang feuernudeln instantnudeln bouldak korean noodles',5,5,3],
  ['Buldak Ramen Carbonara (Samyang)',423,6.2,64.6,15.4,130,'1 Packung','samyang feuernudeln instantnudeln bouldak korean noodles',3.8,7.7,2.6],
  ['Buldak Ramen Cheese (Samyang)',393,9.3,60,12,140,'1 Packung','samyang feuernudeln instantnudeln bouldak korean noodles käse',5,6.4,2.6],
  ['Instantnudeln / Ramen (trocken, mit Gewürz)',440,9.5,61,17,85,'1 Packung','yum yum indomie nissin shin ramyun nudelsuppe'],
  ['Ramen mit Suppe (Restaurant)',90,5,10,3.3,600,'1 Schüssel','nudelsuppe tonkotsu shoyu miso'],
  ['Sushi gemischt',150,5.5,26,2.5,250,'8 Stück','maki nigiri'],
  ['Gyoza',190,7.5,24,7,120,'6 Stück','teigtaschen dumplings'],
  ['Asia-Nudeln gebraten mit Huhn',160,8,20,5,400,'1 Box','nudelbox chow mein wok'],
  ['Poke Bowl mit Lachs',150,8,17,5.5,450,'1 Bowl','bowl'],
  ['Kebab-Box mit Pommes',215,11,17,11.5,400,'1 Box','döner kebap box'],
  ['Dürüm Döner',210,11,19,10,400,'1 Dürüm','kebab kebap yufka wrap'],
  ['Chicken Nuggets',250,14,17,14,120,'6 Stück','huhn hühnernuggets'],
  ['Burger mit Käse',255,13,22,13,200,'1 Burger','cheeseburger hamburger'],
  ['Tiefkühlpizza Salami',255,10.5,28,11,330,'1 Pizza','tk pizza'],
  ['Pizzaschnitte',265,11,31,10.5,150,'1 Schnitte','pizza stück'],
  ['Schinken-Käse-Toast',285,14,27,13,150,'1 Toast','sandwich'],
  ['Wurstsemmel',270,11,33,10,110,'1 Semmel','extrawurst semmel jause'],
  ['Schnitzelsemmel',265,14,30,10,220,'1 Semmel','schnitzel'],
  ['Käsespätzle',210,9,23,9,350,'1 Portion','kasnocken'],
  ['Kaiserschmarrn',235,7,31,9,300,'1 Portion','schmarren'],
  ['Palatschinke mit Marmelade',220,6,33,7,120,'1 Stück','pfannkuchen crepe'],
  ['Spaghetti Bolognese',135,7,16,4.5,400,'1 Portion','nudeln pasta'],
  ['Spaghetti Carbonara',210,8.5,22,9.5,400,'1 Portion','nudeln pasta'],
  ['Chili con Carne',105,8,8.5,4,400,'1 Portion','bohnen'],
  ['Gulasch',115,11,4,6,300,'1 Portion','rindsgulasch'],
  ['Protein Pancakes',200,18,20,5,150,'1 Portion','pfannkuchen eiweiß'],
  ['Frankfurter',270,12.5,1,24,100,'1 Paar','würstel wiener'],
  ['Extrawurst',260,12,1,23,20,'1 Scheibe','wurst aufschnitt'],
  ['Salami',385,21,1,33,10,'1 Scheibe','wurst'],
  ['Reiswaffel',385,8,81,3,8,'1 Stück','reiswaffeln maiswaffel'],
  ['Protein-Pudding',78,10,6,1.5,200,'1 Becher','high protein eiweiß pudding'],
  ['Cottage Cheese',98,12.5,2.5,4.3,200,'1 Becher','hüttenkäse körniger frischkäse'],
  ['Hafermilch',46,1,7,1.5,250,'1 Glas','haferdrink oat'],
  ['Creatin (Pulver)',0,0,0,0,5,'1 Portion','kreatin'],
  ['Nutella',539,6.3,57.5,30.9,15,'1 EL','nussnougat creme aufstrich',56.3,10.6,0.11],
  ['Milka Alpenmilch',530,6.3,59,29,25,'1 Rippe','schokolade'],
  ['Kinder Bueno',572,8.6,49.5,37.3,43,'1 Packung (2 Riegel)','schokolade riegel'],
  ['Kinder Riegel',566,8.7,53.5,35,21,'1 Riegel','schokolade'],
  ['Snickers',484,8.5,60,23,50,'1 Riegel','schokolade riegel'],
  ['Twix',495,4.5,65,24,50,'1 Packung','schokolade riegel'],
  ['Mars',449,4,70,17,51,'1 Riegel','schokolade riegel'],
  ['KitKat',515,6.5,61,26,41.5,'1 Riegel','schokolade'],
  ['Manner Schnitten',505,5,64,25,75,'1 Packung','neapolitaner waffeln'],
  ['Oreo',474,5,68,20,11,'1 Keks','kekse'],
  ['Haribo Goldbären',343,6.9,77,0.5,100,'1 kleine Packung','gummibärchen gummibären fruchtgummi'],
  ['Pringles',535,6,53,33,40,'1 Portion','chips'],
  ['Kartoffelchips',535,6,50,34,40,'1 Portion','kellys lays chips'],
  ['Soletti',385,11,75,4,40,'1 Portion','salzstangen'],
  ['Popcorn gesalzen',480,9,52,25,50,'1 Portion','kino'],
  ['Speiseeis',200,3.5,24,10,60,'1 Kugel','eis gelato vanilleeis'],
  ['Krapfen mit Marmelade',330,6.5,43,14,75,'1 Krapfen','berliner faschingskrapfen'],
  ['Croissant',405,8,45,21,60,'1 Stück','kipferl'],
  ['Fanta',38,0,9,0,500,'0,5 l','orange limo limonade'],
  ['Sprite',37,0,9,0,500,'0,5 l','limo limonade'],
  ['Eistee Pfirsich',28,0,6.7,0,500,'0,5 l','rauch ice tea'],
  ['Almdudler',34,0,8.3,0,500,'0,5 l','kräuterlimonade'],
  ['Red Bull Sugarfree',3,0,0,0,250,'1 Dose','energy drink zuckerfrei'],
  ['Monster Energy',47,0,12,0,500,'1 Dose','energy drink'],
  ['Monster Energy Ultra (ohne Zucker)',2,0,0.9,0,500,'1 Dose','energy drink zero white'],
  ['Kakao',75,3.5,10.5,2,250,'1 Glas','schokomilch trinkschokolade'],
  ['Cappuccino',40,2.2,3.3,2,200,'1 Tasse','kaffee latte'],
  ['Wasser',0,0,0,0,500,'0,5 l','mineralwasser leitungswasser'],
  ['Kaffee schwarz',2,0.2,0.3,0,200,'1 Tasse','espresso'],
  ['Bier',42,0.5,3,0,500,'1 Krügerl','lager märzen'],
];
const DRINKS = /^(Milch|Cola|Red Bull|Orangensaft|Hafermilch|Fanta|Sprite|Eistee|Almdudler|Monster|Kakao|Cappuccino|Kaffee|Wasser|Bier)/;
const BASE = RAW.map((r, i) => ({ id: 'b' + i, n: r[0], k: r[1], p: r[2], c: r[3], f: r[4], pg: r[5], pl: r[6], u: DRINKS.test(r[0]) ? 'ml' : 'g', a: r[7] || '', x: r.length > 8 ? { su: r[8], sa: r[9], sl: r[10] } : undefined, base: 1 }));
const SOURCES = ['BLS', 'Schweizer Nährwertdatenbank', 'Angabe der Kette'];
const ICON = {
  fr: '<path d="M4 9h12v5a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3"/>',
  mi: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6 7 7M17 17l1.4 1.4M5.6 18.4 7 17M17 7l1.4-1.4"/>',
  ab: '<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/>',
  sn: '<path d="M12 7c-2-2-7-1.5-7 4 0 4.5 3 9 5 9 1 0 1-.5 2-.5s1 .5 2 .5c2 0 5-4.5 5-9 0-5.5-5-6-7-4zM12 7c0-2 1-4 3-4"/>',
};
const svg = p => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
// Schlüssel, Name, Einheit, Tageswert (EU-Referenzmengen für Erwachsene, Ballaststoffe nach DGE), Art: 1 = mindestens, -1 = höchstens
const FINE = [['mo', 'Einfach ungesättigt', 'g'], ['po', 'Mehrfach ungesättigt', 'g'],
  ['K', 'Kalium', 'mg', 2000, 1], ['Ca', 'Calcium', 'mg', 800, 1], ['Mg', 'Magnesium', 'mg', 375, 1], ['Fe', 'Eisen', 'mg', 14, 1], ['Zn', 'Zink', 'mg', 10, 1], ['I', 'Jod', 'µg', 150, 1],
  ['vA', 'Vitamin A', 'µg', 800, 1], ['v6', 'Vitamin B6', 'mg', 1.4, 1], ['v12', 'Vitamin B12', 'µg', 2.5, 1], ['vC', 'Vitamin C', 'mg', 80, 1], ['vD', 'Vitamin D', 'µg', 5, 1], ['vE', 'Vitamin E', 'mg', 12, 1], ['fo', 'Folsäure', 'µg', 200, 1]];
const EXTRA = [['su', 'Zucker', 'g', 90, -1], ['sa', 'Gesättigtes Fett', 'g', 20, -1], ['fi', 'Ballaststoffe', 'g', 30, 1], ['sl', 'Salz', 'g', 6, -1], ...FINE];
const NUT = Object.fromEntries(EXTRA.map(e => [e[0], e]));
const GROUPS = [['Genauere Makros', ['su', 'sa', 'mo', 'po', 'fi', 'sl']], ['Mineralstoffe', ['K', 'Ca', 'Mg', 'Fe', 'Zn', 'I']], ['Vitamine', ['vA', 'v6', 'v12', 'vC', 'vD', 'vE', 'fo']]];
// Eintrag der eingebauten Alltagsliste -> passender Eintrag im Bundeslebensmittelschlüssel, für Vitamine und Mineralstoffe
const LIKE = { 'Hühnerbrust (roh)': 'V4A6100', 'Putenbrust (roh)': 'V486100', 'Rindfaschiertes 20 %': 'U010100', 'Lachs': 'T410100', 'Thunfisch (Dose, Wasser)': 'T121902', 'Ei': 'E111100', 'Eiklar': 'E113100',
  'Skyr natur': 'M710100', 'Magertopfen': 'M713100', 'Joghurt 3,6 %': 'M141300', 'Milch 3,5 %': 'M111300', 'Gouda': 'M402600', 'Mozzarella': 'M032100', 'Schinken': 'W424000', 'Haferflocken': 'C133000',
  'Reis (roh)': 'C352000', 'Nudeln (roh)': 'E401000', 'Nudeln (gekocht)': 'E401032', 'Kartoffeln': 'K110132', 'Semmel': 'B511000', 'Banane': 'F503100', 'Apfel': 'F110100', 'Beeren (TK)': 'F092100',
  'Gurke': 'G520100', 'Tomate': 'G561100', 'Avocado': 'F502100', 'Olivenöl': 'Q120000', 'Butter': 'Q611000', 'Erdnussbutter': 'H880200', 'Schnitzel paniert': 'Y332132', 'Pommes': 'K130592', 'Pizza Margherita': 'X912033',
  'Orangensaft': 'F603600', 'Cottage Cheese': 'M711300', 'Hafermilch': 'C660000', 'Salami': 'W140000', 'Frankfurter': 'W213000', 'Nutella': 'S145000', 'Kaffee schwarz': 'N410100', 'Cappuccino': 'N414000', 'Bier': 'P161000' };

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

let DB = [];
let cur = today(), lastToday = cur, meal = 'fr', sel = null, tab = 'alle', offRes = null, editing = null;
const ents = d => (S.days[d] && S.days[d].e) || [];
const setE = (d, a) => { if (a.length) S.days[d] = { d, e: a }; else delete S.days[d]; save(); };
const tot = d => ents(d).reduce((t, x) => ({ k: t.k + x.k, p: t.p + x.p, c: t.c + x.c, f: t.f + x.f }), { k: 0, p: 0, c: 0, f: 0 });
const cGoal = () => Math.max(0, r((S.set.k - S.set.p * 4 - S.set.f * 9) / 4));
const allFoods = () => [...Object.values(S.foods), ...BASE, ...DB];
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
function renderDays() {
  // Woche von Montag bis Sonntag, der kleine Ring zeigt, wie voll der Tag ist
  const mon = addD(cur, -((pd(cur).getDay() + 6) % 7));
  $('#days').innerHTML = [0, 1, 2, 3, 4, 5, 6].map(i => {
    const d = addD(mon, i), pct = Math.min(1, tot(d).k / S.set.k), o = pd(d);
    return `<button data-day="${d}" ${d === cur ? 'aria-current="date"' : ''} class="${d === today() ? 'now' : ''}" aria-label="${o.toLocaleDateString('de-AT', { weekday: 'long', day: 'numeric', month: 'long' })}"><span>${o.toLocaleDateString('de-AT', { weekday: 'short' }).slice(0, 2)}</span><i><svg viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"/>${pct ? `<circle class="v" cx="18" cy="18" r="16" stroke-dasharray="${pct * 100.5} 200"/>` : ''}</svg><b>${o.getDate()}</b></i></button>`;
  }).join('');
}
function renderSum() {
  const t = tot(cur), g = S.set, rest = r(g.k) - r(t.k);
  const m = [['Eiweiß', t.p, g.p, 'p'], ['Kohlenh.', t.c, cGoal(), 'c'], ['Fett', t.f, g.f, 'f']];
  [t.k / g.k, ...m.map(x => x[1] / (x[2] || 1))].forEach((q, i) => {
    const c = $('#rg' + i), len = 2 * Math.PI * c.r.baseVal.value;
    c.style.strokeDasharray = `${Math.min(1, q) * len} 999`;
    c.style.opacity = q > 0 ? 1 : 0;
  });
  $('.ring').classList.toggle('over', rest < 0);
  $('.leg').classList.toggle('over', rest < 0);
  $('#rest').textContent = Math.abs(rest);
  $('#restl').textContent = `kcal ${rest < 0 ? 'über' : 'übrig von'} ${r(g.k)}`;
  $('#macs').innerHTML = m.map(x => `<div class="mac ${x[3]}"><i></i><span>${x[0]}</span><span><b>${r(x[1])}</b> / ${r(x[2])} g</span></div>`).join('');
}

/* ---------- Reiter Nährwerte ---------- */
let view = 'tag', span = 1;
// Ältere Einträge ohne genaue Werte über den Namen aus der eingebauten Liste ergänzen
const fineOf = e => {
  if (e.x && Object.keys(e.x).length > 4) return e.x;
  const f = e.g && [...BASE, ...DB].find(b => b.n === e.n);
  return f && f.x ? { ...scaleX(f.x, e.g / 100), ...e.x } : e.x || {};
};
const amount = (v, u) => (v >= 100 ? String(r(v)) : v >= 1 || !v ? de(v) : String(Math.round(v * 100) / 100).replace('.', ',')) + ' ' + u;
let open = null;
function renderNut() {
  if (view !== 'nut') return;
  const days = Array.from({ length: span }, (_, i) => addD(cur, -i)).filter(d => ents(d).length), n = days.length || 1;
  const list = days.flatMap(ents).map(e => ({ e, x: fineOf(e) }));
  const t = list.reduce((a, { e }) => ({ k: a.k + e.k, p: a.p + e.p, c: a.c + e.c, f: a.f + e.f }), { k: 0, p: 0, c: 0, f: 0 });
  const parts = [['p', 'Eiweiß', t.p, 4, S.set.p], ['c', 'Kohlenhydrate', t.c, 4, cGoal()], ['f', 'Fett', t.f, 9, S.set.f]], sum = parts.reduce((a, x) => a + x[2] * x[3], 0) || 1;
  document.querySelectorAll('[data-span]').forEach(b => b.setAttribute('aria-pressed', +b.dataset.span === span));
  $('#split').innerHTML = `<div class="stack">${parts.map(x => (x[2] ? `<i class="${x[0]}" style="flex:${x[2] * x[3]}"></i>` : '')).join('')}</div>` +
    parts.map(x => `<div class="mac ${x[0]}"><i></i><span>${x[1]}</span><span><b>${r(x[2] / n)}</b> / ${r(x[4])} g · ${t.k ? r(x[2] * x[3] / sum * 100) : 0} %</span></div>`).join('');
  $('#nuts').innerHTML = !list.length ? '<section class="card"><p class="mut last">Trag zuerst etwas ein, dann siehst du hier Zucker, Ballaststoffe, Vitamine und Mineralstoffe.</p></section>' : GROUPS.map(([title, keys]) => `<section class="card"><h2>${title}</h2>${keys.map(k => {
    const [, name, u, goal, dir] = NUT[k], known = list.filter(o => o.x[k] != null), v = known.reduce((a, o) => a + o.x[k], 0) / n, q = goal ? v / goal : 0;
    const top = open === k ? known.map(o => [o.e.n, o.x[k]]).filter(o => o[1] > 0).sort((a, b) => b[1] - a[1]).slice(0, 4) : [];
    return `<button class="nr" data-nut="${k}" aria-expanded="${open === k}"><span>${name}${known.length < list.length ? `<small>${known.length ? `bekannt bei ${known.length} von ${list.length}` : 'keine Angaben'}</small>` : ''}</span><span class="val"><b>${known.length ? amount(v, u) : '–'}</b>${goal ? `<small>${dir < 0 ? 'höchstens' : 'Ziel'} ${amount(goal, u)}</small>` : ''}</span>${goal ? `<span class="bar"><i class="${dir < 0 ? (q > 1 ? 'hi' : 'lim') : q >= 1 ? 'ok' : ''}" style="width:${Math.min(100, q * 100)}%"></i></span>` : ''}</button>` +
      (open === k ? `<div class="top4">${top.length ? top.map(o => `<div><span>${esc(o[0])}</span><span>${amount(o[1], u)}</span></div>`).join('') : '<p class="mut last">Dazu gibt es bei deinen Einträgen keine Werte.</p>'}</div>` : '');
  }).join('')}</section>`).join('');
}
function show(v) {
  view = v; open = null;
  for (const id of ['tag', 'nut', 'verlauf']) $('#v-' + id).hidden = id !== v;
  document.querySelectorAll('[data-view]').forEach(b => (b.dataset.view === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current')));
  $('.hero').classList.toggle('slim', v !== 'tag');
  render(); scrollTo(0, 0);
}

function renderMeals() {
  const e = ents(cur);
  $('#meals').innerHTML = MEALS.map(([id, n]) => {
    const l = e.filter(x => x.m === id), k = l.reduce((a, x) => a + x.k, 0);
    return `<div class="meal"><div class="mh"><span class="ic">${svg(ICON[id])}</span><h3>${n}</h3>${l.length ? `<span class="kc"><b>${r(k)}</b> kcal</span>` : ''}<button data-add="${id}" aria-label="${n} hinzufügen">${svg('<path d="M12 5v14M5 12h14"/>')}</button></div>${l.map(x => `<div class="en"><button class="ed" data-edit="${esc(x.id)}">${esc(x.n)}<small>${x.g ? de(x.g) + ' ' + x.u + ' · ' : ''}${de(x.p)} g Eiweiß</small></button><span class="k">${r(x.k)}</span><button class="rm" data-del="${esc(x.id)}" aria-label="${esc(x.n)} löschen">✕</button></div>`).join('')}</div>`;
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
    rows.push(`<button data-day="${d}" class="col${t.k > g + 150 ? ' over' : ''}${d === cur ? ' on' : ''}"><span class="num">${t.k ? r(t.k) : ''}</span><i style="height:${Math.min(100, t.k / mx * 100)}%"></i><span>${pd(d).toLocaleDateString('de-AT', { weekday: 'short' }).slice(0, 2)}</span></button>`);
  }
  $('#week').innerHTML = `<div class="plot"><em style="bottom:${100 / 1.4}%"><span>Ziel</span></em></div>` + rows.join('');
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
    `<path fill="var(--blue)" opacity=".1" d="M${X(l[0].d)},${H - 24}L${l.map((w, i) => X(w.d) + ',' + Y(a[i])).join('L')}L${X(l[l.length - 1].d)},${H - 24}Z"/><polyline fill="none" stroke-linecap="round" stroke="var(--blue)" stroke-width="3" stroke-linejoin="round" points="${l.map((w, i) => X(w.d) + ',' + Y(a[i])).join(' ')}"/><text x="${W - 10}" y="${H - 4}" text-anchor="end" font-size="12" fill="var(--blue)">Linie = 7-Tage-Schnitt</text>`;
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
function render() { $('#dlabel').textContent = label(cur); $('#back0').hidden = cur === today(); renderDays(); renderSum(); renderMeals(); renderNut(); if (view === 'verlauf') { renderWeek(); renderW(); } }

/* ---------- Eingebaute Datenbank und Suche ---------- */
async function loadDb() {
  try {
    const q = await fetch('data/foods.json');
    if (!q.ok) throw new Error('HTTP ' + q.status);
    DB = (await q.json()).map(a => ({ id: a[0], n: a[1], k: a[2], p: a[3] || 0, c: a[4] || 0, f: a[5] || 0, x: cleanExtra(Object.assign({ su: a[6], sa: a[7], fi: a[8], sl: a[9] }, a[13] && Object.fromEntries(FINE.map((e, i) => [e[0], a[13][i]])))),
      src: SOURCES[a[10]], pg: a[11] || 100, pl: a[11] ? '1 Portion' : '', u: a[12] ? 'ml' : 'g', db: 1,
      miss: [[3, 'Eiweiß'], [4, 'Kohlenhydrate'], [5, 'Fett']].filter(m => a[m[0]] == null).map(m => m[1]) }));
    const by = new Map(DB.map(f => [f.id, f]));
    for (const f of BASE) if (LIKE[f.n] && by.has(LIKE[f.n])) f.x = { ...by.get(LIKE[f.n]).x, ...f.x };
    render();
    if (dlg.open && !sel) dRender(true);
  } catch (e) { console.warn(e); }
}
const fold = t => String(t).toLowerCase().replace(/ß/g, 'ss').replace(/ae|ä/g, 'a').replace(/oe|ö/g, 'o').replace(/ue|ü/g, 'u').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9%,.]+/g, ' ').trim();
// österreichisch, deutsch und schweizerisch gleich behandeln
const SAME = ['topfen quark', 'palatschinke pfannkuchen crepe mehlomelette', 'semmel brotchen', 'paradeiser tomate', 'erdapfel kartoffel', 'schlagobers obers sahne rahm', 'faschiertes hackfleisch',
  'marille aprikose', 'karfiol blumenkohl', 'fisolen bohne', 'kukuruz mais', 'melanzani aubergine', 'eierschwammerl pfifferling', 'huhn hahnchen huhner poulet hendl chicken', 'pute truthahn puten',
  'kebab kebap doner', 'vogerlsalat feldsalat', 'powidl pflaumenmus', 'ribisel johannisbeere', 'kren meerrettich', 'pasta nudel teigwaren', 'sauerrahm schmand', 'joghurt jogurt yoghurt', 'zucchini zucchetti', 'nockerl spatzle']
  .map(l => l.split(' '));
const variants = t => {
  const o = [t];
  for (const g of SAME) for (const w of g) if (t === w || (t.startsWith(w) && t.length - w.length <= 2)) o.push(...g);
  return [...new Set(o)];
};
function dist(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) row[j] = Math.min(prev[j] + 1, row[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...row) > max) return max + 1;
    prev = row;
  }
  return prev[b.length];
}
const idx = new WeakMap();
const index = f => { let i = idx.get(f); if (!i) { const n = fold(f.n); i = { n, words: (n + ' ' + fold(f.a || '')).split(' ').filter(Boolean) }; idx.set(f, i); } return i; };
// kleiner Wert = besserer Treffer, null = kein Treffer
function score(f, toks, fuzzy) {
  const { n, words } = index(f);
  let s = 0;
  for (const vs of toks) {
    let best = null;
    vs.forEach((v, vi) => {
      for (let i = 0; i < words.length; i++) {
        const w = words[i];
        let p = w === v ? 0 : w.startsWith(v) ? 1 + Math.min(2, (w.length - v.length) / 4) : v.length > 3 && w.includes(v) ? 4 : null;
        if (p == null && fuzzy && !vi && v.length > 3) {
          const max = v.length > 7 ? 2 : 1, d = dist(v, w, max);
          if (d <= max) p = 5 + d;
        }
        if (p != null) { p += Math.min(i, 4) * 0.5 + (vi ? 0.3 : 0); if (best == null || p < best) best = p; }
      }
    });
    if (best == null) return null;
    s += best;
  }
  return s + n.length / 40 + (f.db ? 5 : f.base ? 0 : -1);
}
function find(q, foods) {
  const toks = fold(q).split(' ').filter(Boolean).map(variants);
  if (!toks.length) return { l: [] };
  const run = fuzzy => foods.map(f => [score(f, toks, fuzzy), f]).filter(x => x[0] != null).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  let l = run(false);
  if (l.length) return { l };
  l = run(true);
  if (!l.length) {
    // auch zusammengeschrieben oder stark vertippt: „bouldergramen“ findet „Buldak Ramen“
    const sq = fold(q).replace(/ /g, ''), max = Math.floor(sq.length / 3);
    if (sq.length > 5) l = foods.filter(f => !f.db).map(f => {
      const w = index(f).n.split(' ');
      return [Math.min(...[1, 2, 3].map(k => dist(sq, w.slice(0, k).join(''), max))), f];
    }).filter(x => x[0] <= max).sort((a, b) => a[0] - b[0]).map(x => x[1]);
  }
  return { l, guess: l.length > 0 };
}

/* ---------- Open Food Facts ---------- */
async function off(path, host = OFF) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), 12000);
  try {
    const q = await fetch(host + path, { signal: ac.signal, credentials: 'omit' });
    if (q.status === 404) return null;
    if (!q.ok) throw new Error('HTTP ' + q.status);
    return await q.json();
  } finally { clearTimeout(t); }
}
const OFF_FINE = [['K', 'potassium', 1e3], ['Ca', 'calcium', 1e3], ['Mg', 'magnesium', 1e3], ['Fe', 'iron', 1e3], ['Zn', 'zinc', 1e3], ['I', 'iodine', 1e6], ['vA', 'vitamin-a', 1e6], ['v6', 'vitamin-b6', 1e3],
  ['v12', 'vitamin-b12', 1e6], ['vC', 'vitamin-c', 1e3], ['vD', 'vitamin-d', 1e6], ['vE', 'vitamin-e', 1e3], ['fo', 'vitamin-b9', 1e6]];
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
    x: cleanExtra({ su: g('sugars'), sa: g('saturated-fat'), fi: g('fiber'), sl: g('salt'), mo: g('monounsaturated-fat'), po: g('polyunsaturated-fat'), ...Object.fromEntries(OFF_FINE.map(([k, n, m]) => [k, g(n) == null ? null : g(n) * m])) }) };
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
const offSeen = new Map();
let offTimes = [], offT;
async function searchOff(auto) {
  clearTimeout(offT);
  const q = $('#q').value.trim();
  if (q.length < 2) { if (!auto) toast('Gib zuerst einen Suchbegriff ein.'); return; }
  const key = q.toLowerCase();
  if (offSeen.has(key)) { offRes = offSeen.get(key); if (!sel) dRender(true); return; }
  // Open Food Facts erlaubt 10 Suchen pro Minute
  const now = Date.now(); offTimes = offTimes.filter(t => now - t < 60000);
  if (offTimes.length >= (auto ? 5 : 9)) { if (!auto) toast('Zu viele Suchen auf einmal. Warte kurz und probier es nochmal.'); return; }
  offTimes.push(now);
  const st = offRes = { q, busy: 1, l: [] };
  if (!sel) dRender(true);
  const e = encodeURIComponent(q);
  try {
    let list;
    try {
      const j = await off(`/cgi/search.pl?search_terms=${e}&search_simple=1&action=process&json=1&page_size=24&sort_by=unique_scans_n&fields=${OFF_FIELDS}`);
      list = (j && j.products) || [];
    } catch (x) {
      // Hauptserver überlastet: zweiter Suchdienst von Open Food Facts
      const j = await off(`/search?q=${e}&langs=de,en&page_size=24&fields=${OFF_FIELDS}`, OFF_SEARCH);
      list = (j && j.hits) || [];
    }
    st.l = list.map(p => fromOff(p)).filter(f => f.n && f.k != null && f.bc);
    offSeen.set(key, st);
  } catch (x) { st.err = 1; }
  st.busy = 0;
  if (offRes === st && !sel && dlg.open) dRender(true);
}

/* ---------- Scanner ---------- */
let zx = null, stream = null, streamT, scanRun = 0;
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
function freeCam() { clearTimeout(streamT); if (stream) stream.getTracks().forEach(t => t.stop()); stream = null; }
// iOS fragt bei jedem neuen Kamerazugriff nach. Deshalb bleibt die Kamera nach einem Scan noch 3 Minuten bereit,
// solange die App offen ist, und der nächste Scan startet ohne Nachfrage.
function stopScan() {
  scanRun++;
  const v = $('#video'); if (v) v.srcObject = null;
  if (!stream) return;
  const t = stream.getVideoTracks()[0];
  if (t.getCapabilities && t.getCapabilities().torch) t.applyConstraints({ advanced: [{ torch: false }] }).catch(() => {});
  t.enabled = false;
  clearTimeout(streamT); streamT = setTimeout(freeCam, 180000);
}
async function startScan() {
  stopScan();
  sel = { mode: 'scan' }; dRender();
  const run = scanRun, v = $('#video'), fail = m => { $('.cam').hidden = true; $('#scmsg').textContent = m; $('#scmsg').className = 'err'; };
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) return fail('Dieser Browser gibt die Kamera nicht frei. Nimm ein Foto vom Barcode oder tipp die Nummer ein.');
  clearTimeout(streamT);
  const old = stream && stream.getVideoTracks()[0];
  if (old && old.readyState === 'live' && !old.muted) old.enabled = true;
  else try {
    freeCam();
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
  const q = $('#q').value.trim();
  const mine = Object.values(S.foods);
  let l = tab === 'meine' ? mine : tab === 'zuletzt' ? S.recent.map(id => allFoods().find(f => f.id === id)).filter(Boolean) : q ? allFoods() : [...mine, ...BASE];
  if (!q) return { l };
  if (bare(q).length > 3 && /^\d+$/.test(q)) return { l: l.filter(f => f.bc && f.bc.includes(bare(q))) };
  const o = find(q, l);
  return { l: o.l.slice(0, 40), guess: o.guess };
}
const src = f => (f.src ? f.src : f.est ? 'Schätzung' : f.base ? 'Richtwert' : f.off ? 'Open Food Facts' : 'Eigenes');
const row = (f, a) => `<button class="it" ${a}><span>${esc(f.n)}<small>${src(f)}${f.pl ? ' · ' + esc(f.pl) : ''}</small></span><span class="mut">${r(f.k)} kcal/100 ${f.u || 'g'}</span></button>`;
const fld = (id, l, v, x = '') => `<div class="${x}"><label for="${id}">${l}</label><input id="${id}" ${id === 'nn' || id === 'xn' ? 'autocomplete="off"' : `inputmode="${id === 'nbc' ? 'numeric' : 'decimal'}"`} value="${esc(v ?? '')}"></div>`;
function dRender(keep) {
  const b = $('#dbody'), m = sel && sel.mode;
  if (!keep) dlg.scrollTop = 0;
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
  } else if (m === 'essen') {
    b.innerHTML = `<h2>Essen per Foto schätzen</h2><p class="mut">Für alles ohne Packung, z. B. selbst Gekochtes. Claude schätzt aus Foto und Beschreibung, das Ergebnis ist ein ungefährer Wert.</p>
    <a class="btn pri" href="${GUESS_URL}" target="_blank" rel="noopener">1. Foto machen und schätzen</a>
    <p class="mut gap">Tippe dort am Ende auf „Für den Tracker kopieren“ und komm hierher zurück.</p>
    <button class="big" id="epaste">2. Schätzung einfügen</button>
    <p class="err" id="nerr"></p>
    <div id="ebox" hidden><label for="etxt">Halte den Finger ins Feld und tippe auf „Einsetzen“</label><textarea id="etxt" rows="3" autocomplete="off"></textarea></div>
    <div class="qb"><button id="back">Zurück</button></div>`;
  } else if (m === 'schnell') {
    b.innerHTML = `<h2>Schnell eintragen</h2><div class="grid2">${fld('xn', 'Bezeichnung', '', 'full')}${fld('xk', 'kcal', '')}${fld('xp', 'Eiweiß g (optional)', '')}</div>
    <p class="err" id="nerr"></p><div class="qb"><button class="pri" id="xsave">Eintragen</button><button id="back">Zurück</button></div>`;
  } else if (sel) {
    const f = sel, u = f.u || 'g';
    b.innerHTML = `<h2>${esc(f.n)}</h2><p class="mut">pro 100 ${u}: ${r(f.k)} kcal · ${de(f.p)} E · ${de(f.c)} KH · ${de(f.f)} F${editing ? '' : ' · ' + src(f)}</p>
    ${f.miss && f.miss.length ? `<p class="err">In der Datenbank fehlt: ${esc(f.miss.join(', '))}. Zählt als 0${f.db ? '' : ', bis du es unter „Werte ändern“ ergänzt'}.</p>` : ''}
    <div class="pv" id="pv"></div>
    <label for="gr">Menge in ${u}</label><div class="step"><button data-step="-1" aria-label="Weniger">−</button><input id="gr" inputmode="decimal" enterkeyhint="done" value="${de(editing ? editing.g : f.pg || 100)}"><button data-step="1" aria-label="Mehr">+</button></div>
    ${editing ? '' : `<div class="qb">${f.pl ? `<button data-g="${f.pg}">${esc(f.pl)} (${de(f.pg)} ${u})</button><button data-g="${f.pg * 2}">Doppelt</button>` : ''}<button data-g="100">100 ${u}</button></div>
    <div class="seg" role="group" aria-label="Mahlzeit">${MEALS.map(x => `<button data-meal="${x[0]}" aria-pressed="${x[0] === meal}">${x[1].replace('essen', '')}</button>`).join('')}</div>`}
    <button class="pri big" id="addgo">${editing ? 'Menge speichern' : 'Hinzufügen'}</button><div class="qb"><button id="back">${editing ? 'Abbrechen' : 'Zurück'}</button>${editing || f.base || f.db ? '' : `<button id="fedit">${f.est ? 'Als eigenes Essen merken' : 'Werte ändern'}</button>${S.foods[f.id] ? '<button id="fdel">Löschen</button>' : ''}`}</div>`;
    pv();
  } else {
    const { l, guess } = list(), q = $('#q').value.trim(), o = offRes && offRes.q === q ? offRes : null;
    const on = q.length < 2 || /^\d+$/.test(q) ? '' : !o ? `<button class="off" id="offgo">„${esc(q)}“ in der Produktdatenbank suchen</button>`
      : o.busy ? `<p class="mut">Suche in der Produktdatenbank …</p>`
      : o.err ? `<p class="err">Die Produktdatenbank ist gerade nicht erreichbar. Scannen geht oft trotzdem.</p><button class="off" id="offgo">Nochmal versuchen</button>`
      : `<h2 class="sub">Aus der Produktdatenbank</h2>` + (o.l.length ? o.l.map((f, i) => row(f, `data-o="${i}"`)).join('') : '<p class="mut">Keine Treffer. Scann das Produkt oder leg es mit „+ Eigenes“ an.</p>');
    // bei leerer Suche oben, sonst unter den Treffern
    const guessBtn = tab === 'alle' ? `<button class="it" data-mode="essen"><span>Essen per Foto schätzen<small>Für selbst Gekochtes ohne Packung</small></span><span class="hot">${svg('<path d="M4 8h3l2-3h6l2 3h3v11H4z"/><circle cx="12" cy="13" r="3.5"/>')}</span></button>` : '';
    b.innerHTML = `<div class="tabs">${[['alle', 'Alle'], ['zuletzt', 'Zuletzt'], ['meine', 'Meine']].map(t => `<button data-tab="${t[0]}" aria-pressed="${tab === t[0]}">${t[1]}</button>`).join('')}<button data-mode="neu">+ Eigenes</button><button data-mode="schnell">Schnell</button></div>` +
      (q ? '' : guessBtn) +
      (guess ? `<p class="mut">Nichts genau so gefunden. Meinst du:</p>` : '') +
      (l.length ? l.map(f => row(f, `data-f="${esc(f.id)}"`)).join('') : `<p class="mut">${q ? 'Nichts in der eingebauten Liste gefunden.' : tab === 'meine' ? 'Gescannte und eigene Produkte landen hier.' : 'Hier stehen deine letzten Lebensmittel.'}</p>`) + on + (q ? guessBtn : '');
  }
}
function pv() {
  const m = (num($('#gr').value) || 0) / 100, f = sel;
  $('#pv').innerHTML = `<div class="kc"><b>${r(f.k * m)}</b><span>kcal</span></div><div class="p"><b>${de(f.p * m)}</b><span>Eiweiß</span></div><div class="c"><b>${de(f.c * m)}</b><span>KH</span></div><div class="f"><b>${de(f.f * m)}</b><span>Fett</span></div>`;
}
const scaleX = (x, m) => { if (!x) return undefined; const o = {}; for (const k in x) o[k] = x[k] * m; return o; };
function addEntry(o) { setE(cur, [...ents(cur), { id: uid(), m: meal, ...o }]); render(); }
function bump(id) { S.recent = [id, ...S.recent.filter(x => x !== id)].slice(0, 20); }
function back() {
  stopScan();
  if (editing) { dlg.close(); return; }
  sel = null; dRender();
}

// Kopierte Schätzung lesen: Werte für die ganze Portion, umgerechnet auf 100 g, damit die Menge änderbar bleibt
function readGuess(t) {
  let j;
  try { j = JSON.parse(String(t).match(/\{[^{}]*\}/)[0]); } catch (e) { return null; }
  const g = num(j.g), k = num(j.k);
  if (j.kt !== 1 || !g || g > 5000 || k == null) return null;
  const m = 100 / g, v = { k: k * m, p: (num(j.p) || 0) * m, c: (num(j.c) || 0) * m, f: (num(j.f) || 0) * m };
  if (v.k > 905 || v.p + v.c + v.f > 105) return null;
  return { n: String(j.n || 'Selbst gekocht').slice(0, 120), ...v, pg: r(g), pl: 'Ganze Portion', u: 'g', est: 1,
    x: scaleX(cleanExtra({ su: j.su, sa: j.sa, fi: j.fi, sl: j.sl }), m) };
}
async function pasteGuess() {
  const mine = sel;
  let t = '';
  try { t = await navigator.clipboard.readText(); } catch (e) { /* nicht erlaubt: Textfeld zeigen */ }
  if (sel !== mine) return;
  const f = readGuess(t);
  if (f) { sel = f; dRender(); return; }
  $('#nerr').textContent = t ? 'Das ist keine Schätzung. Tippe auf der Foto-Seite zuerst auf „Für den Tracker kopieren“.' : '';
  $('#ebox').hidden = false; $('#etxt').focus();
}

function addGo() {
  const g = num($('#gr').value), f = sel, m = g / 100;
  if (!g) { toast('Gib eine Menge ein.'); return; }
  const v = { g, u: f.u || 'g', k: f.k * m, p: f.p * m, c: f.c * m, f: f.f * m, x: scaleX(f.x, m) };
  if (editing) { const id = editing.id; setE(cur, ents(cur).map(x => (x.id === id ? { ...x, ...v } : x))); render(); }
  else {
    if (f.off && !S.foods[f.id]) S.foods[f.id] = cleanFood(f);
    if (f.id) bump(f.id);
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
  else if (t.dataset.meal) { meal = t.dataset.meal; document.querySelectorAll('[data-meal]').forEach(b => b.setAttribute('aria-pressed', b === t)); }
  else if (t.dataset.step) { const v = num($('#gr').value) || 0, w = v >= 100 ? 10 : 5; $('#gr').value = de(Math.max(0, v + w * t.dataset.step)); pv(); }
  else if (t.id === 'back') back();
  else if (t.id === 'offgo') searchOff();
  else if (t.id === 'foto') $('#photo').click();
  else if (t.id === 'rescan') startScan();
  else if (t.id === 'retry') lookup(sel.retry);
  else if (t.id === 'manual') { sel = { mode: 'neu', pre: { bc: sel.retry } }; dRender(); }
  else if (t.id === 'codego') codeGo();
  else if (t.id === 'epaste') pasteGuess();
  else if (t.id === 'addgo') addGo();
  else if (t.id === 'fedit') { const f = sel; sel = f.est ? { mode: 'neu', pre: { ...f, k: r1(f.k), p: r1(f.p), c: r1(f.c), f: r1(f.f) }, note: 'Geschätzte Werte pro 100 g. Danach findest du es unter „Meine“ wieder.' } : { mode: 'neu', pre: f }; dRender(); }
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
$('#dbody').addEventListener('input', ev => {
  if (ev.target.id === 'gr') pv();
  else if (ev.target.id === 'etxt') {
    const f = readGuess(ev.target.value);
    if (f) { sel = f; dRender(); } else $('#nerr').textContent = ev.target.value.trim() ? 'Das ist keine Schätzung. Tippe auf der Foto-Seite zuerst auf „Für den Tracker kopieren“.' : '';
  }
});
$('#dbody').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return;
  if (ev.target.id === 'gr') addGo(); else if (ev.target.id === 'code') codeGo();
});
$('#q').addEventListener('input', () => {
  stopScan(); sel = null; dRender();
  clearTimeout(offT);
  const q = $('#q').value.trim();
  // wenn die eingebaute Liste wenig hergibt, nach einer Tipppause einmal online suchen
  if (q.length > 3 && !/^\d+$/.test(q) && tab === 'alle') offT = setTimeout(() => { if (!sel && dlg.open && $('#q').value.trim() === q) { const o = list(); if (o.guess || o.l.length < 5) searchOff(true); } }, 1200);
});
$('#q').addEventListener('keydown', ev => {
  if (ev.key !== 'Enter') return;
  const q = ev.target.value.trim(); ev.target.blur();
  if (/^\d{8,14}$/.test(q)) lookup(q); else searchOff();
});
$('#scan').addEventListener('click', startScan);
$('#close').addEventListener('click', () => dlg.close());
dlg.addEventListener('click', ev => { if (ev.target === dlg) dlg.close(); });
dlg.addEventListener('close', () => { stopScan(); clearTimeout(offT); sel = null; editing = null; $('#dbody').innerHTML = ''; document.body.append($('#toast')); });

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
// Knöpfe unten: Mahlzeit nach Uhrzeit vorschlagen, im Produktfenster änderbar
const mealNow = () => { const h = new Date().getHours(); return h >= 4 && h < 11 ? 'fr' : h >= 11 && h < 15 ? 'mi' : h >= 17 && h < 22 ? 'ab' : 'sn'; };
$('#fscan').addEventListener('click', () => { openAdd(mealNow()); startScan(); });
$('#fadd').addEventListener('click', () => openAdd(mealNow()));
for (const b of document.querySelectorAll('[data-view]')) b.addEventListener('click', () => show(b.dataset.view));
$('#v-nut').addEventListener('click', ev => {
  const t = ev.target.closest('button'); if (!t) return;
  if (t.dataset.span) span = +t.dataset.span;
  if (t.dataset.nut) open = open === t.dataset.nut ? null : t.dataset.nut;
  const k = t.dataset.nut; renderNut();
  if (k) document.querySelector(`[data-nut="${k}"]`).focus({ preventScroll: true });
});
for (const id of ['#days', '#week']) $(id).addEventListener('click', ev => { const t = ev.target.closest('[data-day]'); if (t) { cur = t.dataset.day; render(); } });
$('#prev').addEventListener('click', () => { cur = addD(cur, -7); render(); });
$('#next').addEventListener('click', () => { cur = addD(cur, 7); render(); });
$('#back0').addEventListener('click', () => { cur = today(); render(); });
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
  if (document.hidden) { if (sel && sel.mode === 'scan') back(); freeCam(); return; }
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
loadDb();
}
