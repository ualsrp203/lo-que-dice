// La «huella» de un gesto: 96 números que salen parecidos cuando dos personas hacen el mismo gesto. Red pequeña entrenada con PopSign ASL (CC BY 4.0); ver entrena/.
let red = null, promesa;
export const lista = () => !!red;
export function carga(datos) { // sin argumento la pide junto a la aplicación; en las pruebas se le pasan los bytes
  if (datos) { red = abre(datos); return Promise.resolve(true); }
  return promesa ??= fetch(new URL('../modelos/huella.bin', import.meta.url)).then(r => { if (!r.ok) throw new Error('huella'); return r.arrayBuffer(); }).then(b => { red = abre(b); return true; }).catch(() => { promesa = null; return false; });
}
export function apaga() { red = null; promesa = null; }
function abre(b) {
  if (ArrayBuffer.isView(b)) b = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength); const n = new DataView(b).getUint32(0, true), c = JSON.parse(new TextDecoder().decode(new Uint8Array(b, 4, n))); let p = 4 + n;
  const capas = c.capas.map(({ f }) => { const s = f[0], por = f.slice(1).reduce((x, y) => x * y, 1), e = new Float32Array(b, p, s), sesgo = new Float32Array(b, p + 4 * s, s), q = new Int8Array(b, p + 8 * s, s * por), w = new Float32Array(s * por); for (let i = 0; i < s; i++) for (let j = 0; j < por; j++) w[i * por + j] = q[i * por + j] * e[i]; p += 8 * s + s * por; p += (4 - (p - 4 - n) % 4) % 4; return { w, sesgo, f }; });
  return { T: c.T, esc: c.esc, conv: capas.slice(0, -1), z: capas.at(-1) };
}
const MEDIDAS = [['brazos', 8], ['manos', 26], ['cabeza', 5]];
// Convolución de ancho 5 con relleno de 2. x va por canales: x[canal * n + instante].
function conv({ w, sesgo, f: [s, e] }, x, n) {
  const y = new Float32Array(s * n);
  for (let i = 0; i < s; i++) for (let t = 0; t < n; t++) { let a = sesgo[i]; for (let c = 0; c < e; c++) { const o = (i * e + c) * 5, d = c * n; for (let k = 0; k < 5; k++) { const u = t + k - 2; if (u >= 0 && u < n) a += w[o + k] * x[d + u]; } } y[i * n + t] = a > 0 ? a : 0; }
  return y;
}
function mitad(x, n) { const m = n >> 1, C = x.length / n, y = new Float32Array(C * m); for (let c = 0; c < C; c++) for (let t = 0; t < m; t++) y[c * m + t] = (x[c * n + 2 * t] + x[c * n + 2 * t + 1]) / 2; return y; }
export function huella(gesto) {
  if (!red || !gesto?.brazos || gesto.brazos.length < 5) return null;
  const { T, esc, conv: K, z } = red, m = gesto.brazos.length, D = 39, x = new Float32Array(2 * D * T);
  for (let t = 0; t < T; t++) { const u = t * (m - 1) / (T - 1), i = Math.min(Math.floor(u), m - 2), a = u - i; let c = 0; for (const [b, k] of MEDIDAS) { const g = gesto[b]; for (let j = 0; j < k; j++, c++) x[c * T + t] = g ? (g[i][j] * (1 - a) + g[i + 1][j] * a) * esc[c] : 0; } }
  for (let c = 0; c < D; c++) for (let t = 1; t < T - 1; t++) x[(D + c) * T + t] = (x[c * T + t + 1] - x[c * T + t - 1]) * 3;
  let n = T, y = conv(K[0], x, n);
  for (let i = 1; i < K.length; i++) { const r = conv(K[i], y, n); for (let j = 0; j < y.length; j++) y[j] += r[j]; if (i === 1 || i === 3) { y = mitad(y, n); n >>= 1; } }
  const C = y.length / n, v = new Float32Array(2 * C); for (let c = 0; c < C; c++) { let s = 0, q = -Infinity; for (let t = 0; t < n; t++) { const a = y[c * n + t]; s += a; if (a > q) q = a; } v[c] = s / n; v[C + c] = q; }
  const h = new Float32Array(z.f[0]); let s = 0; for (let i = 0; i < h.length; i++) { let a = z.sesgo[i]; for (let j = 0; j < v.length; j++) a += z.w[i * v.length + j] * v[j]; h[i] = a; s += a * a; } s = Math.sqrt(s) || 1; return h.map(a => a / s);
}
