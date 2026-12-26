// Consultar un gesto imitándolo: quien lo ha visto lo repite delante de la cámara y se busca en el diccionario de la persona.
// Así no hace falta grabar a quien no habla cada vez que se duda. Es más difícil que reconocer a la propia persona, y por eso aquí entra la «huella».
import { Cerebro } from './cerebro.js';
import { carga } from './huella.js';
import { espejo } from './copia.js';
export const PESO = .5; // elegido con medicion/mide-huella.mjs

// Quien imita de frente suele hacerlo como en un espejo, con el otro brazo. Se prueban las dos versiones.
export function reflejo(g) {
  const mitades = (v, f) => { const n = v.length >> 1; return [...f(v.slice(0, n)), ...f(v.slice(n))]; }, mano = m => m.map((x, i) => i % 2 && i ? -x : x); // [se ve, x y, x y…]
  return { brazos: g.brazos.map(v => espejo(Array.from(v))), manos: g.manos?.map(v => mitades(Array.from(v), m => [...mano(m.slice(13)), ...mano(m.slice(0, 13))])) ?? null, cabeza: g.cabeza?.map(v => mitades(Array.from(v), ([x, y, a, b, c]) => [-x, y, -a, -b, c])) ?? null, cara: null };
}
export async function imitador(ejemplos) {
  await carga(); const c = new Cerebro(ejemplos.filter(x => x.gesto?.brazos).map(x => ({ ...x, gesto: { ...x.gesto, cara: null }, sonido: null })), { huella: PESO });
  return { cerebro: c, quien(gesto) { const a = c.responde({ gesto: { ...gesto, cara: null }, sonido: null }), b = c.responde({ gesto: reflejo(gesto), sonido: null }); return b.cerca < a.cerca ? b : a; } };
}
