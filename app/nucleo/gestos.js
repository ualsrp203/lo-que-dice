// Convierte los puntos del cuerpo en rasgos comparables y mide cuánto se parecen dos gestos.
// Son funciones puras: las usan igual la app y la medición en Node.

export const CARA = ['jawOpen', 'mouthSmileLeft', 'mouthSmileRight', 'mouthFrownLeft', 'mouthFrownRight', 'mouthPucker', 'mouthFunnel',
  'mouthRollLower', 'mouthPressLeft', 'cheekPuff', 'browInnerUp', 'browDownLeft', 'eyeBlinkLeft', 'eyeBlinkRight',
  'eyeLookUpLeft', 'eyeLookDownLeft', 'eyeLookInLeft', 'eyeLookOutLeft'];
export const FPS = 10;
export const BLOQUES = ['brazos', 'manos', 'cabeza', 'cara'];

// Un fotograma crudo: { c: 33 puntos [x,y,vis] | null, i: mano izquierda 21 [x,y] | null, d: mano derecha, f: gestos de la cara | null }.
// x va de 0 a 1 y la y viene ya multiplicada por alto/ancho para que las proporciones sean reales.
export function rasgos(fotogramas) {
  const n = fotogramas.length, r = { brazos: [], manos: [], cabeza: [], cara: [], n };
  let base = null;
  const anchos = fotogramas.filter(f => f.c).map(f => dist(f.c[11], f.c[12])).sort((a, b) => a - b);
  const ancho = anchos.length ? Math.max(anchos[anchos.length >> 1], .04) : 1;
  let ub = null, uh = null, uc = null, um = null;
  for (const f of fotogramas) {
    if (f.c) {
      const [hi, hd] = [f.c[11], f.c[12]], cx = (hi[0] + hd[0]) / 2, cy = (hi[1] + hd[1]) / 2;
      base = [cx, cy];
      // Si una muñeca no se ve (fuera del encuadre), se supone en reposo en vez de creer una posición inventada.
      const p = (k, rx, ry) => f.c[k][2] < .35 ? [rx, ry] : [tope((f.c[k][0] - cx) / ancho, 3), tope((f.c[k][1] - cy) / ancho, 3)];
      ub = [...p(13, .6, .9), ...p(14, -.6, .9), ...p(15, .6, 1.7), ...p(16, -.6, 1.7)];
      const [na, oi, od] = [f.c[0], f.c[7], f.c[8]], ore = Math.max(dist(oi, od), .25 * ancho);
      uc = [(na[0] - cx) / ancho, (na[1] - cy) / ancho, Math.atan2(oi[1] - od[1], Math.max(oi[0] - od[0], 1e-3)),
        tope((na[0] - (oi[0] + od[0]) / 2) / ore, 1.5), tope((na[1] - (oi[1] + od[1]) / 2) / ore, 1.5)];
    }
    um = [...mano(f.i), ...mano(f.d)];
    if (f.f) uh = f.f.slice();
    r.brazos.push(ub); r.manos.push(um); r.cabeza.push(uc); r.cara.push(uh);
  }
  for (const b of BLOQUES) r[b] = rellena(r[b]);
  return recorta(r);
}

function mano(m) {
  if (!m) return Array(13).fill(0);
  const t = Math.max(dist(m[0], m[9]), 1e-3), v = [1];
  for (const k of [4, 8, 12, 16, 20]) v.push(tope((m[k][0] - m[0][0]) / t, 2.5), tope((m[k][1] - m[0][1]) / t, 2.5));
  return [...v, tope((m[5][0] - m[17][0]) / t, 1.5), tope((m[5][1] - m[17][1]) / t, 1.5)];
}
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]);
const tope = (v, m) => Math.max(-m, Math.min(m, v));

// Los huecos del principio se rellenan con el primer valor bueno. Si nunca se vio, el bloque queda vacío.
function rellena(s) {
  const p = s.find(Boolean); if (!p) return null;
  let u = p; return s.map(v => (u = v || u));
}

// Quita el tiempo quieto de antes y después. Si apenas hay movimiento (un gesto que se mantiene), lo deja entero.
function recorta(r) {
  const n = r.n, e = Array(n).fill(0);
  for (const [b, w] of [['brazos', 1], ['manos', .35], ['cabeza', 1.5], ['cara', .6]]) {
    const s = r[b]; if (!s) continue;
    for (let t = 1; t < n; t++) { let a = 0; for (let k = 0; k < s[t].length; k++) a += (s[t][k] - s[t - 1][k]) ** 2; e[t] += w * Math.sqrt(a); }
  }
  const o = e.slice().sort((a, b) => a - b), pico = o[Math.floor(n * .95)] || 0, suelo = o[Math.floor(n * .2)] || 0, u = suelo + .2 * (pico - suelo);
  let a = e.findIndex(v => v > u), z = n - 1 - e.slice().reverse().findIndex(v => v > u);
  if (pico < .06 || a < 0 || z - a < 4) { a = 0; z = n - 1; }
  a = Math.max(0, a - 2); z = Math.min(n - 1, z + 2);
  const q = { n: z - a + 1 };
  for (const b of BLOQUES) q[b] = r[b] ? conVelocidad(r[b].slice(a, z + 1), VEL[b]) : null;
  return q;
}
export const VEL = { brazos: 1, manos: .3, cabeza: 1.5, cara: .3 };
function conVelocidad(s, w) {
  return s.map((v, t) => { const a = s[Math.max(0, t - 1)], b = s[Math.min(s.length - 1, t + 1)]; return Float32Array.from([...v, ...v.map((_, k) => w * (b[k] - a[k]))]); });
}

// Distancia entre dos secuencias permitiendo que una vaya más rápida que la otra (DTW con banda).
export function dtw(a, b, banda = .3) {
  const n = a.length, m = b.length, w = Math.max(Math.ceil(banda * Math.max(n, m)), Math.abs(n - m) + 2), D = a[0].length;
  let p = new Float64Array(m + 1).fill(Infinity), q = new Float64Array(m + 1); p[0] = 0;
  for (let i = 1; i <= n; i++) {
    q.fill(Infinity);
    const c = Math.round(i * m / n), x = a[i - 1];
    for (let j = Math.max(1, c - w), z = Math.min(m, c + w); j <= z; j++) {
      const y = b[j - 1]; let s = 0;
      for (let k = 0; k < D; k++) { const d = x[k] - y[k]; s += d * d; }
      q[j] = Math.sqrt(s) + Math.min(p[j - 1], p[j], q[j - 1]);
    }
    [p, q] = [q, p];
  }
  return p[m] / (n + m);
}
