/* Fast Choice business engine. Pure rules: no pictures, no sound, no clock. The same engine plays you, your two other selves and the test players. */
import { ITEMS } from './situations.js';
export const GET = 5, ITEMCOST = 5, JUMP = .72, SLIDE = .7, FLY = .42, LOW = 'cbprk', HIGH = 'lst', BLOCK = 'XD';
/* upgrades: every level gives one clear number */
export const UP = {
  cart: { name: 'Cart', text: 'Bags in the cart', v: [16, 20, 24, 30], cost: [90, 220, 420] }, shoes: { name: 'Shoes', text: 'Seconds to get up after a hit', v: [.75, .55, .4, .25], cost: [70, 170, 320] }, magnet: { name: 'Magnet', text: 'Coins come from meters', v: [1, 2, 3, 5], cost: [80, 190, 360] },
  bell: { name: 'Bell', text: 'More customers in every run', v: [0, 3, 6, 10], cost: [110, 260, 480] }, umbrella: { name: 'Umbrella', text: 'More dollars for special goods', v: [0, 1, 2, 3], cost: [100, 240, 460] }, dog: { name: 'Turbo', text: 'Reward for a thief, in dollars', v: [2, 5, 9, 14], cost: [60, 150, 300] }
};
const uv = (S, k) => UP[k].v[(S.up && S.up[k]) || 0];
export function rnd(S) { S.r = S.r * 16807 % 2147483647; return S.r / 2147483647; }
/* the check scene: ready to pay, price, goods -> profit when one item costs $1 */
export function profit(pays, price, goods) { const n = Math.min(goods, pays.filter(p => p >= price).length); return n * (price - 1); }
export function create(L, seed, mode, up) {
  const S = { t: 0, z: 0, lane: 0, x: 0, y: 0, jt: 0, sl: 0, stun: 0, safe: 0, v: 0, mode: mode || 1, up: up || {}, r: (seed % 2147483646) + 1, cash: 0, stock: L.stock, max: L.max, sp: null, price: L.price, cd: 0, cust: [], obs: [], pick: [], fly: [], ev: [], di: 0, ch: [], good: [], streak: 0, rush: 0, rita: null, ritaPush: 0, thief: null, dog: 0, geese: L.geese.map(([z, k], i) => ({ z, k, x: (i % 2 ? 1 : -1) * (k === 'sheep' ? 3.6 - (i % 3) * 1.1 : 3.2), d: i % 2 ? -1 : 1, st: 0, id: 'g' + i })), bug: null, burn: 0, call: 0, later: [], hold: false, over: false, fail: 0, big: 0, bad: 0, lock: 0, n: { sold: 0, no: 0, hit: 0, jump: 0, slide: 0, coin: 0, push: 0, best: 0, items: 0, thief: 0 }, combo: 0, cT: 0, id: 1, gold: null, sim: null, quiet: false, shake: 6 };
  S.max = L.max + uv(S, 'cart') - 16; S.stock = L.stock + Math.round((S.max - 16) / 4) * 1;
  // the order of the lanes is new in every run; crowds need a walk beside them, so they stand left or right
  S.ord = L.dec.map(d => { const o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; } if (d.k === 'W') { const mid = d.opt.findIndex(q => !q[3].n || q[3].n < 2), m = mid < 0 ? d.opt.findIndex(q => q[3].coins || q[3].goods) : mid; if (m >= 0) { const at = o.indexOf(m); o[at] = o[1]; o[1] = m; } } return o; });
  const P = (z, side, pay, want, n, o) => S.cust.push(Object.assign({ id: S.id++, z, side, pay, want, n, st: 0 }, o)), pd = L.dec.find(d => d.k === 'P'); S.kind = Math.floor(rnd(S) * 3); const K = pd && pd.sit.kinds[S.kind], pays = K && K[2], look = K && K[1] || undefined;
  L.dec.forEach((d, i) => {
    if (d.k === 'W') d.opt.forEach((q, j) => { const l = S.ord[i].indexOf(j) - 1, c = q[3], side = l || (rnd(S) < .5 ? -1 : 1); if (c.n) { const st = 25 / c.n, who = []; for (let a = 0; a < c.n; a++) who.push(a < c.buy); for (let a = c.n - 1; a > 0; a--) { const b = Math.floor(rnd(S) * (a + 1)), t = who[a]; who[a] = who[b]; who[b] = t; } let more = 0; who.forEach((w, a) => { more += w ? (c.q || 1) : 0; const n = w ? Math.floor(more + 1e-6) : 0; if (w) more -= n; P(d.z + 6 + a * st, l === 0 ? (a % 2 ? 1 : -1) : side, w ? 8 : 0, 'bag', Math.max(1, n), { g: l, eat: w ? 0 : c.act || 'talk', look: c.look }); }); }
      if (c.coins) for (let a = 0; a < c.coins; a++) S.pick.push({ id: S.id++, z: d.z + 7 + a * (22 / c.coins), lane: l, k: 'coin', n: 1 }); if (c.goods) S.pick.push({ id: S.id++, z: d.z + 14, lane: l, k: 'goods', n: c.goods }); });
    if (d.k === 'P') pays.forEach((p, j) => P(d.z + 9 + j * 3.6, j % 2 ? 1 : -1, p, 'bag', 1, { gold: 1, look }));
    if (d.k === 'Y') d.opt.forEach((q, j) => { const l = S.ord[i].indexOf(j) - 1; for (let a = 0; a < (q[3].coins || 0); a++) S.pick.push({ id: S.id++, z: d.z + 5 + a * 1.8, lane: l, k: 'coin', n: 1, only: 1 }); });
  });
  L.wants.forEach(([z, s, k]) => P(z, s, 9, k, 1)); let pi = 0; L.people.forEach(([z, s]) => { const late = pd && z > pd.z; P(z, s, late ? pays[pi++ * 3 % 10] : 4 + (rnd(S) < .4 ? 1 : 0), 'bag', 1, late ? { look } : null); });
  for (let i = 0; i < uv(S, 'bell'); i++) { const a = L.people[Math.floor(rnd(S) * L.people.length)]; P(a[0] + 2.2, -a[1], pd && a[0] > pd.z ? pays[i] : 5, 'bag', 1, { bell: 1 }); }
  L.rows.forEach(([z, r]) => { const m = rnd(S) < .5; for (let i = 0; i < 3; i++) { const k = r[m ? 2 - i : i]; if (k !== '-') S.obs.push({ id: S.id++, z, lane: i - 1, k, hit: 0 }); } });
  const free = (z, l) => !S.obs.some(o => Math.abs(o.z - z) < 1.7 && o.lane === l), near = (z, l) => [l, 0, 1, -1].find(q => free(z, q)); const put = (z, l, k, n) => { const q = near(z, l); if (q !== undefined) S.pick.push({ id: S.id++, z, lane: q, k, n }); };
  L.coins.forEach(([z, l]) => put(z, l, 'coin', 1)); L.goods.forEach(([z, l, n]) => put(z, l, 'goods', n));
  if (L.deliver) { const D = rnd(S) < .5 ? L.deliver.few : L.deliver.many; for (let i = -1; i <= 1; i++) S.pick.push({ id: S.id++, z: L.deliver.z, lane: i, k: 'goods', n: D, g: 1 }); }   // fresh goods for everybody before the golden decision
  S.cust.sort((a, b) => a.z - b.z); return S;
}
export function clone(S) { const s = S.sim, e = S.ev, w = S.twins; S.sim = null; S.ev = []; S.twins = null; const c = JSON.parse(JSON.stringify(S)); S.sim = s; S.ev = e; S.twins = w; return c; }
const say = (S, t, o) => { if (!S.mute) S.ev.push(Object.assign({ t }, o)); };
export const value = S => S.cash + S.stock;                      // goods left in the cart are worth their cost, $1
/* ---------- the finger ---------- */
export function move(S, d) { if (S.z < S.lock || S.over) return false; const l = Math.max(-1, Math.min(1, S.lane + d)); if (l === S.lane) return false; S.lane = l; say(S, 'move', { d }); return true; }
export function jump(S) { if (S.jt > 0 || S.over) return false; S.jt = JUMP; S.sl = 0; S.n.jump++; say(S, 'jump'); return true; }
export function slide(S) { if (S.sl > 0 || S.over) return false; S.sl = SLIDE; if (S.jt > 0) S.jt = Math.min(S.jt, .1); S.n.slide++; say(S, 'slide'); return true; }
export function has(S, c) { return c.want !== 'bag' ? !!(S.sp && S.sp.k === c.want && S.sp.n > 0) : S.stock > 0; }
export const inReach = (S, c) => c.st === 0 && c.n > 0 && c.z > S.z - .8 && c.z < S.z + 15 && (c.g === undefined || c.g === S.lane);
export function wants(S, c) { return inReach(S, c) && !c.eat && has(S, c) && (c.want !== 'bag' || c.pay >= S.price); }
export const priceOf = (S, k) => k === 'bag' ? S.price : ITEMS[k][1] + uv(S, 'umbrella');
export function tap(S, id) {
  if (S.cd > 0 || S.over) return false; const c = S.cust.find(q => q.id === id); if (!c || !inReach(S, c)) return false; S.cd = S.rush > 0 ? .10 : .16;
  if (c.eat || (c.want === 'bag' && c.pay < S.price && S.stock > 0)) { c.st = 2; S.n.no++; S.combo = 0; say(S, 'refuse', { c, eat: c.eat }); return false; } if (!has(S, c)) { say(S, 'empty', { c, want: c.want }); return false; }
  const p = priceOf(S, c.want); if (c.want === 'bag') S.stock--; else { S.sp.n--; S.n.items++; } c.n--; if (!c.n) c.st = 1; S.fly.push({ c: c.id, t: FLY, p, k: c.want }); S.n.sold++; S.combo = S.cT > 0 ? S.combo + 1 : 1; S.cT = 1.6; S.n.best = Math.max(S.n.best, S.combo); const g = S.gold; if (g && (c.gold || g.k === 'W' && c.g !== undefined || g.k === 'C' && c.want === g.o)) { g.n++; g.m += p - 1; if (!S.stock && !g.out) g.out = S.z; } say(S, 'throw', { c, p, k: c.want, combo: S.combo }); return true;
}
export function dog(S) {
  if (S.dog > 0 || S.over) return false; if (S.thief && S.thief.st === 1) { S.dog = 1.5; S.thief.st = 2; say(S, 'dogThief'); return true; }
  const g = S.geese.filter(q => q.st === 0 && q.z > S.z && q.z < S.z + 24); if (g.length) { S.dog = 1.5; g.forEach(q => { q.st = 1; }); say(S, 'dogGeese', { k: g[0].k }); return true; } if (S.bug === 'hens') { S.dog = 1.5; S.bug = null; say(S, 'out', { k: 'hens' }); return true; } return false;
}
/* ---------- decisions ---------- */
function apply(S, L, d, q) {
  const [k, name, , e] = q; if (d.gold) S.gold = { k: d.k, o: k, name, n: 0, m: 0, g: S.stock, out: 0, p: d.k === 'P' ? +k.slice(1) : 0, c0: value(S), bad: e.bad ? e.later.s : '' };
  if (d.k === 'C') { S.cash -= ITEMCOST; S.sp = { k, n: GET }; say(S, 'buy', { k, n: GET, c: ITEMCOST }); }
  if (d.k === 'P') { S.price = +k.slice(1); if (!S.gold) S.gold = null; }
  if (d.k === 'F') { if (k === 'fix') { if (S.bug) say(S, 'out', { k: S.bug }); S.bug = null; } if (k === 'call') { S.call = 3; say(S, 'phone'); } }
  if (d.k === 'Y' || d.k === 'F') { if (e.need && S.stock < e.need) { say(S, 'few', { n: e.need }); return; } if (e.bad) S.bad++; if (e.cost) S.cash -= e.cost; let g = 0; if (e.goods) { const b = S.stock; S.stock = Math.max(0, Math.min(S.max, S.stock + e.goods)); g = S.stock - b; } if (e.cost || g) say(S, 'deal', { k, c: -(e.cost || 0), n: g }); if (e.later) S.later.push(Object.assign({ z: S.z + 11 }, e.later)); if (e.rain) for (let i = 0; i < e.rain; i++) { const z = S.z + 12 + i * 2, l = i < e.rain / 2 ? S.lane : S.lane === 0 ? 1 : 0; if (!S.obs.some(o => o.lane === l && Math.abs(o.z - z) < 1.4)) S.pick.push({ id: S.id++, z, lane: l, k: 'coin', n: 1 }); } }
}
export function choose(S, L) {   // the runner passes the gate
  const d = L.dec[S.di], q = d.opt[S.ord[S.di][S.lane + 1]], k = q[0]; let before = null; if (!S.quiet) before = clone(S); S.ch.push(k); S.lock = d.lock; S.di++;
  if (before) {   // play all three lanes with the same engine and an average player, a little in every step, to know if the choice was good
    S.sim = { d: S.di - 1, q: [], val: {} }; for (let l = -1; l <= 1; l++) for (let j = 0; j < 2; j++) { const c = clone(before); c.quiet = c.mute = true; c.lane = l; c.r = (c.r + j * 7919) % 2147483646 + 1; choose(c, L); S.sim.q.push({ l, c, b: bot('avg') }); }
    S.sim.lane = S.lane; S.sim.to = Math.min(L.finish, d.z + d.hz);
  }
  if (before && d.gold) S.twins = [-1, 0, 1].filter(l => l !== S.lane).map(l => { const c = clone(before); c.lane = l; c.quiet = true; choose(c, L); return c; });   // the runner becomes three: same street, same people, the other two choices
  apply(S, L, d, q); say(S, 'choice', { d: S.di - 1, k, id: d.k, gold: d.gold }); return k;
}
function think(S, L, ticks) { const s = S.sim; if (!s) return; while (ticks > 0 && s.q.length) { const q = s.q[0]; for (let i = 0; i < 60 && ticks > 0; i++, ticks--) { if (q.c.over || q.c.z >= s.to) break; q.b(q.c, L, 1 / 30); step(q.c, L, 1 / 30); } if (q.c.over || q.c.z >= s.to) { s.val[q.l] = (s.val[q.l] || 0) + (q.c.cash + q.c.stock * (q.c.over ? 1 : 1.2)) / 2; s.q.shift(); } } }
function judge(S, L) {
  const s = S.sim; if (!s || S.z < L.dec[s.d].end) return; think(S, L, 1e7); const v = s.val, b = Math.max(v[-1], v[0], v[1]), ok = b - v[s.lane] <= 3; S.good.push(ok ? 1 : 0); S.streak = ok ? S.streak + 1 : 0; S.sim = null; say(S, 'judge', { ok, d: s.d, val: v, lane: s.lane, k: S.ch[s.d] });
  const nx = L.dec[S.di]; if (S.streak >= 3 && (!nx || !nx.gold || nx.z - S.z > 60)) { S.streak = 0; rush(S, L); }
}
export function rush(S, L) { S.rush = 8; S.stock = Math.min(S.max, S.stock + 9); const v = S.v * S.mode; for (let i = 0; i < 13; i++) S.cust.push({ id: S.id++, z: S.z + 8 + i * v * .54, side: i % 2 ? 1 : -1, pay: 9, want: 'bag', n: 1, st: 0, rush: 1 }); say(S, 'rush', { from: S.id - 13 }); }
/* ---------- one small step ---------- */
export function step(S, L, dt) {
  if (S.over) return; S.t += dt; const end = S.z > L.sprintAt; let v = end ? L.sprint : L.speed; if (S.t < 1) v *= .4 + .6 * S.t; if (S.stun > 0) { S.stun -= dt; v *= .5; } S.v = v; const z0 = S.z; S.z += v * S.mode * dt;
  S.x += Math.max(-dt * 6.5, Math.min(dt * 6.5, S.lane - S.x)); if (S.jt > 0) { S.jt -= dt; const k = 1 - Math.max(0, S.jt) / JUMP; S.y = 4 * k * (1 - k) * .95; if (S.jt <= 0) { S.y = 0; say(S, 'land'); } } if (S.sl > 0) S.sl -= dt; if (S.safe > 0) S.safe -= dt; if (S.cd > 0) S.cd -= dt; if (S.dog > 0) S.dog -= dt; if (S.cT > 0) { S.cT -= dt; if (S.cT <= 0) S.combo = 0; } if (S.rush > 0) { S.rush -= dt; if (S.rush <= 0) say(S, 'rushEnd'); }
  for (let i = S.fly.length - 1; i >= 0; i--) { const f = S.fly[i]; f.t -= dt; if (f.t <= 0) { S.cash += f.p; S.fly.splice(i, 1); say(S, 'sold', { c: f.c, p: f.p, k: f.k }); } }
  const d = L.dec[S.di]; if (d && z0 < d.z && S.z >= d.z) choose(S, L); if (S.sim) { think(S, L, 40); judge(S, L); }
  // boxes, puddles, ladders, tables. Three big hits end the run, but never in level 1
  const hit = (k, big) => { if (S.safe > 0) return; S.safe = 1.4; S.stun = uv(S, 'shoes'); S.combo = 0; const l = Math.min(2, S.stock); S.stock -= l; S.n.hit++; if (big && !L.easy) S.big++; say(S, 'hit', { k, lost: l, big: big && !L.easy ? 3 - S.big : -1 }); if (S.big >= 3) { S.fail = 1; S.over = true; say(S, 'fail'); } }, me = S.z + .7;
  for (const o of S.obs) { if (o.hit || o.z > me + 1 || o.z < z0 - 1) continue; if (Math.abs(o.z - me) < .42 && Math.abs(S.x - o.lane) < .52) { const ok = LOW.includes(o.k) ? S.y > .26 : HIGH.includes(o.k) ? S.sl > 0 : false; if (!ok) { o.hit = 1; hit(o.k, !LOW.includes(o.k)); if (S.over) return; } else if (!o.ok) { o.ok = 1; say(S, 'pass', { k: o.k }); } } }
  for (const g of S.geese) { if (g.z - S.z > 26 || g.z < S.z - 6) continue; const sh = g.k === 'sheep'; g.x += g.d * dt * (g.st ? 6 : (sh ? .7 : .85) * S.mode); if (sh && !g.st && Math.abs(g.x) > 2.9 && g.x * g.d > 0) g.d = -g.d; if (g.st && Math.abs(g.x) < 1) g.d = g.x > 0 ? 1 : -1; if (!g.st && !g.hit && Math.abs(g.z - me) < .45 && Math.abs(S.x * 2.2 - g.x) < (sh ? .85 : .6) && S.y < (sh ? .4 : .26)) { g.hit = 1; g.st = 1; hit(g.k); } }
  const mg = uv(S, 'magnet') / 2.2; for (const p of S.pick) if (!p.got && Math.abs(p.z - me) < .5) { if (p.k === 'coin' ? (p.only ? p.lane === S.lane : Math.abs(S.x - p.lane) < .05 + mg) && (mg > .6 || S.y < .7) : Math.abs(S.x - p.lane) < .5) { p.got = 1; if (p.g) S.pick.forEach(q => { if (q.g) q.got = 1; }); if (p.k === 'coin') { S.cash += p.n; S.n.coin++; say(S, 'coin', { n: p.n, id: p.id }); } else { const b = S.stock; S.stock = Math.min(S.max, S.stock + p.n); say(S, 'goods', { n: S.stock - b, id: p.id }); } } }
  // the rival
  if (L.rita && !S.rita && z0 < L.rita[0] && S.z >= L.rita[0]) { S.rita = { st: 1, m: .25, t: 0, side: S.lane > 0 ? -1 : S.lane < 0 ? 1 : (rnd(S) < .5 ? -1 : 1) }; say(S, 'rita'); }
  if (S.rita && S.rita.st === 1) { const r = S.rita; r.t += dt; r.m += (S.hold ? .62 : -.09) * dt; if (r.m >= 1) { r.st = 2; S.n.push++; S.cash += 2; say(S, 'ritaDown', { n: 2 }); } else if (S.z >= L.rita[1]) { r.st = 3; const l = Math.min(2, S.stock); S.stock -= l; say(S, 'ritaWin', { lost: l }); } }
  if ((!S.rita || S.rita.st !== 4 && S.rita.st !== 1) && z0 < L.raceAt && S.z >= L.raceAt) { S.rita = { st: 4, d: -5, side: S.lane > 0 ? -1 : 1 }; say(S, 'race'); }
  if (S.rita && S.rita.st === 4) { const r = S.rita; r.d += (S.stun > 0 ? 3 : 1.02) * S.mode * dt; if (S.hold && Math.abs(r.d) < 2.4) { r.d -= 3.6 * S.mode * dt; S.ritaPush = 1; } else S.ritaPush = 0; r.d = Math.min(4.5, r.d); }
  // the thief and the dog
  if (L.thief && !S.thief && z0 < L.thief && S.z >= L.thief) { const n = Math.min(3, S.stock); S.stock -= n; S.thief = { st: 1, n, d: 1.5, t: 0 }; say(S, 'thief', { n }); }
  if (S.thief && S.thief.st < 3) { const q = S.thief; q.t += dt; if (q.st === 1) { q.d = Math.min(9, q.d + 2.4 * dt); if (S.z > L.thiefEnd) { q.st = 4; say(S, 'thiefGone', { n: q.n }); } } else if (S.dog <= .55) { q.st = 3; S.n.thief++; S.stock = Math.min(S.max, S.stock + q.n); const c = uv(S, 'dog'); S.cash += c; say(S, 'thiefGot', { n: q.n, c }); } }
  for (let i = S.later.length - 1; i >= 0; i--) { const a = S.later[i]; if (S.z < a.z) continue; S.later.splice(i, 1); if (a.m) S.cash += a.m; let g = 0; if (a.g) { g = Math.min(S.stock, -a.g); S.stock -= g; } say(S, 'broke', { w: a.w, m: a.m || 0, g }); }
  // fire, a loose wheel or hens: goods are lost until it is stopped
  const lose = k => { if (S.stock > 0) { S.stock--; say(S, 'burn', { k }); } }; if (L.bug && z0 < L.bug.z && S.z >= L.bug.z) { S.bug = L.bug.k; S.burn = 1; say(S, 'bug', { k: S.bug }); } if (S.bug) { S.burn -= dt; if (S.burn <= 0) { S.burn = .62; lose(S.bug); } if (S.z > L.bug.z + 24 + 29) { say(S, 'bugEnd', { k: S.bug }); S.bug = null; } }
  if (L.loose) { S.shake -= dt; if (S.shake <= 0) { S.shake = 6; lose('wheel'); } }
  if (S.z >= L.finish) finish(S, L);
}
function finish(S, L) { for (const f of S.fly) S.cash += f.p; S.fly = []; for (const a of S.later) S.cash += a.m || 0; S.later = []; S.over = true; if (S.call) { if (S.stock >= S.call) { S.stock -= S.call; S.cash += 9; S.callOk = 1; } else S.callOk = -1; } S.beat = !S.rita || S.rita.st !== 4 || S.rita.d < 0; if (S.beat) S.cash += 5; say(S, 'finish', { cash: S.cash, left: S.stock }); }
/* ---------- goals: [done, how far 0..1, short number] ---------- */
export function goal(S, L, tw) {
  const n = L.goalN, v = value(S), t = S.t * S.mode; switch (L.goal) {
    case 'earn': return [v >= n, v / n, '$' + n]; case 'orders': return [S.n.sold >= n, S.n.sold / n, S.n.sold + '/' + n]; case 'nobad': return [S.bad === 0, S.bad ? 0 : 1, S.bad ? 'Bad deal' : 'No bad deal']; case 'sell': return [S.stock <= n, 1 - Math.max(0, S.stock - n) / 12, S.stock + ' left']; case 'safe': return [S.n.hit <= n, 1 - S.n.hit / (n + 1), Math.max(0, n + 1 - S.n.hit) + ' hits left'];
    case 'thief': return [S.n.thief > 0, S.n.thief ? 1 : 0, 'Thief']; case 'rita': return [S.over ? !!S.beat : !S.rita || S.rita.st !== 4 || S.rita.d < 0, S.z / L.finish, 'Beat Rita']; case 'time': return [t <= n, 1 - t / n, Math.max(0, Math.ceil((n - t) / S.mode)) + ' s']; case 'blue': return [!!tw && value(S) >= value(tw[0]), tw ? Math.min(1, v / Math.max(1, value(tw[0]))) : 0, 'Beat blue'];
  }
}
export function stars(S, L, tw) { if (S.fail) return [0, 0, 0]; return [1, goal(S, L, tw)[0] ? 1 : 0, S.good.reduce((a, b) => a + b, 0) * 2 > L.dec.length ? 1 : 0]; }
/* ---------- players for tests, and the average skill of the other selves ---------- */
function best(S, L, d) {
  const o = S.ord[S.di], at = k => o.findIndex(i => d.opt[i][0] === k) - 1; if (d.k === 'W') { let b = -1, bi = 0; d.opt.forEach((q, i) => { const c = q[3], g = c.goods || 0, st = Math.min(16, S.stock), w = Math.min(st, Math.round((c.buy || 0) * (c.q || 1))) * (S.price - 1) + (c.coins || 0) + Math.min(g, S.max - S.stock) * 1.6; if (w > b) { b = w; bi = i; } }); return o.indexOf(bi) - 1; }
  if (d.k === 'C') { const w = d.sit.want; return at(d.sit.opt.reduce((a, b) => (w[b] || 0) * ITEMS[b][1] > (w[a] || 0) * ITEMS[a][1] ? b : a)); } if (d.k === 'P') return at('p' + d.sit.p[S.kind === 2 ? 0 : S.kind === 1 || S.stock <= 5 ? 2 : 1]);
  if (d.k === 'Y') { if (d.id === 'order') return S.stock >= 8 ? at('big') : S.stock >= 3 ? at('small') : at('no'); const e = d.opt.find(q => q[0] === d.sit.best)[3]; return e.goods > 0 && S.stock > S.max - 4 ? at('no') : at(d.sit.best); } return S.stock > 4 && S.bug ? at('fix') : S.stock > 3 ? at('call') : at('money');
}
export function bot(kind, opt) {
  opt = opt || {}; let wait = .3, want = null, see = {}; const sk = kind === 'smart' ? 1 : kind === 'careful' ? .9 : kind === 'random' ? .6 : .85;
  return function (S, L, dt) {
    const d = L.dec[S.di], look = S.z + .7; S.hold = !!(S.rita && (S.rita.st === 1 || S.rita.st === 4 && S.rita.d > -2)) && sk > .7; wait -= dt;
    if (d && d.z - S.z < 14) { if (want === null || want.d !== S.di) { let l; if (opt.lane !== undefined) l = opt.lane; else if (opt.pick) l = opt.pick(S, L, d); else if (kind === 'random') l = Math.floor(rnd(S) * 3) - 1; else l = best(S, L, d); want = { d: S.di, l }; } if (S.lane !== want.l && d.z - S.z < 11) move(S, Math.sign(want.l - S.lane)); }
    if (S.z > S.lock && !(d && d.z - S.z < 14) && Math.abs(S.x - S.lane) < .1 && S.stock < S.max - 2 && !(S.z < opt.stay)) { const g = S.pick.find(p => p.k === 'goods' && !p.got && p.z > look + 2 && p.z < look + 11); if (g && g.lane !== S.lane && (see[g.id] = see[g.id] || (rnd(S) < .25 + sk * .7 ? 1 : 2)) === 1) { const nl = S.lane + Math.sign(g.lane - S.lane); if (!S.obs.some(o => o.lane === nl && o.z > S.z - .5 && o.z < look + 4)) move(S, nl - S.lane); } }
    const seen = (o) => { if (!see[o.id]) see[o.id] = rnd(S) < .72 + sk * .28 ? 1 : 2; return see[o.id] === 1; };
    const a = []; for (const o of S.obs) if (o.z > look && o.z < look + 7 && !o.hit) a.push(o); for (const o of a) if (o.lane === S.lane && seen(o)) {
      const dz = o.z - look, vv = S.v * S.mode; if (BLOCK.includes(o.k)) { const m = [S.lane - 1, S.lane + 1].filter(l => l >= -1 && l <= 1 && !a.some(q => q.lane === l && BLOCK.includes(q.k) && Math.abs(q.z - o.z) < 2)); if (m.length && Math.abs(S.x - S.lane) < .1) move(S, m[Math.floor(rnd(S) * m.length)] - S.lane); else if (!m.length && S.lane && Math.abs(S.x - S.lane) < .1) move(S, -S.lane); } else if (LOW.includes(o.k)) { if (dz < vv * JUMP * .5 + .1) jump(S); } else if (dz < vv * .32) slide(S);
    }
    if (S.geese.length) for (const g of S.geese) if (!g.st && g.z > look && g.z - look < S.v * S.mode * .36 && Math.abs(g.x - S.x * 2.2) < 1.1 && seen(g)) jump(S);
    if (wait <= 0) { if ((S.thief && S.thief.st === 1 && S.thief.t > .8 || S.dog <= 0 && S.geese.some(g => g.k === 'sheep' && !g.st && g.z > S.z && g.z < S.z + 14)) && rnd(S) < sk) dog(S); let c = null; for (const q of S.cust) { if (q.z > S.z + 15) break; if (q.z > S.z + 1 && wants(S, q) && (see[q.id] = see[q.id] || (rnd(S) < .5 + sk * .5 ? 1 : 2)) === 1) { c = q; break; } } if (c) { tap(S, c.id); wait = (kind === 'smart' ? .22 : .34) + rnd(S) * .2; } else wait = .08; }
  };
}
/* one true sentence about the result, 15 words at most, with the player's own numbers */
export function why(me, others, L) {
  if (me.fail) return 'Three big hits broke the cart. Jump, slide or change the lane.'; const all = [me, ...others], win = all.reduce((a, b) => value(b) > value(a) ? b : a), nm = i => i === 0 ? 'You' : i === 1 ? 'Your blue self' : 'Your violet self', w = all.indexOf(win), W = nm(w), g = win.gold, los = all.filter(s => s !== win).sort((a, b) => value(a) - value(b))[0], lg = los.gold, X = nm(all.indexOf(los));
  if (g.k === 'P') { const lo = all.find(s => s.gold.out && s.gold.p < g.p), hi = all.find(s => s.gold.p > g.p), T = me.kind === 1 ? (L.d ? 'tourists' : 'office people') : me.kind === 2 ? (L.d ? 'neighbors' : 'students') : 'people'; if (lo) return `${W} sold ${g.n} at $${g.p}. At $${lo.gold.p}, all ${lo.gold.g} items were gone too fast.`; if (hi) return `${W} sold ${g.n} at $${g.p}. At $${hi.gold.p}, ${hi.gold.n ? 'only ' + hi.gold.n : 'none'} of the ${T} paid.`; return `${W} sold ${g.n} at $${g.p}. Fewer buyers, but more money from each one.`; }
  if (g.k === 'C') return `${W} sold ${g.n} ${ITEMS[g.o][0]}. ${X} sold ${lg.n || 'no'} ${ITEMS[lg.o][0]}.`; if (g.k === 'W') return `${W} sold ${g.n} at "${g.name}". ${X} sold ${lg.n || 'nothing'} at "${lg.name}".`; const b = all.find(s => s.gold.bad); if (b && b !== win) return `${b.gold.bad}. ${W} chose "${g.name}".`; return `${W} chose "${g.name}" and earned $${value(win) - value(los)} more.`;
}
