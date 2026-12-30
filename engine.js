'use strict';
// Motor sin pantalla. Una persona es {n, name, age}; name puede ser '' y age puede ser 0.
const rnd = k => Math.floor(Math.random() * k);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const label = p => p.name || `el número ${p.n}`;
// Arregla «a el número», «de el número» y la mayúscula al empezar frase.
const tidy = s => s.replace(/\ba el número/g, 'al número').replace(/\bde el número/g, 'del número').replace(/(^|[.!?»:] |«|¡)el número/g, '$1El número');
const named = P => P.every(p => p.name), aged = P => P.every(p => p.age > 0);
// ¿Reparte el criterio f al grupo en dos partes razonables? (al menos una cuarta parte en cada lado)
const fair = (P, f) => { const c = P.filter(f).length, m = Math.max(1, Math.floor(P.length / 4)); return c >= m && P.length - c >= m; };
const choose = L => L.length ? L[rnd(L.length)] : null;

// Frases calculadas con los números, edades y nombres del grupo. Devuelven null si no encajan.
const SMART = [
  ['par', P => 'Los números pares cambian con los impares'],
  ['mitad', P => P.length > 3 ? `Los números del 1 al ${P.length >> 1} cambian con el resto` : null],
  ['tres', P => P.length > 5 ? 'Los múltiplos de 3 cambian con quien quieran' : null],
  ['cinco', P => P.length > 9 ? 'Los números acabados en 5 o en 0 eligen el regalo que quieran' : null],
  ['cifras', P => fair(P, p => p.n > 9) ? 'Los números de una cifra cambian con los de dos' : null],
  ['tramo', P => { if (P.length < 10) return null; const a = 1 + rnd(P.length - 5); return `Los números del ${a} al ${a + 5} cambian entre ellos`; }],
  ['numero', P => `El número ${choose(P).n} elige el regalo que quiera`],
  ['dosnumeros', P => { const [a, b] = mix(P).map(p => p.n); return `El número ${Math.min(a, b)} cambia con el número ${Math.max(a, b)}`; }],
  ['edad', P => { if (!aged(P)) return null; const L = [...new Set(P.map(p => p.age))].filter(x => fair(P, p => p.age > x)); const x = choose(L); return x ? `Los mayores de ${x} años cambian con los que tienen ${x} o menos` : null; }],
  ['edadpar', P => aged(P) && fair(P, p => p.age % 2 == 0) ? 'Los que tienen una edad par cambian con los que la tienen impar' : null],
  ['joven', P => aged(P) ? 'La persona más joven elige el regalo que quiera' : null],
  ['mayor', P => aged(P) ? 'La persona de más edad elige el regalo que quiera' : null],
  ['extremos', P => aged(P) && P.length > 7 ? 'Las tres personas más jóvenes cambian con las tres mayores' : null],
  ['decena', P => { if (!aged(P)) return null; const d = choose([10, 20, 30, 40, 50, 60, 70].filter(d => { const c = P.filter(p => p.age >= d && p.age < d + 10).length; return c > 1 && c < P.length; })); return d ? `Los que tienen entre ${d} y ${d + 9} años cambian con quien quieran` : null; }],
  ['letra', P => { if (!named(P)) return null; const l = choose([...'aeiourslnmtc'].filter(l => fair(P, p => plain(p.name).includes(l)))); return l ? `Los que tienen una ${l.toUpperCase()} en el nombre cambian con los que no` : null; }],
  ['vocal', P => named(P) && fair(P, p => /^[aeiou]/.test(plain(p.name))) ? 'Los nombres que empiezan por vocal cambian con los que empiezan por consonante' : null],
  ['largo', P => { if (!named(P)) return null; const x = choose([3, 4, 5, 6, 7].filter(x => fair(P, p => p.name.length <= x))); return x ? `Los nombres de ${x} letras o menos cambian con los más largos` : null; }],
  ['persona1', P => named(P) ? `${choose(P).name} elige el regalo que quiera` : null],
  ['persona2', P => { if (!named(P)) return null; const [a, b] = mix(P); return `${a.name} cambia su regalo con ${b.name}`; }],
  ['persona3', P => named(P) ? `${choose(P).name} decide qué dos personas cambian sus regalos` : null],
];
// Frases que valen para cualquier grupo.
const FIXED = Object.entries({
  gafas: 'Los que llevan gafas cambian con los que no', rojo: 'Los que llevan algo rojo cambian con los que no', negro: 'Los que van de negro cambian con quien quieran',
  mascota: 'Los que tienen mascota cambian con los que no', cafe: 'Los que han tomado café hoy cambian con los que no', reloj: 'Los que llevan reloj cambian con los que no',
  dulce: 'Los que prefieren dulce cambian con los que prefieren salado', playa: 'Los que prefieren playa cambian con los que prefieren montaña', cocina: 'Los que han ayudado hoy en la cocina eligen el regalo que quieran',
  madruga: 'Los que han madrugado hoy cambian con los que no', rayas: 'Los que llevan rayas o cuadros cambian con quien quieran', zapatillas: 'Los que llevan zapatillas cambian con los que llevan zapatos',
  anillo: 'Los que llevan anillo cambian con los que no', pendientes: 'Los que llevan pendientes cambian con los que no', rizos: 'Los que tienen el pelo rizado cambian con los que lo tienen liso',
  zurdos: 'Los zurdos eligen el regalo que quieran', hermanos: 'Los que tienen hermanos mayores cambian con los que no', primavera: 'Los nacidos en primavera o verano cambian con los nacidos en otoño o invierno',
  semestre: 'Los nacidos entre enero y junio cambian con los nacidos entre julio y diciembre', diciembre: 'Los que cumplen años en diciembre o enero eligen el regalo que quieran', diapar: 'Los nacidos en día par cambian con los nacidos en día impar',
  turron: 'Los que prefieren turrón blando cambian con los que lo prefieren duro', uvas: 'Los que alguna vez se han atragantado con las uvas cambian con quien quieran', villancico: 'Los que canten un trozo de villancico eligen el regalo que quieran',
  gato: 'Los de perros cambian con los de gatos', tele: 'Los que se duermen viendo películas cambian con los que no', tortilla: 'Los de tortilla con cebolla cambian con los de sin cebolla',
  pina: 'Los que comen pizza con piña cambian con quien quieran', coche: 'Los que han venido en coche cambian con los que no', lejos: 'La persona que viene de más lejos elige el regalo que quiera',
  ultimo: 'La última persona en llegar hoy cambia con la primera que llegó', alto: 'La persona más alta cambia con la más baja', movil: 'Los que tienen menos de la mitad de batería en el móvil cambian con los que tienen más',
  nadar: 'Los que se han bañado este año en el mar cambian con los que no', avion: 'Los que han volado este año cambian con los que no', boda: 'Los que han ido a una boda este año eligen el regalo que quieran',
  nieve: 'Los que saben esquiar cambian con los que no', baile: 'Los que se atreven a bailar ahora mismo eligen el regalo que quieran', instrumento: 'Los que tocan algún instrumento cambian con quien quieran',
  bolsaroja: 'Las bolsas con algo rojo cambian con las que no tienen',
  contento: 'Los que no están contentos con su bolsa cambian con quien quieran', impar: 'Los que viven en un número impar cambian con los que viven en uno par', frio: 'Los que tienen frío cambian con los que tienen calor',
  derecha: 'Todos pasan el regalo a la derecha', izquierda: 'Todos pasan el regalo a la izquierda', dosderecha: 'Todos pasan el regalo dos sitios a la derecha', cincoizq: 'Todos pasan el regalo cinco sitios a la izquierda',
  enfrente: 'Cada uno cambia con la persona que tiene más lejos', piedra: 'Por parejas, piedra, papel o tijera: quien gana elige bolsa', quieto: 'Nadie cambia. Respirad, que ahora viene lo bueno', centro: 'Todas las bolsas al centro: cada uno coge una distinta',
}).map(([id, t]) => [id, () => t]);
const PHRASES = [...SMART, ...FIXED];
// Saca una frase: ni las de esta partida (used) ni, mientras queden otras, las de años anteriores (avoid).
function nextPhrase(P, used, avoid) {
  for (const f of [x => !used.includes(x) && !avoid.includes(x), x => !used.includes(x), () => true])
    for (const [id, make] of mix(PHRASES.filter(([id]) => f(id)))) { const t = make(P); if (t) return { id, t }; }
}
// Ruleta: [id, texto corto del gajo, texto completo]. Cada partida usa 8, distintas de las de la anterior.
const SPINS = [
  ['elige', 'Elige', 'Cambia tu bolsa por la que quieras'], ['quieto', 'Quieto', 'Te quedas como estás'],
  ['derecha', 'Derecha', 'Todos pasan su bolsa a la derecha'], ['izquierda', 'Izquierda', 'Todos pasan su bolsa a la izquierda'],
  ['vecino', 'Al lado', 'Cambia con la persona que tienes a tu derecha'], ['lejos', 'Lejos', 'Cambia con la persona que tienes más lejos'],
  ['blindado', 'Blindaje', 'Nadie puede quitarte la bolsa en las tres próximas tiradas'], ['manda', 'Mandas', 'Elige a dos personas: cambian sus bolsas entre ellas'],
  ['joven', 'Joven', 'Cambia con la persona más joven. Si eres tú, elige con quién cambias'], ['mayor', 'Mayor', 'Cambia con la persona de más edad. Si eres tú, elige con quién cambias'],
  ['ojos', 'A ciegas', 'Cierra los ojos y señala: cambias con quien te toque'], ['reto', 'Reto', 'Reta a alguien a piedra, papel o tijera. Quien gane decide si cambiáis'],
  ['media', 'Mitades', 'Tu mitad de la sala cambia con la otra mitad'], ['tres', 'Trío', 'Elige a dos personas y pasaos las bolsas en círculo'],
  ['regala', 'Te eligen', 'La última persona que tiró decide con quién cambias. Si eres la primera, decides tú'], ['doble', 'Doble', 'Cambia dos veces, con dos personas distintas'],
];
function makeWheel(P, total, avoid) {
  const wheel = mix(mix(SPINS.map(s => s[0])).sort((a, b) => avoid.includes(a) - avoid.includes(b)).slice(0, 8));
  const fill = L => { const o = []; while (o.length < total) o.push(...mix(L)); return o.slice(0, total); };
  return { wheel, turns: fill(P.map(p => p.n)).map(n => ({ n, k: rnd(8), dev: rnd(31) - 15 })) };
}
// Orden para abrir los regalos: por edad (down = de mayor a menor); quien no tiene edad va al final.
const openOrder = (P, down) => [...P].sort((a, b) => !a.age - !b.age || (down ? b.age - a.age : a.age - b.age) || a.n - b.n);
// Se guarda el año de nacimiento, así que la edad sube sola cada 1 de enero.
const ageOf = (by, now = new Date()) => by ? now.getFullYear() - by : 0;
// «Ana, 34» por línea -> personas
function parseList(txt, now = new Date()) {
  return txt.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 40).map((l, i) => { const m = l.match(/^(.*?)[\s,;:]*(\d{1,3})?(?:\s*años)?$/); return { n: i + 1, name: m[1].trim().slice(0, 18), by: m[2] ? now.getFullYear() - +m[2] : 0 }; });
}
if (typeof module != 'undefined') module.exports = { rnd, PHRASES, SMART, nextPhrase, SPINS, makeWheel, openOrder, ageOf, parseList, label, tidy, mix, fair };
