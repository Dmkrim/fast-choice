/* The 20 levels of districts 1 and 2. Every level is one line; the street is built from it. No pictures and no rules here. */
import { SIT, ITEMS } from './situations.js';
export const DISTRICTS = [{ name: 'Corner Street', rule: 'Go where people already wait.', strips: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] }, { name: 'Farmers Market', rule: 'Few goods and many buyers: the price can rise.', strips: [10, 11, 12, 13, 14, 15, 16, 17, 18, 19] }];
/* [situations, number of the golden one, time of day, goal, events after every situation, special] */
const D = [
  ['office clouds watch price fire', 3, 'noon', 'earn', 'rita thief - -', ''],
  ['bus hot price wheel', 2, 'noon', 'orders', 'geese rita -', ''],
  ['photo cold oldbread price fire', 3, 'sunrise', 'earn', '- rita thief -', ''],
  ['gym runners ticket price fire', 3, 'noon', 'nobad', 'geese thief - rita', ''],
  ['mother sign line rival wheel', 3, 'sunset', 'sell', '- geese rita -', ''],
  ['concert repair awake coldnight fire', 3, 'night', 'orders', 'thief - rita -', ''],
  ['bus wedding line price money', 3, 'noon', 'earn', '- - - -', 'parade'],
  ['gym clouds ticket price fire', 3, 'cloud', 'safe', 'rita - thief -', 'storm'],
  ['works cold line oldbread wheel', 3, 'sunset', 'earn', 'thief rita geese -', 'wheel'],
  ['office runners watch price fire', 3, 'sunset', 'rita', 'rita geese thief -', 'race'],
  ['farm cooks rival price hens', 3, 'sunrise', 'earn', 'geese - rita -', ''],
  ['show hot oldbread price2 fire', 3, 'noon', 'orders', 'rita geese - -', ''],
  ['tourists wetmarket loan rival clear hens', 4, 'noon', 'earn', 'geese thief - rita -', ''],
  ['shade noshade map price fire', 3, 'noon', 'thief', '- rita geese thief', ''],
  ['cartfull order wedding show wheel', 3, 'noon', 'blue', 'geese - thief rita', ''],
  ['tourists mother ticket price2 sign fire', 4, 'sunset', 'nobad', 'thief - rita - -', ''],
  ['farm hot works price hens', 3, 'noon', 'earn', '- - - -', 'sheep'],
  ['wetmarket rival repair gym price2 fire', 4, 'cloud', 'safe', 'rita - geese thief -', 'storm'],
  ['awake coldnight loan line price wheel', 4, 'night', 'time', 'thief - rita geese -', ''],
  ['tourists clear watch price2 order hens', 4, 'sunset', 'rita', 'geese rita thief - -', 'race']
];
SIT.money = SIT.hens && Object.assign({}, SIT.fire, { text: 'So much at once!' });
/* found with the automatic players, see the test report */
export const GOAL = [120, 28, 135, 0, 5, 31, 130, 2, 130, 0, 140, 33, 185, 0, 0, 0, 145, 3, 76, 0];
const ZONE = { W: 32, C: 16, P: 46, Y: 14, F: 16 }, AFTER = { W: 46, C: 66, P: 34, Y: 50, F: 44 };
const ROWS = [['-c-', 'c--', '-p-', '-s-', '-l-', 'c-b'], ['c-c', '-X-', 'p-l', 'cs-', 'X--', 'b-p', '-lp'], ['X-c', 'c-X', 'Xc-', 'pcp', 'l-X', 'bs-', '-bX'], ['X-X', 'XcX', 'csc', 'lpl', 'bXb', 'XsX', 'Xlc']];
const shuffle = (a, r) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1));[a[i], a[j]] = [a[j], a[i]]; } return a; };
export function makeLevel(no) {
  const [sit, gi, time, goal, ev, sp] = D[no - 1], d = no > 10 ? 1 : 0, inD = (no - 1) % 10 + 1; let q = no * 48271 + 11; const r = () => (q = q * 16807 % 2147483647) / 2147483647, ids = sit.split(' '), evs = ev.split(' '), dec = [], gaps = [];
  let z = 62; ids.forEach((id, i) => { const s = SIT[id], opt = s.k === 'C' ? s.opt.map(k => [k, { umb: 'Umbrellas', ice: 'Ice cream', soup: 'Hot soup', water: 'Water', hat: 'Sun hats', flower: 'Flowers', apple: 'Apples' }[k], { umb: 'umbo', ice: 'cone' }[k] || k, {}]) : s.k === 'P' ? s.p.map(p => ['p' + p, '$' + p, null, {}]) : s.opt, zone = ZONE[s.k]; dec.push({ id, k: s.k, z, lock: z + (s.k === 'W' ? 30 : 5), end: z + (s.k === 'W' ? 32 : s.k === 'C' ? 72 : s.k === 'P' ? 46 : 15), hz: s.k === 'W' ? 80 : s.k === 'C' ? 88 : 999, text: s.text, opt, sit: s, gold: i === gi }); const e = z + zone, n = z + zone + AFTER[s.k]; gaps.push([e, n - 10]); z = n; });
  const last = dec[dec.length - 1], finish = Math.round(last.z + 16 + 52), sprintAt = finish - 58, speed = Math.min(7, 6 + (no - 1) * .053);
  const L = { no, d, name: DISTRICTS[d].name, time, goal, goalN: GOAL[no - 1], sp, finish, price: 3, stock: 8, max: 16, speed, sprint: 7, sprintAt, raceAt: sp === 'race' ? finish - 118 : sprintAt, dec, rows: [], geese: [], coins: [], goods: [], people: [], wants: [], rita: null, thief: null, rain: null, bug: null, sheep: sp === 'sheep', parade: sp === 'parade', storm: sp === 'storm', loose: sp === 'wheel', easy: no === 1 };
  const busy = []; dec.forEach((x, i) => { busy.push([x.z - 6, x.z + (x.k === 'W' ? 32 : x.k === 'P' ? 43 : 7)]); if (x.gold) { L.deliver = { z: x.z - 9, few: 5, many: 9 }; busy.push([x.z - 12, x.z - 6]); } });
  // events
  evs.forEach((e, i) => { if (e === '-' || !gaps[i]) return; const [a, b] = gaps[i], c = Math.max(a + 2, Math.min(b - 26, a + 6 + r() * 8)); if (e === 'rita') { L.rita = [c, c + 20]; busy.push([c + 1, c + 20]); } if (e === 'thief') { L.thief = c; L.thiefEnd = c + 28; } if (e === 'geese') for (let k = 0; k < 3 + d; k++) L.geese.push([c + k * 4.4, 'goose']); });
  if (L.sheep) for (let g = 0; g < dec.length; g++) for (let k = 0; k < 6; k++) L.geese.push([gaps[g][0] + 6 + k * 3.4, 'sheep']);
  if (d && !L.sheep && inD % 2) for (let k = 0; k < 4; k++) L.geese.push([gaps[0][1] - 8 + k * 2.6, 'hen']);
  L.geese = L.geese.filter(g => !busy.some(b => g[0] > b[0] - 1 && g[0] < b[1]) && g[0] < finish - 6);
  // weather, wishes
  dec.forEach((x, i) => { if (x.k !== 'C') return; const n = [], w = x.sit.want; for (const k in w) for (let j = 0; j < w[k]; j++) n.push(k); shuffle(n, r); n.forEach((k, j) => L.wants.push([x.z + 13 + j * (52 / n.length) + r() * 1.5, j % 2 ? 1 : -1, k])); if (x.sit.wx === 'rain') L.rain = [x.z + 8, dec[i + 1] ? Math.max(x.z + 84, dec[i + 1].z + 44) : finish]; if (x.sit.wx === 'clear') L.rain = [x.z - 96, x.z + 4]; if (x.sit.wx === 'hot') L.hot = 1; }); if (L.storm) L.rain = [-60, 9999];
  const f = dec.find(x => x.k === 'F'); if (f) L.bug = { z: f.z - 24, k: f.sit.bug };
  // things on the road
  const hard = Math.min(3, (no - 1) / 6.2 + (inD > 7 ? .5 : 0) - (inD < 3 ? .5 : 0)), few = no <= 5 ? 1.33 : 1; let y = 21; while (y < finish - 7) {
    const step = (13.2 - hard * 1.15) * few * (.85 + r() * .35); if (!busy.some(b => y > b[0] - 1.2 && y < b[1] + 1.2) && !L.geese.some(g => Math.abs(g[0] - y) < 2.6)) { const t = Math.max(0, Math.min(3, Math.floor(hard + r() * 1.5 - .45))), p = ROWS[t][Math.floor(r() * ROWS[t].length)]; const m = r() < .5 ? p.split('').reverse().join('') : p; L.rows.push([+y.toFixed(1), m.replace(/[clsb]/g, c => d && c === 's' ? 't' : d && c === 'b' ? (r() < .6 ? 'r' : 'c') : c).replace(/p/g, c => L.rain || r() < .4 ? 'p' : 'c').replace(/X/g, c => L.parade && r() < .6 ? 'D' : 'X')]); y += step; } else y += 3; }
  if (no === 1) L.rows[0] = [21, '-c-'];
  // coins, fresh goods and hungry people
  for (let c = 11; c < finish - 8; c += 19 + r() * 9) { if (busy.some(b => c > b[0] - 6 && c < b[1])) continue; const l = Math.floor(r() * 3) - 1, n = 3 + Math.floor(r() * 2.5); for (let k = 0; k < n; k++) L.coins.push([c + k * 1.9, l]); }
  for (let c = 27; c < finish - 52; c += 25 + r() * 7) { const g = dec.find(x => x.gold); if (busy.some(b => c > b[0] && c < b[1]) || c > g.z - 34 && c < g.z + 46) { c -= 14; if (r() < .5) c += 4; continue; } L.goods.push([c, Math.floor(r() * 3) - 1, 3 + Math.floor(r() * 2.6)]); }
  let s = -1; for (let c = 19; c < finish - 4; c += 8.4 - Math.min(1.6, no * .08) + r() * 2.4) { if (dec.some(x => c > x.z + 1 && c < x.z + (x.k === 'W' ? 34 : x.k === 'P' ? 48 : x.k === 'C' ? 9 : 4))) continue; s = -s; L.people.push([c, s]); }
  return L;
}
export const COUNT = D.length;
