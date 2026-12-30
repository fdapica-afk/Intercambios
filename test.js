// node test.js
const assert = require('assert'), E = require('./engine.js'); Object.assign(globalThis, E); const C = require('./cuento.js');
const N = 'Ana Luis Marta Pablo Carmen Hugo Elena Iván Sol Eric Inés Leo Nora Óscar Rut Teo Vera Xavi Yago Zoe'.split(' ');
let games = 0, seen = new Set(), repeat = 0;
for (let k = 3; k <= 40; k++) for (let s = 0; s < 60; s++) {
  const P = Array.from({ length: k }, (_, i) => ({ n: i + 1, name: s % 3 == 1 ? '' : N[i % 20] + (i > 19 ? 'Q' : ''), age: s % 4 ? 5 + Math.floor(Math.random() * 80) : 0 }));
  const named = !!P[0].name; let years = [];
  for (let y = 0; y < 3; y++) {
    const used = [];
    for (let r = 0; r < 15; r++) {
      const all = E.allRound(r + 1), o = E.nextPhrase(P, used, years.slice(-2).flat(), all); if (all) assert(o.t.startsWith('Todos'));
      assert(/tienen? que|puede/.test(o.t), 'sin verbo claro: ' + o.t); if (/tienen que cambiar con (los|el resto)/.test(o.t)) assert(k % 2 == 0, 'obligación imposible: ' + o.t); assert(o.t && !/undefined|null|NaN/.test(o.t), o.t); assert(!used.includes(o.id));
      if (years.slice(-2).flat().includes(o.id)) repeat++; used.push(o.id); seen.add(o.id);
      if (!o.id.startsWith('persona')) assert(!P.some(p => p.name.length > 2 && new RegExp(`(^|\\s)${p.name}(\\s|$)`).test(o.t)), 'nombre en ' + o.t);
      const m = o.t.match(/^Los mayores de (\d+)/); if (m) assert(E.fair(P, p => p.age > +m[1]));
    }
    years.push(used); games++;
  }
  const W = E.makeWheel(P, k, E.SPINS.slice(0, 8).map(x => x[0])); assert.equal(new Set(W.turns.map(t => t.n)).size, k); assert.deepEqual([...W.wheel].sort(), E.SPINS.slice(8).map(x => x[0]).sort());
  for (const t of [4, 8, 12]) { const st = C.makeStory(P, t, []); assert.equal(st.length, t, `${k} personas`); if (k >= 10) { const c = st.filter(e => C.conNombre(e.id)); assert(c.length >= t / 2, 'pocos cambios con nombre'); if (named) for (const e of c) for (const o of e.ops) { const q = o.t.match(/^(\S+) y (\S+) (tienen|pueden) (que )?cambiar sus/); if (q) assert(q[1] != q[2]); } if (t >= 8 && k <= 25 && named) assert(P.filter(p => st.some(e => e.ops.some(o => new RegExp(`(^|\\s)${p.name}(,|\\s|$)`).test(o.t)))).length >= Math.min(k, 14), `pocas personas nombradas con ${k}`); } assert(st.filter(e => e.ops.every(o => o.dir)).length <= t / 4, 'demasiado derecha e izquierda');
    for (const e of st) { assert(!/\{[A-G]\}|undefined|\ba el n|\bde el n/.test(e.text + e.ops.map(o => o.t)), e.text); assert.equal((e.text.match(/\[\[|\{/g) || []).length, e.ops.length); assert(e.ops.length && e.ops.every(o => /tienen? que|puede/.test(o.t))); } }
}
assert.deepEqual(E.openOrder([{ n: 1, age: 9 }, { n: 2, age: 0 }, { n: 3, age: 70 }], true).map(p => p.n), [3, 1, 2]); assert.deepEqual(E.openOrder([{ n: 1, age: 9 }, { n: 2, age: 0 }, { n: 3, age: 5 }], false).map(p => p.n), [3, 1, 2]);
Object.assign(globalThis, E); const J = require('./juegos.js'); assert(J.ORDENES.every(t => /^Todos (tienen|pueden)/.test(t))); assert(E.SPINS.every(x => /[Pp]ued|[Tt]ien|podéis|tenéis/.test(x[2])));
for (let k = 3; k <= 40; k++) for (let s = 0; s < 40; s++) {
  const P = Array.from({ length: k }, (_, i) => ({ n: i + 1 })), D = J.makeDuels(P, Math.max(6, Math.ceil(k / 2)), []), all = D.duels.flatMap(d => [d.a, d.b]);
  assert(D.duels.every(d => d.a && d.b && d.a != d.b && J.RETOS[d.r])); if (k >= 12) assert.equal(new Set(all).size, k, 'todos se baten');
  for (const t of [10, 20, 30]) { const B = J.makeBingo(P, t, [0]), n = B.balls.flatMap(b => b.n || []); assert(B.balls.length == t && B.balls.every(b => b.t || b.n.length)); assert.equal(new Set(n).size, k, 'en el bingo salen todos'); assert(B.balls.every(b => b.t || new Set(b.n).size == b.n.length)); }
  const C2 = J.makeCards(P, 12, [1, 2, 3]); assert(Object.keys(C2.hand).length == k && Object.values(C2.hand).every(c => J.CARTAS[c])); assert.equal(new Set(C2.orders).size, 12); assert(![1, 2, 3].some(x => C2.used.includes(x)));
  const X = J.makeDice(12, [0, 1, 2, 3, 4, 5]); assert(new Set(X.faces).size == 6 && !X.used.some(u => u < 6));
}
const d = y => new Date(y, 11, 24); const [a, b, c] = E.parseList('Ana, 34\nJosé Luis 41 años\n\nMarta', d(2026));
assert.deepEqual([a.name, b.name, c.name, c.by], ['Ana', 'José Luis', 'Marta', 0]); assert.equal(E.ageOf(a.by, d(2026)), 34); assert.equal(E.ageOf(a.by, d(2027)), 35); assert.equal(E.ageOf(b.by, new Date(2028, 0, 1)), 43);
console.log({ partidas: games, frases: E.PHRASES.length, vistas: seen.size, repetidasDeAñosAnteriores: repeat });
