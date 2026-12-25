// El visitante intenta entender a Pablo dos veces: a ciegas y con su diccionario. No se envía ni se guarda nada.
import { fotogramas, pinta, voz } from './app/muestra.js'; import { rasgos, FPS } from './app/nucleo/gestos.js'; import { trazo } from './app/trazo.js'; import { HZ } from './app/nucleo/oido.js';
const EN = document.documentElement.lang === 'en', $ = s => document.querySelector(s);
const T = EN ? {
  titulo: 'What is Pablo telling you?', pista: 'Pablo does not speak. Watch his hands and choose.', cuenta: (i, v) => v ? `With his dictionary: ${i} of 3` : `${i} of 3`, repite: 'Watch again', oye: 'Watch with sound',
  res: n => n === 3 ? 'You got all three.' : n ? `You understood ${n} of 3.` : 'You did not get any.', por: n => n === 3 ? 'Good guesses. With someone else you might be less lucky: every person has their own gestures.' : 'It is not your fault. Nobody had explained them to you. The people who live with him do know, and this is what they would write down:',
  otra: 'Try again, now you know', antes: 'Before', con: 'With the dictionary', de: 'of 3', fin: 'That is the whole idea: what a family knows, in the hands of whoever has just arrived. Pablo is a made-up character and this is a game, not a study.', app: 'Open the sample app', sigue: 'Read about the project', hacer: 'What to do: ',
  g: { sigue: ['He likes it, keep going', 'He rocks and shakes his hands, with a high sound.', 'Carry on, but do not raise your voice.'], duele: ['Something hurts', 'He tilts his head, touches his ear and moans.', 'Look at his ear first and tell his mother.'], salir: ['He wants to go out', 'He stretches one arm to the side with a rising “aaah”.', 'Show him his coat. If he looks at it, that is a yes.'] },
  o: { sigue: ['He is nervous', 'He likes it, keep going', 'He wants you to stop', 'He is cold'], duele: ['It is too loud', 'He is sleepy', 'Something hurts', 'He does not want to listen'], salir: ['He is waving goodbye', 'He is pointing at something', 'He wants you to come closer', 'He wants to go out'] },
  dibujo: 'Drawing of Pablo, a young man in a striped jumper, making a gesture: '
} : {
  titulo: '¿Qué te está diciendo Pablo?', pista: 'Pablo no habla. Mira sus manos y elige.', cuenta: (i, v) => v ? `Con su diccionario: ${i} de 3` : `${i} de 3`, repite: 'Verlo otra vez', oye: 'Verlo con sonido',
  res: n => n === 3 ? 'Has entendido las tres.' : n ? `Has entendido ${n} de 3.` : 'No has entendido ninguna.', por: n => n === 3 ? 'Buen ojo. Con otra persona quizá no tengas tanta suerte: cada una tiene sus gestos.' : 'No es culpa tuya: nadie te lo había explicado. Quien vive con él sí lo sabe, y esto es lo que escribiría:',
  otra: 'Probar otra vez, ahora que lo sabes', antes: 'Antes', con: 'Con el diccionario', de: 'de 3', fin: 'Esa es toda la idea: lo que sabe una familia, en manos de quien acaba de llegar. Pablo es un personaje inventado y esto es un juego, no un estudio.', app: 'Abrir la aplicación de muestra', sigue: 'Leer sobre el proyecto', hacer: 'Qué hacer: ',
  g: { sigue: ['Le gusta, sigue', 'Se balancea y sacude las manos, con un sonido agudo.', 'Sigue igual y no subas la voz.'], duele: ['Le duele algo', 'Ladea la cabeza, se toca la oreja y se queja.', 'Mira primero el oído y avisa a su madre.'], salir: ['Quiere salir', 'Estira un brazo hacia el lado con un «aaah» que sube.', 'Enséñale el abrigo. Si lo mira, es que sí.'] },
  o: { sigue: ['Está nervioso', 'Le gusta, sigue', 'Quiere que pares', 'Tiene frío'], duele: ['Hay mucho ruido', 'Tiene sueño', 'Le duele algo', 'No quiere escucharte'], salir: ['Te dice adiós', 'Señala algo', 'Quiere que te acerques', 'Quiere salir'] },
  dibujo: 'Dibujo de Pablo, un chico con jersey de rayas, haciendo un gesto: '
};
const h = (t, p = {}, ...k) => { const e = document.createElement(t); for (const [c, v] of Object.entries(p)) c.startsWith('on') ? e.addEventListener(c.slice(2), v) : e.setAttribute(c, v); e.append(...k.filter(x => x != null)); return e; };
const lienzo = $('#pablo'), X = lienzo.getContext('2d'), habla = $('#habla'), quieto = matchMedia('(prefers-reduced-motion: reduce)');
let ciclo = 0, son, ctx, ahora = ['sigue', 11];
function dibuja(f, i) { pinta(X, f[i], lienzo.width, lienzo.height, { rastro: f.slice(0, i + 1), fondo: null }); }
function mueve(conSonido) {
  cancelAnimationFrame(ciclo); try { son?.stop(); } catch { } const f = fotogramas(...ahora), alto = Math.floor(f.length * .66);
  if (conSonido) { ctx ??= new AudioContext(); ctx.resume(); const x = voz(...ahora), b = ctx.createBuffer(1, x.length, HZ); b.copyToChannel(x, 0); son = ctx.createBufferSource(); son.buffer = b; son.connect(ctx.destination); son.start(); }
  const t0 = performance.now(), paso = t => { const i = Math.floor((t - t0) / 1000 * FPS); dibuja(f, Math.max(0, Math.min(alto, i))); if (i < alto) ciclo = requestAnimationFrame(paso); }; ciclo = requestAnimationFrame(paso);
}
function pose() { cancelAnimationFrame(ciclo); const f = fotogramas(...ahora); dibuja(f, Math.floor(f.length * .66)); }
const enseña = (g, s, mover = true) => { ahora = [g, s]; lienzo.setAttribute('aria-label', T.dibujo + T.g[g][1]); mover && !quieto.matches ? mueve() : pose(); };
const pon = (foco, ...k) => { habla.replaceChildren(...k); if (foco) k.find(e => /^H/.test(e.tagName))?.focus({ preventScroll: true }); };
const ORDEN = [['sigue', 'duele', 'salir'], ['salir', 'sigue', 'duele']]; let ciego = 0;

function pregunta(vuelta, i, bien) {
  if (i === 3) return vuelta ? final(bien) : ficha(bien);
  const g = ORDEN[vuelta][i]; enseña(g, 11 + 40 * vuelta + i);
  pon(vuelta || i, h('p', { class: 'cuantos' }, T.cuenta(i + 1, vuelta)), h(i || vuelta ? 'h2' : 'h1', { tabindex: -1, id: 'titulo' }, T.titulo), i || vuelta ? null : h('p', {}, T.pista),
    h('div', { class: 'respuestas' }, ...T.o[g].map(o => h('button', { onclick: () => pregunta(vuelta, i + 1, bien + (o === T.g[g][0])) }, o))));
}
const fichas = () => h('ul', { class: 'fichas' }, ...ORDEN[0].map(g => { const [q, d, a] = T.g[g], li = h('li', {}, h('div', {}, h('h3', {}, q), h('p', { class: 'dice' }, d), h('p', {}, T.hacer + a))); li.prepend(trazo(rasgos(fotogramas(g, 5)))); return li; }));
function ficha(n) { ciego = n; pon(1, h('h2', { tabindex: -1 }, T.res(n)), h('p', {}, T.por(n)), fichas(), h('div', { class: 'fila' }, h('button', { class: 'fuerte', onclick: () => { pregunta(1, 0, 0); $('#juego').scrollIntoView(); } }, T.otra))); }
function final(n) {
  const d = (t, v) => h('div', {}, h('b', {}, `${v}`), `${T.de}. ${t}`);
  pon(1, h('h2', { tabindex: -1 }, T.res(n)), h('div', { class: 'antes' }, d(T.antes, ciego), d(T.con, n)), h('p', {}, T.fin), h('div', { class: 'fila' }, h('a', { class: 'boton fuerte', href: EN ? '../app/' : 'app/' }, T.app), h('a', { class: 'boton', href: '#proyecto' }, T.sigue)));
}
$('#repite').textContent = T.repite; $('#oye').textContent = T.oye; $('#repite').onclick = () => mueve(); $('#oye').onclick = () => mueve(true);
for (const li of document.querySelectorAll('[data-gesto]')) li.prepend(trazo(rasgos(fotogramas(li.dataset.gesto, 5))));
pregunta(0, 0, 0);
