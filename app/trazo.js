// El trazo de un gesto: el camino que hacen las dos manos, medido en anchos de hombro. Rojo, la mano izquierda; azul, la derecha.
// Sale de los mismos datos con los que la app compara, así que vale igual para un vídeo real que para el dibujo.
const NS = 'http://www.w3.org/2000/svg';
export const ROJO = '#D8321F', AZUL = '#2347C5';

// Puntos suavizados de una mano: k = 4 (izquierda) o 6 (derecha) dentro de «brazos».
export function camino(gesto, k) {
  const b = gesto?.brazos; if (!b) return [];
  const p = b.map(v => [v[k], v[k + 1]]); if (p.length < 3) return [];
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]); if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < .35) return [];
  return ida(suaviza(suaviza(p)));
}
// Solo el viaje hasta el gesto, sin la vuelta al reposo, y sin puntos amontonados.
export function ida(p, paso = .07) {
  const d = p.map(q => Math.hypot(q[0] - p[0][0], q[1] - p[0][1])), m = Math.max(...d); let z = d.length - 1; while (z > 2 && d[z] < .82 * m) z--;
  const o = [p[0]]; for (const q of p.slice(1, z + 1)) if (Math.hypot(q[0] - o.at(-1)[0], q[1] - o.at(-1)[1]) >= paso) o.push(q); return o.length > 2 ? o : p.slice(0, z + 1);
}
const suaviza = p => p.map((_, i) => { const v = p.slice(Math.max(0, i - 1), i + 2); return [0, 1].map(j => v.reduce((s, q) => s + q[j], 0) / v.length); });

// Contorno de un trazo que empieza fino y acaba grueso: así se ve hacia dónde va la mano.
export function contorno(p, a = .05, z = .2) {
  const I = [], D = [], n = p.length;
  p.forEach((q, i) => { const u = p[Math.max(0, i - 1)], v = p[Math.min(n - 1, i + 1)], l = Math.hypot(v[0] - u[0], v[1] - u[1]) || 1, w = (a + (z - a) * i / (n - 1)) / 2, x = -(v[1] - u[1]) / l * w, y = (v[0] - u[0]) / l * w; I.push([q[0] + x, q[1] + y]); D.unshift([q[0] - x, q[1] - y]); });
  return I.concat(D);
}
const f = v => v.toFixed(3);

export function trazo(gesto, titulo) {
  const s = document.createElementNS(NS, 'svg'), pon = (n, o) => { const e = document.createElementNS(NS, n); for (const k in o) e.setAttribute(k, o[k]); s.append(e); };
  s.setAttribute('viewBox', '-1.95 -1.5 3.9 3.4'); s.setAttribute('class', 'trazo'); if (titulo) { s.setAttribute('role', 'img'); s.setAttribute('aria-label', titulo); } else s.setAttribute('aria-hidden', 'true');
  pon('path', { d: 'M-.98 1.98C-1 .9-.9.16-.5.06-.32.02-.2-.04-.18-.24M.98 1.98C1 .9.9.16.5.06.32.02.2-.04.18-.24', class: 'cuerpo' }); pon('ellipse', { cx: 0, cy: -.72, rx: .42, ry: .5, class: 'cuerpo' });
  for (const [k, c] of [[4, ROJO], [6, AZUL]]) {
    const p = camino(gesto, k), n = p.length; if (!n) continue;
    // Tramos cortos que se van ensanchando, unidos por el punto medio para que la curva no haga esquinas.
    for (let i = 0; i < n - 1; i++) { const m = u => [(p[u][0] + p[u + 1][0]) / 2, (p[u][1] + p[u + 1][1]) / 2], a = i ? m(i - 1) : p[0], z = i < n - 2 ? m(i) : p[n - 1]; pon('path', { d: `M${f(a[0])} ${f(a[1])}Q${f(p[i][0])} ${f(p[i][1])} ${f(z[0])} ${f(z[1])}`, fill: 'none', stroke: c, 'stroke-width': f(.06 + .16 * i / Math.max(1, n - 2)), 'stroke-linecap': 'round' }); }
  }
  return s;
}
