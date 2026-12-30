'use strict';
// Seis cuentos completos. Cada parte es [nivel, texto, ...órdenes]:
//   nivel 1: sale siempre (partida corta, 4 partes); nivel 2: se añade en la normal (8); nivel 3: solo en la larga (12).
//   Al quitar las partes de nivel 2 o 3, el cuento tiene que seguir entendiéndose.
// {P} y {Q}: protagonistas, los mismos de principio a fin. {A}{B}, {C}{E} y {F}{G}: parejas que van cambiando en cada parte.
// {D}: un pase hacia un lado, como «tres pasos a la izquierda»; como mucho uno por cuento, para que no se repitan ni se anulen. Cada otro [[trozo resaltado]] corresponde, por orden, a una de las órdenes que siguen al texto.
const AB = '{A} y {B} tienen que cambiar sus regalos', CE = '{C} y {E} tienen que cambiar sus regalos', FG = '{F} y {G} tienen que cambiar sus regalos';
const ab = '{A} y {B} pueden cambiar sus regalos', ce = '{C} y {E} pueden cambiar sus regalos', TODOS = 'Todos pueden cambiar con quien quieran';
const CENTRO = 'Todos tienen que dejar su bolsa en el centro y coger otra distinta', MITAD = 'Todos pueden cambiar con alguien de la otra mitad de la sala', TRES = 'Todos tienen que hacer grupos de tres o más y pasarse las bolsas en círculo';
const LADO = 'Todos pueden cambiar con la persona que tienen al lado', DIEZ = 'Todos tienen diez segundos y pueden cambiar con quien quieran', EDADES = 'La persona de más edad y la más joven tienen que cambiar sus regalos';
const CUENTOS = [
  { id: 'estrella', title: 'La estrella perdida', parts: [
    [1, 'Esta es la historia de la noche en que desapareció la estrella del árbol. {P} fue la primera persona en darse cuenta: «¡Que nadie salga de aquí!». Con el susto, [[{A} y {B} se agarraron del brazo]] y [[{C} y {E} chocaron en la puerta]].', AB, CE],
    [2, '{P} repartió linternas y mandó registrar la casa. [[Media sala buscó en el piso de arriba y la otra media, en el de abajo]]. Solo apareció un calcetín sin pareja.', MITAD],
    [3, 'En la cocina había migas por el suelo. [[{A} culpó a {B}]], y [[{C}, con la boca llena, señaló a {E}]]. La estrella, desde luego, no estaba en la nevera.', AB, ce],
    [3, 'El rastro de migas acababa {D}, justo delante de una puerta. Detrás solo estaba {Q}, que llevaba un buen rato buscando el baño.'],
    [1, 'Entonces {Q} vio un brillo por la ventana: ¡algo dorado cruzaba el jardín! Salieron corriendo sin mirar, así que [[{A} se puso el abrigo de {B}]], [[{C} el de {E}]] y [[{F} el de {G}]].', AB, CE, FG],
    [2, 'Fuera nevaba tanto que no se veía nada. [[Hicieron grupos de tres para no perderse]] y, aun así, {P} pasó diez minutos hablando con un muñeco de nieve.', TRES],
    [2, 'En la nieve había unas huellas diminutas. [[{A} apostó con {B} a que eran de duende]], y [[{C} apostó con {E} a que eran de gato]]. Las dos apuestas se pagaron allí mismo.', AB, CE],
    [3, 'Las huellas daban la vuelta a un viejo cobertizo. Medio grupo las siguió por un lado y medio por el otro, hasta que [[todos se encontraron de frente]]. {Q} se mareó y tuvo que sentarse en un trineo.', 'Todos pueden cambiar con la persona que tienen enfrente'],
    [1, 'El brillo salía del viejo cobertizo del jardín. {P} abrió la puerta de golpe y apareció un búho enorme, con cara de pocos amigos. Del susto, [[todas las bolsas acabaron en un montón]] y cada cual cogió la que pudo.', CENTRO],
    [2, 'El búho no decía nada, pero miraba fijamente a unas cuantas personas. [[{A} y {B} confesaron que habían jugado con la escalera del árbol]]. [[{C} y {E} confesaron que lo habían visto todo]]. Pero nadie había tocado la estrella.', AB, ce],
    [3, '«Pues alguien tiene que saber dónde está», dijo {P}, y preguntó [[a la persona de más edad y a la más joven]]. Las dos contestaron lo mismo: «¿Habéis mirado en el nido?».', EDADES],
    [1, 'La estrella estaba en el nido del búho, que se la había llevado para dar luz a sus crías. {Q} propuso dejársela para siempre. De vuelta a casa, [[{A} abrazó a {B}]], [[{C} cantó con {E}]] y [[el grupo entero celebró el final de la búsqueda]]. Desde entonces, en lo alto del árbol brilla un búho de papel. Fin.', AB, CE, TODOS],
  ] },
  { id: 'tren', title: 'El tren de medianoche', parts: [
    [1, 'El tren de medianoche salía una sola vez al año, y el grupo lo cogió por los pelos. {P} llevaba los billetes y los repartió sin mirar: [[a {A} le tocó el asiento de {B}]] y [[a {C} el de {E}]]. Sonó un silbido y el tren echó a andar.', AB, CE],
    [2, '{Q} se puso una gorra de revisor tres tallas más grande y empezó a mandar: «[[Los asientos pares, con los impares]]». Nadie se atrevió a discutir con la gorra.', 'Los números pares pueden cambiar con los impares'],
    [3, 'En la primera curva, el vagón se inclinó tanto que [[cada cual acabó encima de quien tenía al lado]]. {P} salió de aquello con un sombrero ajeno y dos mandarinas.', LADO],
    [2, 'A la hora de cenar solo quedaban tres mesas en el vagón restaurante. [[{A} compartió la sopa con {B}]], [[{C} compartió el pan con {E}]] y [[{F} compartió un silencio muy largo con {G}]].', AB, CE, FG],
    [1, 'De repente, el tren frenó en seco en mitad del bosque: había un reno dormido en la vía. {P} bajó a negociar. Para apartarse, el reno pidió [[una nana cantada por {A} y {B}]] y [[que {C} y {E} le rascaran las orejas]].', AB, CE],
    [3, 'Mientras el reno se lo pensaba, en el vagón de cola [[{A} y {B} jugaban a las cartas]] y [[{C} y {E} hacían trampas]]. {Q} fingió no verlo, porque iba ganando.', ab, CE],
    [3, 'Entonces se fue la luz en todo el tren. [[Durante diez segundos nadie supo qué bolsa era la suya]] y, cuando volvió, nadie quiso preguntar.', DIEZ],
    [1, 'Por fin el reno se apartó, pero la locomotora se había quedado sin carbón. {Q} tuvo una idea: llevar leña del bosque hasta la caldera de mano en mano, siempre {D}. Con las prisas, también viajaron las bolsas.'],
    [2, 'Ya en marcha, el tren cruzó un puente altísimo. [[{A} le tapó los ojos a {B}]] y [[{C} se escondió detrás de {E}]]. {P} contó los segundos en voz alta y se saltó el siete.', AB, ce],
    [2, 'Al otro lado del puente, la nieve se llenó de luces. [[Cada cual se asomó a la ventana con quien tenía al lado]] y, por un momento, nadie dijo nada.', LADO],
    [3, 'En el último asiento, {P} encontró una carta sin abrir. Decía: «[[Que pida un deseo quien haya nacido en invierno]]». Se oyeron unos cuantos susurros por todo el vagón.', 'Los nacidos en invierno pueden cambiar con dos personas'],
    [1, 'Con la primera luz del día, el tren llegó a la última estación, que era la misma de la que había salido. «Lo bueno era el viaje», dijo {Q}. En el andén, [[{A} se despidió de {B}]], [[{C} de {E}]] y [[{F} de {G}]], como si no fueran a verse al día siguiente. Fin.', AB, CE, FG],
  ] },
  { id: 'chocolate', title: 'El mejor chocolate del mundo', parts: [
    [1, 'En el desván apareció la receta secreta del mejor chocolate del mundo, partida en trozos. {P} decidió prepararlo esa misma noche. [[{A} y {B} juntaron los dos primeros trozos]], y [[{C} y {E}, los dos siguientes]]. Faltaba uno, pero nadie le dio importancia.', AB, CE],
    [2, 'Primer paso: lavarse las manos. [[{A} le quitó el jabón a {B}]], [[{C} salpicó a {E}]], y {Q} anunció que así no se podía trabajar.', AB, CE],
    [2, 'Segundo paso: remover con ganas. {P} removió con tanta fuerza que la cuchara salió volando y todas las bolsas se movieron {D}.'],
    [3, 'Faltaba canela. [[{A} fue a pedírsela a la vecina con {B}]], y volvieron una hora después con la canela, un bizcocho y todas las noticias del barrio.', AB],
    [1, 'Con la olla ya al fuego, {Q} leyó la línea más extraña de la receta: «Añadir una pizca de amistad». Así que [[{A} perdonó a {B} por lo del verano]], [[{C} le devolvió a {E} un libro de hace años]] y [[{F} le confesó a {G} que su tortilla estaba sosa]]. La olla empezó a brillar.', AB, CE, FG],
    [3, 'El olor llegó hasta la calle y medio barrio llamó a la puerta. {Q} se puso a organizar la cola: «[[¡De tres en tres, por favor!]]».', TRES],
    [3, 'En la cola se coló un inspector de cocinas. [[Apuntó en una servilleta a quienes llevaban algo rojo]], porque decía que el rojo da hambre, y se sentó a esperar.', 'Los que llevan algo rojo pueden cambiar con quien quieran'],
    [2, 'La receta avisaba: «No dejar la olla sola». Por supuesto, la dejaron sola. [[{A} creía que vigilaba {B}]], y [[{C} creía que vigilaba {E}]]. Se oyó un «blop» muy sospechoso.', AB, ce],
    [1, '¡El chocolate se desbordó! Bajó por el pasillo como un río y arrastró todo lo que encontró. {P} gritó: «¡Salvad las bolsas!», y [[cada cual agarró la primera que pasó flotando]].', CENTRO],
    [2, 'Hubo que subirse a las sillas hasta que bajó la marea. [[{A} le hizo sitio a {B}]] y [[{C} sujetó a {E}]]. {Q} probó el río con un dedo: estaba buenísimo.', AB, CE],
    [3, 'En la olla aún quedaba un poco, y solo faltaba el toque final. Lo dieron [[la persona de más edad y la más joven]]: una pizca de sal cada una, a la vez, como si lo hubieran ensayado.', EDADES],
    [1, 'Del desastre se salvó justo una taza por persona. En el fondo de la suya, {P} encontró el trozo de receta que faltaba: «El secreto es hacerlo en compañía». [[{A} brindó con {B}]], [[{C} brindó con {E}]] y [[todo el mundo quiso repetir, aunque ya no quedaba]]. Fin.', AB, CE, TODOS],
  ] },
  { id: 'hotel', title: 'El fantasma del hotel', parts: [
    [1, 'La niebla cortó la carretera, y el grupo tuvo que pasar la noche en un viejo hotel con más gatos que habitaciones. {P} repartió las llaves a ojo: [[{A} se quedó con la de {B}]] y [[{C} con la de {E}]].', AB, CE],
    [3, 'El ascensor era tan antiguo que solo subía si [[la gente se colocaba cara a cara]], para repartir el peso. {Q} pidió bajarse, pero ya era tarde.', 'Todos pueden cambiar con la persona que tienen enfrente'],
    [2, 'En el comedor había un retrato que movía los ojos. [[Miraba sin parar a quienes llevaban gafas]]. {P} se puso unas de sol, para despistar.', 'Los que llevan gafas pueden cambiar con dos personas'],
    [2, 'A las once se oyeron pasos en el techo. [[{A} se escondió detrás de {B}]], [[{C} detrás de {E}]] y [[{F} detrás de {G}]]. Visto desde fuera, parecía una conga.', AB, CE, FG],
    [1, 'A medianoche se apagaron las velas y apareció el fantasma del hotel. Llevaba cien años sin recibir un regalo y estaba de muy mal humor. De un soplido, [[mandó todas las bolsas al centro del salón]]. {Q} le dijo que esas no eran maneras.', CENTRO],
    [3, 'El fantasma, que se llamaba Eusebio, pidió perdón y propuso [[una partida de piedra, papel o tijera]] para hacer las paces. Él siempre perdía, porque se le transparentaba la mano.', 'Todos pueden jugar a piedra, papel o tijera con alguien: quien gana elige bolsa'],
    [2, 'Para alegrar al fantasma improvisaron una obra de teatro. [[{A} hizo de {B}]] y [[{C} hizo de {E}]], con tanta gracia que el público pidió que se quedaran así.', AB, CE],
    [3, 'Después hubo baile. [[{A} sacó a bailar a {B}]] y [[{C} sacó a bailar a {E}]]. El fantasma bailó con una escoba que, según él, era su prima.', ab, CE],
    [1, 'Ya más tranquilo, el fantasma contó su pena: hacía un siglo que alguien le había dejado un regalo en el hotel, y nunca lo había encontrado. {P} organizó la búsqueda por parejas: [[{A} con {B}]], [[{C} con {E}]] y [[{F} con {G}]]. No quedó un cajón sin abrir.', AB, CE, FG],
    [2, 'La mejor pista la dio un gato: maulló muy serio y caminó {D}. Todo el grupo lo siguió en fila hasta la entrada.'],
    [3, 'Detrás del mostrador había una puerta diminuta. La abrieron entre [[la persona más alta y la más baja]]: una llegaba al cerrojo y la otra cabía por el hueco. Dentro solo había más gatos.', 'La persona más alta y la más baja tienen que cambiar sus regalos'],
    [1, 'El regalo estaba debajo del felpudo de la entrada. Era una nota: «Para que nunca pases otra Navidad a solas». Lloró el fantasma, lloró {Q} y lloraron hasta los gatos. Al amanecer se fue la niebla. [[{A} le dio las gracias a {B}]], [[{C} a {E}]], y el grupo prometió volver cada año. Fin.', AB, CE],
  ] },
  { id: 'luna', title: 'Un cohete en el garaje', parts: [
    [1, 'Alguien había construido un cohete en el garaje, y esa noche el grupo decidió probarlo. {P} se sentó a los mandos. Con las prisas, [[{A} se puso el casco de {B}]] y [[{C} las botas de {E}]]. Tres, dos, uno…', AB, CE],
    [2, 'El despegue aplastó a todo el mundo contra el asiento y lanzó cada bolsa {D}. {Q} preguntó si alguien había cerrado el gas de casa.'],
    [2, 'Sin gravedad, todo flotaba. [[{A} perseguía un bocadillo y atrapó a {B}]], [[{C} nadaba hacia {E}]] y [[{F} daba volteretas con {G}]].', AB, CE, FG],
    [3, 'Un meteorito pasó rozando. {P} dio un volantazo tan brusco que [[media nave acabó en el sitio de la otra media]], y pidió disculpas por el altavoz.', MITAD],
    [1, 'El cohete se posó en la Luna con un golpe suave. Fuera esperaba un comité de selenitas, muy formales, que saludaban [[cambiando algo con quien tenían enfrente]]. {Q} hizo una reverencia y se le cayó el casco.', 'Todos pueden cambiar con la persona que tienen enfrente'],
    [3, 'Los selenitas querían aprender costumbres de la Tierra. [[{A} y {B} les enseñaron a dar dos besos]], y [[{C} y {E}, a hacer cola]]. Lo de la cola no lo entendieron.', AB, ce],
    [2, 'Luego hubo un partido de fútbol lunar. [[{A} le metió a {B} un gol]] que todavía no ha bajado, y [[{C} regateó a {E}]] a cámara lenta.', AB, CE],
    [3, 'En el descanso sirvieron queso de Luna. [[Hubo quien lo pidió dulce, con miel, y quien lo pidió salado, con aceitunas]]. {P} repitió de los dos.', 'Los que prefieren dulce pueden cambiar con los que prefieren salado'],
    [1, 'A la hora de volver, el cohete no arrancaba: el peso estaba mal repartido. {P} hizo cuentas en un guante y mandó [[que {A} y {B} cambiaran de sitio]], [[que {C} y {E} hicieran lo mismo]] y [[que {F} y {G} dejaran de reírse y cambiaran también]].', AB, CE, FG],
    [2, 'Los selenitas ayudaron a empujar y cantaron la cuenta atrás. [[En esos diez segundos, todo el mundo se movió como pudo]]. El motor tosió, se lo pensó y arrancó.', DIEZ],
    [3, 'De camino a casa, la Tierra parecía una bola de Navidad. [[La persona que venía de más lejos]] señaló su calle con el dedo y, más o menos, acertó.', 'La persona que viene de más lejos puede cambiar con dos personas'],
    [1, 'El cohete cayó en el garaje de siempre, justo a tiempo para el postre. Nadie se creyó la historia, pero {Q} tenía los bolsillos llenos de polvo de Luna. [[{A} le guiñó un ojo a {B}]], [[{C} le guiñó otro a {E}]], y el secreto se quedó en el grupo. Fin.', AB, CE],
  ] },
  { id: 'mago', title: 'El mago olvidadizo', parts: [
    [1, 'Al pueblo llegó un mago famoso por olvidarse de todo. Pidió ayudante, y {P} levantó la mano sin pensarlo. El primer truco salió regular: [[{A} desapareció y en su lugar salió {B}]], y [[{C} apareció en la silla de {E}]].', AB, CE],
    [2, 'El mago quiso arreglarlo, pero en vez de «abracadabra» dijo «ensaladilla», y todas las bolsas saltaron {D}. {Q} aplaudió por educación.'],
    [3, 'Sacó un conejo de la chistera. Luego, otro. Luego, catorce. [[{A} y {B} atraparon uno]], [[{C} y {E} atraparon otro]], y los demás se quedaron a vivir en el sofá.', AB, CE],
    [2, 'Después probó a leer la mente. Dijo [[que {A} quería la bolsa de {B}]] y [[que {C} quería la de {E}]]. Hubo un silencio incómodo, porque había acertado.', AB, CE],
    [1, 'Entonces pasó lo peor: el mago no recordaba cómo se deshacían los trucos, y había perdido su libro de magia. «Lo encontraremos», dijo {Q}. [[Medio grupo buscó en la plaza y el otro medio, en el molino]].', MITAD],
    [2, 'En la plaza, la estatua tenía una nota pegada en la nariz: «[[Que los impares ayuden a los pares]]». {P} la guardó por si era una pista. No lo era.', 'Los números impares pueden cambiar con los pares'],
    [3, 'En el molino, [[{A} y {B} encontraron un libro de cocina]], y [[{C} y {E}, uno de contabilidad]]. Leyeron en voz alta los dos, por si acaso. No pasó nada, pero les entró hambre.', AB, ce],
    [3, 'En la panadería dijeron que el mago había pasado al amanecer con algo bajo el brazo. [[Quienes habían madrugado]] lo recordaban bien. Los demás solo recordaban el olor a pan.', 'Los que han madrugado hoy pueden cambiar con quien quieran'],
    [1, '{P} tuvo una corazonada y miró dentro de la chistera. ¡Allí estaba el libro, debajo de un conejo! El mago leyó el contrahechizo de un tirón: [[{A} y {B} volvieron a su sitio]], [[{C} y {E} recuperaron su sombrero]] y [[{F} y {G} cambiaron de opinión]].', AB, CE, FG],
    [2, 'Quedó un pequeño efecto secundario: [[nadie podía soltarse de quien tenía al lado]]. Se arregló con un poco de aceite y mucha paciencia.', LADO],
    [3, 'Para dar las gracias, el mago concedió un deseo. Como no recordaba a quién se lo había prometido, [[se lo dio a {A}]] y, por si acaso, [[también a {B}]].', '{A} puede cambiar con quien quiera', '{B} puede cambiar con quien quiera'],
    [1, 'El mago hizo la maleta, se la dejó olvidada y volvió a por ella tres veces. A la cuarta, desapareció en una nube de purpurina. [[{A} y {B} aún la llevan en el pelo]], [[{C} y {E} también]], y {Q} se quedó con un conejo de recuerdo. Fin.', AB, CE],
  ] },
];
// Monta un cuento entero para el grupo. avoid: cuentos de años anteriores, del más reciente al más antiguo.
function makeStory(P, total, avoid) {
  const fresh = CUENTOS.filter(c => !avoid.includes(c.id)), last = id => avoid.indexOf(id);
  const story = fresh.length ? choose(fresh) : [...CUENTOS].sort((a, b) => last(b.id) - last(a.id))[0];
  const level = total <= 4 ? 1 : total <= 8 ? 2 : 3, [lead, second] = mix(P); let bag = mix(P.filter(p => p != lead && p != second)), before = [];
  const parts = story.parts.filter(x => x[0] <= level).map(([, t, ...orders]) => {
    const who = { P: lead, Q: second }, here = ['P', 'Q'].filter(k => t.includes(`{${k}}`)).map(k => who[k]), ops = [], cast = [], now = [];
    for (const k of 'ABCEFG') if (t.includes(`{${k}}`)) {
      const mate = { B: 'A', E: 'C', G: 'F' }[k], bad = p => mate && who[mate] == p, key = p => [who[mate].n, p.n].sort().join(), again = p => mate && [...before, ...now].includes(key(p));
      // Gente nueva mientras la haya. En grupos muy pequeños se repite, pero nunca alguien consigo y, si se puede, sin deshacer el cambio anterior.
      const tests = [p => !cast.includes(p) && !here.includes(p) && !again(p), p => !bad(p) && !here.includes(p) && !again(p), p => !bad(p) && !again(p), p => !bad(p)];
      for (const ok of tests) { let j = bag.findIndex(ok); if (j < 0) { bag.push(...mix(P.filter(p => !bag.includes(p)))); j = bag.findIndex(ok); } if (j >= 0) { who[k] = bag.splice(j, 1)[0]; cast.push(who[k]); if (mate) now.push(key(who[k])); break; } }
    }
    const put = s => tidy(s.replace(/\{([A-CE-GPQ])\}/g, (_, k) => label(who[k])));
    const text = t.replace(/\{D\}|\[\[/g, m => {
      if (m == '[[') { ops.push({ t: put(orders.shift()), dir: 0 }); return m; }
      const a = pase(P.length); ops.push({ t: `Todos tienen que pasar el regalo ${a}`, dir: /derecha/.test(a) ? 1 : -1 }); return `[[${a.replace('sitio', 'paso')}]]`;
    });
    before = now; return { text: put(text), ops };
  });
  return { id: story.id, title: story.title, parts };
}
if (typeof module != 'undefined') module.exports = { CUENTOS, makeStory };
