// ¿Se parece lo que ha hecho una persona al gesto de un personaje? Solo cuenta el recorrido de los brazos y la cabeza,
// porque los dedos de un dibujo no dicen nada. Se admite el gesto en espejo, que es como copia todo el mundo.
import { dtw } from './gestos.js';

// brazos: [codo izq x y, codo der x y, muñeca izq x y, muñeca der x y] y después sus velocidades.
export function espejo(v) { const o = new Array(v.length); for (let b = 0; b < v.length; b += 8) for (let k = 0; k < 4; k++) { const de = b + (k ^ 1) * 2, a = b + k * 2; o[a] = -v[de]; o[a + 1] = v[de + 1]; } return o; }
const PESO = [.35, .35, .35, .35, 1, 1, 1, 1, .2, .2, .2, .2, .55, .55, .55, .55];
const pesa = s => s.map(v => v.map((x, k) => x * PESO[k]));
const recorrido = s => { let m = 0; for (const [a, b] of [[4, 5], [6, 7]]) { const xs = s.map(v => v[a]), ys = s.map(v => v[b]); m = Math.max(m, Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))); } return m; };

export function parecido(persona, modelo) {
  if (!persona?.brazos || !modelo?.brazos) return Infinity;
  const p = persona.brazos.map(v => Array.from(v)), m = pesa(modelo.brazos.map(v => Array.from(v)));
  return Math.min(dtw(pesa(p), m, .45), dtw(pesa(p.map(espejo)), m, .45));
}
// Elegidos con las personas 1-4 de UTD-MHAD y comprobados con las 5-8 (medicion/mide-copia.mjs).
export const CERCA = .44, MARGEN = 1.05, QUIETO = .45;
// El mismo movimiento algo más pequeño y algo más grande, porque nadie lo copia del mismo tamaño.
export function tallas(r) { const R = Array.from(r.brazos[0]).slice(0, 8); return [.8, 1, 1.15].map(k => ({ brazos: r.brazos.map(v => Array.from(v, (x, i) => i < 8 ? R[i] + (x - R[i]) * k : x * k)) })); }
// modelos: { gesto: [rasgos, rasgos…] }. Devuelve el orden y si se da por bueno el gesto pedido.
export function juzga(persona, modelos, pedido) {
  if (!persona?.brazos || recorrido(persona.brazos) < QUIETO) return { estado: 'quieto', orden: [] };
  const orden = Object.entries(modelos).map(([g, v]) => ({ g, d: Math.min(...v.map(m => parecido(persona, m))) })).sort((a, b) => a.d - b.d), yo = orden.find(o => o.g === pedido), otro = orden.find(o => o.g !== pedido);
  const estado = yo === orden[0] && yo.d < CERCA && otro.d > yo.d * MARGEN ? 'bien' : yo === orden[0] || yo.d < orden[0].d * MARGEN ? 'duda' : orden[0].d < CERCA * 1.3 ? 'otro' : 'duda';
  return { estado, orden };
}
