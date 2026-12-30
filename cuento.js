'use strict';
// Episodios del cuento: [texto, ...órdenes]. {A}, {B}, {C}, {E}, {F} y {G}: nombres, siempre distintos entre sí. {D}: derecha o izquierda al azar (todos pasan el regalo).
// Cada [[trozo resaltado]] corresponde, por orden, a una de las órdenes que siguen al texto.
const EPISODIOS = [
  ['Aquella noche, {A} miró a la {D} y vio una luz en la ventana. {B} salió corriendo hacia la {D} y tropezó con un paquete enorme.'],
  ['Se oyó un golpe en el tejado. «¡Viene de la {D}!», gritó {A}. {B} se escondió debajo de la mesa con un trozo de turrón.'],
  ['De pronto se fue la luz. {A} buscó una vela a la {D}, {B} la buscó a la {D}, y quien la encontró fue el gato.'],
  ['Un camello aparcó en doble fila. {A} le pidió que se moviera a la {D}, pero el camello solo hacía caso a {B}.'],
  ['La abuela del cuento sentenció: «El que mire a la {D} friega los platos». {A} miró sin querer. {B} se rio demasiado pronto.'],
  ['El robot aspirador se rebeló: giró a la {D}, luego a la {D}, y se llevó por delante la zapatilla de {A}.'],
  ['Pasó un tren de juguete por debajo del sofá. Salió por la {D} con un mensaje: «{B} sabe la verdad».'],
  ['Un loro empezó a repetir: «¡A la {D}! ¡A la {D}!». {A} juró que no era suyo.'],
  ['Las galletas salieron con forma de flecha. Todas apuntaban a la {D}, menos la de {B}, que parecía una patata.'],
  ['El mapa era muy claro: tres pasos al frente y uno a la {D}. {A} lo leyó del revés, acabó en la cocina y [[se cambió el regalo con {B}]] para disimular.', '{A} y {B} tienen que cambiar sus regalos'],
  ['El duende del desván puso una condición: [[{A} y {B} se cambiaron los regalos]]. Después señaló hacia la {D} y desapareció.', '{A} y {B} tienen que cambiar sus regalos'],
  ['El reloj se paró a las doce y [[cada uno se quedó mirando a quien tenía enfrente]]. {A} parpadeó antes que nadie.', 'Todos pueden cambiar con la persona que tienen enfrente'],
  ['Un vendaval abrió la puerta y [[las bolsas volaron hasta el centro del salón]]. Cuando volvió la calma, {A} tenía una zapatilla en la cabeza.', 'Todos tienen que dejar su bolsa en el centro y coger otra distinta'],
  ['La orquesta tocó un vals y [[todo el mundo buscó pareja de baile]]. {A} pisó a {B} dos veces, y las dos aposta.', 'Todos pueden cambiar con quien quieran'],
  ['Una bruja miope lanzó un hechizo que [[solo afectaba a quien llevara gafas]]. {A} se las quitó corriendo, por si acaso.', 'Los que llevan gafas pueden cambiar con dos personas'],
  ['El toro de la plaza se escapó y [[embistió a todo el que iba de rojo]]. {B} se tapó con el mantel, que también era rojo.', 'Los que llevan algo rojo tienen que cambiar con quien quieran'],
  ['La persona más anciana del lugar contó un secreto al oído de la más joven, y [[las dos se intercambiaron los regalos]]. {A} intentó escuchar, pero solo oyó «croquetas».', 'La persona de más edad y la más joven tienen que cambiar sus regalos'],
  ['En mitad de la cena entró un pirata y [[dio a {A} derecho a botín]]. {B} pidió ser el loro.', '{A} puede cambiar con quien quiera'],
  ['Un genio salió de la botella de sidra y [[concedió dos deseos a {B}]]. {A} se quejó: en los cuentos siempre son tres.', '{B} puede cambiar con dos personas'],
  ['Dos pueblos vecinos llevaban cien años sin hablarse. Esa noche, [[media sala firmó la paz con la otra media]]. {A} puso el turrón.', 'Todos pueden cambiar con alguien de la otra mitad de la sala'],
  ['El cartero trajo una carta para [[todos los que habían nacido en primavera o en verano]]. {A} la leyó en voz alta, aunque no le tocaba.', 'Los nacidos en primavera o verano pueden cambiar con quien quieran'],
  ['La nevada dejó a la gente aislada en [[grupos de tres alrededor de cada estufa]]. {B} se quedó con la única manta.', 'Todos tienen que hacer grupos de tres o más y pasarse las bolsas en círculo'],
  ['El perro de la casa olfateó las bolsas y [[solo se fio de quienes tenían mascota]]. A {A} le lamió la cara entera.', 'Los que tienen mascota pueden cambiar con los que no'],
  ['La maga pidió voluntarios. [[{A} entró en la caja y salió {B}]]. Nadie supo explicar cómo, ni por qué olía a mandarina.', '{A} y {B} tienen que cambiar sus regalos'],
  ['La campana sonó [[tres veces, y con cada una la rueda giró un sitio]]. {A} perdió la cuenta en la segunda.', 'Todos tienen que pasar el regalo tres sitios a la izquierda'],
  ['Un gigante sacudió la mesa y [[todo saltó dos sitios más allá]]. {B} salvó la sopa, pero no el mantel.', 'Todos tienen que pasar el regalo dos sitios a la derecha'],
  ['El espejo del pasillo hablaba: «[[Quien se haya levantado hoy temprano tendrá premio]]». {A} dijo que a las once también es temprano.', 'Los que han madrugado hoy pueden cambiar con quien quieran'],
  ['Los fantasmas del castillo jugaban a piedra, papel o tijera, y [[retaron a todos los presentes]]. {A} sacó «pozo», que ni siquiera existe.', 'Todos pueden jugar a piedra, papel o tijera con alguien: quien gana elige bolsa'],
  ['La puerta secreta solo se abría [[para los números pares]]. {B} contó con los dedos y le salió un decimal.', 'Los números pares pueden cambiar con quien quieran'],
  ['Al otro lado del río esperaban [[los números impares, con una barca y mucha prisa]]. {A} llevaba los remos del revés.', 'Los números impares pueden cambiar con quien quieran'],
  ['Un ladrón de guante blanco apagó las luces. [[{B} aprovechó la oscuridad y cogió otra bolsa]]. {A} lo vio todo y no dijo nada, a cambio de dos polvorones.', '{B} tiene que cambiar con quien quiera'],
  ['El hada madrina llegó tarde, como siempre, y [[premió a la última persona que había entrado por la puerta]]. {A} dijo que eso no era justo.', 'La última persona en llegar hoy puede cambiar con quien quiera'],
  ['El sastre real tomó medidas y [[confundió a la persona más alta con la más baja]]. A {B} le hizo un sombrero para tres cabezas.', 'La persona más alta y la más baja tienen que cambiar sus regalos'],
  ['En el banquete, [[los golosos se sentaron con los de salado]] y hubo un debate muy serio sobre la tortilla. {A} pidió que constara en acta.', 'Los que prefieren dulce pueden cambiar con los que prefieren salado'],
  ['El tesoro tenía un cartel: «[[Coged lo que podáis en diez segundos]]». {B} tardó nueve en leerlo.', 'Todos tienen diez segundos y pueden cambiar con quien quieran'],
  ['Al amanecer, [[cada cual se despidió de quien tenía al lado]] con un abrazo larguísimo. {A} aún no ha soltado a {B}.', 'Todos pueden cambiar con la persona que tienen al lado'],
  ['El juez del reino dictó sentencia: «[[Que {A} decida quiénes hacen las paces]]». {B} pidió un abogado.', '{A} puede elegir a dos personas, que tienen que cambiar sus regalos'],
  ['Una bruja con mucho frío [[encantó a todos los que llevaban calcetines de colores]]. {A} escondió los pies debajo de la silla.', 'Los que llevan calcetines de colores tienen que cambiar con quien quieran'],
  ['En el guardarropa hubo un lío tremendo: [[{A} se llevó el abrigo de {B}]] y [[{C} salió con las botas de {E}]]. Para arreglarlo, cambiaron también los regalos.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['[[{A} le debía un favor a {B}]] desde el verano. [[{C} le debía a {E} dos cenas y una disculpa]]. Aquella noche se saldaron todas las deudas.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['En el barco solo quedaban dos camarotes. [[{A} y {B} discutieron por la ventana]], [[{C} y {E} por la litera de arriba]], y el capitán puso paz a su manera.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['La pitonisa se equivocó de futuro: [[le contó a {A} el de {B}]] y [[a {C} el de {E}]]. No admitía devoluciones, pero sí cambios.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['Hubo tres empates en el concurso de villancicos: [[{A} con {B}]], [[{C} con {E}]] y [[{F} con {G}]]. El jurado, que tenía sueño, repartió los premios a voleo.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
  ['El cartero iba con prisa y mezcló los paquetes: [[el de {A} llegó a casa de {B}]], [[el de {C} a la de {E}]] y [[el de {F} a la de {G}]].', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
  ['En el baile de máscaras nadie sabía quién era quién. [[{A} bailó con {B}]], [[{C} con {E}]] y [[{F} con {G}]], y a medianoche cada pareja se cambió algo más que la máscara.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
  ['La niebla era tan espesa que [[{A} saludó a {B} creyendo que era su sombra]], y [[{C} le dio la mano a {E} pensando que era un perchero]].', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['El ascensor se paró con cuatro dentro. [[{A} y {B} compartieron un caramelo]]. [[{C} y {E} compartieron el pánico]]. Al salir ya eran como de la familia.', '{A} y {B} pueden cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['Un hechizo mal pronunciado cambió las voces: [[{A} hablaba como {B}]] y [[{C} cantaba como {E}]]. Se deshacía cambiando los regalos.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['En la fila del chocolate, [[{A} se coló delante de {B}]]. Más atrás, [[{C} le guardaba el sitio a {E}]]. El destino tomó nota de todo.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} pueden cambiar sus regalos'],
  ['Aparecieron tres llaves y tres cofres. [[{A} abrió el de {B}]], [[{C} el de {E}]] y [[{F} el de {G}]]. Ninguno quiso cerrar el suyo.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
  ['[[{A} soñó que {B} tenía justo lo que quería]]. [[{C} soñó lo mismo con {E}]]. Los sueños de esa noche, dicen, no se pueden ignorar.', '{A} y {B} pueden cambiar sus regalos', '{C} y {E} pueden cambiar sus regalos'],
  ['El detective reunió a los sospechosos. [[{A} acusó a {B}]], [[{C} acusó a {E}]] y [[{F} acusó a {G}]]. Resultó que había sido el gato, pero ya era tarde.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
  ['Se rifaron las sillas junto a la chimenea. [[{A} le ganó la suya a {B}]] por los pelos y [[{C} se la cedió a {E}]] a cambio de algo mejor.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['En la foto del grupo, [[{A} le puso cuernos a {B}]] y [[{C} le tapó la cara a {E}]]. El fotógrafo exigió una compensación inmediata.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos'],
  ['[[{A}, {B} y {C} hicieron un juramento]] con los meñiques entrelazados: lo que era de uno sería del siguiente. {E} pidió entrar y llegó tarde.', '{A}, {B} y {C} tienen que pasarse los regalos en círculo'],
  ['El viejo trineo tenía sitio para seis, de dos en dos: [[{A} junto a {B}]], [[{C} junto a {E}]] y [[{F} junto a {G}]]. En la primera curva se mezcló todo el equipaje.', '{A} y {B} tienen que cambiar sus regalos', '{C} y {E} tienen que cambiar sus regalos', '{F} y {G} tienen que cambiar sus regalos'],
];
const names = i => [...new Set(EPISODIOS[i].join(' ').match(/\{[A-CE-G]\}/g) || [])].map(x => x[1]);
const conNombre = i => EPISODIOS[i].slice(1).some(o => /^\{A\}(,| y)/.test(o)); // la orden nombra a quienes cambian
const soloPasar = i => EPISODIOS[i].length == 1;
function makeStory(P, total, avoid) {
  const order = mix(EPISODIOS.map((_, i) => i)).sort((a, b) => avoid.includes(a) - avoid.includes(b));
  const fits = order.filter(i => names(i).length <= P.length), few = fits.filter(soloPasar).slice(0, Math.floor(total / 4));
  // Al menos la mitad son cambios entre personas con nombre; en grupos grandes, de cuatro o seis personas a la vez.
  const big = P.length >= 10 ? 4 : 2, pairs = fits.filter(i => conNombre(i) && names(i).length >= big).slice(0, Math.ceil(total / 2));
  const rest = fits.filter(i => !soloPasar(i) && !pairs.includes(i) && names(i).length < 4), idx = [...few, ...pairs, ...rest].slice(0, total);
  let bag = [];
  return mix(idx).map(id => {
    const [t, ...orders] = EPISODIOS[id], who = {}, ops = [];
const next = () => { const free = p => !Object.values(who).includes(p); let j = bag.findLastIndex(free); if (j < 0) { bag = [...mix(P), ...bag]; j = bag.findLastIndex(free); } return bag.splice(j, 1)[0]; };
    // Primero quienes cambian, sin repetir hasta que hayan salido todos; los personajes de fondo, al azar entre los demás.
    const act = names(id).filter(k => orders.some(o => o.includes(`{${k}}`))); act.forEach(k => { who[k] = next(); });
    names(id).filter(k => !act.includes(k)).forEach(k => { who[k] = mix(P.filter(p => !Object.values(who).includes(p)))[0]; });
    const put = s => tidy(s.replace(/\{([A-CE-G])\}/g, (_, k) => label(who[k])));
    const text = t.replace(/\{D\}|\[\[/g, m => {
      if (m == '[[') { ops.push({ t: put(orders.shift()), dir: 0 }); return m; }
      const d = Math.random() < .5 ? 'derecha' : 'izquierda'; ops.push({ t: `Todos tienen que pasar el regalo a la ${d}`, dir: d == 'derecha' ? 1 : -1 }); return `{${d}}`;
    });
    return { id, text: put(text), ops };
  });
}
if (typeof module != 'undefined') module.exports = { EPISODIOS, makeStory, names, conNombre };
