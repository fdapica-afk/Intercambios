// node test.js
const assert = require('assert'), E = require('./engine.js'); Object.assign(globalThis, E); const C = require('./cuento.js');
const N = 'Ana Luis Marta Pablo Carmen Hugo Elena Iván Sol Eric Inés Leo Nora Óscar Rut Teo Vera Xavi Yago Zoe'.split(' ');
let games = 0, seen = new Set(), repeat = 0, lados = 0;
for (let k = 3; k <= 40; k++) for (let s = 0; s < 60; s++) {
  const P = Array.from({ length: k }, (_, i) => ({ n: i + 1, name: s % 3 == 1 ? '' : N[i % 20] + (i > 19 ? 'Q' : ''), age: s % 4 ? 5 + Math.floor(Math.random() * 80) : 0 }));
  const named = !!P[0].name; let years = [];
  for (let y = 0; y < 3; y++) {
    const used = [], toca = E.reparto(15); assert(toca.length == 3 || toca.length == 4);
    for (let r = 0; r < 15; r++) {
      const all = E.allRound(r + 1), o = E.nextPhrase(P, used, years.slice(-2).flat(), all, toca.includes(r)); assert.equal(o.id.startsWith('pase'), toca.includes(r)); if (all) assert(o.t.startsWith('Todos'));
      assert(/tienen? que|puede/.test(o.t), 'sin verbo claro: ' + o.t); if (/tienen que cambiar con (los|el resto)/.test(o.t)) assert(k % 2 == 0, 'obligación imposible: ' + o.t); assert(o.t && !/undefined|null|NaN/.test(o.t), o.t); assert(!used.includes(o.id));
      if (o.id.startsWith('pase')) { lados++; assert(!(used.at(-1) || '').startsWith('pase'), 'dos pases seguidos'); } else if (years.slice(-2).flat().includes(o.id)) repeat++; used.push(o.id); seen.add(o.id);
      if (!o.id.startsWith('persona')) assert(!P.some(p => p.name.length > 2 && new RegExp(`(^|\\s)${p.name}(\\s|$)`).test(o.t)), 'nombre en ' + o.t);
      const m = o.t.match(/^Los mayores de (\d+)/); if (m) assert(E.fair(P, p => p.age > +m[1]));
    }
    years.push(used); games++;
  }
  const lado = t => /(sitios?|pasos?) a la (derecha|izquierda)/.test(t), vuelta = t => { const m = t.match(/(un|dos|tres|cuatro) sitios?/); return m && ['un', 'dos', 'tres', 'cuatro'].indexOf(m[1]) + 1 >= k; };
  const W = E.makeWheel(P, 2 * k, []), txt = W.wheel.map(id => E.SPINS.find(x => x[0] == id)[2]); assert.equal(new Set(W.turns.map(t => t.n)).size, k); assert.equal(new Set(W.wheel).size, 8); assert(txt.filter(lado).length == 2 && !txt.some(vuelta)); assert(W.turns.every((t, i) => !i || !(lado(txt[t.k]) && lado(txt[W.turns[i - 1].k])))); assert(W.turns.every((t, i) => !i || t.k != W.turns[i - 1].k));
  for (const c of C.CUENTOS) for (const t of [4, 8, 12]) {
    const otros = C.CUENTOS.map(x => x.id).filter(x => x != c.id), st = C.makeStory(P, t, otros), ops = st.parts.flatMap(e => e.ops); assert.equal(st.id, c.id); assert.equal(st.parts.length, t); assert(st.parts.at(-1).text.endsWith('Fin.'));
    { const c = st.parts.map(e => e.ops.filter(o => lado(o.t)).length); assert(c.every((n, i) => n <= 1 && !(n && c[i - 1])), 'dos pases en una pantalla o seguidos'); assert(c.reduce((a, b) => a + b) == t / 4, 'pases descompensados'); } assert(!ops.some(o => vuelta(o.t)));
    let antes = []; for (const e of st.parts) {
      assert(!/[{}]|undefined|\ba el n|\bde el n|\sy (\[\[)?I/.test(e.text + e.ops.map(o => o.t)), e.text); assert.equal((e.text.match(/\[\[/g) || []).length, e.ops.length); assert(e.ops.length && e.ops.every(o => /tienen? que|puede|tienen diez/.test(o.t)));
      const pares = e.ops.map(o => o.t.match(/^(.+) [ye] (.+) (tienen que|pueden) cambiar sus/)).filter(m => m && !/^La persona/.test(m[1])).map(m => { assert(m[1].toLowerCase() != m[2].toLowerCase()); return [m[1].toLowerCase(), m[2].toLowerCase()].sort().join(); });
      if (k >= 6) assert(!pares.some(x => antes.includes(x)) && new Set(pares).size == pares.length, 'se deshace un cambio'); antes = pares;
    }
    if (named && k >= 20 && t >= 8) assert(P.filter(p => ops.some(o => new RegExp(`(^|\\s)${p.name}\\s`).test(o.t))).length >= 14, 'pocas personas nombradas');
  }
}
assert.deepEqual(E.openOrder([{ n: 1, age: 9 }, { n: 2, age: 0 }, { n: 3, age: 70 }], true).map(p => p.n), [3, 1, 2]); assert.deepEqual(E.openOrder([{ n: 1, age: 9 }, { n: 2, age: 0 }, { n: 3, age: 5 }], false).map(p => p.n), [3, 1, 2]);
Object.assign(globalThis, E); const J = require('./juegos.js'); assert(J.ORDENES.every(t => /^Todos (tienen|pueden)/.test(t))); assert(E.SPINS.every(x => /[Pp]ued|[Tt]ien|podéis|tenéis/.test(x[2])));
for (let k = 3; k <= 40; k++) for (let s = 0; s < 40; s++) {
  const P = Array.from({ length: k }, (_, i) => ({ n: i + 1 })), D = J.makeDuels(P, Math.max(6, Math.ceil(k / 2)), []), all = D.duels.flatMap(d => [d.a, d.b]);
  assert(D.duels.every(d => d.a && d.b && d.a != d.b && J.RETOS[d.r])); if (k >= 12) assert.equal(new Set(all).size, k, 'todos se baten');
  for (const t of [10, 20, 30]) { const B = J.makeBingo(P, t, [0]), n = B.balls.flatMap(b => b.n || []); assert(B.balls.length == t && B.balls.every(b => b.t || b.n.length)); assert.equal(new Set(n).size, k, 'en el bingo salen todos'); assert(B.balls.every(b => b.t || new Set(b.n).size == b.n.length)); }
  const C2 = J.makeCards(P, 12, [1, 2, 3]); assert(Object.keys(C2.hand).length == k && Object.values(C2.hand).every(c => J.CARTAS[c])); assert.equal(new Set(C2.orders).size, 12); assert(![1, 2, 3].some(x => C2.used.includes(x)));
  const X = J.makeDice(12, [0, 1, 2, 3, 4, 5], k); assert(X.rolls.every((r, i) => !i || r != X.rolls[i - 1])); for (const L of [X.rolls.map(r => X.faces[r]), C2.orders, J.makeBingo(P, 30, []).balls.map(b => b.t || '')]) { assert(L.every((t, i) => !i || !(E.esPase(t) && E.esPase(L[i - 1]))), 'dos pases seguidos'); } for (const t of [6, 12, 18]) { const Y = J.makeDice(t, [], k), n = Y.rolls.filter(r => E.esPase(Y.faces[r])).length; assert(n / t >= .15 && n / t <= .27, 'dados descompensados'); } for (const t of [10, 20, 30]) assert.equal(J.makeBingo(P, t, []).balls.filter(b => E.esPase(b.t || '')).length, t / 5); assert(E.esPase(C2.orders.join()) && C2.orders.length == 12 && X.faces.filter(E.esPase).length == 2);
}
{ let h = []; for (let i = 0; i < 6; i++) h.unshift(C.makeStory([1, 2, 3, 4].map(n => ({ n })), 4, h).id); assert.equal(new Set(h).size, 6); assert.equal(C.makeStory([1, 2, 3, 4].map(n => ({ n })), 4, h).id, h[5]); } // seis partidas, seis cuentos
for (let t = 4; t <= 45; t++) for (let q = 0; q < 200; q++) { const r = E.reparto(t); assert(r.every((x, i) => x >= 0 && x < t && (!i || x - r[i - 1] > 1)), 'reparto'); assert(t < 5 || (r.length / t >= .11 && r.length / t <= .29), t); }
const d = y => new Date(y, 11, 24); const [a, b, c] = E.parseList('Ana, 34\nJosé Luis 41 años\n\nMarta', d(2026));
assert.deepEqual([a.name, b.name, c.name, c.by], ['Ana', 'José Luis', 'Marta', 0]); assert.equal(E.ageOf(a.by, d(2026)), 34); assert.equal(E.ageOf(a.by, d(2027)), 35); assert.equal(E.ageOf(b.by, new Date(2028, 0, 1)), 43);
{ const L = [{ name: 'Ana', by: 1992 }, { name: 'José Luis', by: 0 }, { name: 'Ana 2', by: 0 }, { name: 'Leo 3', by: 2015 }, { name: '', by: 1950 }], q = E.parseList(E.listText(L), d(2031)); assert.deepEqual(q.map(({ name, by }) => ({ name, by })), L); } // copiar y pegar, aunque sea otro año
assert.deepEqual(E.parseList('Ana, 2099\nEva, 101', d(2026)).map(p => p.by), [0, 1925]);
{ const v = require('./version.js'); assert.equal(v.now, v.version, 'falta ejecutar: node version.js'); }
console.log({ partidas: games, frases: E.PHRASES.length, vistas: seen.size, repetidasDeAñosAnteriores: repeat, pasesPorPartida: +(lados / games).toFixed(1) });
