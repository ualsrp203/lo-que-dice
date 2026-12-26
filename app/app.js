import * as A from './almacen.js'; import { h, $, id, fecha, pon, aviso, pregunta, campo, vale, baja, visor, alSalir, suelta } from './ui.js';
import { Cerebro } from './nucleo/cerebro.js'; import { contexto } from './nucleo/contexto.js'; import { camara, graba, analiza, prepara } from './captura.js';
import * as M from './muestra.js'; import { pantallaPrueba } from './prueba.js'; import { trazo } from './trazo.js'; import { rasgos } from './nucleo/gestos.js';

export const E = { persona: null, entradas: [], cerebro: null, lugar: null };
const SITIOS = ['Casa', 'Cole', 'Calle', 'Médico'], CLAVE_MUESTRA = 'muestra-sin-secretos';
export const enseñables = e => e.ejemplos.filter(x => !x.reservado);
export const rehaz = () => E.cerebro = new Cerebro(E.entradas.flatMap(e => enseñables(e).map(x => ({ id: x.id, clase: e.id, gesto: x.gesto, sonido: x.sonido }))));
export const entrada = i => E.entradas.find(e => e.id === i);
const nombre = () => E.persona.nombre;
// La versión pública solo trae a la persona dibujada: no deja crear diccionarios de nadie.
const DEMO = document.documentElement.hasAttribute('data-demo');
// El trazo del ejemplo más parecido a los demás no se calcula: basta el primero que tenga gesto.
const suTrazo = e => { const x = enseñables(e).find(q => q.gesto); return x && trazo(x.gesto); };
export async function guardaEntrada(e) { await A.guarda('e:' + e.id, e); if (!entrada(e.id)) E.entradas.push(e); rehaz(); }
async function carga() {
  E.persona = await A.saca('persona'); E.entradas = await Promise.all((await A.claves('e:')).map(k => A.saca(k))); E.entradas.sort((a, b) => a.creado - b.creado); rehaz();
  document.title = 'Lo que dice ' + (E.persona?.nombre || '…');
}

// ---------- Entrada
const marca = () => h('h1', {}, 'Lo que dice Pablo');
const letra = () => h('ul', { class: 'letra', 'aria-hidden': 'true' }, M.ENTRADAS.map(([g]) => h('li', {}, trazo(rasgos(M.fotogramas(g, 5))))));
function portada() {
  if (DEMO) return pon({ solo: true }, letra(), marca(),
    h('p', {}, 'Esta es la aplicación con el diccionario de Pablo, un personaje dibujado. Puedes tocarlo todo: solo se guarda en tu navegador.'),
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: muestra }, 'Abrir el diccionario de Pablo'), h('a', { class: 'boton', href: '../' }, 'Volver a la web')),
    h('p', { class: 'nota' }, 'No se puede usar todavía con personas reales. Antes tiene que pasar un estudio con familias y profesionales.'));
  pon({ solo: true }, letra(), marca(),
    h('p', {}, 'Hay personas que no hablan y a las que solo entiende su familia. Aquí la familia guarda qué significa cada gesto y cada sonido, y quien acaba de llegar puede consultarlo.'),
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: nueva }, 'Crear el diccionario de una persona'), h('button', { onclick: muestra }, 'Probar con una persona dibujada'), h('button', { onclick: abreCopia }, 'Abrir una copia que me han dado')),
    h('p', { class: 'nota' }, 'Lo que grabes se queda en este aparato, cifrado. La aplicación no lo envía a ningún sitio.'));
}
function nueva() {
  const f = h('p', { class: 'falta', role: 'alert' });
  pon({ solo: true }, h('h1', {}, 'Antes de grabar'),
    h('ul', {}, h('li', {}, 'Graba solo si eres su familia o su representante legal, o si te han dado permiso.'), h('li', {}, 'Cuéntaselo a la persona a su manera. Si se aparta o se molesta, para.'), h('li', {}, 'No grabes momentos íntimos ni a otras personas.')),
    campo('nombre', '¿Cómo se llama?', 'El nombre que usáis en casa.'), campo('clave', 'Contraseña', 'Ocho letras o números como mínimo. Si la pierdes, nadie puede recuperar los vídeos.', '', false, 'password'), campo('clave2', 'Repite la contraseña', null, '', false, 'password'), f,
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: async ev => {
      f.textContent = !vale('nombre') ? 'Falta el nombre.' : $('#clave').value.length < 8 ? 'La contraseña es demasiado corta.' : $('#clave').value !== $('#clave2').value ? 'Las contraseñas no son iguales.' : ''; if (f.textContent) return;
      ev.currentTarget.disabled = true; const n = vale('nombre'); await A.crea($('#clave').value); await A.guarda('persona', { nombre: n }); navigator.storage?.persist?.(); await carga(); ir('persona');
    } }, 'Crear su diccionario'), h('button', { class: 'suave', onclick: portada }, 'Volver')));
}
async function muestra() {
  const b = h('i'); pon({ solo: true }, h('h1', {}, 'Dibujando a Pablo'), h('p', {}, 'Es una persona inventada. Sirve para ver cómo funciona sin grabar a nadie.'), h('div', { class: 'barra' }, b));
  await A.borraTodo(); await A.crea(CLAVE_MUESTRA); await A.guarda('persona', M.PERSONA); let n = 0;
  for (const [g, significado, dice, hacer, cuando] of M.ENTRADAS) {
    const e = { id: g, significado, dice, hacer, cuando, creado: Date.now() + n, ejemplos: [] };
    for (let k = 0; k < 5; k++) { const x = await M.ejemplo(g, 1 + k + 31 * n); e.ejemplos.push({ id: id(), ...x, foto: fotoDibujo(g, x.dibujo.semilla), fecha: Date.now() - k * 864e5, lugar: null }); b.style.width = `${100 * (n * 5 + k + 1) / 30}%`; await new Promise(r => setTimeout(r)); }
    await A.guarda('e:' + g, e); n++;
  }
  await carga(); ir('que');
}
function fotoDibujo(g, s) { const c = h('canvas', { width: 240, height: 180 }), f = M.fotogramas(g, s); M.pinta(c.getContext('2d'), f[f.length >> 1], 240, 180); return c.toDataURL('image/jpeg', .8); }
function candado() {
  const f = h('p', { class: 'falta', role: 'alert' }), prueba = async () => { f.textContent = 'Abriendo…'; if (await A.entra($('#clave').value)) { await carga(); pinta(); } else { f.textContent = 'Esa contraseña no es.'; $('#clave').select(); } };
  pon({ solo: true }, marca(), campo('clave', 'Contraseña', null, '', false, 'password'), f, h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: prueba }, 'Abrir'), h('button', { class: 'suave', onclick: olvidada }, 'No recuerdo la contraseña')));
  $('#clave').addEventListener('keydown', e => e.key === 'Enter' && prueba()); $('#clave').focus();
}
async function olvidada() { if (await pregunta('Sin la contraseña no se puede abrir', 'Nadie puede recuperarla. Puedes borrar lo que hay en este aparato y empezar de nuevo, o abrir una copia de la que sí la sepas.', 'Borrar y empezar de nuevo', 'Seguir intentándolo', true)) { await A.borraTodo(); portada(); } }
function abreCopia() {
  const f = h('p', { class: 'falta', role: 'alert' }), a = h('input', { type: 'file', id: 'archivo' });
  pon({ solo: true }, h('h1', {}, 'Abrir una copia'), h('p', {}, 'Es el archivo que termina en .pablo. Quien te lo dio tiene que decirte su contraseña.'), h('div', {}, h('label', { for: 'archivo' }, 'Archivo'), a), campo('clave', 'Contraseña de la copia', null, '', false, 'password'), f,
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: async () => {
      if (!a.files[0]) return f.textContent = 'Elige el archivo.';
      if (await A.hayDatos() && !await pregunta('Se sustituirá lo que hay aquí', 'Este aparato ya tiene un diccionario. Al abrir la copia, se borra y queda el de la copia.', 'Sustituir', 'Cancelar', true)) return;
      f.textContent = 'Abriendo…'; const r = await A.restaura(a.files[0], $('#clave').value);
      if (r === 'ok') { await carga(); ir('diccionario'); } else f.textContent = r === 'contrasena' ? 'Esa contraseña no abre la copia.' : 'El archivo no es una copia válida o está dañado.';
    } }, 'Abrir'), h('button', { class: 'suave', onclick: () => E.persona ? ir('mas') : portada() }, 'Volver')));
}

// ---------- ¿Qué dice?
const elegirVideo = f => { const i = h('input', { type: 'file', accept: 'video/*', onchange: () => i.files[0] && f(i.files[0]) }); i.click(); };
// Cámara con botón de grabar. Devuelve el vídeo a «alGrabar».
function camarada(alGrabar, lado = 'environment') {
  const c = h('div', { class: 'visor' }), b = h('button', { class: 'graba', 'aria-label': 'Grabar', disabled: true }), caja = h('div', {}, c, h('div', { class: 'mando' }, h('button', { class: 'suave', onclick: () => elegirVideo(alGrabar) }, 'Elegir un vídeo'), b, h('button', { class: 'suave', onclick: () => { lado = lado === 'user' ? 'environment' : 'user'; abre(); } }, 'Girar cámara')));
  let s, g, vivo = true; const cierra = () => s?.getTracks().forEach(t => t.stop()); alSalir(caja, () => { vivo = false; g?.para(); cierra(); });
  async function abre() {
    cierra(); b.disabled = true;
    try { s = await camara(lado); if (!vivo) return cierra(); const v = h('video', { muted: true, playsInline: true, autoplay: true }); v.srcObject = s; c.replaceChildren(v); b.disabled = false; }
    catch { c.replaceChildren(h('p', { class: 'sincamara' }, 'No puedo usar la cámara. Da permiso en los ajustes del navegador o elige un vídeo que ya tengas.')); }
  }
  b.onclick = async () => {
    if (g) return g.para(); g = graba(s); b.setAttribute('aria-pressed', 'true'); b.setAttribute('aria-label', 'Parar'); const r = h('span', { class: 'rec' }, 'Grabando'); c.append(r);
    const v = await g.fin; g = null; b.removeAttribute('aria-pressed'); b.setAttribute('aria-label', 'Grabar'); r.remove(); if (vivo) { cierra(); alGrabar(v); }
  };
  abre(); return caja;
}
function pensando(texto) { const p = h('progress', { max: 1, value: 0, 'aria-label': texto }); pon({}, h('h1', {}, texto), p, h('p', {}, 'Todo se hace en este aparato. La primera vez tarda más.')); return v => p.value = v; }

function que() {
  const n = E.entradas.filter(e => enseñables(e).length).length; if (!E.persona.muestra) prepara().catch(() => { });
  if (!n) return pon({}, h('h1', {}, `¿Qué dice ${nombre()}?`), h('p', {}, 'Todavía no hay nada en su diccionario. Empieza por algo que diga mucho, como que quiere agua o que quiere parar.'), h('button', { class: 'fuerte', onclick: () => ir('nueva') }, 'Añadir lo primero'));
  const lugares = h('fieldset', { class: 'sitios' }, h('legend', {}, '¿Dónde estáis?'), SITIOS.map(s => h('label', {}, h('input', { type: 'radio', name: 'sitio', checked: E.lugar === s, onchange: () => E.lugar = s }), h('span', {}, s))));
  if (E.persona.muestra) {
    const G = M.ENTRADAS, g = G[Math.floor(Math.random() * G.length)][0], sem = 1000 + Math.floor(Math.random() * 1e6), dibujo = { g, semilla: sem };
    return pon({}, h('h1', {}, '¿Qué dice Pablo?'), h('p', {}, 'Mira este momento e intenta adivinarlo. Después, pregunta a la aplicación.'), visor({ dibujo }, 'Ver el momento'), h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: async () => { const x = await M.ejemplo(g, sem); responde({ ...x, id: id(), foto: fotoDibujo(g, sem) }); } }, '¿Qué dice?'), h('button', { onclick: que }, 'Otro momento')), h('p', { class: 'nota' }, DEMO ? 'Pablo es un personaje dibujado. Esta versión no se puede usar con personas reales.' : 'Estás usando la persona dibujada. Para crear un diccionario de verdad, ve a Más y borra la muestra.'));
  }
  pon({}, h('h1', {}, `¿Qué dice ${nombre()}?`), camarada(b => responde(null, b)), h('p', {}, 'Que se le vean la cara y los brazos. Graba solo el gesto, de dos a seis segundos.'), h('button', { onclick: imita }, 'Mejor lo imito yo'), lugares);
}
// Buscar un gesto sin grabar a la persona: lo repite quien lo ha visto. No se guarda nada.
function imita() {
  pon({}, h('h1', {}, 'Haz tú el gesto'), camarada(async b => {
    let x; try { x = await analiza(b, pensando('Buscando algo parecido')); } catch { aviso('No he podido leer ese vídeo. Prueba a grabarlo otra vez.'); return imita(); }
    if (!x.gesto?.brazos) return pon({}, h('h1', {}, 'No te veo bien'), h('p', {}, 'Ponte donde se te vean la cabeza y las dos manos.'), h('button', { class: 'fuerte', onclick: imita }, 'Grabar otra vez'));
    const { imitador } = await import('./nucleo/imita.js'), ej = E.entradas.flatMap(e => enseñables(e).map(z => ({ id: z.id, clase: e.id, gesto: z.gesto }))), r = (await imitador(ej)).quien(x.gesto);
    pon({}, h('h1', {}, r.estado === 'nuevo' ? 'No encuentro nada parecido' : 'Quizá has visto esto'), r.estado === 'nuevo' && h('p', {}, 'Pregunta a su familia. Esto es lo que más se acerca:'), r.opciones.slice(0, 3).map(o => { const e = entrada(o.clase); return h('section', {}, h('p', { class: 'palabra' }, e.significado), visor(e.ejemplos.find(z => z.id === o.ejemplo), 'Ver el ejemplo'), hacer(e)); }), h('p', { class: 'nota' }, 'Al imitar se pierden detalles. Compara con el vídeo antes de fiarte. Lo que has grabado no se guarda.'), h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: imita }, 'Imitar otro gesto'), h('button', { class: 'suave', onclick: que }, 'Volver')));
  }, 'user'), h('p', {}, `Repite lo que ha hecho ${nombre()}, de cuerpo y de cara. Da igual con qué mano.`), h('button', { class: 'suave', onclick: que }, 'Volver'));
}
async function responde(x, blob) {
  if (blob) { const av = pensando('Mirando y escuchando'); try { x = { ...await analiza(blob, av), id: id(), blob }; } catch { aviso('No he podido leer ese vídeo. Prueba a grabarlo otra vez.'); return que(); } }
  if (!x.gesto && !x.sonido) return pon({}, h('h1', {}, 'No veo a nadie ni oigo nada'), h('p', {}, 'Acércate, busca más luz y graba de frente.'), h('button', { class: 'fuerte', onclick: que }, 'Grabar otra vez'));
  const r = E.cerebro.responde(x, contexto(E.entradas, E.lugar)), [a] = r.opciones, ea = entrada(a.clase), P = E.persona;
  const ej = o => { const e = entrada(o.clase); return e.ejemplos.find(z => z.id === o.ejemplo); };
  const comprueba = (P.si || P.no) && h('div', { class: 'sino' }, h('div', {}, h('b', {}, 'Sí'), P.si || 'Pregunta a su familia.'), h('div', {}, h('b', {}, 'No'), P.no || 'Pregunta a su familia.'));
  const eja = ej(a), compara = r.estado !== 'nuevo' && x.gesto && eja?.gesto && h('div', { class: 'compara' }, h('figure', {}, trazo(x.gesto, 'Camino de las manos en lo que has grabado'), h('figcaption', {}, P.muestra ? 'Las manos ahora' : 'Las manos en tu vídeo')), h('figure', {}, trazo(eja.gesto, 'Camino de las manos en el ejemplo de la familia'), h('figcaption', {}, `Las manos en «${ea.significado}»`)));
  let cuerpo;
  if (r.estado === 'claro') cuerpo = [h('p', {}, 'Se parece a cuando'), h('p', { class: 'palabra' }, ea.significado), visor(ej(a), 'Ver el ejemplo'), ea.dice && h('p', { class: 'dice' }, ea.dice), hacer(ea), compara];
  else if (r.estado === 'duda') cuerpo = [h('h2', {}, 'No está claro. Puede ser:'), r.opciones.slice(0, 3).filter((o, i) => i < 2 || o.prob > .12).map(o => { const e = entrada(o.clase); return h('section', {}, h('p', { class: 'palabra' }, e.significado), visor(ej(o), 'Ver el ejemplo'), hacer(e)); }), compara];
  else cuerpo = [h('p', { class: 'palabra' }, 'Esto no lo reconozco'), h('p', {}, `Se parece poco a lo que hay en el diccionario. Lo más seguro es preguntar a su familia${P.contacto ? ': ' + P.contacto : ''}.`), h('details', {}, h('summary', {}, 'Ver lo que más se acerca'), h('p', { class: 'palabra' }, ea.significado), visor(ej(a), 'Ver el ejemplo'))];
  const soloSonido = !x.gesto && h('p', { class: 'falta' }, 'Solo he oído el sonido, no he visto el gesto. Así me equivoco mucho.');
  const cierre = h('div', {}, h('h3', {}, '¿Era eso?'), h('div', { class: 'opciones' }, (r.estado === 'claro' ? [a] : r.opciones.slice(0, 3)).map(o => h('button', { onclick: () => fin(o.clase) }, entrada(o.clase).significado)), h('button', { onclick: () => otra() }, 'Era otra cosa'), h('button', { onclick: () => fin(null) }, 'No lo sé')));
  const otra = () => cierre.replaceChildren(h('h3', {}, '¿Qué era?'), h('div', { class: 'opciones' }, E.entradas.map(e => h('button', { onclick: () => fin(e.id) }, e.significado)), h('button', { onclick: () => fin('otra') }, 'No está en el diccionario')));
  const fin = async c => {
    if (E.persona.muestra) { aviso(c === x.dibujo.g ? 'Sí, era eso.' : c && c !== 'otra' ? `En realidad era: ${entrada(x.dibujo.g).significado.toLowerCase()}.` : `Era: ${entrada(x.dibujo.g).significado.toLowerCase()}.`); return que(); }
    if (c === null) return que();
    const k = x.id; if (x.blob) await A.guardaVideo('v:' + k, x.blob); const { blob, ...resto } = x; await A.guarda('p:' + k, { ...resto, creia: r.estado === 'nuevo' ? null : a.clase, dicen: c === 'otra' ? null : c, fecha: Date.now(), lugar: E.lugar });
    aviso('Guardado para que su familia lo revise.'); que();
  };
  pon({}, soloSonido, cuerpo, h('h3', {}, `Compruébalo con ${P.muestra ? 'Pablo' : nombre()}`), comprueba || h('p', {}, 'Ofréceselo y mira cómo reacciona.'), h('div', { class: 'pregunta' }, cierre), h('button', { class: 'suave', onclick: que }, 'Volver sin contestar'));
}
const hacer = e => e.hacer && h('div', { class: 'hacer' }, h('b', {}, 'Qué hacer'), e.hacer);

// ---------- Diccionario
const foto = e => { const x = enseñables(e).find(q => q.foto); return x ? h('img', { src: x.foto, alt: '' }) : h('span', { class: 'sinfoto' }); };
function diccionario() {
  pon({}, h('h1', {}, `El diccionario de ${nombre()}`), E.entradas.length ? h('ul', { class: 'entradas' }, E.entradas.map(e => h('li', {}, h('button', { class: 'entrada', onclick: () => ir('entrada/' + e.id) }, suTrazo(e) || foto(e), h('span', {}, h('strong', {}, e.significado), h('span', { class: 'dice' }, e.dice), enseñables(e).length < 3 && h('span', { class: 'falta' }, `Faltan ${3 - enseñables(e).length} vídeos para que pueda reconocerlo bien`)))))) : h('p', {}, 'Está vacío. Añade lo primero que le enseñarías a alguien que va a pasar la tarde con esa persona.'),
    !DEMO && h('button', { class: 'fuerte', onclick: () => ir('nueva') }, 'Añadir algo que dice'));
}
function ficha(e) {
  const nuevo = !e; e ??= { id: id(), creado: Date.now(), ejemplos: [] }; const f = h('p', { class: 'falta', role: 'alert' });
  pon({}, h('h1', {}, nuevo ? 'Algo que dice' : 'Cambiar el texto'), campo('significado', '¿Qué quiere decir?', 'Con las palabras de casa: «Quiere agua», «Le molesta el ruido».', e.significado), campo('dice', '¿Cómo lo dice?', 'El gesto y el sonido: «Se lleva la mano a la boca y hace mmm».', e.dice, true), campo('hacer', '¿Qué hay que hacer?', 'Lo que le dirías a alguien que se queda a su cargo.', e.hacer, true), campo('cuando', '¿Cuándo suele pasar?', 'Si no lo sabes, déjalo vacío.', e.cuando), f,
    h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: async () => { if (!vale('significado')) return f.textContent = 'Escribe qué quiere decir.'; for (const k of ['significado', 'dice', 'hacer', 'cuando']) e[k] = vale(k); await guardaEntrada(e); ir((nuevo ? 'ensenar/' : 'entrada/') + e.id); } }, nuevo ? 'Guardar y grabar vídeos' : 'Guardar'), h('button', { class: 'suave', onclick: () => history.back() }, 'Cancelar')));
}
function verEntrada(e) {
  pon({}, h('div', { class: 'cabecera' }, h('div', {}, h('h1', {}, e.significado), h('p', { class: 'dice' }, e.dice)), suTrazo(e)), hacer(e), e.cuando && h('p', {}, h('b', {}, 'Cuándo suele pasar. '), e.cuando),
    h('div', { class: 'fila' }, !E.persona.muestra && h('button', { class: 'fuerte', onclick: () => ir('ensenar/' + e.id) }, 'Añadir vídeos'), h('button', { onclick: () => ir('editar/' + e.id) }, 'Cambiar el texto')),
    h('h2', {}, enseñables(e).length === 1 ? '1 ejemplo' : `${enseñables(e).length} ejemplos`), h('div', { class: 'ejemplos' }, enseñables(e).map(x => h('div', {}, visor(x), h('div', {}, h('span', { class: 'nota' }, fecha(x.fecha)), h('button', { class: 'suave', onclick: async () => { if (await pregunta('¿Borrar este vídeo?', 'No se puede deshacer.', 'Borrar el vídeo', 'Cancelar', true)) { e.ejemplos = e.ejemplos.filter(q => q !== x); await guardaEntrada(e); await A.quita('v:' + x.id); verEntrada(e); } } }, 'Borrar'))))),
    e.ejemplos.some(x => x.reservado) && h('p', { class: 'nota' }, 'Hay vídeos apartados para la prueba con desconocidos. No se enseñan aquí.'),
    h('button', { class: 'peligro', onclick: async () => { if (await pregunta(`¿Borrar «${e.significado}»?`, 'Se borran también sus vídeos. No se puede deshacer.', 'Borrar', 'Cancelar', true)) { await A.quita('e:' + e.id, ...e.ejemplos.map(x => 'v:' + x.id)); E.entradas = E.entradas.filter(q => q !== e); rehaz(); ir('diccionario'); } } }, 'Borrar del diccionario'));
}
function ensenar(e) {
  if (!DEMO) prepara().catch(() => { }); const n = enseñables(e).length, c = n >= 3 && E.cerebro.confusiones().find(z => z.par.includes(e.id) && z.veces >= 2), otro = c && entrada(c.par.find(z => z !== e.id));
  pon({}, h('h1', {}, e.significado), h('p', {}, n < 3 ? `Graba el gesto cuando pase de verdad. Llevas ${n} de 3 vídeos.` : `Ya hay ${n} vídeos. Con cinco o más, de días distintos, se equivoca menos.`), otro && h('p', { class: 'falta' }, `Se confunde con «${otro.significado}». Graba más ejemplos de los dos, o júntalos si en realidad son lo mismo.`),
    camarada(async b => {
      const av = pensando('Mirando el vídeo'); let x; try { x = await analiza(b, av); } catch { aviso('No he podido leer ese vídeo.'); return ensenar(e); }
      const { visto, dur, ...r } = x, S = (k, t) => h('li', { class: visto[k] ? '' : 'no' }, visto[k] ? `Se ve: ${t}` : `No se ve: ${t}`), k = id();
      const g = h('video', { controls: true, playsInline: true }), u = URL.createObjectURL(b); g.src = u;
      pon({}, h('h1', {}, '¿Sirve este vídeo?'), h('div', { class: 'visor' }, g), h('ul', { class: 'visto' }, S('cuerpo', 'el cuerpo'), S('manos', 'las manos'), S('cara', 'la cara'), h('li', { class: visto.sonido ? '' : 'no' }, visto.sonido ? 'Se oye el sonido' : 'No se oye ningún sonido')),
        !visto.cuerpo && h('p', { class: 'falta' }, visto.sonido ? 'Sin ver el cuerpo solo puedo guiarme por el sonido, y así me equivoco mucho.' : 'No se ve ni se oye nada que pueda aprender. Sirve para el diccionario, pero no para reconocerlo.'),
        h('div', { class: 'pila' }, h('button', { class: 'fuerte', onclick: async ev => { ev.currentTarget.disabled = true; await A.guardaVideo('v:' + k, b); e.ejemplos.push({ ...r, id: k, visto, fecha: Date.now(), lugar: E.lugar }); await guardaEntrada(e); ensenar(e); } }, 'Guardar'), h('button', { onclick: () => ensenar(e) }, 'Descartar y grabar otro'))); alSalir(g, () => suelta(g, u));
    }), h('button', { onclick: () => ir('entrada/' + e.id) }, 'Terminar por ahora'));
}

// ---------- Pasaporte
function pasaporte() {
  const P = E.persona, d = (t, v) => v && h('p', {}, h('b', {}, t + ' '), v);
  pon({}, h('div', { class: 'pasaporte' }, h('h1', {}, `Soy ${P.muestra ? 'Pablo' : nombre()}`), h('p', {}, 'No hablo con palabras, pero digo muchas cosas. Esta hoja la ha escrito mi familia.'), d('Para acercarte a mí:', P.saluda), d('Ten en cuenta:', P.ojo), d('Si no me entiendes, llama a:', P.contacto),
    h('h2', {}, 'Así digo que sí y que no'), h('div', { class: 'sino' }, h('div', {}, h('b', {}, 'Sí'), P.si || '…'), h('div', {}, h('b', {}, 'No'), P.no || '…')),
    E.entradas.map(e => h('article', {}, suTrazo(e) || foto(e), h('div', {}, h('h2', {}, e.significado), h('p', { class: 'dice' }, e.dice), e.hacer && h('p', {}, h('b', {}, 'Qué hacer. '), e.hacer), e.cuando && h('p', {}, h('b', {}, 'Cuándo. '), e.cuando)))),
    h('p', { class: 'nota' }, `Actualizado el ${fecha(Date.now())}. Pregúntame siempre: esta hoja ayuda, pero la última palabra la tengo yo.`)),
    h('div', { class: 'fila noimp' }, h('button', { class: 'fuerte', onclick: () => print() }, 'Imprimir o guardar en PDF'), h('button', { onclick: () => ir('persona') }, 'Cambiar sus datos')));
}
function persona() {
  const P = E.persona; pon({}, h('h1', {}, `Sobre ${nombre()}`), h('p', {}, 'Sale en su pasaporte. Escribe lo que necesita saber quien llega por primera vez.'), campo('nombre', 'Nombre', null, P.nombre), campo('si', '¿Cómo dice que sí?', null, P.si), campo('no', '¿Cómo dice que no?', null, P.no), campo('saluda', '¿Cómo hay que acercarse?', null, P.saluda, true), campo('ojo', '¿Qué hay que tener en cuenta?', 'Tiempos, ruidos, cosas que le asustan.', P.ojo, true), campo('contacto', '¿A quién se llama si no se le entiende?', 'Nombre y teléfono.', P.contacto),
    h('button', { class: 'fuerte', onclick: async () => { for (const k of ['nombre', 'si', 'no', 'saluda', 'ojo', 'contacto']) P[k] = vale(k) || (k === 'nombre' ? P.nombre : ''); await A.guarda('persona', P); document.title = 'Lo que dice ' + P.nombre; ir(E.entradas.length ? 'pasaporte' : 'nueva'); } }, 'Guardar'));
}

// ---------- Más
async function mas() {
  const p = (await A.claves('p:')).length, L = (t, d, f, n) => h('li', {}, h('button', { onclick: f }, h('span', {}, t, h('small', {}, d)), n ? h('span', { class: 'cuenta' }, n) : null));
  pon({}, h('h1', {}, 'Más'), h('ul', { class: 'lista' },
    L('Momentos por revisar', 'Lo que han grabado otros y la familia tiene que confirmar', () => ir('revisar'), p), L(`Datos de ${nombre()}`, 'Cómo dice sí y no, cómo acercarse, a quién llamar', () => ir('persona')), L('Prueba con desconocidos', 'Mide si alguien que no le conoce le entiende mejor', () => ir('prueba')),
    L('Copia para otro móvil', 'Un archivo cifrado para el cole, el hospital o un familiar', copia), !DEMO && L('Abrir una copia', 'Sustituye lo que hay en este aparato', abreCopia), L('Cómo funciona y en qué falla', 'Léelo antes de fiarte', () => ir('limites')),
    !E.persona.muestra && L('Cambiar la contraseña', 'Las copias que ya diste siguen con la antigua', () => ir('clave')), !E.persona.muestra && L('Cerrar con contraseña', 'Por si dejas el móvil a alguien', () => { A.cerrar(); Object.assign(E, { persona: null, entradas: [], cerebro: null }); candado(); }),
    L(DEMO ? 'Salir y borrar la muestra' : E.persona.muestra ? 'Borrar la muestra y empezar' : 'Borrarlo todo', DEMO ? 'Quita a Pablo de este navegador' : E.persona.muestra ? 'Para crear el diccionario de una persona real' : 'Borra los vídeos y el diccionario de este aparato', async () => { if (await pregunta(E.persona.muestra ? '¿Borrar la persona dibujada?' : '¿Borrar todo?', E.persona.muestra ? 'Volverás a la pantalla del principio.' : 'Se borran los vídeos y el diccionario de este aparato. Si no tienes una copia, no se pueden recuperar.', 'Borrar', 'Cancelar', true)) { await A.borraTodo(); Object.assign(E, { persona: null, entradas: [], cerebro: null }); history.replaceState(null, '', '#'); portada(); } })));
}
async function copia() { if (await pregunta('Copia para otro móvil', E.persona.muestra ? 'Esta copia lleva la persona dibujada. Su contraseña es «' + CLAVE_MUESTRA + '».' : 'Lleva todos los vídeos. Se abre con tu contraseña, así que dásela solo a quien deba verlos y por otra vía, nunca en el mismo mensaje.', 'Guardar la copia')) baja(await A.copia(), `${nombre().replace(/[^\p{L}\d]+/gu, '-').replace(/-$/, '')}-${new Date().toISOString().slice(0, 10)}.pablo`); }
async function revisar() {
  const ks = await A.claves('p:'); if (!ks.length) return pon({}, h('h1', {}, 'Momentos por revisar'), h('p', {}, 'No hay ninguno. Cuando alguien use «¿Qué dice?» y conteste qué era, aparecerá aquí para que lo confirmes.'));
  const k = ks[0], x = await A.saca(k), t = c => c ? entrada(c)?.significado || 'algo ya borrado' : 'algo que no está en el diccionario', acepta = async e => { const { creia, dicen, ...r } = x; e.ejemplos.push(r); await guardaEntrada(e); await A.quita(k); aviso('Añadido como ejemplo.'); revisar(); };
  pon({}, h('h1', {}, 'Momentos por revisar'), h('p', {}, ks.length === 1 ? 'Queda 1.' : `Quedan ${ks.length}.`), visor(x), h('p', {}, `Quien lo grabó dice que era: ${t(x.dicen)}. La aplicación creía: ${x.creia ? t(x.creia) : 'nada, no lo reconoció'}.`), h('h2', {}, '¿Qué decía de verdad?'), h('div', { class: 'opciones' }, E.entradas.map(e => h('button', { onclick: () => acepta(e) }, e.significado)), h('button', { class: 'peligro', onclick: async () => { await A.quita(k, 'v:' + x.id); revisar(); } }, 'No sirve, borrarlo')));
}
function clave() {
  const f = h('p', { class: 'falta', role: 'alert' }); pon({}, h('h1', {}, 'Cambiar la contraseña'), campo('v', 'La de ahora', null, '', false, 'password'), campo('n', 'La nueva', 'Ocho letras o números como mínimo.', '', false, 'password'), campo('n2', 'Repite la nueva', null, '', false, 'password'), f,
    h('button', { class: 'fuerte', onclick: async () => { f.textContent = $('#n').value.length < 8 ? 'La nueva es demasiado corta.' : $('#n').value !== $('#n2').value ? 'Las nuevas no son iguales.' : ''; if (f.textContent) return; if (await A.cambia($('#v').value, $('#n').value)) { aviso('Contraseña cambiada.'); ir('mas'); } else f.textContent = 'La de ahora no es esa.'; } }, 'Cambiar'));
}
function limites() {
  pon({}, h('h1', {}, 'Cómo funciona y en qué falla'), h('p', {}, 'La aplicación compara lo que grabas con los vídeos que guardó la familia y enseña el más parecido. No lee la mente ni traduce: busca parecidos.'), h('p', {}, 'Los dibujos rojos y azules son el camino que hicieron las manos: rojo la izquierda, azul la derecha. Empiezan finos y acaban gruesos.'),
    h('h2', {}, 'En qué falla'), h('ul', {}, h('li', {}, 'El sonido solo distingue muy poco. En nuestra prueba con grabaciones reales de ocho personas que apenas hablan, acertó poco más que el azar. Necesita ver el gesto.'), h('li', {}, 'Con gestos amplios de ocho estudiantes sin discapacidad acertó casi siempre. Con personas que no hablan todavía no se sabe.'), h('li', {}, 'Si le enseñas un gesto que no conoce, a veces dice que se parece a otro.'), h('li', {}, 'Los gestos cambian con el cansancio, la postura o la medicación. Añade vídeos nuevos de vez en cuando.'), h('li', {}, 'Todavía no se ha probado con familias. Úsala como ayuda, nunca como única guía.')),
    h('h2', {}, 'Para qué no sirve'), h('ul', {}, h('li', {}, 'No diagnostica ni mide el dolor. Si crees que le duele algo o le pasa algo grave, llama a un médico o al 112 sin esperar a la aplicación.'), h('li', {}, 'No detecta emociones.'), h('li', {}, 'No sustituye a la logopedia ni a otros sistemas de comunicación, como los pictogramas.'), h('li', {}, 'No sirve para decidir ni consentir nada en nombre de la persona.')),
    h('h2', {}, 'Tus vídeos'), h('p', {}, 'Se guardan cifrados en este aparato. La aplicación no tiene servidor, no usa anuncios ni estadísticas y el navegador le impide conectarse a otros sitios. Si borras los datos del navegador, se pierden: guarda una copia.'));
}

// ---------- Rutas
const MENU = [['que', '¿Qué dice?'], ['diccionario', 'Diccionario'], ['pasaporte', 'Pasaporte'], ['mas', 'Más']];
const RUTAS = { que, diccionario, pasaporte, mas, persona, revisar, clave, limites, prueba: () => pantallaPrueba(), nueva: () => ficha(), entrada: verEntrada, editar: ficha, ensenar };
export const ir = r => { if (location.hash === '#' + r) pinta(); else location.hash = r; };
function pinta() {
  if (!E.persona) return; const [r, i] = location.hash.slice(1).split('/'), f = RUTAS[r] || que, e = i && entrada(i); if (['entrada', 'editar', 'ensenar'].includes(r) && !e) return ir('diccionario'); if (DEMO && ['nueva', 'ensenar'].includes(r)) return ir('diccionario');
  const de = { que: 'que', diccionario: 'diccionario', nueva: 'diccionario', entrada: 'diccionario', editar: 'diccionario', ensenar: 'diccionario', pasaporte: 'pasaporte' }[RUTAS[r] ? r : 'que'] || 'mas';
  $('#menu').replaceChildren(...MENU.map(([k, t]) => h('a', { href: '#' + k, 'aria-current': k === de ? 'page' : null }, t))); f(e);
}
addEventListener('hashchange', pinta);
let ido; document.addEventListener('visibilitychange', () => { if (document.hidden) ido = Date.now(); else if (E.persona && !E.persona.muestra && Date.now() - ido > 3e5) location.reload(); });
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => { });
if (!await A.hayDatos()) portada(); else if (await A.entra(CLAVE_MUESTRA)) { await carga(); pinta(); } else candado();
