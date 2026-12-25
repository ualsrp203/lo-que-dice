// Prueba con desconocidos: ¿alguien que no conoce a la persona la entiende mejor con ayuda?
import * as A from './almacen.js'; import { h, pon, pregunta, visor, baja } from './ui.js'; import { E, guardaEntrada, entrada, enseñables } from './app.js';
import { Cerebro } from './nucleo/cerebro.js'; import { reparto, resume, CONDICIONES } from './nucleo/reparto.js'; import { wilson, permuta } from './nucleo/estadistica.js'; import { dado } from './muestra.js';
const NOMBRE = { sin: 'Sin ayuda', dicc: 'Con el diccionario', ia: 'Con el diccionario y la IA' };
const aptas = () => E.entradas.filter(e => e.ejemplos.length >= 5);
const items = T => T.items.map(([c, x]) => ({ clase: c, ej: entrada(c)?.ejemplos.find(z => z.id === x) })).filter(i => i.ej);

export async function pantallaPrueba() {
  const T = await A.saca('t'); if (T && items(T).length === T.items.length) return panel(T);
  const n = aptas().length;
  pon({}, h('h1', {}, 'Prueba con desconocidos'), h('p', {}, 'Aparta dos vídeos de cada cosa que dice y se los enseña a gente que no le conoce. Cada persona intenta entenderlos de tres maneras: sin ayuda, con el diccionario y con el diccionario más la IA.'), h('p', {}, 'Así sabrás si todo esto sirve de algo, y qué parte pone la IA.'),
    T && h('p', { class: 'falta' }, 'Faltan vídeos de la prueba anterior. Hay que prepararla de nuevo.'),
    n >= 3 ? [h('p', {}, `Hay ${n} cosas con cinco vídeos o más. Los vídeos apartados salen del diccionario mientras dure la prueba.`), h('button', { class: 'fuerte', onclick: preparar }, 'Preparar la prueba')] : h('p', { class: 'falta' }, `Hacen falta al menos tres cosas distintas con cinco vídeos cada una, mejor de días distintos. Ahora hay ${n}.`));
}
async function preparar() {
  const semilla = Math.floor(Math.random() * 1e9), r = dado(semilla), its = [];
  for (const e of E.entradas) for (const x of e.ejemplos) delete x.reservado;
  // Se apartan los dos últimos: el diccionario se hace con lo de antes y se examina con lo de después, como en la vida real.
  for (const e of aptas()) for (const x of e.ejemplos.slice().sort((a, b) => b.fecha - a.fecha).slice(0, 2)) { x.reservado = true; its.push([e.id, x.id]); }
  for (let i = its.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [its[i], its[j]] = [its[j], its[i]]; }
  for (const e of E.entradas) await guardaEntrada(e); const T = { items: its, semilla, creada: Date.now(), siguiente: 0, respuestas: [] }; await A.guarda('t', T); panel(T);
}
const pc = v => v == null ? '–' : Math.round(v * 100) + ' %';
function barra(t, r) {
  const s = 'http://www.w3.org/2000/svg', g = document.createElementNS(s, 'svg'), el = (n, o) => { const e = document.createElementNS(s, n); for (const k in o) e.setAttribute(k, o[k]); g.append(e); }; g.setAttribute('viewBox', '0 0 100 8'); g.setAttribute('preserveAspectRatio', 'none'); g.setAttribute('aria-hidden', 'true');
  el('rect', { x: 0, y: 0, width: 100, height: 8, fill: '#E3EBF8' }); el('rect', { x: 0, y: 0, width: 100 * (r.tasa || 0), height: 8, fill: '#2347C5' }); el('rect', { x: 100 * r.ic[0], y: 3.4, width: 100 * (r.ic[1] - r.ic[0]), height: 1.2, fill: '#16235A' });
  return h('div', { class: 'dato' }, h('strong', {}, `${t}: ${pc(r.tasa)}`), g, h('span', { class: 'nota' }, `${r.k} ${r.k === 1 ? 'acierto' : 'aciertos'} de ${r.n}. Margen: del ${pc(r.ic[0])} al ${pc(r.ic[1])}.`));
}
function panel(T) {
  const R = resume(T.respuestas, wilson, permuta), usados = Math.floor(T.items.length / 3) * 3, clases = new Set(T.items.map(i => i[0])).size, D = (t, d) => d.n > 0 && h('p', {}, h('b', {}, t + ' '), `${d.media >= 0 ? '+' : '−'}${Math.abs(Math.round(d.media * 100))} puntos de media por persona (p = ${d.p < .001 ? '< 0,001' : d.p.toFixed(3).replace('.', ',')}).`);
  pon({}, h('h1', {}, 'Prueba con desconocidos'), h('p', {}, `Son ${usados} momentos de ${clases} cosas distintas. Dura unos diez minutos por persona. Acertando al azar saldría un ${Math.round(100 / E.entradas.length)} %.`),
    E.persona.muestra && h('p', { class: 'falta' }, 'Con la persona dibujada solo sirve para aprender a pasar la prueba. Sus resultados no valen como dato.'),
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: () => empezar(T) }, `Pasar la prueba a la persona ${T.siguiente + 1}`)),
    R.personas > 0 && [h('h2', {}, `Resultados de ${R.personas} ${R.personas === 1 ? 'persona' : 'personas'}`), CONDICIONES.map(c => barra(NOMBRE[c], R[c])), D('Lo que aporta el diccionario:', R.diccMenosSin), D('Lo que añade la IA:', R.iaMenosDicc),
      R.ia_sola.n > 0 && h('p', {}, h('b', {}, 'La IA por su cuenta: '), `${R.ia_sola.k} de ${R.ia_sola.n}. `, R.arrastre.n > 0 && `Cuando se equivocó, la persona le hizo caso ${R.arrastre.k} de ${R.arrastre.n} veces.`),
      h('p', { class: 'nota' }, R.personas < 12 ? 'Con menos de doce personas esto es solo una pista: el resultado puede cambiar mucho.' : 'Los márgenes tratan cada respuesta como independiente, así que son algo optimistas.', ' Además, sin ayuda va siempre primero, porque lo que se ve en el diccionario ya no se olvida: una parte de la mejora puede ser práctica.'),
      h('button', { class: 'aparte', onclick: () => baja(csv(T), 'prueba-con-desconocidos.csv') }, 'Descargar las respuestas')],
    h('button', { class: 'peligro aparte', onclick: async () => { if (await pregunta('¿Terminar y borrar la prueba?', 'Se borran las respuestas y los vídeos apartados vuelven al diccionario.', 'Borrar la prueba', 'Cancelar', true)) { await A.quita('t'); for (const e of E.entradas) { for (const x of e.ejemplos) delete x.reservado; await guardaEntrada(e); } pantallaPrueba(); } } }, 'Borrar la prueba'));
}
function csv(T) { const q = v => /[",;\n]/.test(v ?? '') ? `"${String(v).replace(/"/g, '""')}"` : v ?? '', n = c => c === 'nose' ? 'No lo sabe' : entrada(c)?.significado ?? c; return new Blob(['\ufeff', [['participante', 'orden', 'condicion', 'momento', 'verdad', 'respuesta', 'acierto', 'seguridad', 'sugerencia_ia', 'segundos'], ...T.respuestas.map(r => [r.p, r.orden, r.condicion, r.item, n(r.verdad), n(r.dice), +(r.dice === r.verdad), r.seguro, r.ia ? n(r.ia) : '', r.seg.toFixed(1)])].map(f => f.map(q).join(';')).join('\r\n')], { type: 'text/csv' }); }

function empezar(T) {
  pon({ solo: true }, h('h1', {}, `Hola, ayúdanos a entender a ${E.persona.muestra ? 'Pablo' : E.persona.nombre}`), h('p', {}, 'Vas a ver unos vídeos cortos de una persona que no habla. En cada uno, elige qué crees que está diciendo.'), h('p', {}, 'No es un examen: medimos si esta aplicación ayuda. Si no lo sabes, dilo. Puedes dejarlo cuando quieras.'), h('p', {}, 'Guardamos tus respuestas y cuánto tardas, sin tu nombre.'),
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: () => pasa(T) }, 'No conozco a esta persona, empezar'), h('button', { class: 'suave', onclick: () => panel(T) }, 'Volver')));
}
function pasa(T) {
  const p = T.siguiente, todos = items(T).map((x, i) => ({ ...x, i })), plan = reparto(todos, p), hechas = [], ents = E.entradas.filter(e => enseñables(e).length), c = new Cerebro(ents.flatMap(e => enseñables(e).map(x => ({ id: x.id, clase: e.id, gesto: x.gesto, sonido: x.sonido }))));
  const INTRO = { sin: ['Primero, sin ayuda', 'Solo el vídeo. Es normal no acertar.'], dicc: ['Ahora, con su diccionario', 'Debajo de cada vídeo podrás ver los ejemplos que grabó su familia.'], ia: ['Ahora, con el diccionario y la IA', 'Además, la aplicación te dirá a qué cree que se parece. Puede equivocarse: decides tú.'] };
  const paso = k => {
    if (k === plan.length) return acaba(); const { condicion: q, item } = plan[k];
    if (!k || plan[k - 1].condicion !== q) return pon({ solo: true }, h('h1', {}, INTRO[q][0]), h('p', {}, INTRO[q][1]), h('button', { class: 'fuerte', onclick: () => momento(k) }, 'Seguir')); momento(k);
  };
  const momento = k => {
    const { condicion: q, item } = plan[k], t0 = performance.now(); let dice, seguro; const r = q === 'ia' ? c.responde(item.ej) : null, sug = r && r.estado !== 'nuevo' ? r.opciones[0].clase : null;
    const sig = h('button', { class: 'fuerte', disabled: true, onclick: () => { hechas.push({ p: p + 1, orden: k + 1, condicion: q, item: item.i + 1, verdad: item.clase, dice, seguro, ia: sug, seg: (performance.now() - t0) / 1000 }); paso(k + 1); } }, 'Siguiente');
    const grupo = (ops, f) => { const g = h('div', { class: 'opciones' }, ops.map(([v, t]) => h('button', { 'aria-pressed': 'false', onclick: ev => { for (const b of g.children) b.setAttribute('aria-pressed', String(b === ev.currentTarget)); f(v); sig.disabled = dice === undefined || !seguro; } }, t))); return g; };
    pon({ solo: true }, h('p', { class: 'nota' }, `Vídeo ${k + 1} de ${plan.length}`), h('h1', {}, '¿Qué está diciendo?'), visor(item.ej, 'Ver el vídeo'),
      q === 'ia' && h('div', { class: 'hacer' }, h('b', {}, 'La aplicación dice'), !sug ? 'Esto no lo reconozco.' : r.estado === 'claro' ? `Se parece a «${entrada(sug).significado}».` : `No está claro. Quizá «${entrada(sug).significado}» o «${entrada(r.opciones[1]?.clase ?? sug).significado}».`),
      q !== 'sin' && h('details', {}, h('summary', {}, 'Ver su diccionario'), h('div', { class: 'ejemplos' }, ents.map(e => h('div', {}, visor(enseñables(e)[0], 'Ver'), h('b', {}, e.significado), h('p', {}, e.dice))))),
      grupo([...ents.map(e => [e.id, e.significado]), ['nose', 'No lo sé']], v => dice = v), h('h2', {}, '¿Cuánta seguridad tienes?'), grupo([['nada', 'Ninguna'], ['algo', 'Algo'], ['mucho', 'Mucha']], v => seguro = v), sig);
  };
  const acaba = async () => { T.respuestas.push(...hechas); T.siguiente++; await A.guarda('t', T); pon({ solo: true }, h('h1', {}, 'Ya está, gracias'), h('p', {}, 'Devuelve el móvil a quien te lo ha dejado. Preferimos no decirte los aciertos para que no se los cuentes a la siguiente persona.'), h('button', { class: 'fuerte', onclick: () => panel(T) }, 'Ver los resultados')); };
  paso(0);
}
