'use strict';
// Episodios del cuento. {A} y {B}: nombres. {D}: derecha o izquierda al azar (todos pasan). [[...]]: A y B cambian sus regalos.
const EPISODIOS = [
  'Aquella noche, {A} miró a la {D} y vio una luz en la ventana. {B} salió corriendo hacia la {D} y tropezó con un paquete enorme.',
  'Se oyó un golpe en el tejado. «¡Viene de la {D}!», gritó {A}. {B} se escondió debajo de la mesa con un trozo de turrón.',
  'En el pasillo había dos puertas. {A} abrió la de la {D} y encontró a {B} probando todos los abrigos de la casa.',
  'El mapa era muy claro: tres pasos al frente y uno a la {D}. {A} lo leyó del revés y acabó en la cocina, y [[{A} y {B} se cambiaron los regalos]] para disimular.',
  'De pronto se fue la luz. {A} buscó una vela a la {D}, {B} la buscó a la {D}, y quien la encontró fue el gato.',
  '{B} aseguraba que el regalo más grande estaba a la {D}. {A} no se fiaba y lo sacudió un poco. Sonó a croqueta.',
  'Llamaron al timbre y no había nadie. Solo unas huellas que iban hacia la {D}. {A} y {B} se miraron sin decir ni una palabra.',
  'Un camello aparcó en doble fila. {A} le pidió que se moviera a la {D}, pero el camello solo hacía caso a {B}.',
  'En la bola de cristal, {A} vio dos caminos. Eligió el de la {D}, se arrepintió y volvió por el de la {D}.',
  '{A} y {B} hicieron un trato en voz baja, y [[{A} y {B} se cambiaron los regalos]]. Todo el mundo fingió no haberlo visto.',
  'El ascensor se paró entre dos pisos. {A} pulsó el botón de la {D} y empezó a sonar un villancico a todo volumen.',
  'Alguien se había comido el último polvorón. Las migas iban hacia la {D}, justo hasta la silla de {B}.',
  'La abuela del cuento sentenció: «El que mire a la {D} friega los platos». {A} miró sin querer. {B} se rio demasiado pronto.',
  'Una bufanda larguísima daba la vuelta al salón. {A} tiró de la punta {D} y {B} apareció al otro lado, con guantes y todo.',
  'El robot aspirador se rebeló: giró a la {D}, luego a la {D}, y se llevó por delante la zapatilla de {A}.',
  'En la foto antigua había alguien idéntico a {B}. {A} le dio la vuelta y leyó: «Buscad a la {D} del reloj».',
  'Cuando dieron las doce, el árbol se inclinó hacia la {D}. {A} lo sujetó con una mano y con la otra salvó las copas.',
  'El duende del desván puso una condición, y [[{A} y {B} se cambiaron los regalos]]. Después señaló hacia la {D} y desapareció.',
  '{A} encontró una llave diminuta. No abría nada a la {D}, así que {B} se la colgó del cuello, por si acaso.',
  'Pasó un tren de juguete por debajo del sofá. Salió por la {D} con un mensaje: «{B} sabe la verdad».',
  'La nieve tapó el camino. {A} propuso ir por la {D}. {B} propuso quedarse y pedir una pizza. Ganó la pizza.',
  'Un loro empezó a repetir: «¡A la {D}! ¡A la {D}!». {A} juró que no era suyo.',
  'En el sótano había un cofre con dos cerraduras. {A} giró la suya a la {D} y {B} encontró dentro otro cofre más pequeño.',
  'La orquesta se equivocó de canción. {A} bailó hacia la {D}, chocó con {B}, y [[{A} y {B} se cambiaron los regalos]] sin dejar de bailar.',
  'Sonó el teléfono fijo, que llevaba años desconectado. Una voz susurró a {A}: «Mira a tu {D}».',
  'Las galletas salieron con forma de flecha. Todas apuntaban a la {D}, menos la de {B}, que parecía una patata.',
];
function makeStory(P, total, avoid) {
  const idx = mix(EPISODIOS.map((_, i) => i)).sort((a, b) => avoid.includes(a) - avoid.includes(b)).slice(0, total);
  let bag = [];
  return mix(idx).map(id => {
    if (bag.length < 2) bag = mix(P);
    const A = label(bag.pop()), B = label(bag.pop()), ops = [];
    const text = EPISODIOS[id].replace(/\{D\}|\[\[/g, m => {
      if (m == '[[') { ops.push({ t: tidy(`${A} y ${B} tienen que cambiar sus regalos`), dir: 0 }); return m; }
      const d = Math.random() < .5 ? 'derecha' : 'izquierda'; ops.push({ t: `Todos tienen que pasar el regalo a la ${d}`, dir: d == 'derecha' ? 1 : -1 }); return `{${d}}`;
    });
    return { id, text: tidy(text.replace(/\{A\}/g, A).replace(/\{B\}/g, B)), ops };
  });
}
if (typeof module != 'undefined') module.exports = { EPISODIOS, makeStory };
