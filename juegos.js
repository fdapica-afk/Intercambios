'use strict';
// Bingo, Dados, Duelos y Cartas. Nada de lo que sale aquí da información sobre lo que hay en las bolsas.
const take = (pool, total, avoid) => { const o = mix(pool).sort((a, b) => avoid.includes(a) - avoid.includes(b)); while (o.length < total) o.push(...mix(pool)); return mix(o.slice(0, total)); };
const cycle = (L, total) => { const o = []; while (o.length < total) { const m = mix(L); if (o.length && m.length > 1 && m[0] == o.at(-1)) m.push(m.shift()); o.push(...m); } return o.slice(0, total); };

const conPase = t => `Todos tienen que pasar la bolsa ${t}`;
// Órdenes para todo el grupo (Dados y Cartas). Aparte van los pases hacia un lado, que nunca salen dos veces seguidas.
const ORDENES = [
  'Todos pueden cambiar con la persona que tienen enfrente', 'Todos pueden cambiar con quien tenga un número par, si el suyo es impar, y al revés', 'Todos pueden cambiar con alguien de la otra mitad de la sala', 'Todos pueden cambiar con quien tienen al lado',
  'Todos tienen que dejar su bolsa en el centro y coger otra distinta', 'Todos tienen diez segundos y pueden cambiar con quien quieran', 'Todos pueden cambiar con alguien con quien todavía no hayan cambiado', 'Todos pueden cambiar con alguien que lleve un color parecido al suyo',
  'Todos pueden cambiar con dos personas', 'Todos pueden cambiar con alguien nacido en su mismo mes, o en el más cercano', 'Todos pueden cambiar con quien quieran', 'Todos pueden cambiar con la persona que tienen más lejos',
  'Todos tienen que hacer grupos de tres o más y pasarse las bolsas en círculo', 'Todos tienen que hacer grupos de cuatro o más y repartirse las bolsas a ciegas', 'Todos pueden cambiar con alguien de su misma altura, más o menos', 'Todos pueden jugar a piedra, papel o tijera con alguien: quien gana elige bolsa',
  'Todos pueden cambiar con alguien con quien hayan hablado poco hoy', 'Todos pueden cambiar con tres personas', 'Todos pueden cambiar con alguien de otra edad', 'Todos pueden cambiar con alguien que tenga su mismo número de hermanos',
];
// Bolas especiales del bingo; las demás son números de personas.
const BOLAS = ['Todos pueden cambiar con quien quieran', 'Todos pueden cambiar con dos personas', 'Todos pueden cambiar con la persona que tienen enfrente', 'Todos pueden cambiar con quien tienen al lado', 'Todos tienen que dejar su bolsa en el centro y coger otra distinta', 'Todos pueden cambiar con alguien de la otra mitad de la sala', 'Todos tienen diez segundos y pueden cambiar con quien quieran'].map(t => `¡Línea! ${t}`);
const RETOS = [
  'Piedra, papel o tijera, al mejor de tres', 'Aguantad la mirada: quien se ría primero, pierde', 'A la pata coja: gana quien aguante más', 'Pares o nones', 'Decid capitales de Europa por turnos: quien se quede en blanco, pierde', 'Pulso de pulgares', 'Decid nombres de villancicos por turnos: quien repita, pierde',
  'Quién dice más rápido «tres tristes tigres» sin equivocarse', 'Aguantad la respiración: gana quien dure más', 'Contad hacia atrás de 30 a 0: gana quien acabe primero', 'Quién imita mejor a un animal: decide el grupo', 'Quién canta mejor un villancico: decide el grupo', 'Adivinad el número del 1 al 50 que piensa otra persona: gana quien más se acerque',
  'Mantened el equilibrio con un zapato en la cabeza', 'Quién hace la mueca más fea: decide el grupo', 'Decid películas de Navidad por turnos: quien se quede en blanco, pierde', 'Quién encuentra antes algo verde y lo trae', 'Cara o cruz', 'Decid palabras que empiecen por T por turnos: quien repita, pierde',
  'Quién baila mejor diez segundos: decide el grupo', 'Calculad 17 por 3: gana quien lo diga primero', 'Quién lanza más cerca de la pared un calcetín', 'Decid marcas de coches por turnos: quien se quede en blanco, pierde', 'Quién cuenta el mejor chiste: decide el grupo', 'Parad un cronómetro lo más cerca posible de 10 segundos, sin mirar',
  'Quién encesta antes una servilleta en un vaso', 'Decid comidas de Navidad por turnos: quien repita, pierde', 'Quién deletrea antes «murciélago» al revés', 'Adivinad la edad de alguien del grupo: gana quien más se acerque', 'Quién aguanta más sin parpadear', 'Quién silba mejor una canción: decide el grupo', 'Decid países con la letra A por turnos: quien se quede en blanco, pierde',
  'Quién adivina antes la canción que tararea otra persona', 'Quién hace la mejor imitación de alguien famoso: decide el grupo', 'Quién se quita y se pone antes los zapatos', 'Sacad cada uno unos dedos a la vez y decid antes la suma: gana quien acierte primero',
];
// Cartas: [nombre, qué hace, cuándo].
const CARTAS = {
  robo: ['Robo', 'Puedes cambiar con la persona que quieras. No puede negarse.', 'Cuando quieras'], escudo: ['Escudo', 'Alguien quiere cambiar contigo: puedes decirle que no y quedarte con tu bolsa.', 'Cuando vayan a por tu bolsa'],
  ancla: ['Ancla', 'No tienes que cumplir la orden de esta ronda: te quedas con tu bolsa y los demás se saltan tu sitio.', 'Antes de cumplir una orden'], celestina: ['Celestina', 'Elige a dos personas: tienen que cambiar sus bolsas entre ellas.', 'Cuando quieras'],
  viento: ['Viento', 'Todos pueden cambiar con la persona que tienen al lado.', 'Cuando quieras'], marea: ['Marea', 'Todos tienen que dejar su bolsa en el centro y coger otra distinta.', 'Cuando quieras'], trio: ['Trío', 'Elige a dos personas: los tres tenéis que pasaros las bolsas en círculo.', 'Cuando quieras'],
  bis: ['Bis', 'Puedes cambiar dos veces, con dos personas distintas.', 'Cuando quieras'], marcha: ['Marcha atrás', 'Se tiene que deshacer el último cambio.', 'Justo después de un cambio'], duelo: ['Duelo', 'Reta a alguien a piedra, papel o tijera. Si ganas, tenéis que cambiar.', 'Cuando quieras'],
};
// En cada extracción salen los números necesarios para que, al acabar, hayan salido todos.
// De cada diez bolas, dos son pases y otra es una orden distinta para todos.
function makeBingo(P, total, avoid) {
  const tens = total / 10, lados = pases(P.length, 2 * tens), used = take(BOLAS.map((_, i) => i), tens, avoid), k = total - 3 * tens, all = P.map(p => p.n);
  while (lados.length < 2 * tens) lados.push(...pases(P.length, 2 * tens - lados.length));
  const nums = cycle(all, Math.max(k, all.length)), N = nums.length, size = i => Math.floor((i + 1) * N / k) - Math.floor(i * N / k); let c = 0, e = 0;
  return { balls: Array.from({ length: total }, (_, i) => i % 10 == 2 || i % 10 == 6 ? { t: `¡Línea! ${conPase(lados.pop())}` } : i % 10 == 9 ? { t: BOLAS[used[e++]] } : { n: nums.splice(0, size(c++)) }), used };
}
// Dos de las seis caras son pases.
function makeDice(total, avoid, k = 9) {
  const used = take(ORDENES.map((_, i) => i), 4, avoid), faces = mix([...used.map(i => ORDENES[i]), ...pases(k, 2).map(conPase)]); let r = -1; const toca = reparto(total);
  return { faces, rolls: Array.from({ length: total }, (_, n) => r = choose([0, 1, 2, 3, 4, 5].filter(i => i != r && esPase(faces[i]) == toca.includes(n)))), used };
}
function makeDuels(P, total, avoid) {
  const used = take(RETOS.map((_, i) => i), total, avoid), pairs = []; let bag = [];
  while (pairs.length < total) { if (bag.length < 2) { const rest = bag; bag = [...mix(P.map(p => p.n).filter(n => !rest.includes(n))), ...rest]; } pairs.push([bag.pop(), bag.pop()]); }
  return { duels: pairs.map(([a, b], i) => ({ a, b, r: used[i] })), used };
}
function makeCards(P, total, avoid) {
  const toca = reparto(total), lados = pases(P.length, toca.length), used = take(ORDENES.map((_, i) => i), total - lados.length, avoid), orders = used.map(i => ORDENES[i]), deck = [];
  lados.forEach((t, i) => orders.splice(toca[i], 0, conPase(t)));
  while (deck.length < P.length) deck.push(...mix(['robo', 'robo', 'robo', 'escudo', 'escudo', 'ancla', 'celestina', 'celestina', 'viento', 'marea', 'trio', 'bis', 'marcha', 'duelo']));
  return { orders, hand: Object.fromEntries(P.map((p, i) => [p.n, deck[i]])), played: [], w: 0, used };
}
if (typeof module != 'undefined') module.exports = { ORDENES, BOLAS, RETOS, CARTAS, makeBingo, makeDice, makeDuels, makeCards };
