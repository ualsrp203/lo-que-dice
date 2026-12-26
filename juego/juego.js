// Las pantallas del juego. Todo ocurre en el aparato: no hay servidor, cuentas ni estadísticas.
import { T, L, cambiaIdioma } from './textos.js';
import { Escena, sonido, calla } from './escena.js';
import { PERSONAJES, QUIENES, entrada, rasgosDe } from '../app/personajes.js';
import { trazo } from '../app/trazo.js';

const pantalla = document.querySelector('#pantalla'), $ = s => document.querySelector(s);
const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [c, v] of Object.entries(p)) if (v != null && v !== false) c.startsWith('on') ? e.addEventListener(c.slice(2), v) : e.setAttribute(c, v === true ? '' : v); e.append(...k.flat().filter(x => x != null && x !== false)); return e; };
const baraja = v => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [v[i], v[j]] = [v[j], v[i]]; } return v; };
const nombre = q => PERSONAJES[q][L][0], gestos = q => Object.keys(PERSONAJES[q].gestos), ent = (q, g) => entrada(q, g, L), ellos = q => q === 'pablo' || q === 'tomas';
const semilla = () => 1 + Math.random() * 1e6 | 0;

// Lo único que se guarda: qué gestos ha entendido ya quien juega.
const progreso = (() => { let v; try { v = JSON.parse(localStorage.getItem('progreso')); } catch { } return v && typeof v === 'object' ? v : {}; })();
const sabe = q => progreso[q]?.length || 0;
function aprende(q, g) { const v = progreso[q] ??= []; if (!v.includes(g)) { v.push(g); try { localStorage.setItem('progreso', JSON.stringify(progreso)); } catch { } } }

// Cambia de pantalla. «alSalir» apaga la cámara o lo que haga falta.
let alSalir = null, volverA = null;
function ve(clase, ...k) {
  alSalir?.(); alSalir = null; calla(); document.querySelector('dialog')?.remove(); pantalla.className = clase; pantalla.replaceChildren(...k.flat().filter(Boolean)); scrollTo(0, 0);
  const t = pantalla.querySelector('h1,h2'); if (t) { t.tabIndex = -1; t.focus({ preventScroll: true }); }
}
const barra = (vuelve, resto) => { volverA = vuelve; return h('header', { class: 'barra' }, h('button', { class: 'liso', onclick: vuelve }, T.atras), resto || h('span')); };
const boton = (t, f, c) => h('button', { class: c, onclick: f }, t);
addEventListener('keydown', e => { if (e.key === 'Escape' && !$('dialog') && volverA) volverA(); });
export const atras = () => { if ($('dialog')) return $('dialog').remove(), true; if (volverA) return volverA(), true; return false; }; // botón de atrás de Android
window.atras = atras;

// ---------- Principio
function inicio() {
  volverA = null;
  const ficha = q => { const e = new Escena(q, { lado: 520, rastro: false }); return h('button', { class: `amigo ${q}`, onclick: () => persona(q) }, e.c, h('span', { class: 'nom' }, nombre(q)), h('span', { class: 'van' }, T.van(sabe(q), gestos(q).length))); };
  const modo = ([t, d], f) => h('button', { class: 'modo', onclick: f }, h('b', {}, t), h('span', {}, d));
  ve('inicio', h('div', { class: 'cabeza' }, h('h1', {}, T.titulo), h('p', {}, T.lema)), h('h2', { class: 'chico' }, T.quien), h('div', { class: 'amigos' }, QUIENES.map(ficha)), h('div', { class: 'modos' }, modo(T.mezcla, mezcla), modo(T.espejo, () => copiaElige()), modo(T.idioma, idioma)), h('div', { class: 'pie' }, boton(T.mayores, mayores, 'liso')));
}

// ---------- Un personaje
function persona(q) {
  const [n, edad, bio] = PERSONAJES[q][L], e = new Escena(q), v = gestos(q); let i = 0;
  const toca = () => e.haz(v[i++ % v.length], semilla());
  ve(`persona ${q}`, barra(inicio), h('div', { class: 'lamina' }, h('button', { class: 'tocable', 'aria-label': T.otra, onclick: toca }, e.c)), h('div', { class: 'texto' }, h('h1', {}, n), h('p', { class: 'edad' }, edad), h('p', {}, bio), h('div', { class: 'acciones' }, boton(sabe(q) ? T.probarOtra : T.probar(n), () => ronda(q), 'fuerte'), boton(T.dicc(n), () => diccionario(q, () => persona(q))))));
}
const fila = (q, g, toca) => { const e = ent(q, g), li = h('li', {}, h('button', { onclick: toca }, trazo(rasgosDe(q, g, 1)), h('span', {}, h('b', {}, e.que), h('i', {}, e.hace)))); return li; };
function diccionario(q, vuelve) {
  const p = PERSONAJES[q], k = L === 'en' ? 1 : 0;
  ve(`dicc ${q}`, barra(vuelve), h('div', { class: 'texto' }, h('h1', {}, T.dicc(nombre(q))), h('ul', { class: 'lista' }, gestos(q).map(g => fila(q, g, () => voz(q, g, () => diccionario(q, vuelve))))), h('h2', { class: 'chico' }, T.asiDice), h('dl', { class: 'sino' }, h('div', {}, h('dt', {}, T.si), h('dd', {}, p.si[k])), h('div', {}, h('dt', {}, T.no), h('dd', {}, p.no[k])))));
}
function voz(q, g, vuelve) {
  const e = ent(q, g), s = new Escena(q);
  ve(`persona ${q}`, barra(vuelve), h('div', { class: 'lamina' }, s.c, h('div', { class: 'sobre' }, boton(T.otra, () => s.haz(g, semilla())))), h('div', { class: 'texto' }, h('h1', {}, e.que), h('p', { class: 'dice' }, e.hace), h('p', {}, h('b', {}, T.haz + ' '), e.haz)));
  s.haz(g, 1);
}

// ---------- Primero a ciegas, luego con su diccionario
function ronda(q) {
  const elegidos = baraja(gestos(q)).slice(0, 3); let ciego = 0;
  const vuelta = (n, orden, i, bien) => {
    if (i === orden.length) { if (n) return fin(bien); ciego = bien; return revela(bien); }
    const g = orden[i], e = ent(q, g), s = new Escena(q), op = baraja([e.que, ...e.falsas]);
    const responde = (o, b) => {
      const ok = o === e.que; if (!n) return vuelta(n, orden, i + 1, bien + ok);
      if (ok) aprende(q, g); veredicto(caja, b, ok, e, q, () => vuelta(n, orden, i + 1, bien + ok));
    };
    const caja = h('div', { class: 'respuestas' }, op.map(o => { const b = h('button', { onclick: () => responde(o, b) }, o); return b; }));
    ve(`persona ${q}`, barra(() => persona(q), h('span', { class: 'cuenta' }, (n ? T.conDicc + '. ' : '') + T.cuenta(i + 1, orden.length))), h('div', { class: 'lamina' }, s.c, h('div', { class: 'sobre' }, boton(T.otra, () => s.haz(g, semilla())))), h('div', { class: 'texto' }, h('h1', {}, T.pregunta(nombre(q))), !i && !n && h('p', {}, T.pista), caja));
    s.haz(g, semilla());
  };
  const revela = b => ve(`dicc ${q}`, barra(() => persona(q)), h('div', { class: 'texto' }, h('h1', {}, T.ciego(b, elegidos.length)), h('p', {}, b === elegidos.length ? T.porqueBien(nombre(q)) : T.porque(nombre(q))), h('ul', { class: 'lista' }, elegidos.map(g => fila(q, g, () => voz(q, g, () => revela(b))))), h('div', { class: 'acciones' }, boton(T.ahora, () => vuelta(1, baraja(elegidos), 0, 0), 'fuerte'))));
  const fin = b => {
    const s = new Escena(q), m = elegidos.length, falta = QUIENES.filter(x => x !== q).sort((a, c) => sabe(a) - sabe(c))[0];
    ve(`persona ${q}`, barra(inicio), h('div', { class: 'lamina' }, s.c), h('div', { class: 'texto' }, h('h1', {}, T.fin(b, m)), h('div', { class: 'antes' }, h('p', {}, h('b', {}, ciego), T.antes), h('p', {}, h('b', {}, b), T.despues)), h('p', {}, T.idea), h('div', { class: 'acciones' }, boton(T.otro, () => persona(falta), 'fuerte'), boton(T.probarOtra, () => ronda(q)), boton(T.dicc(nombre(q)), () => diccionario(q, () => persona(q))))));
    s.haz({ pablo: 'sigue', vera: 'jugar', tomas: 'gracias', noa: 'musica' }[q], 1);
  };
  vuelta(0, elegidos, 0, 0);
}
// Marca la respuesta y explica qué hacer, que es lo que de verdad importa.
function veredicto(caja, b, ok, e, q, sigue) {
  for (const x of caja.children) { x.disabled = true; if (x.textContent === e.que) x.classList.add('buena'); } if (!ok) b.classList.add('mala');
  const frases = ellos(q) ? T.bienM : T.bien, nota = h('div', { class: 'veredicto', role: 'status' }, h('h2', {}, ok ? frases[Math.random() * frases.length | 0] : T.casi), !ok && h('p', { class: 'dice' }, e.que), h('p', {}, h('b', {}, T.haz + ' '), e.haz), boton(T.sigue, sigue, 'fuerte'));
  caja.after(nota); nota.lastChild.focus({ preventScroll: true }); nota.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
}

// ---------- El mismo gesto, distinta persona
function mezcla() {
  const todo = QUIENES.flatMap(q => gestos(q).map(g => [q, g])), M = 8, orden = []; for (const x of baraja(todo)) if (orden.length < M && orden.filter(y => y[0] === x[0]).length < 2) orden.push(x);
  const paso = (i, bien) => {
    if (i === M) { const q = QUIENES.slice().sort((a, b) => sabe(a) - sabe(b))[0]; return ve('texto solo', barra(inicio), h('div', { class: 'texto' }, h('h1', {}, T.finMezcla(bien, M)), h('p', {}, T.finMezclaTxt(bien)), h('div', { class: 'acciones' }, boton(T.probarOtra, mezcla, 'fuerte'), boton(T.dicc(nombre(q)), () => diccionario(q, inicio)), boton(T.inicio, inicio)))); }
    const [q, g] = orden[i], e = ent(q, g), s = new Escena(q), op = baraja([e.que, ...e.falsas]);
    const caja = h('div', { class: 'respuestas' }, op.map(o => { const b = h('button', { onclick: () => { const ok = o === e.que; if (ok) aprende(q, g); mira.remove(); veredicto(caja, b, ok, e, q, () => paso(i + 1, bien + ok)); } }, o); return b; }));
    const mira = boton(T.consulta(nombre(q)), () => { const d = h('dialog', { class: `dicc ${q}`, 'aria-label': T.dicc(nombre(q)) }, h('div', { class: 'texto' }, h('h2', {}, T.dicc(nombre(q))), h('ul', { class: 'lista' }, gestos(q).map(k => { const f = fila(q, k); f.firstChild.replaceWith(h('div', {}, ...f.firstChild.childNodes)); return f; })), boton(T.cierra, () => d.remove(), 'fuerte'))); d.addEventListener('close', () => d.remove()); document.body.append(d); d.showModal(); }, 'liso');
    ve(`persona ${q}`, barra(inicio, h('span', { class: 'cuenta' }, T.cuenta(i + 1, M))), h('div', { class: 'lamina' }, s.c, h('div', { class: 'sobre' }, boton(T.otra, () => s.haz(g, semilla())))), h('div', { class: 'texto' }, h('h1', {}, T.pregunta(nombre(q))), caja, mira)); s.haz(g, semilla());
  };
  paso(0, 0);
}

// ---------- Copiar un gesto delante de la cámara
const copiables = q => gestos(q).filter(g => g !== 'si');
function copiaElige() {
  ve('elige', barra(inicio), h('div', { class: 'texto' }, h('h1', {}, T.espElige), QUIENES.map(q => h('section', { class: q }, h('h2', { class: 'chico' }, nombre(q)), h('div', { class: 'trazos' }, copiables(q).map(g => h('button', { onclick: () => copia(q, g) }, trazo(rasgosDe(q, g, 1)), h('span', {}, ent(q, g).que))))))));
}
// Pantalla de cámara compartida: enseña la imagen en espejo, cuenta tres y devuelve las fotos.
async function visor(clase, titulo, vuelve, extra, listo) {
  const cam = await import('./camara.js'), v = h('video', { class: 'ojo', 'aria-hidden': 'true' }), reloj = h('div', { class: 'reloj', 'aria-live': 'assertive' }), barraT = h('progress', { max: 1, value: 0, hidden: true }), estado = h('p', { role: 'status' }, T.prepara), ya = boton(T.espListo, () => graba(), 'fuerte'); ya.disabled = true;
  ve(`visor ${clase}`, barra(vuelve), h('div', { class: 'lamina' }, v, reloj, barraT), h('div', { class: 'texto' }, titulo, extra, estado, h('div', { class: 'acciones' }, ya))); let vivo = true; alSalir = () => { vivo = false; cam.cierra(); };
  try { await cam.abre(v); } catch { if (vivo) ve('texto solo', barra(vuelve), h('div', { class: 'texto' }, h('h1', {}, T.sinCam), h('p', {}, T.sinCamTxt), h('div', { class: 'acciones' }, boton(T.inicio, inicio, 'fuerte')))); return; }
  if (!vivo) return cam.cierra(); try { await cam.carga(); } catch { estado.textContent = T.sinCam; return; } if (!vivo) return; estado.textContent = T.espAviso; ya.disabled = false; ya.focus({ preventScroll: true });
  async function graba() {
    ya.disabled = true; for (const n of [3, 2, 1]) { reloj.textContent = n; await new Promise(r => setTimeout(r, 750)); if (!vivo) return; } reloj.textContent = ''; v.classList.add('graba'); barraT.hidden = false;
    const fotos = await cam.captura(v, a => barraT.value = a); if (!vivo) return; v.classList.remove('graba'); estado.textContent = T.mirando; const r = await cam.analiza(fotos, a => barraT.value = a); if (!vivo) return; barraT.hidden = true;
    if (!r.visto || !r.gesto?.brazos) { estado.replaceChildren(h('b', {}, T.espNo + '. '), T.espNoTxt); ya.disabled = false; return; } listo(r.gesto, fotos, cam);
  }
}
function copia(q, g) {
  const e = ent(q, g), s = new Escena(q);
  ve(`persona ${q}`, barra(copiaElige), h('div', { class: 'lamina' }, s.c, h('div', { class: 'sobre' }, boton(T.otra, () => s.haz(g, semilla())))), h('div', { class: 'texto' }, h('p', { class: 'cuenta' }, T.espPide), h('h1', {}, e.que), h('p', { class: 'dice' }, e.hace), h('p', {}, T.espAviso), h('div', { class: 'acciones' }, boton(T.espCam, () => copiaCam(q, g), 'fuerte')))); s.haz(g, 1);
}
function copiaCam(q, g) {
  const e = ent(q, g), mini = new Escena(q, { lado: 360 }), da = () => mini.c.isConnected && mini.haz(g, 1, { voz: false, fin: () => setTimeout(da, 1300) });
  visor(q, h('h1', {}, e.que), () => copia(q, g), h('div', { class: 'mini' }, mini.c, h('p', { class: 'dice' }, e.hace)), async gesto => {
    const { juzga, tallas, espejo } = await import('../app/nucleo/copia.js'), modelos = Object.fromEntries(copiables(q).map(k => [k, [1, 2].flatMap(n => tallas(rasgosDe(q, k, n)))])), r = juzga(gesto, modelos, g), otro = r.orden.find(o => o.g !== g);
    // La persona se ve en espejo, así que su trazo también se enseña en espejo.
    const mio = trazo({ brazos: gesto.brazos.map(v => espejo(Array.from(v))) }, T.tuyo), t = r.estado === 'bien' ? T.espBien(e.que) : r.estado === 'otro' ? T.espOtro(ent(q, otro.g).que) : r.estado === 'quieto' ? T.espNo : T.espDuda(e.que); if (r.estado === 'bien') aprende(q, g);
    ve(`dicc ${q}`, barra(copiaElige), h('div', { class: 'texto' }, h('h1', {}, t), r.estado === 'quieto' && h('p', {}, T.espNoTxt), h('div', { class: 'pareja' }, h('figure', {}, mio, h('figcaption', {}, T.tuyo)), h('figure', {}, trazo(rasgosDe(q, g, 1), T.suyo(nombre(q))), h('figcaption', {}, T.suyo(nombre(q))))), h('div', { class: 'acciones' }, boton(T.repetir, () => copiaCam(q, g), 'fuerte'), boton(T.cambia, copiaElige))));
  }); setTimeout(da, 600);
}

// ---------- Inventar un idioma en familia. Todo vive en estas variables: al salir desaparece.
function idioma() {
  let n = ''; const inventos = [], [t, ...p] = T.idiIntro, campo = h('input', { id: 'nom', type: 'text', maxlength: 20, autocomplete: 'off', placeholder: T.idiPon });
  const sal = () => { inventos.length = 0; inicio(); };
  ve('texto solo', barra(sal), h('form', { class: 'texto', onsubmit: ev => { ev.preventDefault(); n = campo.value.trim() || '???'; elige(); } }, h('h1', {}, t), p.map(x => h('p', {}, x)), h('label', { for: 'nom' }, T.idiNombre), campo, h('div', { class: 'acciones' }, h('button', { class: 'fuerte' }, T.idiEmpieza))));
  function elige() {
    if (inventos.length === 3) return pasa(); const libres = T.idiLista.filter(x => !inventos.some(i => i.que === x)), otro = h('input', { type: 'text', maxlength: 40, 'aria-label': T.idiPropio, placeholder: T.idiPropio, autocomplete: 'off' });
    ve('texto solo', barra(sal, h('span', { class: 'cuenta' }, T.idiN(inventos.length + 1))), h('div', { class: 'texto' }, h('h1', {}, inventos.length ? T.idiN(inventos.length + 1) : T.idiPasa(n)), h('p', {}, T.idiSecreto), h('div', { class: 'respuestas' }, baraja(libres).slice(0, 6).map(q => boton(q, () => toma(q, [])))), h('form', { class: 'propio', onsubmit: ev => { ev.preventDefault(); const q = otro.value.trim(); if (q && !inventos.some(i => i.que === q)) toma(q, []); } }, otro, h('button', {}, T.sigue))));
  }
  function toma(q, hechas) { visor('neutro', h('h1', {}, T.idiHaz(q)), sal, h('p', { class: 'dice' }, T.idiToma(hechas.length)), (gesto, fotos) => { hechas.push({ gesto, fotos }); if (hechas.length < 3) return toma(q, hechas); inventos.push({ que: q, hechas }); elige(); }); }
  const pasa = () => ve('texto solo', barra(sal), h('div', { class: 'texto' }, h('h1', {}, T.idiAhora), h('p', {}, T.idiAhoraTxt(n)), h('div', { class: 'acciones' }, boton(T.sigue, () => adivina(baraja([0, 1, 2]), 0, 0), 'fuerte'))));
  async function adivina(orden, i, bien) {
    if (i === 3) return fin(bien); const { cuaderno } = await import('./camara.js'), x = inventos[orden[i]], c = cuaderno(x.hechas[2].fotos), falsas = baraja(T.idiLista.filter(q => !inventos.some(y => y.que === q))).slice(0, 1);
    const caja = h('div', { class: 'respuestas' }, baraja([...inventos.map(y => y.que), ...falsas]).map(o => { const b = h('button', { onclick: () => { const ok = o === x.que; for (const k of caja.children) { k.disabled = true; if (k.textContent === x.que) k.classList.add('buena'); } if (!ok) b.classList.add('mala'); const s = boton(T.sigue, () => adivina(orden, i + 1, bien + ok), 'fuerte'); caja.after(s); s.focus(); } }, o); return b; }));
    ve('visor neutro', barra(sal, h('span', { class: 'cuenta' }, T.cuenta(i + 1, 3))), h('div', { class: 'lamina' }, c, h('div', { class: 'sobre' }, boton(T.otra, () => c.pasa()))), h('div', { class: 'texto' }, h('h1', {}, T.idiMira(n)), caja)); c.className = 'ojo recto'; c.pasa();
  }
  async function fin(bien) {
    // La app aprende de las dos primeras veces de cada gesto y se examina con la tercera, la misma que ha visto la familia.
    const { Cerebro } = await import('../app/nucleo/cerebro.js'), c = new Cerebro(inventos.flatMap((x, k) => x.hechas.slice(0, 2).map((t, j) => ({ id: k * 2 + j, clase: k, gesto: t.gesto, sonido: null })))); let app = 0; inventos.forEach((x, k) => app += c.responde({ gesto: x.hechas[2].gesto, sonido: null }).opciones[0].clase === String(k));
    ve('texto solo', barra(sal), h('div', { class: 'texto' }, h('h1', {}, T.idiFin), h('div', { class: 'antes' }, h('p', {}, h('b', {}, `${bien}/3`), T.idiFam), h('p', {}, h('b', {}, `${app}/3`), T.idiApp)), h('p', {}, T.idiFinTxt(n)), h('div', { class: 'acciones' }, boton(T.idiOtro, otro, 'fuerte'), boton(T.probarOtra, idioma), boton(T.inicio, sal))));
  }
  // Reconocer a alguien que nunca ha grabado ese gesto: aquí trabaja la red entrenada.
  function otro() {
    visor('neutro', h('h1', {}, T.idiOtroHaz(n)), sal, h('p', {}, T.idiOtroTxt), async gesto => {
      const { imitador } = await import('../app/nucleo/imita.js'), r = (await imitador(inventos.flatMap((x, k) => x.hechas.map((t, j) => ({ id: k * 3 + j, clase: k, gesto: t.gesto }))))).quien(gesto), [a, b] = r.opciones.map(o => inventos[o.clase].que);
      ve('texto solo', barra(sal), h('div', { class: 'texto' }, h('h1', {}, r.opciones[0].prob > .6 ? T.idiCreo(a) : T.idiNoSe(a, b)), h('div', { class: 'acciones' }, boton(T.repetir, otro, 'fuerte'), boton(T.inicio, sal))));
    });
  }
}

// ---------- Para mayores
function mayores() {
  const s = boton(T.sonido[sonido.on ? 0 : 1], () => { s.textContent = T.sonido[sonido.cambia() ? 0 : 1]; }), b = boton(T.borra, () => { for (const k in progreso) delete progreso[k]; localStorage.removeItem('progreso'); b.textContent = T.borrado; b.disabled = true; });
  const raiz = 'https://ualsrp203.github.io/lo-que-dice/', en = L === 'en' ? 'en/' : '', fuera = (t, u) => h('a', { href: u, target: '_blank', rel: 'noopener' }, t);
  ve('texto solo', barra(inicio), h('div', { class: 'texto' }, h('h1', {}, T.mayT), h('div', { class: 'acciones fila' }, s, boton(T.idiomaB, () => cambiaIdioma(L === 'en' ? 'es' : 'en')), b), T.may.map(([t, ...p]) => [h('h2', { class: 'chico' }, t), ...p.map(x => h('p', {}, x))]).flat(), h('h2', { class: 'chico' }, T.creditos), h('p', {}, T.creditosTxt), h('p', { class: 'enlaces' }, fuera(T.politica, raiz + en + (en ? 'privacy.html' : 'privacidad.html')), fuera(T.web, raiz + en))));
}

document.documentElement.lang = L; document.title = T.titulo; inicio();
if ('serviceWorker' in navigator && !window.Capacitor && location.protocol === 'https:') navigator.serviceWorker.register('sw.js').catch(() => { });
