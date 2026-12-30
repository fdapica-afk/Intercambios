'use strict';
{
const $ = document.getElementById('app'), KEY = 'intercambios-v2';
const COL = ['#d92b3a', '#2f6fde', '#0e7a5b', '#b8428c', '#d0620f', '#6a4bc4', '#127f94', '#8a5a22'];
const NAMES = { frases: 'Frases', ruleta: 'Ruleta', cuento: 'El cuento', bingo: 'Bingo', dados: 'Dados', duelos: 'Duelos', cartas: 'Cartas' }, MIN = 3, MAX = 40;
// Movimientos de cada juego: [corta, normal, larga] según el número de personas.
const MOVES = { frases: () => [5, 10, 15], ruleta: n => [Math.min(10, n), n, Math.max(n, Math.min(2 * n, 45))], cuento: () => [4, 8, 12], bingo: () => [10, 20, 30], dados: () => [6, 12, 18], duelos: n => [Math.min(6, n), Math.max(6, Math.ceil(n / 2)), Math.max(12, Math.min(n, 30))], cartas: () => [4, 8, 12] };
const on = () => S.P.filter(p => !p.off); // quienes juegan esta vez
const LENS = ['corta', 'normal', 'larga'], moves = g => MOVES[g](on().length)[LENS.indexOf(S.len)];
const blank = n => ({ n, name: '', by: 0 });
let S = { v: 'inicio', P: Array.from({ length: 20 }, (_, i) => blank(i + 1)), len: 'normal', hist: [], g: null };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && o.P) S = { ...S, ...o }; } catch { }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { } };
const esc = s => String(s).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
let err = '', undo = [];

let uid = 0;
const gift = (x, y, s, c, l) => { const k = 'c' + uid++; return `<g transform="translate(${x} ${y}) scale(${s})"><clipPath id="${k}"><rect x="6" y="38" width="88" height="62" rx="4"/></clipPath><rect x="6" y="38" width="88" height="62" rx="4" fill="${c}"/><g clip-path="url(#${k})"><path d="M66 30H100V104H66z" fill="#000" opacity=".14"/><path d="M42 30h16v74H42z" fill="${l}"/><path d="M0 38h100v7H0z" fill="#000" opacity=".2"/></g><rect y="22" width="100" height="19" rx="4" fill="${c}"/><path d="M42 22h16v19H42z" fill="${l}"/><path d="M50 22C34-8 8 0 18 14c5 7 20 8 32 8C66-8 92 0 82 14c-5 7-20 8-32 8" fill="${l}"/><path d="M50 22C40 6 24 4 25 11c1 6 14 10 25 11C60 6 76 4 75 11c-1 6-14 10-25 11" fill="#000" opacity=".2"/></g>`; };
const svg = (w, h, i, a = '') => `<svg viewBox="0 0 ${w} ${h}" aria-hidden="true" font-family="Gabarito,sans-serif" ${a}>${i}</svg>`;
const spinOf = id => SPINS.find(x => x[0] == id);
// Ángulo final para que el gajo k quede bajo la flecha.
const angle = t => 1800 - (t.k * 45 + 22.5) + t.dev;
function wheel(ids, rot) {
  const c = ['#d92b3a', '#ffc531', '#0e5a45', '#ffd0d8', '#8f1424', '#fff', '#b8428c', '#ffc531'], q = d => [170 + 156 * Math.sin(d * Math.PI / 180), 176 - 156 * Math.cos(d * Math.PI / 180)];
  return svg(340, 344, `<circle cx="170" cy="180" r="164" fill="#1b48a0"/><circle cx="170" cy="176" r="164" fill="#2b0b12"/><g id="rueda" style="transform:rotate(${rot}deg)">${ids.map((id, i) => { const [x, y] = q(i * 45), [u, v] = q(i * 45 + 45); return `<path d="M170 176L${x} ${y}A156 156 0 0 1 ${u} ${v}z" fill="${c[i]}"/><text transform="rotate(${i * 45 + 22.5} 170 176) translate(170 56) rotate(90)" y="7" font-size="20" font-weight="800" fill="${'#ffc531#ffd0d8#fff'.includes(c[i]) ? '#2b0b12' : '#fff'}">${spinOf(id)[1]}</text>`; }).join('')}</g><circle cx="170" cy="176" r="27" fill="#fff"/><circle cx="170" cy="176" r="12" fill="#d92b3a"/><path d="M150 0H190L170 40z" fill="#fff" stroke="#2b0b12" stroke-width="4" stroke-linejoin="round"/>`);
}
const av = n => `<div class="n" style="background:${COL[(n - 1) % COL.length]}">${n}</div>`;
const arrow = d => `<svg width="46" height="28" viewBox="0 0 70 42" aria-hidden="true"><path d="${d == 1 ? 'M8 21h52M44 6l16 15-16 15' : d == -1 ? 'M62 21H10M26 6L10 21l16 15' : 'M8 13h50M46 2l14 11-14 11M62 31H12M24 20L10 31l14 11'}" stroke="#d92b3a" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const top = (l, r, back) => `<div class="top">${back ? `<button data-a="${back}">‹ ${l}</button>` : `<span>${l}</span>`}<span>${r}</span></div>`;
const btn = (a, t, c = '', x = '') => `<button class="b ${c}" data-a="${a}" ${x}>${t}</button>`;
const rows = () => { let k = 0; return S.P.map((p, i) => `<div class="row${p.off ? ' off' : ''}">${p.off ? '<div class="n" style="background:#8b636b">–</div>' : av(++k)}<input class="nm" id="n${i}" data-f="name" data-i="${i}" maxlength="18" autocomplete="off" placeholder="Nombre" aria-label="Nombre" value="${esc(p.name)}"><input class="age" id="e${i}" data-f="age" data-i="${i}" inputmode="numeric" maxlength="3" autocomplete="off" placeholder="Edad" aria-label="Edad" value="${ageOf(p.by) || ''}"><button class="sw" id="s${i}" data-a="juega" data-x="${i}" role="switch" aria-checked="${!p.off}" aria-label="${esc(p.name) || 'Esta persona'} juega"></button></div>`).join(''); };
const people = () => on().map((p, i) => ({ n: i + 1, name: p.name.trim(), age: ageOf(p.by) }));
// Lista guardada: solo personas con nombre.
const listed = () => S.P.filter(p => p.name.trim()).map(p => ({ name: p.name.trim(), by: p.by }));
const same = (a, b) => { const k = L => L.map(p => p.name + '|' + p.by).sort().join('\n'); return k(a) == k(b); };
const ppl = n => `${n} ${n == 1 ? 'persona' : 'personas'}`;
// Listas guardadas con nombre: [{ name, at, P }]. cur: nombre de la que se está usando.
const find = n => S.lists.find(l => l.name.toLowerCase() == n.trim().toLowerCase()), kept = L => S.lists.some(l => same(L, l.P));
const state = () => {
  const L = listed(), off = S.P.length - on().length, c = S.cur && find(S.cur);
  return [c ? (same(L, c.P) ? `Lista «${c.name}» guardada: ${ppl(c.P.length)}.` : `Hay cambios sin guardar en «${c.name}».`) : L.length ? 'Esta lista aún no está guardada.' : S.lists.length ? `Tienes ${S.lists.length} ${S.lists.length == 1 ? 'lista guardada' : 'listas guardadas'}.` : 'Aún no hay listas guardadas.', off ? `Esta vez no ${off == 1 ? 'juega 1' : `juegan ${off}`}.` : ''].join(' ');
};
const refresh = () => { save(); document.querySelector('.rows').innerHTML = rows(); document.getElementById('num').value = on().length; document.getElementById('state').textContent = state(); };
const page = (cls, body) => `<div class="s ${cls}">${body}</div>`;
const back = () => undo.length ? ['Atrás', 'atras'] : ['Salir', 'inicio'];
const gtop = r => { const [l, a] = back(); return top(l, r, a); };

const cardBack = () => svg(220, 300, `<rect x="8" y="12" width="204" height="284" rx="20" fill="#5c1544"/><rect x="8" y="6" width="204" height="284" rx="20" fill="#fff"/><rect x="20" y="18" width="180" height="260" rx="12" fill="#d92b3a"/>${gift(50, 84, 1.2, '#ffc531', '#8f1424')}`);
const card = id => { const [t, d, w] = CARTAS[id]; return `<div class="card"><small>${w}</small><b>${t}</b><p>${d}</p>${svg(100, 100, gift(4, 4, .9, '#ffc531', '#d92b3a'), 'width="92" height="92"')}</div>`; };
const fan = k => { const m = Math.min(k, 5); return svg(350, 160, Array.from({ length: m }, (_, i) => `<g transform="rotate(${(i - (m - 1) / 2) * 9} 175 460)"><rect x="133" y="16" width="84" height="122" rx="10" fill="#fff" stroke="#8d2a6b" stroke-width="3"/><rect x="141" y="24" width="68" height="106" rx="6" fill="#d92b3a"/>${gift(153, 52, .44, '#ffc531', '#8f1424')}</g>`).join('')); };
const quien = (t, d, a) => { const g = S.g; return page('plum', `${top('Volver', '', 'volver')}<div class="t"><h2>${t}</h2><p>${d}</p></div><div class="p list"><div class="pick">${g.P.filter(p => !g.played.includes(p.n)).map(p => `<button data-a="${a}" data-x="${p.n}">${esc(p.name || `Número ${p.n}`)}</button>`).join('')}</div></div>`); };
const PIPS = [[4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
const die = (k, w = 200) => svg(200, 206, `<rect x="6" y="12" width="188" height="188" rx="34" fill="#a3182a"/><rect x="6" y="4" width="188" height="188" rx="34" fill="#d92b3a"/>${PIPS[k].map(i => `<circle cx="${50 + (i % 3) * 50}" cy="${48 + Math.floor(i / 3) * 50}" r="17" fill="#fff"/>`).join('')}`, `width="${w}" height="${w}"`);
const dice = done => { const g = S.g, k = done ? g.rolls[g.i - 1] : g.i > 1 ? g.rolls[g.i - 2] : 5; return page('dark', `${gtop(`Tirada ${g.i} de ${g.total}`)}<div class="t"><div id="dado">${die(k, 150)}</div>${done ? `<h1>${g.faces[k]}</h1>` : '<h2>Tira el dado</h2>'}</div><div class="p"><ol class="faces">${g.faces.map((f, i) => `<li class="${done && i == k ? 'on' : ''}">${die(i, 30)}<span>${f}</span></li>`).join('')}</ol></div><div class="a">${done ? btn('hecho', g.i < g.total ? 'Siguiente tirada' : 'Terminar') : btn('tirar', 'Tirar el dado')}</div>`); };

const tidyList = L => { const t = L.length > 1 ? `${L.slice(0, -1).join(', ')} y ${L.at(-1)}` : L[0]; return t[0].toUpperCase() + t.slice(1); };
const V = {
  inicio: () => page('red home', `${top('Intercambios', `<button class="modo" data-a="modo">${S.dark ? 'Modo claro' : 'Modo oscuro'}</button>`)}<div class="t"><h1>Que nadie sepa qué se lleva a casa</h1><p>Un regalo por persona, reglas al azar y un juego distinto cada año.</p></div><div class="p">${svg(390, 206, gift(-28, 52, 1.55, '#0e5a45', '#ffc531') + gift(255, 32, 1.75, '#ffd0d8', '#8f1424') + gift(118, 72, 1.35, '#ffc531', '#8f1424') + gift(196, 129, .78, '#2f6fde', '#fff') + gift(88, 145, .62, '#fff', '#d92b3a'))}</div><div class="a">${S.g ? btn('seguir', 'Seguir la partida') + btn('nueva', 'Nueva partida', 'o') : btn('nueva', 'Nueva partida')}${S.hist.length ? btn('hist', 'Partidas anteriores', 'o') : ''}</div>`),
  gente: () => page('w', `${top('Inicio', 'Paso 1 de 2', 'inicio')}<div class="t"><h2>¿Quién juega?</h2><p class="note">Los nombres y las edades son opcionales. Apaga el interruptor de quien no juegue esta vez.</p></div><div class="p list"><div class="count"><label for="num">Número de personas</label><button data-a="menos" aria-label="Quitar una persona">−</button><input id="num" data-f="num" inputmode="numeric" maxlength="2" autocomplete="off" aria-label="Número de personas" value="${on().length}"><button data-a="mas" aria-label="Añadir una persona">+</button></div><div class="two">${btn('guardar', 'Guardar lista', 'o')}${btn('listas', 'Mis listas', 'o')}</div><p class="note" id="state" role="status">${state()}</p><div class="two mini">${btn('copiar', 'Copiar lista', 'o')}${btn('lista', 'Pegar lista', 'o')}${btn('sortear', 'Sortear', 'o')}${btn('vaciar', 'Borrar todos', 'o')}</div><div class="rows">${rows()}</div></div><div class="a">${err ? `<p class="err" role="alert">${err}</p>` : ''}<div class="seg">${LENS.map(k => `<button data-a="len" data-x="${k}" class="${S.len == k ? 'on' : ''}" aria-pressed="${S.len == k}">${k[0].toUpperCase() + k.slice(1)}</button>`).join('')}</div>${btn('juegos', 'Elegir juego')}</div>`),
  guarda: () => { const L = listed(); return page('w', `${top('Atrás', '', 'gente')}<div class="t"><h2>Guardar lista</h2><p class="note">Ponle un nombre para reconocerla, como «Familia» o «Trabajo». Se guarda en la app, en este dispositivo: ${ppl(L.length)}.</p></div><div class="p list"><input id="lname" class="lname" maxlength="30" autocomplete="off" placeholder="Nombre de la lista" aria-label="Nombre de la lista" value="${esc(S.cur || '')}">${S.lists.length ? `<p class="note">Si eliges un nombre que ya existe, esa lista se sustituye:</p><div class="tags">${S.lists.map((l, i) => `<button data-a="ponnombre" data-x="${i}">${esc(l.name)}</button>`).join('')}</div>` : ''}<p class="err" id="lerr" role="alert"></p></div><div class="a">${btn('guardarya', 'Guardar')}</div>`); },
  listas: () => page('w', `${top('Atrás', '', 'gente')}<div class="t"><h2>Mis listas</h2><p class="note">Al usar una lista vuelven a jugar todas sus personas.</p></div><div class="p list">${S.lists.length ? S.lists.map((l, i) => `<div class="saved"><b>${esc(l.name)}</b><p class="note">${ppl(l.P.length)}: ${esc(l.P.slice(0, 4).map(p => p.name).join(', '))}${l.P.length > 4 ? '…' : ''}</p><p class="note">Guardada el ${new Date(l.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}</p><div class="two three">${btn('usar1', 'Usar', '', `data-x="${i}" aria-label="Usar ${esc(l.name)}"`)}${btn('copia1', 'Copiar', 'o', `data-x="${i}" aria-label="Copiar ${esc(l.name)}"`)}${btn('borra1', 'Borrar', 'o', `data-x="${i}" aria-label="Borrar ${esc(l.name)}"`)}</div><p class="note" id="c${i}" role="status"></p></div>`).join('') : '<p>Aún no hay ninguna. Escribe los nombres y pulsa «Guardar lista».</p>'}</div>`),
  lista: () => page('w', `${top('Atrás', '', 'gente')}<div class="t"><h2>Todos de una vez</h2><p class="note">Una persona por línea, con la edad o el año de nacimiento detrás si queréis: «Ana, 34» o «Ana, 1992». Aquí puedes pegar una lista copiada.</p></div><div class="p list"><textarea id="lista" class="big" aria-label="Lista de personas" placeholder="Ana, 34&#10;Luis, 41">${esc(S.P.filter(p => p.name).map(p => p.name + (p.by ? `, ${ageOf(p.by)}` : '')).join('\n'))}</textarea>${err ? `<p class="err" role="alert">${err}</p>` : ''}</div><div class="a">${btn('guardalista', 'Usar esta lista')}</div>`),
  juegos: () => page('w', `${top('Atrás', 'Paso 2 de 2', 'gente')}<div class="t"><h2>¿A qué jugamos?</h2><p class="note">Fijaos bien en vuestra bolsa. En todos los juegos, si al final seguís con la misma, podréis cambiarla.</p></div><div class="p list"><div class="games">${[['frases', 'La frase dice quién cambia', 'frases', 'var(--frase)', 'var(--frase-t)', '#ffc531', '#8f1424'], ['ruleta', 'Gira y haz lo que salga', 'turnos', '#2f6fde', '#fff', '#ffc531', '#d92b3a'], ['cuento', 'La historia mueve las bolsas', 'partes', '#ffc531', '#2b0b12', '#d92b3a', '#fff'], ['bingo', 'Si sale tu número, cambias', 'bolas', '#0e5a45', '#fff', '#ffd0d8', '#d92b3a'], ['dados', 'Cada cara es una orden', 'tiradas', '#2b0b12', '#fff', '#d92b3a', '#fff'], ['duelos', 'Quien gana el reto decide', 'duelos', '#ffd0d8', '#2b0b12', '#0e5a45', '#ffc531'], ['cartas', 'Una carta secreta por persona', 'rondas', '#8d2a6b', '#fff', '#ffc531', '#2f6fde']].map(([k, d, u, bg, cc, e, l]) => `<button data-a="jugar" data-x="${k}" style="background:${bg};color:${cc}"><b>${NAMES[k]}</b>${d}<i>${moves(k)} ${u}</i>${svg(100, 100, gift(4, 4, .9, e, l), 'width="76" height="76"')}</button>`).join('')}<button data-a="azar" style="background:#fbe6ea;color:#2b0b12"><b>Al azar</b>Que decida la app${svg(100, 100, gift(4, 4, .9, '#fff', '#d92b3a') + '<circle cx="50" cy="62" r="19" fill="#2b0b12"/><text x="50" y="72" text-anchor="middle" font-size="28" font-weight="800" fill="#fff">?</text>', 'width="76" height="76"')}</button></div></div>`),
  regla: () => { const g = S.g; return page('frase', `${gtop(`Frase ${g.i} de ${g.total}`)}<div class="t" style="margin:auto 0"><h1>${esc(g.op.t)}</h1></div><div class="p" style="flex:none">${svg(350, 150, gift(10, 10, 1.35, '#ffc531', '#8f1424') + '<path d="M160 60h46M194 46l16 14-16 14M206 104h-46M174 90l-16 14 16 14" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + gift(224, 30, 1.15, '#ffd0d8', '#8f1424'))}</div><div class="a">${btn('hecho', g.i < g.total ? 'Siguiente frase' : 'Terminar')}<div class="two">${btn('otra', 'Cambiar frase', 'o')}${btn('nums', 'Ver números', 'o')}</div></div>`); },
  nums: () => page('w', `${top('Volver al juego', '', 'seguir')}<div class="t"><h2>Números</h2></div><div class="p list"><div class="rows">${S.g.P.map(p => `<div class="row">${av(p.n)}<b>${esc(p.name) || '<span style="font-weight:500">Sin nombre</span>'}</b><span>${p.age ? p.age + ' años' : ''}</span></div>`).join('')}</div></div>`),
  gira: () => { const g = S.g, t = g.turns[g.i - 1]; return page('blue', `${gtop(`Turno ${g.i} de ${g.total}`)}<div class="t"><p class="pre">Le toca a…</p><h1>${esc(g.P[t.n - 1].name || `El número ${t.n}`)}</h1></div><div class="p">${wheel(g.wheel, g.i > 1 ? angle(g.turns[g.i - 2]) - 1800 : 0)}</div><div class="a">${btn('girar', 'Girar la ruleta')}</div>`); },
  sale: () => { const g = S.g, t = g.turns[g.i - 1]; return page('blue', `${gtop(`Turno ${g.i} de ${g.total}`)}<div class="t"><p class="pre">${esc(g.P[t.n - 1].name || `Número ${t.n}`)}</p><h1>${spinOf(g.wheel[t.k])[2]}</h1></div><div class="p">${wheel(g.wheel, angle(t) - 1800)}</div><div class="a">${btn('hecho', g.i < g.total ? 'Siguiente turno' : 'Terminar')}</div>`); },
  cuento: () => { const g = S.g, e = g.story.parts[g.i - 1]; return page('sun', `${gtop(`Parte ${g.i} de ${g.total}`)}<div class="t"><p class="pre">${esc(g.story.title)}</p><p class="story${e.text.length > 250 ? ' mucho' : ''}">${esc(e.text).replace(/\[\[/g, '<mark>').replace(/\]\]/g, '</mark>')}</p></div><div class="p" style="justify-content:flex-end"><div class="steps">${e.ops.map((o, i) => `<div>${arrow(o.dir)}<span>${e.ops.length > 1 ? `${i + 1}. ` : ''}${esc(o.t)}</span></div>`).join('')}</div></div><div class="a">${btn('hecho', g.i < g.total ? 'Seguir leyendo' : 'Terminar el cuento', 'd')}</div>`); },
  bola: () => { const g = S.g, b = g.balls[g.i - 1], now = b.n || [], out = new Set(g.balls.slice(0, g.i).flatMap(x => x.n || [])), who = now.map(n => esc(g.P[n - 1].name || `el ${n}`)), many = now.length > 1; return page('green', `${gtop(`Bola ${g.i} de ${g.total}`)}<div class="t">${b.t ? `<h1>${b.t}</h1>` : `<div class="balls${now.length > 2 ? ' small' : ''}">${now.map(n => `<div class="ball">${n}</div>`).join('')}</div><h1 ${now.length > 2 ? 'class="long"' : ''}>${g.P[0].name || many ? tidyList(who) : `Número ${now[0]}`}</h1><p>${many ? 'Pueden' : 'Puede'} cambiar con quien ${many ? 'quieran' : 'quiera'}.</p>`}</div><div class="p"><div class="board">${g.P.map(p => `<span class="${now.includes(p.n) ? 'now' : out.has(p.n) ? 'out' : ''}">${p.n}</span>`).join('')}</div></div><div class="a">${btn('hecho', g.i < g.total ? 'Sacar otra bola' : 'Terminar')}</div>`); },
  ultima: () => page('sun', `${gtop('Última oportunidad')}<div class="t" style="margin:auto 0"><h1>Quien tenga todavía el regalo con el que empezó puede cambiar con quien quiera</h1><p>La otra persona no puede negarse.</p></div><div class="p" style="flex:none">${svg(350, 150, gift(10, 10, 1.35, '#d92b3a', '#fff') + '<path d="M160 60h46M194 46l16 14-16 14M206 104h-46M174 90l-16 14 16 14" stroke="currentColor" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>' + gift(224, 30, 1.15, '#0e5a45', '#ffd0d8'))}</div><div class="a">${btn('hecho', 'Terminar', 'd')}</div>`),
  tira: () => dice(false), cae: () => dice(true),
  duelo: () => { const g = S.g, d = g.duels[g.i - 1], who = n => `<div class="who">${av(n)}<b>${esc(g.P[n - 1].name || `Número ${n}`)}</b></div>`; return page('pink', `${gtop(`Duelo ${g.i} de ${g.total}`)}<div class="t"><div class="vs">${who(d.a)}<span>contra</span>${who(d.b)}</div></div><div class="p"><h1>${RETOS[d.r]}</h1><p style="font-size:1.1em">Quien gane puede cambiar las dos bolsas o dejarlas como están.</p></div><div class="a">${btn('hecho', g.i < g.total ? 'Siguiente duelo' : 'Terminar', 'd')}${btn('otroreto', 'Cambiar el reto', 'o')}</div>`); },
  reparto: () => { const g = S.g, p = g.P[g.w]; return page('plum', `${top('Salir', `Carta ${g.w + 1} de ${g.P.length}`, 'inicio')}<div class="t"><p class="pre">Reparto de cartas</p><h1>Pásale el móvil a ${esc(p.name || `la persona número ${p.n}`)}</h1><p>Que mire su carta sin que nadie más la vea.</p></div><div class="p">${cardBack()}</div><div class="a">${btn('vercarta', 'Ver mi carta')}</div>`); },
  vercarta: () => { const g = S.g, n = g.peek || g.P[g.w].n; return page('plum', `${top('Tu carta secreta', '')}<div class="t"><p>Recuérdala y no se la enseñes a nadie. Solo se usa una vez.</p></div><div class="p">${card(g.hand[n])}</div><div class="a">${btn('ocultar', 'Ocultar y pasar el móvil')}</div>`); },
  orden: () => { const g = S.g, left = g.P.length - g.played.length; return page('plum', `${gtop(`Ronda ${g.i} de ${g.total}`)}<div class="t" style="margin:auto 0"><h1>${g.orders[g.i - 1]}</h1><p>${left ? `${left == 1 ? 'Queda 1 carta' : `Quedan ${left} cartas`} por usar.${g.i == g.total ? ' Es la última oportunidad.' : ''}` : 'Ya no quedan cartas.'}</p></div><div class="p" style="flex:none">${fan(left)}</div><div class="a">${btn('hecho', g.i < g.total ? 'Siguiente ronda' : 'Terminar')}${left ? `<div class="two">${btn('usar', 'Usar una carta', 'o')}${btn('repasar', 'Repasar la mía', 'o')}</div>` : ''}</div>`); },
  usar: () => quien('¿Quién usa su carta?', 'Al tocar el nombre, la carta se enseña a todos.', 'jugarcarta'),
  repasar: () => quien('¿Quién quiere repasar su carta?', 'Coge el móvil antes de tocar tu nombre.', 'mirar'),
  jugada: () => { const g = S.g, n = g.played.at(-1); return page('plum', `${gtop(`Ronda ${g.i} de ${g.total}`)}<div class="t"><p class="pre">Juega su carta</p><h1>${esc(g.P[n - 1].name || `Número ${n}`)}</h1></div><div class="p">${card(g.hand[n])}</div><div class="a">${btn('volver', 'Hecho')}</div>`); },
  final: () => page('red home', `${top('Final', '')}<div class="t"><h1>Se acabaron los cambios</h1><p>Cada uno se queda con la bolsa que tiene. Ahora se abren todas, por orden de edad.</p></div><div class="p">${svg(390, 206, gift(-28, 52, 1.55, '#2f6fde', '#fff') + gift(255, 32, 1.75, '#ffc531', '#8f1424') + gift(118, 72, 1.35, '#ffd0d8', '#8f1424') + gift(196, 129, .78, '#0e5a45', '#ffc531') + gift(88, 145, .62, '#fff', '#d92b3a'))}</div><div class="a">${btn('abrir', 'Ver el orden para abrir')}${btn('inicio', 'Volver al inicio', 'o')}</div>`),
  abrir: () => { const L = openOrder(S.last, S.down), some = L.some(p => p.age); return page('w', `${top('Atrás', 'Abrir los regalos', 'final')}<div class="t"><h2>${S.down ? 'De mayor a menor' : 'De menor a mayor'}</h2><p class="note">${some ? `Empieza ${esc(tidy(label(L[0])))}.${L.at(-1).age ? '' : ' Al final van quienes no tienen la edad puesta.'}` : `No habéis puesto las edades: empieza la persona ${S.down ? 'de más edad' : 'más joven'} y seguís por orden.`}</p></div><div class="p list">${some ? `<div class="rows">${L.map((p, i) => `<div class="row">${av(i + 1)}<b>${esc(p.name || `Número ${p.n}`)}</b><span>${p.age ? p.age + ' años' : ''}</span></div>`).join('')}</div>` : ''}</div><div class="a">${btn('alreves', S.down ? 'Empezar por la más joven' : 'Empezar por la mayor')}${btn('inicio', 'Volver al inicio', 'o')}</div>`); },
  hist: () => page('w', `${top('Inicio', '', 'inicio')}<div class="t"><h2>Partidas anteriores</h2></div><div class="p list">${S.hist.length ? S.hist.map((h, i) => `<details class="hist"><summary>${new Date(h.at).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })}: ${NAMES[h.game]}, ${h.people} personas</summary>${h.said.length ? `<ul>${h.said.map(t => `<li>${esc(t)}</li>`).join('')}</ul>` : ''}${btn('borrar', 'Borrar esta partida', 'o', `data-x="${i}" style="margin-top:12px"`)}</details>`).join('') : '<p>Todavía no hay ninguna.</p>'}</div>`),
};
const FIRST = { frases: 'regla', ruleta: 'gira', cuento: 'cuento', bingo: 'bola', dados: 'tira', duelos: 'duelo', cartas: 'orden' };
const PLAY = ['regla', 'gira', 'sale', 'cuento', 'nums', 'bola', 'tira', 'cae', 'duelo', 'reparto', 'vercarta', 'orden', 'usar', 'repasar', 'jugada', 'ultima'];

function render(keep) { if (PLAY.includes(S.v) && !S.g) S.v = 'inicio'; if (S.v == 'abrir' && !S.last) S.v = 'inicio'; save(); $.innerHTML = V[S.v](); err = ''; if (!keep) scrollTo(0, 0); }
const go = v => { S.v = v; if (S.g && PLAY.includes(v) && !['nums', 'usar', 'repasar', 'vercarta'].includes(v)) S.g.v = v; render(); };
const step = () => undo.push(JSON.stringify(S.g));
const past = (game, k) => S.hist.filter(h => h.game == game).slice(0, k).flatMap(h => h.used);
function phrase() { const g = S.g; g.op = nextPhrase(g.P, [...g.skip, ...g.used], past('frases', 2), allRound(g.i), (g.lados || []).includes(g.i - 1)); go('regla'); }
function start(game) {
  const P = people(); undo = []; S.g = { ver: 2, game, P, i: 1, total: moves(game), used: [], skip: [], said: [] };
  if (game == 'frases') { S.g.lados = reparto(S.g.total); return phrase(); }
  if (game == 'cuento') { S.g.story = makeStory(P, S.g.total, past('cuento', 30)); S.g.used = [S.g.story.id]; S.g.said = [S.g.story.title]; return go('cuento'); }
  const a = past(game, 1), t = S.g.total;
  Object.assign(S.g, game == 'ruleta' ? makeWheel(P, t, a) : game == 'bingo' ? makeBingo(P, t, a) : game == 'dados' ? makeDice(t, a, P.length) : game == 'duelos' ? makeDuels(P, t, a) : makeCards(P, t, a));
  if (game == 'ruleta') S.g.used = S.g.wheel;
  go(game == 'cartas' ? 'reparto' : FIRST[game]);
}
function advance() {
  step(); const g = S.g;
  if (g.end) return finish();
  if (g.game == 'frases') { g.used.push(g.op.id); g.said.push(g.op.t); }
  if (g.i == g.total) { g.end = 1; return go('ultima'); } // en todos los juegos: nadie se queda sin poder cambiar
  g.i++; g.game == 'frases' ? phrase() : go(FIRST[g.game]);
}
function finish() {
  const g = S.g; S.hist = [{ at: Date.now(), game: g.game, people: g.P.length, used: g.used, said: g.said }, ...S.hist].slice(0, 30); S.last = g.P; S.down = !S.down; S.g = null; undo = []; go('final');
}
// Cambia el número de personas. Las que sobran se guardan en spare por si se vuelve a subir.
const setSize = k => {
  const n = Math.min(MAX, Math.max(MIN, k)); let c = on().length; S.spare = S.spare || [];
  for (; c > n; c--) S.spare.push(S.P.splice(S.P.findLastIndex(p => !p.off), 1)[0]);
  for (; c < n; c++) S.P.push(S.spare.pop() || blank(0));
};
const resize = k => { setSize(on().length + k); refresh(); };
const dup = P => { const k = P.map(p => p.name.trim().toLowerCase()).filter(Boolean); const d = k.find((x, i) => k.indexOf(x) != i); return d ? `Hay dos personas con el nombre «${esc(P.find(p => p.name.trim().toLowerCase() == d).name)}». Añade una inicial para distinguirlas.` : ''; };
// Copia la lista como texto. Si el navegador no deja, la enseña para copiarla a mano.
async function copy(P, id, none) {
  const say = t => { const e = document.getElementById(id); if (e) e.textContent = t; }; if (!P.length) return say(none);
  const t = listText(P); let ok = true;
  try { await navigator.clipboard.writeText(t); } catch { const a = document.createElement('textarea'); a.value = t; a.style.cssText = 'position:fixed;top:0;opacity:0'; document.body.append(a); a.select(); try { ok = document.execCommand('copy'); } catch { ok = false; } a.remove(); }
  if (ok) say(`Copiada: ${ppl(P.length)}, con el año de nacimiento. Pégala en tus notas o, en otro móvil, en «Pegar lista».`); else prompt('Copia este texto:', t);
}
const tema = () => { document.documentElement.classList.toggle('oscuro', !!S.dark); document.querySelector('meta[name=theme-color]').content = S.dark ? '#4d151d' : '#d92b3a'; };
const A = {
  modo: () => { S.dark = !S.dark; tema(); render(1); },
  inicio: () => go('inicio'), hist: () => go('hist'), gente: () => go('gente'), lista: () => go('lista'), nums: () => go('nums'),
  nueva: () => { if (S.g && !confirm('Hay una partida a medias. ¿Quieres empezar otra y perderla?')) return; S.g = null; go('gente'); },
  seguir: () => go(S.g.v), mas: () => resize(1), menos: () => resize(-1), len: x => { S.len = x; render(1); },
  juega: x => { const p = S.P[x]; p.off = !p.off; refresh(); document.getElementById('s' + x).focus({ preventScroll: true }); },
  guardar: () => { if (!listed().length) { document.getElementById('state').textContent = 'Escribe algún nombre antes de guardar.'; return; } go('guarda'); },
  listas: () => go('listas'), ponnombre: x => { document.getElementById('lname').value = S.lists[x].name; },
  guardarya: () => {
    const n = document.getElementById('lname').value.trim(), old = find(n); if (!n) { document.getElementById('lerr').textContent = 'Escribe un nombre para la lista.'; return; }
    if (old && old.name != S.cur && !confirm(`Ya hay una lista «${old.name}» con ${ppl(old.P.length)}. ¿Sustituirla?`)) return;
    const l = { name: n, at: Date.now(), P: listed() }; S.lists = old ? S.lists.map(x => x == old ? l : x) : [...S.lists, l]; S.cur = n; go('gente');
  },
  copiar: () => { const L = listed(); copy(L, 'state', 'No hay nada que copiar. Escribe antes los nombres.'); },
  copia1: x => copy(S.lists[x].P, 'c' + x),
  usar1: x => {
    const L = listed(); if (L.length && !kept(L) && !confirm('Los cambios sin guardar de la lista actual se perderán. ¿Seguir?')) return;
    const l = S.lists[x]; S.P = l.P.map(p => ({ ...p })); while (S.P.length < MIN) S.P.push(blank(0)); S.spare = []; S.cur = l.name; go('gente');
  },
  borra1: x => { const l = S.lists[x]; if (!confirm(`¿Borrar la lista «${l.name}»? No se podrá recuperar.`)) return; S.lists.splice(+x, 1); if (S.cur == l.name) S.cur = ''; render(1); },
  vaciar: () => {
    const L = listed(); if (L.length && !confirm(kept(L) ? '¿Borrar a todos? Podrás recuperarlos en «Mis listas».' : '¿Borrar a todos? Hay cambios sin guardar y no se podrán recuperar.')) return;
    const n = Math.min(MAX, Math.max(MIN, on().length)); S.P = Array.from({ length: n }, () => blank(0)); S.spare = []; S.cur = ''; refresh();
  },
  sortear: () => { S.P = [...mix(on()), ...S.P.filter(p => p.off)]; refresh(); },
  guardalista: () => { const L = parseList(document.getElementById('lista').value); if (L.length < MIN) { document.querySelector('.p').insertAdjacentHTML('beforeend', `<p class="err" role="alert">Hacen falta al menos ${MIN} personas.</p>`); return; } const off = new Set(S.P.filter(p => p.off).map(p => p.name.trim().toLowerCase())); let c = 0; S.P = L.map(p => { const o = off.has(p.name.toLowerCase()) && !!p.name; return { ...p, off: o || ++c > MAX }; }); S.spare = []; go('gente'); },
  juegos: () => { err = on().length < MIN ? `Tienen que jugar al menos ${MIN} personas.` : on().length > MAX ? `Pueden jugar ${MAX} personas como máximo.` : dup(on()); err ? render(1) : go('juegos'); },
  jugar: start, azar: () => start(mix(Object.keys(NAMES))[0]),
  atras: () => { if (undo.length) { S.g = JSON.parse(undo.pop()); go(S.g.v); } else go('inicio'); },
  final: () => go('final'), abrir: () => go('abrir'), alreves: () => { S.down = !S.down; render(); },
  otra: () => { S.g.skip.push(S.g.op.id); phrase(); }, hecho: advance,
  otroreto: () => { const d = S.g.duels[S.g.i - 1]; d.r = mix(RETOS.map((_, i) => i).filter(i => !S.g.used.includes(i)).concat(RETOS.length > S.g.used.length ? [] : RETOS.map((_, i) => i).filter(i => i != d.r)))[0]; S.g.used.push(d.r); render(); },
  tirar: () => {
    step(); const g = S.g, i = g.i; if (matchMedia('(prefers-reduced-motion:reduce)').matches) return go('cae');
    document.querySelectorAll('button').forEach(b => { b.disabled = true; }); let c = 0;
    const t = setInterval(() => { const d = document.getElementById('dado'); if (S.g != g || g.i != i || S.v != 'tira' || !d) return clearInterval(t); if (++c > 9) { clearInterval(t); go('cae'); } else d.innerHTML = die(rnd(6), 150); }, 100);
  },
  vercarta: () => { S.g.peek = 0; go('vercarta'); }, usar: () => go('usar'), repasar: () => go('repasar'), volver: () => go('orden'),
  mirar: x => { S.g.peek = +x; go('vercarta'); },
  ocultar: () => { const g = S.g; if (g.peek) { g.peek = 0; go('orden'); } else go(++g.w < g.P.length ? 'reparto' : 'orden'); },
  jugarcarta: x => { step(); S.g.played.push(+x); go('jugada'); },
  girar: () => {
    const r = document.getElementById('rueda'), g = S.g, i = g.i, still = matchMedia('(prefers-reduced-motion:reduce)').matches; step();
    if (still) return go('sale');
    document.querySelectorAll('button').forEach(b => { b.disabled = true; }); r.style.transition = 'transform 3.4s cubic-bezier(.12,.7,.1,1)'; r.style.transform = `rotate(${angle(g.turns[i - 1])}deg)`;
    setTimeout(() => { if (S.g == g && g.i == i && S.v == 'gira') go('sale'); }, 3700);
  },
  borrar: x => { if (confirm('¿Borrar esta partida?')) { S.hist.splice(+x, 1); render(); } },
};
$.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (b && !b.disabled) A[b.dataset.a](b.dataset.x); });
$.addEventListener('input', e => { const { f, i } = e.target.dataset; if (!f) return; if (f == 'num') { e.target.value = e.target.value.replace(/\D/g, ''); const k = +e.target.value; if (k >= MIN && k <= MAX) { setSize(k); refresh(); } return; } if (f == 'age') { e.target.value = e.target.value.replace(/\D/g, ''); S.P[i].by = +e.target.value ? new Date().getFullYear() - e.target.value : 0; } else S.P[i].name = e.target.value; save(); document.getElementById('state').textContent = state(); });
// Al salir del número: si no vale, se ajusta al más cercano. No se repinta todo para no perder el toque en otro botón.
$.addEventListener('change', e => { if (e.target.id != 'num') return; if (e.target.value) setSize(+e.target.value); refresh(); });
$.addEventListener('focusin', e => { if (e.target.id == 'num') e.target.select(); });
$.addEventListener('keydown', e => { if (e.target.id == 'num' && e.key == 'Enter') e.target.blur(); if (e.target.id == 'lname' && e.key == 'Enter') A.guardarya(); });
S.lists = S.lists || []; if (S.saved) { S.lists.push({ name: 'Mi lista', at: Date.now(), P: S.saved }); S.cur = 'Mi lista'; delete S.saved; } // lista única de la versión anterior
if (S.g && (S.g.ver != 2 || (S.g.game == 'cuento' && !S.g.story.parts))) S.g = null; // partida a medias de una versión anterior
if (S.v == 'vercarta' && S.g) { S.g.peek = 0; S.v = S.g.v; } // al recargar, la carta no se queda a la vista
tema(); render();
// Sin internet: sw.js guarda la app. Si llega una versión nueva mientras se está en el inicio, se recarga sola; en mitad de una partida, no.
if ('serviceWorker' in navigator && (location.protocol == 'https:' || location.hostname == 'localhost')) {
  const had = navigator.serviceWorker.controller; let done = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (had && !done && S.v == 'inicio') { done = true; location.reload(); } });
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then(r => document.addEventListener('visibilitychange', () => { if (!document.hidden) r.update().catch(() => {}); })).catch(() => {});
  if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {}); // que el navegador no borre las listas por falta de espacio
}
}
