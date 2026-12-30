'use strict';
// Motor sin pantalla. Una persona es {n, name, age}; name puede ser '' y age puede ser 0.
const rnd = k => Math.floor(Math.random() * k);
const mix = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const plain = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const label = p => p.name || `el número ${p.n}`;
// Arregla «a el número», «de el número» y la mayúscula al empezar frase.
const tidy = s => s.replace(/\ba el número/gi, m => m[0] + 'l número').replace(/\bde el número/g, 'del número').replace(/(^|[.!?»] |«|¡)(\[\[)?el número/g, '$1$2El número').replace(/(^|\s)y (\[*)(?=H?[IÍ](?![aeo]))/g, '$1e $2');
const named = P => P.every(p => p.name), aged = P => P.every(p => p.age > 0);
// ¿Reparte el criterio f al grupo en dos partes razonables? (al menos una cuarta parte en cada lado)
const fair = (P, f) => { const c = P.filter(f).length, m = Math.max(1, Math.floor(P.length / 4)); return c >= m && P.length - c >= m; };
const choose = L => L.length ? L[rnd(L.length)] : null;

// Obligatorio: «tienen que cambiar». Opcional: «pueden cambiar». Solo se obliga a algo que todos los nombrados puedan cumplir.
const CUANTAS = () => choose(['una persona', 'dos personas', 'dos personas', 'tres personas']);
const free = S => choose([() => `${S} tienen que cambiar con quien quieran`, () => `${S} pueden cambiar con quien quieran`, () => `${S} pueden cambiar con ${CUANTAS()}`])();
const one = S => choose([() => `${S} tiene que cambiar con quien quiera`, () => `${S} puede cambiar con quien quiera`, () => `${S} puede cambiar con ${CUANTAS()}`])();
// Dos grupos calculados: solo es obligatorio si nadie se queda sin pareja.
const versus = (P, f, S, O) => { const c = P.filter(f).length; return c * 2 == P.length ? `${S} tienen que cambiar con ${O}` : choose([() => `${S} pueden cambiar con ${O}`, () => free(S)])(); };

// Frases calculadas con los números, edades y nombres del grupo. Devuelven null si no encajan.
const SMART = [
  ['par', P => versus(P, p => p.n % 2 == 0, 'Los números pares', 'los impares')],
  ['mitad', P => P.length > 3 ? versus(P, p => p.n <= P.length >> 1, `Los números del 1 al ${P.length >> 1}`, 'el resto') : null],
  ['tres', P => P.length > 5 ? free('Los múltiplos de 3') : null],
  ['cinco', P => P.length > 9 ? free('Los números acabados en 5 o en 0') : null],
  ['cifras', P => fair(P, p => p.n > 9) ? versus(P, p => p.n < 10, 'Los números de una cifra', 'los de dos') : null],
  ['tramo', P => { if (P.length < 10) return null; const a = 1 + rnd(P.length - 5); return choose([`Los números del ${a} al ${a + 5} tienen que cambiar entre ellos`, free(`Los números del ${a} al ${a + 5}`)]); }],
  ['numero', P => one(`El número ${choose(P).n}`)],
  ['dosnumeros', P => { const [a, b] = mix(P).map(p => p.n); return `El número ${Math.min(a, b)} y el número ${Math.max(a, b)} tienen que cambiar sus regalos`; }],
  ['edad', P => { if (!aged(P)) return null; const x = choose([...new Set(P.map(p => p.age))].filter(x => fair(P, p => p.age > x))); return x ? versus(P, p => p.age > x, `Los mayores de ${x} años`, `los que tienen ${x} o menos`) : null; }],
  ['edadx', P => { if (!aged(P)) return null; const x = choose([...new Set(P.map(p => p.age))].filter(x => fair(P, p => p.age > x))); return x ? `Los mayores de ${x} años pueden cambiar con ${CUANTAS()}` : null; }],
  ['edady', P => { if (!aged(P)) return null; const x = choose([...new Set(P.map(p => p.age))].filter(x => fair(P, p => p.age < x))); return x ? `Los menores de ${x} años pueden cambiar con ${CUANTAS()}` : null; }],
  ['edadpar', P => aged(P) && fair(P, p => p.age % 2 == 0) ? versus(P, p => p.age % 2 == 0, 'Los que tienen una edad par', 'los que la tienen impar') : null],
  ['joven', P => aged(P) ? one('La persona más joven') : null],
  ['mayor', P => aged(P) ? one('La persona de más edad') : null],
  ['extremos', P => aged(P) && P.length > 7 ? 'Las tres personas más jóvenes tienen que cambiar con las tres mayores' : null],
  ['decena', P => { if (!aged(P)) return null; const d = choose([10, 20, 30, 40, 50, 60, 70].filter(d => { const c = P.filter(p => p.age >= d && p.age < d + 10).length; return c > 1 && c < P.length; })); return d ? free(`Los que tienen entre ${d} y ${d + 9} años`) : null; }],
  ['letra', P => { if (!named(P)) return null; const l = choose([...'aeiourslnmtc'].filter(l => fair(P, p => plain(p.name).includes(l)))); return l ? versus(P, p => plain(p.name).includes(l), `Los que tienen una ${l.toUpperCase()} en el nombre`, 'los que no') : null; }],
  ['vocal', P => named(P) && fair(P, p => /^[aeiou]/.test(plain(p.name))) ? versus(P, p => /^[aeiou]/.test(plain(p.name)), 'Los que tienen un nombre que empieza por vocal', 'los demás') : null],
  ['largo', P => { if (!named(P)) return null; const x = choose([3, 4, 5, 6, 7].filter(x => fair(P, p => p.name.length <= x))); return x ? versus(P, p => p.name.length <= x, `Los que tienen un nombre de ${x} letras o menos`, 'los demás') : null; }],
  ['persona1', P => named(P) ? one(choose(P).name) : null],
  ['persona2', P => { if (!named(P)) return null; const [a, b] = mix(P); return `${a.name} y ${b.name} tienen que cambiar sus regalos`; }],
  ['persona3', P => named(P) ? `${choose(P).name} puede elegir a dos personas, que tienen que cambiar sus regalos` : null],
];
// Grupos que la app no puede contar: [quiénes, con quién]. El verbo se sortea cada vez.
const GROUPS = Object.entries({
  gafas: ['Los que llevan gafas', 'los que no'], rojo: ['Los que llevan algo rojo', 'los que no'], negro: ['Los que van de negro'], mascota: ['Los que tienen mascota', 'los que no'], cafe: ['Los que han tomado café hoy', 'los que no'], reloj: ['Los que llevan reloj', 'los que no'],
  dulce: ['Los que prefieren dulce', 'los que prefieren salado'], playa: ['Los que prefieren playa', 'los que prefieren montaña'], cocina: ['Los que han ayudado hoy en la cocina'], madruga: ['Los que han madrugado hoy', 'los que no'], rayas: ['Los que llevan rayas o cuadros'], zapatillas: ['Los que llevan zapatillas', 'los que llevan zapatos'],
  anillo: ['Los que llevan anillo', 'los que no'], pendientes: ['Los que llevan pendientes', 'los que no'], rizos: ['Los que tienen el pelo rizado', 'los que lo tienen liso'], zurdos: ['Los zurdos'], hermanos: ['Los que tienen hermanos mayores', 'los que no'], primavera: ['Los nacidos en primavera o verano', 'los nacidos en otoño o invierno'],
  semestre: ['Los nacidos entre enero y junio', 'los nacidos entre julio y diciembre'], diciembre: ['Los que cumplen años en diciembre o enero'], diapar: ['Los nacidos en día par', 'los nacidos en día impar'], turron: ['Los que prefieren turrón blando', 'los que lo prefieren duro'], uvas: ['Los que alguna vez se han atragantado con las uvas'], villancico: ['Los que canten un trozo de villancico'],
  gato: ['Los de perros', 'los de gatos'], tele: ['Los que se duermen viendo películas', 'los que no'], tortilla: ['Los de tortilla con cebolla', 'los de sin cebolla'], pina: ['Los que comen pizza con piña'], coche: ['Los que han venido en coche', 'los que no'], movil: ['Los que tienen menos de la mitad de batería en el móvil', 'los que tienen más'],
  nadar: ['Los que se han bañado este año en el mar', 'los que no'], avion: ['Los que han volado este año', 'los que no'], boda: ['Los que han ido a una boda este año'], nieve: ['Los que saben esquiar', 'los que no'], baile: ['Los que se atreven a bailar ahora mismo'], instrumento: ['Los que tocan algún instrumento'],
  bolsaroja: ['Los que tienen una bolsa con algo rojo', 'los que no'], contento: ['Los que no están contentos con su bolsa'], impar: ['Los que viven en un número impar', 'los que viven en uno par'], frio: ['Los que tienen frío', 'los que tienen calor'],
}).map(([id, [S, O]]) => [id, () => O && rnd(2) ? `${S} pueden cambiar con ${O}` : free(S)]);
const SOLO = [['lejos', () => one('La persona que viene de más lejos')], ['ultimo', () => 'La última persona en llegar hoy tiene que cambiar con la primera que llegó'], ['alto', () => 'La persona más alta tiene que cambiar con la más baja']];
// Un pase hacia un lado, en una sola orden: de uno a cuatro sitios, sin llegar a dar la vuelta entera al corro.
const PASES = ['un sitio', 'dos sitios', 'tres sitios', 'cuatro sitios'].flatMap((s, i) => ['derecha', 'izquierda'].map(d => [`pase${i + 1}${d[0]}`, i + 1, `${s} a la ${d}`]));
const pases = (k, n) => mix(PASES.filter(p => p[1] < k)).slice(0, n).map(p => p[2]); // n pases distintos para k personas
// En qué pasos toca pase: 3 o 4 de cada 15, repartidos por toda la partida y nunca en dos pasos seguidos. Se cuentan desde 0.
const reparto = total => { const m = Math.max(1, choose([Math.floor(total / 5), Math.round(total * .24)])); return Array.from({ length: m }, (_, i) => { const a = Math.floor(i * total / m), b = Math.floor((i + 1) * total / m); return a + rnd(b - a - 1); }); };
const esPase = t => /(sitios?|pasos?) a la (derecha|izquierda)/.test(t);
// Frases para todo el grupo: sale al menos una cada cinco, para que todos se muevan.
const ALL = Object.entries({
  centro: 'Todos tienen que dejar su bolsa en el centro y coger otra distinta', todos1: 'Todos pueden cambiar con quien quieran', todos2: 'Todos pueden cambiar con dos personas', lado: 'Todos pueden cambiar con la persona que tienen al lado', opuesto: 'Todos pueden cambiar con la persona que tienen más lejos', diez: 'Todos tienen diez segundos y pueden cambiar con quien quieran', trios: 'Todos tienen que hacer grupos de tres o más y pasarse las bolsas en círculo',
  enfrente: 'Todos pueden cambiar con la persona que tienen enfrente', mitades: 'Todos pueden cambiar con alguien de la otra mitad de la sala', tijera: 'Todos pueden jugar a piedra, papel o tijera con alguien: quien gana elige bolsa', altura: 'Todos pueden cambiar con alguien de su misma altura, más o menos',
}).map(([id, t]) => [id, () => t]);
PASES.forEach(([id, n, t]) => ALL.push([id, P => n < P.length && `Todos tienen que pasar el regalo ${t}`]));
const PHRASES = [...SMART, ...GROUPS, ...SOLO, ...ALL];
// Saca una frase: ni las de esta partida (used) ni, mientras queden otras, las de años anteriores (avoid). all: que afecte a todo el grupo.
// lado: en este paso toca un pase; si no, no sale ninguno. Los pases pueden repetirse de un año a otro.
function nextPhrase(P, used, avoid, all, lado) {
  const pase = x => x[0].startsWith('pase'), pool = lado ? ALL.filter(pase) : all ? ALL.filter(x => !pase(x)) : PHRASES.filter(x => !ALL.includes(x));
  for (const f of [x => !used.includes(x) && (lado || !avoid.includes(x)), x => !used.includes(x), () => true])
    for (const [id, make] of mix(pool.filter(([id]) => f(id)))) { const t = make(P); if (t) return { id, t }; }
}
const allRound = i => i % 5 == 3;
// Ruleta: [id, texto corto del gajo, texto completo]. Cada partida usa 8, distintas de las de la anterior.
const SPINS = [
  ['elige', 'Elige', 'Puedes cambiar con quien quieras'], ['todos', 'Todos', 'Todos pueden cambiar con quien quieran'],
  ['derecha', '1 dcha.', 'Todos tienen que pasar su bolsa un sitio a la derecha'], ['izquierda', '1 izda.', 'Todos tienen que pasar su bolsa un sitio a la izquierda'],
  ['derecha2', '2 dcha.', 'Todos tienen que pasar su bolsa dos sitios a la derecha'], ['izquierda2', '2 izda.', 'Todos tienen que pasar su bolsa dos sitios a la izquierda'],
  ['derecha3', '3 dcha.', 'Todos tienen que pasar su bolsa tres sitios a la derecha'], ['izquierda3', '3 izda.', 'Todos tienen que pasar su bolsa tres sitios a la izquierda'],
  ['vecino', 'Al lado', 'Tienes que cambiar con la persona de tu derecha'], ['lejos', 'Lejos', 'Tienes que cambiar con la persona que tienes más lejos'],
  ['blindado', 'Blindaje', 'Puedes cambiar con quien quieras. Nadie te la quita en tres tiradas'], ['manda', 'Mandas', 'Elige a dos personas, que tienen que cambiar. Después, puedes cambiar tú'],
  ['joven', 'Joven', 'Tienes que cambiar con la persona más joven. Si eres tú, elige con quién'], ['mayor', 'Mayor', 'Tienes que cambiar con la persona de más edad. Si eres tú, elige con quién'],
  ['ojos', 'A ciegas', 'Cierra los ojos y señala: tienes que cambiar con quien te toque'], ['reto', 'Reto', 'Reta a alguien a piedra, papel o tijera. Quien gane puede cambiar con quien quiera'],
  ['media', 'Mitades', 'Todos pueden cambiar con alguien de la otra mitad de la sala'], ['tres', 'Trío', 'Elige a dos personas: los tres tenéis que pasaros las bolsas en círculo'],
  ['dos', 'Dos más', 'Tú y dos personas que elijas podéis cambiar con quien queráis'], ['doble', 'Doble', 'Puedes cambiar dos veces, con dos personas distintas'],
];
// En la rueda hay un pase a la derecha y otro a la izquierda; salen cuando toca pase, y nunca dos veces seguidas el mismo gajo.
function makeWheel(P, total, avoid) {
  const lado = id => /^(derecha|izquierda)/.test(id), ids = SPINS.map(s => s[0]), uno = d => choose(ids.filter(id => id.startsWith(d) && !(P.length < 4 && id.endsWith('3'))));
  const wheel = mix([uno('derecha'), uno('izquierda'), ...mix(ids.filter(id => !lado(id))).sort((a, b) => avoid.includes(a) - avoid.includes(b)).slice(0, 6)]);
  const fill = L => { const o = []; while (o.length < total) o.push(...mix(L)); return o.slice(0, total); }; let k = -1;
  const toca = reparto(total), next = i => choose(wheel.map((_, j) => j).filter(j => j != k && lado(wheel[j]) == toca.includes(i)));
  return { wheel, turns: fill(P.map(p => p.n)).map((n, i) => { k = next(i); return { n, k, dev: rnd(31) - 15 }; }) };
}
// Orden para abrir los regalos: por edad (down = de mayor a menor); quien no tiene edad va al final.
const openOrder = (P, down) => [...P].sort((a, b) => !a.age - !b.age || (down ? b.age - a.age : a.age - b.age) || a.n - b.n);
// Se guarda el año de nacimiento, así que la edad sube sola cada 1 de enero.
const ageOf = (by, now = new Date()) => by ? now.getFullYear() - by : 0;
// «Ana, 34» por línea -> personas
// Una persona por línea: «Ana, 34» (edad) o «Ana, 1992» (año de nacimiento).
function parseList(txt, now = new Date()) {
  const y = now.getFullYear();
  return txt.split('\n').map(l => l.trim()).filter(Boolean).slice(0, 99).map((l, i) => { const m = l.match(/^(.*?)[\s,;:]*((?:19|20)\d\d|\d{1,3})?(?:\s*años)?$/), n = +m[2] || 0; return { n: i + 1, name: m[1].trim().slice(0, 18), by: !n || n > y ? 0 : n >= 1900 ? n : y - n }; });
}
// Texto para copiar una lista. Lleva el año de nacimiento, para que las edades sigan bien si se pega otro año. La coma final evita leer como edad un nombre acabado en número.
const listText = P => P.map(p => p.name.trim() + (p.by ? `, ${p.by}` : /(\d|años)$/.test(p.name.trim()) ? ',' : '')).join('\n');
if (typeof module != 'undefined') module.exports = { reparto, pases, esPase, choose, rnd, PHRASES, SMART, ALL, allRound, nextPhrase, SPINS, makeWheel, openOrder, ageOf, parseList, listText, label, tidy, mix, fair };
