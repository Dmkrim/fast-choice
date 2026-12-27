/* Fast Choice business engine. Pure rules: no pictures, no sound, no clock. The same engine plays you, your two other selves and the test players. */
export const PRICE = { umb: 5, soup: 3, ice: 3 }, COST = { umb: 5, ice: 5, soup: 5, bread: 5, watch: 5 }, GET = { umb: 5, ice: 5, soup: 5, bread: 7 };
export const JUMP = .72, SLIDE = .7, REACH = 15, FLY = .42, LOW = 'cbpg', HIGH = 'ls';
export function rnd(S) { S.r = S.r * 16807 % 2147483647; return S.r / 2147483647; }
/* the check scene: ready to pay, price, goods -> profit when one item costs $1 */
export function profit(pays, price, goods) { const n = Math.min(goods, pays.filter(p => p >= price).length); return n * (price - 1); }
export function create(L, seed, mode) {
  const S = { t: 0, z: 0, lane: 0, x: 0, y: 0, jt: 0, sl: 0, stun: 0, safe: 0, v: 0, mode: mode || 1, r: (seed % 2147483646) + 1, cash: 0, stock: L.stock, sp: null, price: L.price, cd: 0, cust: [], obs: [], pick: [], fly: [], ev: [], di: 0, ch: [], good: [], streak: 0, rush: 0, rita: null, ritaPush: 0, thief: null, dog: 0, geese: L.geese.map((z, i) => ({ z, x: i % 2 ? 3.2 : -3.2, d: i % 2 ? -1 : 1, st: 0, id: 'g' + i })), fire: 0, burn: 0, call: 0, hold: false, over: false, lock: 0, n: { sold: 0, no: 0, hit: 0, jump: 0, slide: 0, coin: 0, full: 0, push: 0, best: 0 }, combo: 0, cT: 0, id: 1, gold: null, sim: null, quiet: false, first: null };
  // the order of the lanes is new in every run
  S.ord = L.dec.map(d => { let o; if (d.id === 'where') { o = rnd(S) < .5 ? [0, 1, 2] : [2, 1, 0]; } else { o = [0, 1, 2]; for (let i = 2; i > 0; i--) { const j = Math.floor(rnd(S) * (i + 1)), t = o[i]; o[i] = o[j]; o[j] = t; } } return o; });
  const P = (z, side, pay, want, n, o) => S.cust.push(Object.assign({ id: S.id++, z, side, pay, want, n, st: 0 }, o));
  L.people.forEach(p => P(...p)); const w = S.ord[0], cl = w.indexOf(0) - 1, ol = w.indexOf(2) - 1;
  for (let i = 0; i < L.crowd; i++) P(68 + i * 2.7, cl, i === 2 || i === 5 ? 4 : 0, 'bag', 1, { g: cl, eat: !(i === 2 || i === 5) });
  for (let i = 0; i < L.office; i++) P(70 + i * 4, ol, 5, 'bag', i % 2 ? 1 : 2, { g: ol, off: 1 });
  for (let i = 0; i < 4; i++) S.pick.push({ id: S.id++, z: 70 + i * 4, lane: 0, k: 'coin', n: 1 });
  S.kind = Math.floor(rnd(S) * 3); const K = L.kinds[S.kind], look = [undefined, 'o', 'y'][S.kind]; K.gold.forEach((p, i) => P(L.golden.from + i * L.golden.step, i % 2 ? 1 : -1, p, 'bag', 1, { gold: 1, look })); K.last.forEach((p, i) => P(L.last.from + i * L.last.step, i % 2 ? -1 : 1, p, 'bag', 1, { look }));
  L.rows.forEach(([z, r]) => { const m = rnd(S) < .5; for (let i = 0; i < 3; i++) { const k = r[m ? 2 - i : i]; if (k !== '-') S.obs.push({ id: S.id++, z, lane: i - 1, k, hit: 0 }); } });
  const free = (z, l) => !S.obs.some(o => Math.abs(o.z - z) < 1.7 && o.lane === l); const near = (z, l) => [l, 0, 1, -1].find(q => free(z, q));
  L.coins.forEach(([z, l]) => S.pick.push({ id: S.id++, z, lane: near(z, l), k: 'coin', n: 1 })); L.goods.forEach(([z, l, n]) => S.pick.push({ id: S.id++, z, lane: near(z, l), k: 'goods', n }));
  const D = rnd(S) < .5 ? L.delivery.few : L.delivery.many; for (let i = -1; i <= 1; i++) { S.obs = S.obs.filter(o => Math.abs(o.z - L.delivery.z) > 2.5); S.pick.push({ id: S.id++, z: L.delivery.z, lane: i, k: 'goods', n: D, g: 1 }); }   // fresh goods for everybody before the price arches
  S.cust.sort((a, b) => a.z - b.z); return S;
}
export function clone(S) { const s = S.sim, e = S.ev, w = S.twins; S.sim = null; S.ev = []; S.twins = null; const c = JSON.parse(JSON.stringify(S)); S.sim = s; S.ev = e; S.twins = w; return c; }
const say = (S, t, o) => { if (!S.quiet) S.ev.push(Object.assign({ t }, o)); };
export const value = S => S.cash + S.stock;                      // goods left in the cart are worth their cost, $1
/* ---------- the finger ---------- */
export function move(S, d) { if (S.z < S.lock || S.over) return false; const l = Math.max(-1, Math.min(1, S.lane + d)); if (l === S.lane) return false; S.lane = l; say(S, 'move', { d }); return true; }
export function jump(S) { if (S.jt > 0 || S.over) return false; S.jt = JUMP; S.sl = 0; S.n.jump++; say(S, 'jump'); return true; }
export function slide(S) { if (S.sl > 0 || S.over) return false; S.sl = SLIDE; if (S.jt > 0) S.jt = Math.min(S.jt, .1); S.n.slide++; say(S, 'slide'); return true; }
export function has(S, c) { return c.want !== 'bag' ? (S.sp && S.sp.k === c.want && S.sp.n > 0) : S.stock > 0; }
export const inReach = (S, c) => c.st === 0 && c.n > 0 && c.z > S.z - .8 && c.z < S.z + REACH && (c.g === undefined || c.g === S.lane);
export function wants(S, c) { return inReach(S, c) && !c.eat && has(S, c) && (c.want !== 'bag' || c.pay >= S.price); }
export function tap(S, id) {
  if (S.cd > 0 || S.over) return false; const c = S.cust.find(q => q.id === id); if (!c || !inReach(S, c)) return false; S.cd = S.rush > 0 ? .10 : .16;
  if (!has(S, c)) { say(S, 'empty', { c, want: c.want }); return false; } if (c.eat || (c.want === 'bag' && c.pay < S.price)) { c.st = 2; S.n.no++; S.combo = 0; say(S, 'refuse', { c, eat: c.eat }); return false; }
  const p = c.want === 'bag' ? S.price : PRICE[c.want]; if (c.want === 'bag') S.stock--; else S.sp.n--; c.n--; if (!c.n) c.st = 1; S.fly.push({ c: c.id, t: FLY, p, k: c.want }); S.n.sold++; S.combo = S.cT > 0 ? S.combo + 1 : 1; S.cT = 1.6; S.n.best = Math.max(S.n.best, S.combo); if (S.gold && c.gold) { S.gold.n++; S.gold.m += p - 1; if (!S.stock && !S.gold.out) S.gold.out = S.z; } say(S, 'throw', { c, p, k: c.want, combo: S.combo }); return true;
}
export function dog(S) {
  if (S.dog > 0 || S.over) return false; if (S.thief && S.thief.st === 1) { S.dog = 1.5; S.thief.st = 2; say(S, 'dogThief'); return true; }
  const g = S.geese.filter(q => q.st === 0 && q.z > S.z && q.z < S.z + 24); if (g.length) { S.dog = 1.5; g.forEach(q => { q.st = 1; }); say(S, 'dogGeese'); return true; } return false;
}
/* ---------- decisions ---------- */
function apply(S, L, d, k) {
  if (d.id === 'carry') { S.cash -= COST[k]; S.sp = { k, n: GET[k] }; say(S, 'buy', { k, n: GET[k], c: COST[k] }); }
  if (d.id === 'offer') { if (k === 'bread') { S.cash -= COST.bread; S.stock = Math.min(L.max, S.stock + GET.bread); say(S, 'buy', { k, n: GET.bread, c: COST.bread }); } if (k === 'watch') { S.cash -= COST.watch; S.watch = S.z + 11; say(S, 'buy', { k, n: 1, c: COST.watch }); } }
  if (d.id === 'price') { S.price = +k[1]; S.gold = { p: S.price, n: 0, m: 0, g: S.stock, out: 0 }; }
  if (d.id === 'first') { if (k === 'water') { if (S.fire) say(S, 'out'); S.fire = 0; } if (k === 'phone') { S.call = 3; say(S, 'phone'); } if (k === 'money') { S.cash += 6; say(S, 'coin', { n: 6, big: 1 }); } }
}
export function choose(S, L) {   // the runner passes the gate
  const d = L.dec[S.di], k = d.opt[S.ord[S.di][S.lane + 1]][0]; let before = null; if (!S.quiet) before = clone(S); S.ch.push(k); S.lock = d.lock; S.di++;
  if (before) {   // play all three lanes with the same engine and an average player, a little in every step, to know if the choice was good
    S.sim = { d: S.di - 1, q: [], val: {} }; for (let l = -1; l <= 1; l++) for (let j = 0; j < 2; j++) { const c = clone(before); c.quiet = true; c.lane = l; c.r = (c.r + j * 7919) % 2147483646 + 1; choose(c, L); S.sim.q.push({ l, c, b: bot('avg') }); }
    S.sim.lane = S.lane; S.sim.to = Math.min(L.finish, d.z + d.hz);
  }
  if (before && d.id === 'price') S.twins = [-1, 0, 1].filter(l => l !== S.lane).map(l => { const c = clone(before); c.lane = l; c.quiet = true; choose(c, L); return c; });   // the runner becomes three: same street, same people, the other two prices
  apply(S, L, d, k); say(S, 'choice', { d: S.di - 1, k, id: d.id }); return k;
}
function think(S, L, ticks) { const s = S.sim; if (!s) return; while (ticks > 0 && s.q.length) { const q = s.q[0]; for (let i = 0; i < 60 && ticks > 0; i++, ticks--) { if (q.c.over || q.c.z >= s.to) break; q.b(q.c, L, 1 / 30); step(q.c, L, 1 / 30); } if (q.c.over || q.c.z >= s.to) { s.val[q.l] = (s.val[q.l] || 0) + (q.c.cash + q.c.stock * (q.c.over ? 1 : 2)) / 2; s.q.shift(); } } }
function judge(S, L) {
  const s = S.sim; if (!s || S.z < L.dec[s.d].end) return; think(S, L, 1e7); const v = s.val, b = Math.max(v[-1], v[0], v[1]), ok = b - v[s.lane] <= 2.5; S.good.push(ok ? 1 : 0); S.streak = ok ? S.streak + 1 : 0; S.sim = null; say(S, 'judge', { ok, d: s.d, val: v, lane: s.lane });
  if (S.streak >= 3) { S.streak = 0; rush(S, L); }
}
export function rush(S, L) { S.rush = 8; S.stock = Math.min(L.max, S.stock + 9); const v = S.v * S.mode; for (let i = 0; i < 13; i++) S.cust.push({ id: S.id++, z: S.z + 8 + i * v * .54, side: i % 2 ? 1 : -1, pay: 9, want: 'bag', n: 1, st: 0, rush: 1 }); say(S, 'rush', { from: S.id - 13 }); }
/* ---------- one small step ---------- */
export function step(S, L, dt) {
  if (S.over) return; S.t += dt; const end = S.z > L.sprintAt; let v = end ? L.sprint : L.speed; if (S.t < 1) v *= .4 + .6 * S.t; if (S.stun > 0) { S.stun -= dt; v *= .5; } S.v = v; const z0 = S.z; S.z += v * S.mode * dt;
  S.x += Math.max(-dt * 6.5, Math.min(dt * 6.5, S.lane - S.x)); if (S.jt > 0) { S.jt -= dt; const k = 1 - Math.max(0, S.jt) / JUMP; S.y = 4 * k * (1 - k) * .95; if (S.jt <= 0) { S.y = 0; say(S, 'land'); } } if (S.sl > 0) S.sl -= dt; if (S.safe > 0) S.safe -= dt; if (S.cd > 0) S.cd -= dt; if (S.dog > 0) S.dog -= dt; if (S.cT > 0) { S.cT -= dt; if (S.cT <= 0) S.combo = 0; } if (S.rush > 0) { S.rush -= dt; if (S.rush <= 0) say(S, 'rushEnd'); }
  for (let i = S.fly.length - 1; i >= 0; i--) { const f = S.fly[i]; f.t -= dt; if (f.t <= 0) { S.cash += f.p; S.fly.splice(i, 1); say(S, 'sold', { c: f.c, p: f.p, k: f.k }); } }
  const d = L.dec[S.di]; if (d && z0 < d.z && S.z >= d.z) choose(S, L); if (S.sim) { think(S, L, 40); judge(S, L); }
  // boxes, puddles, ladders
  const hit = k => { if (S.safe > 0) return; S.safe = 1.4; S.stun = .75; S.combo = 0; const l = Math.min(2, S.stock); S.stock -= l; S.n.hit++; say(S, 'hit', { k, lost: l }); }, me = S.z + .7;
  for (const o of S.obs) { if (o.hit || o.z > me + 1 || o.z < z0 - 1) continue; if (Math.abs(o.z - me) < .42 && Math.abs(S.x - o.lane) < .52) { const ok = LOW.includes(o.k) ? S.y > .26 : HIGH.includes(o.k) ? S.sl > 0 : false; if (!ok) { o.hit = 1; hit(o.k); } else if (!o.ok) { o.ok = 1; say(S, 'pass', { k: o.k }); } } }
  for (const g of S.geese) { if (g.z - S.z > 26 || g.z < S.z - 6) continue; g.x += g.d * dt * (g.st ? 6 : .85 * S.mode); if (g.st && Math.abs(g.x) < 1) g.d = g.x > 0 ? 1 : -1; if (!g.st && !g.hit && Math.abs(g.z - me) < .4 && Math.abs(S.x * 2.2 - g.x) < .6 && S.y < .26) { g.hit = 1; g.st = 1; hit('g'); } }
  for (const p of S.pick) if (!p.got && Math.abs(p.z - me) < .5 && Math.abs(S.x - p.lane) < .5 && (p.k !== 'coin' || S.y < .7)) { p.got = 1; if (p.g) S.pick.forEach(q => { if (q.g) q.got = 1; }); if (p.k === 'coin') { S.cash += p.n; S.n.coin++; say(S, 'coin', { n: p.n, id: p.id }); } else { const b = S.stock; S.stock = Math.min(L.max, S.stock + p.n); say(S, 'goods', { n: S.stock - b, id: p.id }); if (S.stock === b) S.n.full++; } }
  // the rival
  if (!S.rita && z0 < L.rita[0] && S.z >= L.rita[0]) { S.rita = { st: 1, m: .25, t: 0, side: S.lane > 0 ? -1 : S.lane < 0 ? 1 : (rnd(S) < .5 ? -1 : 1) }; say(S, 'rita'); }
  if (S.rita && S.rita.st === 1) { const r = S.rita; r.t += dt; r.m += (S.hold ? .62 : -.09) * dt; if (r.m >= 1) { r.st = 2; S.n.push++; S.cash += 2; say(S, 'ritaDown', { n: 2 }); } else if (S.z >= L.rita[1]) { r.st = 3; const l = Math.min(2, S.stock); S.stock -= l; say(S, 'ritaWin', { lost: l }); } }
  if (S.rita && S.rita.st !== 4 && S.z > L.sprintAt) { S.rita = { st: 4, d: -5, side: S.lane > 0 ? -1 : 1 }; say(S, 'race'); }
  if (S.rita && S.rita.st === 4) { const r = S.rita; r.d += (S.stun > 0 ? 3 : 1.02) * S.mode * dt; if (S.hold && Math.abs(r.d) < 2.4) { r.d -= 3.6 * S.mode * dt; S.ritaPush = 1; } else S.ritaPush = 0; r.d = Math.min(4.5, r.d); }
  // the thief and the dog
  if (!S.thief && z0 < L.thief && S.z >= L.thief) { const n = Math.min(3, S.stock); if (n) { S.stock -= n; S.thief = { st: 1, n, d: 1.5, t: 0 }; say(S, 'thief', { n }); } else S.thief = { st: 9 }; }
  if (S.thief && S.thief.st < 3) { const q = S.thief; q.t += dt; if (q.st === 1) { q.d = Math.min(9, q.d + 2.4 * dt); if (S.z > L.thiefEnd) { q.st = 4; say(S, 'thiefGone', { n: q.n }); } } else if (S.dog <= .55) { q.st = 3; S.stock = Math.min(L.max, S.stock + q.n); S.cash += 2; say(S, 'thiefGot', { n: q.n, c: 2 }); } }
  if (S.watch && S.z > S.watch) { S.watch = 0; say(S, 'broke'); }
  // the hot plate
  if (z0 < L.fire && S.z >= L.fire) { S.fire = 1; S.burn = 1.5; say(S, 'fire'); } if (S.fire) { S.burn -= dt; if (S.burn <= 0) { S.burn = 1.5; if (S.stock > 0) { S.stock--; say(S, 'burn'); } } if (S.z > L.dec[4].end + 14) { S.fire = 0; say(S, 'fireEnd'); } }
  if (S.z >= L.finish) finish(S, L);
}
function finish(S, L) { for (const f of S.fly) S.cash += f.p; S.fly = []; S.over = true; if (S.call) { if (S.stock >= S.call) { S.stock -= S.call; S.cash += 12; S.callOk = 1; } else S.callOk = -1; } S.beat = !S.rita || S.rita.st !== 4 || S.rita.d < 0; if (S.beat) S.cash += 5; S.left = S.stock; say(S, 'finish', { cash: S.cash, left: S.stock }); }
export function stars(S, L) { return [1, value(S) >= L.goal ? 1 : 0, S.good.reduce((a, b) => a + b, 0) >= 3 ? 1 : 0]; }
/* ---------- players for tests, and the average skill of the other selves ---------- */
const RULE = { avg: (S, L, d) => { const o = S.ord[S.di], at = k => o.findIndex(i => d.opt[i][0] === k) - 1; if (d.id === 'where') return S.stock > 2 ? at('office') : at('open'); if (d.id === 'carry') return at('umb'); if (d.id === 'offer') return S.stock > 9 || S.cash < 5 ? at('no') : at('bread'); if (d.id === 'price') return S.kind === 2 ? at('p2') : S.kind === 1 || S.stock <= 5 ? at('p5') : at('p4'); return S.stock > 5 ? at('water') : at('money'); } };
export function bot(kind, opt) {
  opt = opt || {}; let wait = .3, want = null, see = {}; const sk = kind === 'smart' ? 1 : kind === 'careful' ? .9 : kind === 'random' ? .6 : .85;
  return function (S, L, dt) {
    const d = L.dec[S.di], look = S.z + .7; S.hold = !!(S.rita && (S.rita.st === 1 || S.rita.st === 4 && S.rita.d > -2)) && sk > .7; wait -= dt;
    if (d && d.z - S.z < 14) { if (want === null || want.d !== S.di) { let l; if (opt.lane !== undefined) l = opt.lane; else if (opt.pick) l = opt.pick(S, L, d); else if (kind === 'random') l = Math.floor(rnd(S) * 3) - 1; else l = RULE.avg(S, L, d); want = { d: S.di, l }; } if (S.lane !== want.l && d.z - S.z < 11) move(S, Math.sign(want.l - S.lane)); }
    if (S.z > S.lock && !(d && d.z - S.z < 14) && Math.abs(S.x - S.lane) < .1 && S.stock < L.max - 2 && !(S.z < opt.stay)) { const g = S.pick.find(p => p.k === 'goods' && !p.got && p.z > look + 2 && p.z < look + 11); if (g && g.lane !== S.lane && (see[g.id] = see[g.id] || (rnd(S) < .25 + sk * .7 ? 1 : 2)) === 1) { const nl = S.lane + Math.sign(g.lane - S.lane); if (!S.obs.some(o => o.lane === nl && o.z > S.z - .5 && o.z < look + 4)) move(S, nl - S.lane); } }
    const seen = (o) => { if (!see[o.id]) see[o.id] = rnd(S) < .72 + sk * .28 ? 1 : 2; return see[o.id] === 1; };
    const a = S.obs.filter(o => o.z > look && o.z < look + 7 && !o.hit); for (const o of a) if (o.lane === S.lane && seen(o)) {
      const dz = o.z - look, vv = S.v * S.mode; if (o.k === 'X') { const m = [S.lane - 1, S.lane + 1].filter(l => l >= -1 && l <= 1 && !a.some(q => q.lane === l && q.k === 'X' && Math.abs(q.z - o.z) < 2)); if (m.length && Math.abs(S.x - S.lane) < .1) move(S, m[Math.floor(rnd(S) * m.length)] - S.lane); } else if (LOW.includes(o.k)) { if (dz < vv * JUMP * .5 + .1) jump(S); } else if (dz < vv * .32) slide(S);
    }
    for (const g of S.geese) if (!g.st && g.z > look && g.z - look < S.v * S.mode * .36 && Math.abs(g.x - S.x * 2.2) < 1 && seen(g)) jump(S);
    if (wait <= 0) { if (S.thief && S.thief.st === 1 && S.thief.t > .8 && rnd(S) < sk) dog(S); const c = S.cust.find(q => wants(S, q) && q.z > S.z + 1 && (see[q.id] = see[q.id] || (rnd(S) < .5 + sk * .5 ? 1 : 2)) === 1); if (c) { tap(S, c.id); wait = (kind === 'smart' ? .22 : .34) + rnd(S) * .2; } else wait = .08; }
  };
}
/* one true sentence about the result, 15 words at most, with the player's own numbers */
export function why(me, others) {
  const all = [me, ...others], win = all.reduce((a, b) => value(b) > value(a) ? b : a), nm = i => i === 0 ? 'You' : i === 1 ? 'Your blue self' : 'Your violet self', w = all.indexOf(win), W = nm(w), g = win.gold, lo = all.find(s => s.gold.out && s.gold.p < g.p), hi = all.find(s => s.gold.p > g.p);
  if (g.g <= 1) return 'The cart was almost empty here. Bring more goods next time.'; const T = me.kind === 1 ? 'office people' : me.kind === 2 ? 'students' : 'people';
  if (lo && lo.gold.p < g.p) return `${W} sold ${g.n} at $${g.p}. At $${lo.gold.p}, all ${lo.gold.g} items were gone too fast.`; if (hi) return `${W} sold ${g.n} at $${g.p}. At $${hi.gold.p}, ${hi.gold.n ? 'only ' + hi.gold.n : 'none'} of the ${T} paid.`; return `${W} sold ${g.n} at $${g.p}. Fewer buyers, but more money from each one.`;
}
