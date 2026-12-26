// Dibuja a los personajes a lápiz sobre un lienzo, a partir de los puntos del cuerpo. Todo son curvas: no hay imágenes.
import { CARA } from './nucleo/gestos.js';
import { contorno, ROJO, AZUL } from './trazo.js';
import { dado } from './personajes.js';

const TINTA = '#16235A', PI = Math.PI;
export const ASPECTO = {
  pablo: { piel: '#F6CFAE', rubor: '#EE9C86', ropa: AZUL, papel: '#fff', fondo: '#E3EBF8', dibujo: 'rayas', cuello: 'redondo', pelo: 'puas', colorPelo: TINTA, ancho: 1, alto: 1, pantalon: '#8A5A2B' },
  vera: { piel: '#9A6240', rubor: '#C2694A', ropa: '#17855A', papel: '#FFF', fondo: '#DFF1E7', dibujo: 'lunares', cuello: 'peto', pelo: 'monos', colorPelo: '#2B1A14', ancho: 1.12, alto: .98, silla: true },
  tomas: { piel: '#F3C9AD', rubor: '#E08B76', ropa: '#C98200', papel: '#FFF3D3', fondo: '#FBF0D2', dibujo: 'cuadros', cuello: 'camisa', pelo: 'cano', colorPelo: '#E9ECF2', ancho: 1.02, alto: 1.04, gafas: true, bigote: true, edad: true, pantalon: '#5B6472' },
  noa: { piel: '#DDA477', rubor: '#D9745C', ropa: '#C93A6E', papel: '#fff', fondo: '#FBE4EC', dibujo: 'picos', cuello: 'capucha', pelo: 'largo', colorPelo: '#5A2E1C', ancho: .96, alto: 1.02, cascos: true, pantalon: '#3E63C9' },
};

// rastro: fotogramas ya vistos, para dejar pintado el camino de las manos. fondo: null para dejarlo transparente. pulso: número que cambia el temblor del lápiz.
export function pinta(x, f, W, H, { quien = 'pablo', rastro = [], fondo, pulso } = {}) {
  const A = ASPECTO[quien], Z = 1.26, M = Math.min(W, H * 1.08) * Z, p = q => [W / 2 + (q[0] - .5) * M, H * .46 + (q[1] - .42) * M], a = p(f.c[11]), b = p(f.c[12]), e = Math.hypot(a[0] - b[0], a[1] - b[1]), hx = (a[0] + b[0]) / 2, hy = (a[1] + b[1]) / 2;
  const cara = n => f.f[CARA.indexOf(n)] || 0, r = dado(7 + (pulso ?? (rastro.length / 3 | 0)) % 4), t = (n = .01) => (r() - .5) * e * n * 2;
  const linea = (g, c = TINTA) => { x.lineWidth = e * g; x.strokeStyle = c; }, forma = (fn, relleno, g = .038, c) => { x.beginPath(); fn(); if (relleno) { x.fillStyle = relleno; x.fill(); } if (g) { linea(g, c); x.stroke(); } };
  if (fondo === null) x.clearRect(0, 0, W, H); else { x.fillStyle = fondo || A.fondo; x.fillRect(0, 0, W, H); }
  x.lineCap = x.lineJoin = 'round';
  const [nx, ny] = p(f.c[0]), o1 = p(f.c[7]), o2 = p(f.c[8]), giro = Math.atan2(o1[1] - o2[1], o1[0] - o2[0]), R = e * .5, cabeza = fn => { x.save(); x.translate(nx, ny - R * .12); x.rotate(giro); x.scale(A.ancho, A.alto); fn(); x.restore(); };

  if (A.silla) silla(x, hx, hy, e, forma);
  if (A.pelo === 'largo') cabeza(() => forma(() => { x.moveTo(-R * .9, -R * .5); x.bezierCurveTo(-R * 1.5, R * .4, -R * 1.25, R * 1.5, -R * 1.18, R * 2.2); x.quadraticCurveTo(0, R * 2.5, R * 1.18, R * 2.2); x.bezierCurveTo(R * 1.25, R * 1.5, R * 1.5, R * .4, R * .9, -R * .5); x.closePath(); }, A.colorPelo));
  if (A.pelo === 'monos') cabeza(() => { for (const s of [-1, 1]) forma(() => rizo(x, s * R * .98, -R * .86, R * .5, 9, s, r), A.colorPelo); });

  // Cuerpo
  const torso = new Path2D(), w = e * .63;
  torso.moveTo(hx - e * .2, hy - e * .2); torso.quadraticCurveTo(hx - e * .24, hy - e * .06, hx - w + t(), hy + e * .1); torso.quadraticCurveTo(hx - w * 1.1, hy + e, hx - w * 1.02 + t(), H + 20); torso.lineTo(hx + w * 1.02 + t(), H + 20); torso.quadraticCurveTo(hx + w * 1.1, hy + e, hx + w + t(), hy + e * .1); torso.quadraticCurveTo(hx + e * .24, hy - e * .06, hx + e * .2, hy - e * .2); torso.quadraticCurveTo(hx, hy + e * .08, hx - e * .2, hy - e * .2);
  x.fillStyle = A.papel; x.fill(torso); x.save(); x.clip(torso); tela(x, A, hx, hy, e, H, linea, t); x.restore(); linea(.04); x.stroke(torso);
  cuello(x, A, hx, hy, e, H, forma, linea);
  if (!A.silla) { // Cintura y pantalón
    const y = hy + e * 1.82; forma(() => { x.moveTo(hx - w * 1.04, y); x.quadraticCurveTo(hx, y + e * .08, hx + w * 1.04, y); x.lineTo(hx + w * 1.0, H + 20); x.lineTo(hx - w * 1.0, H + 20); x.closePath(); }, A.pantalon, .04); forma(() => { x.moveTo(hx, y + e * .2); x.lineTo(hx, H + 20); }, null, .03);
  }

  // Cabeza
  cabeza(() => {
    forma(() => { x.moveTo(-R * .34, R * .7); x.lineTo(-R * .37, R * 1.28); x.quadraticCurveTo(0, R * 1.55, R * .37, R * 1.28); x.lineTo(R * .34, R * .7); }, A.piel);
    for (const s of [-1, 1]) { forma(() => x.ellipse(s * R * .9, R * .1, R * .17, R * .25, s * -.15, 0, 7), A.piel); forma(() => { x.moveTo(s * R * .93, R * .0); x.quadraticCurveTo(s * R * .84, R * .08, s * R * .92, R * .2); }, null, .024); }
    forma(() => { x.moveTo(-R * .88, -R * .3); x.bezierCurveTo(-R * .96, R * .5, -R * .58, R * 1.06, t(), R * 1.06); x.bezierCurveTo(R * .58, R * 1.06, R * .96, R * .5, R * .88, -R * .3); x.bezierCurveTo(R * .72, -R * 1.1, -R * .72, -R * 1.1, -R * .88, -R * .3); }, A.piel);
    x.globalAlpha = .55; for (const s of [-1, 1]) forma(() => x.ellipse(s * R * .56, R * .4, R * .17, R * .11, 0, 0, 7), A.rubor, 0); x.globalAlpha = 1;
    if (A.edad) { for (const s of [-1, 1]) forma(() => { x.moveTo(s * R * .7, R * .02); x.lineTo(s * R * .79, -R * .03); x.moveTo(s * R * .7, R * .1); x.lineTo(s * R * .8, R * .11); }, null, .02); forma(() => { x.moveTo(-R * .3, -R * .62); x.quadraticCurveTo(0, -R * .67, R * .3, -R * .62); }, null, .02); }
    ojos(x, R, cara, forma, A, f.c[0][0]);
    forma(() => { x.moveTo(R * .02, R * .1); x.quadraticCurveTo(-R * .16, R * .34, R * .07, R * .34); }, null, .03);
    boca(x, R, cara, forma);
    if (A.bigote) forma(() => { x.moveTo(0, R * .44); x.bezierCurveTo(R * .16, R * .36, R * .42, R * .42, R * .52, R * .66); x.quadraticCurveTo(R * .24, R * .64, 0, R * .56); x.quadraticCurveTo(-R * .24, R * .64, -R * .52, R * .66); x.bezierCurveTo(-R * .42, R * .42, -R * .16, R * .36, 0, R * .44); }, A.colorPelo, .03);
    pelo(x, A, R, forma, t);
    if (A.gafas) { for (const s of [-1, 1]) forma(() => x.roundRect(s * R * .37 - R * .25, -R * .2, R * .5, R * .42, R * .16), null, .034); forma(() => { x.moveTo(-R * .12, -R * .04); x.quadraticCurveTo(0, -R * .12, R * .12, -R * .04); x.moveTo(-R * .62, -R * .06); x.lineTo(-R * .86, -R * .02); x.moveTo(R * .62, -R * .06); x.lineTo(R * .86, -R * .02); }, null, .034); }
  });

  // Camino de las manos
  for (const [k, c] of [[15, ROJO], [16, AZUL]]) {
    const paso = Math.max(1, Math.round(rastro.length / 26)), q = rastro.filter((_, i) => i % paso === 0 || i === rastro.length - 1).map(z => p(z.c[k])); if (q.length < 4) continue;
    const xs = q.map(v => v[0]), ys = q.map(v => v[1]); if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < e * .5) continue;
    x.fillStyle = c; x.globalAlpha = .88; x.beginPath(); contorno(q, e * .04, e * .15).forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.fill(); x.globalAlpha = 1;
  }
  // Brazos: primero la mano de atrás. Pulsera roja en la izquierda y azul en la derecha, como los caminos.
  for (const [h, c, m, col] of [[11, 13, 15, ROJO], [12, 14, 16, AZUL]]) brazo(x, A, p(f.c[h]), p(f.c[c]), p(f.c[m]), h === 11 ? 1 : -1, col, e, linea, forma);
}

function tela(x, A, hx, hy, e, H, linea, t) {
  const c = A.ropa;
  if (A.dibujo === 'rayas') { linea(.08, c); for (let y = hy + e * .22; y < H + 20; y += e * .22) { x.beginPath(); x.moveTo(hx - e, y + t(.02)); x.quadraticCurveTo(hx, y + e * .07, hx + e, y + t(.02)); x.stroke(); } }
  if (A.dibujo === 'lunares') { x.fillStyle = c; x.fillRect(hx - e, hy - e, 2 * e, H); x.fillStyle = '#fff'; for (let j = 0, y = hy + e * .12; y < H + 20; y += e * .2, j++) for (let i = -4; i < 5; i++) { x.beginPath(); x.arc(hx + (i + (j % 2) / 2) * e * .24, y, e * .045, 0, 7); x.fill(); } }
  if (A.dibujo === 'cuadros') { x.fillStyle = c; x.fillRect(hx - e, hy - e, 2 * e, H); linea(.025, '#FFF3D3'); for (let i = -5; i < 6; i++) { x.beginPath(); x.moveTo(hx + i * e * .2, hy - e * .3); x.lineTo(hx + i * e * .21, H + 20); x.stroke(); } for (let y = hy; y < H + 20; y += e * .2) { x.beginPath(); x.moveTo(hx - e, y); x.quadraticCurveTo(hx, y + e * .05, hx + e, y); x.stroke(); } }
  if (A.dibujo === 'picos') { x.fillStyle = c; x.fillRect(hx - e, hy - e, 2 * e, H); linea(.07, '#fff'); for (const y0 of [.62, .84]) { x.beginPath(); for (let i = -6; i <= 6; i++) x.lineTo(hx + i * e * .14, hy + e * (y0 + (i % 2 ? .13 : 0))); x.stroke(); } }
}
function cuello(x, A, hx, hy, e, H, forma, linea) {
  if (A.cuello === 'peto') { // Peto vaquero sobre la camiseta de lunares
    forma(() => { x.moveTo(hx - e * .36, hy + e * .62); x.lineTo(hx + e * .36, hy + e * .62); x.lineTo(hx + e * .52, hy + e * 1.1); x.lineTo(hx + e * .8, H + 20); x.lineTo(hx - e * .8, H + 20); x.lineTo(hx - e * .52, hy + e * 1.1); x.closePath(); }, '#3E63C9');
    for (const s of [-1, 1]) { forma(() => { x.moveTo(hx + s * e * .3, hy + e * .66); x.quadraticCurveTo(hx + s * e * .38, hy + e * .3, hx + s * e * .4, hy + e * .03); }, null, .12); forma(() => { x.moveTo(hx + s * e * .3, hy + e * .66); x.quadraticCurveTo(hx + s * e * .38, hy + e * .3, hx + s * e * .4, hy + e * .03); }, null, .06, '#3E63C9'); forma(() => x.arc(hx + s * e * .3, hy + e * .7, e * .045, 0, 7), '#FFD66B', .022); }
    forma(() => { x.moveTo(hx - e * .17, hy + e * .84); x.lineTo(hx + e * .17, hy + e * .84); x.lineTo(hx + e * .14, hy + e * 1.06); x.quadraticCurveTo(hx, hy + e * 1.14, hx - e * .14, hy + e * 1.06); x.closePath(); }, null, .024);
  }
  if (A.cuello === 'camisa') { // Chaqueta abierta sobre camisa
    forma(() => { x.moveTo(hx - e * .22, hy - e * .16); x.lineTo(hx, hy + e * 1.2); x.lineTo(hx + e * .22, hy - e * .16); }, '#fff');
    for (const s of [-1, 1]) forma(() => { x.moveTo(hx + s * e * .2, hy - e * .24); x.lineTo(hx + s * e * .28, hy + e * .06); x.lineTo(hx + s * e * .06, hy + e * .14); x.lineTo(hx, hy + e * .02); }, '#fff', .03);
    for (const y of [.3, .52, .74]) forma(() => x.arc(hx, hy + e * y, e * .018, 0, 7), '#16235A', 0);
    forma(() => { x.moveTo(hx, hy + e * 1.2); x.lineTo(hx, H + 20); }, null, .036); for (const y of [1.36, 1.6]) forma(() => x.arc(hx + e * .08, hy + e * y, e * .035, 0, 7), '#fff', .022);
  }
  if (A.cuello === 'capucha') {
    forma(() => { x.moveTo(hx - e * .42, hy + e * .03); x.bezierCurveTo(hx - e * .5, hy - e * .32, hx + e * .5, hy - e * .32, hx + e * .42, hy + e * .03); x.quadraticCurveTo(hx, hy + e * .52, hx - e * .42, hy + e * .03); }, '#A92A59');
    for (const s of [-1, 1]) forma(() => { x.moveTo(hx + s * e * .13, hy + e * .24); x.quadraticCurveTo(hx + s * e * .16, hy + e * .4, hx + s * e * .12, hy + e * .52); }, null, .03, '#fff');
    // Cascos al cuello
    forma(() => { x.moveTo(hx - e * .36, hy + e * .1); x.quadraticCurveTo(hx, hy + e * .5, hx + e * .36, hy + e * .1); }, null, .1); forma(() => { x.moveTo(hx - e * .36, hy + e * .1); x.quadraticCurveTo(hx, hy + e * .5, hx + e * .36, hy + e * .1); }, null, .05, '#FFD66B');
    for (const s of [-1, 1]) forma(() => x.ellipse(hx + s * e * .37, hy + e * .07, e * .1, e * .15, s * .5, 0, 7), '#FFD66B');
  }
}
function silla(x, hx, hy, e, forma) {
  forma(() => x.roundRect(hx - e * .78, hy - e * .12, e * 1.56, e * 2.6, e * .2), '#37477F');
  forma(() => x.roundRect(hx - e * .3, hy - e * 1.05, e * .6, e * .55, e * .16), '#37477F');
  for (const s of [-1, 1]) { forma(() => { x.moveTo(hx + s * e * .95, hy + e * .5); x.lineTo(hx + s * e * .95, hy + e * 2.6); }, null, .1); forma(() => x.ellipse(hx + s * e * 1.13, hy + e * 2.35, e * .24, e * 1.02, 0, 0, 7), '#fff', .1); forma(() => x.ellipse(hx + s * e * 1.13, hy + e * 2.35, e * .13, e * .8, 0, 0, 7), null, .03, '#17855A'); forma(() => x.roundRect(hx + s * e * .88 - e * .2, hy + e * 1.28, e * .4, e * .14, e * .06), '#17855A'); }
}
function ojos(x, R, cara, forma, A, nariz) {
  const cierra = Math.max(cara('eyeBlinkLeft'), cara('eyeBlinkRight')) > .35, ceja = (cara('browInnerUp') - cara('browDownLeft')) * R * .16, mx = Math.max(-1, Math.min(1, (nariz - .5) * 30)) * R * .05, my = -cara('eyeLookUpLeft') * R * .07;
  for (const s of [-1, 1]) {
    const cx = s * R * .37;
    if (cierra) forma(() => { x.moveTo(cx - R * .15, 0); x.quadraticCurveTo(cx, R * (cara('mouthFrownLeft') > .3 ? -.08 : .13) + R * .02, cx + R * .15, 0); }, null, .036);
    else { forma(() => x.ellipse(cx, 0, R * .145, R * .165, 0, 0, 7), '#fff', .024); forma(() => x.ellipse(cx + mx, my + R * .02, R * .085, R * .11, 0, 0, 7), '#16235A', 0); forma(() => x.arc(cx + mx + R * .03, my - R * .03, R * .03, 0, 7), '#fff', 0); }
    forma(() => { x.moveTo(cx + s * R * .2, -R * .27 + ceja * .1); x.quadraticCurveTo(cx, -R * .38 - ceja * .5, cx - s * R * .19, -R * .28 - ceja); }, null, A.edad ? .06 : .046, A.edad ? '#9AA3B8' : undefined);
  }
}
function boca(x, R, cara, forma) {
  const s = (cara('mouthSmileLeft') - cara('mouthFrownLeft') + .12) * R * .3, ab = cara('jawOpen') * R * .6, an = R * (.33 - .2 * cara('mouthPucker')), y = R * .62 - s * .4;
  if (cara('mouthPucker') > .4) return forma(() => x.ellipse(0, R * .64, R * .1, R * .09, 0, 0, 7), '#D8321F', .03);
  forma(() => { x.moveTo(-an, y); x.quadraticCurveTo(0, y + s * 1.5 + ab * 1.3, an, y); if (ab > R * .07) x.quadraticCurveTo(0, y + s * .9, -an, y); }, ab > R * .07 ? '#8E1B14' : null, .036);
  if (ab > R * .15) forma(() => x.ellipse(0, y + s * .6 + ab * .48, an * .42, ab * .16, 0, 0, 7), '#F0776A', 0);
}
function rizo(x, cx, cy, r0, n, s, r) { for (let i = 0; i <= n; i++) { const a = i / n * 2 * PI, a1 = (i - .5) / n * 2 * PI, k = r0 * (1.22 + .05 * r()); i ? x.quadraticCurveTo(cx + k * Math.cos(a1), cy + k * Math.sin(a1), cx + r0 * .92 * Math.cos(a), cy + r0 * .92 * Math.sin(a)) : x.moveTo(cx + r0 * .92, cy); } x.closePath(); }
function pelo(x, A, R, forma, t) {
  const P = v => { v.forEach(([a, b], i) => i ? x.lineTo(a * R + t(), b * R + t()) : x.moveTo(a * R, b * R)); x.closePath(); }, c = A.colorPelo;
  if (A.pelo === 'puas') forma(() => P([[-.95, .02], [-1.1, -.42], [-1.04, -.86], [-.8, -.92], [-.74, -1.26], [-.42, -1.14], [-.2, -1.44], [.06, -1.18], [.36, -1.38], [.5, -1.08], [.86, -1.08], [.86, -.76], [1.12, -.5], [.95, .02], [.8, -.36], [.5, -.62], [.2, -.5], [-.08, -.68], [-.4, -.48], [-.76, -.5]]), c, .02);
  if (A.pelo === 'monos') { forma(() => { x.moveTo(-R * .93, R * .02); x.bezierCurveTo(-R * 1.12, -R * 1.2, -R * .4, -R * 1.22, 0, -R * 1.2); x.bezierCurveTo(R * .4, -R * 1.22, R * 1.12, -R * 1.2, R * .93, R * .02); x.quadraticCurveTo(R * .74, -R * .5, 0, -R * .6); x.quadraticCurveTo(-R * .74, -R * .5, -R * .93, R * .02); }, c, .03); forma(() => { x.moveTo(0, -R * 1.2); x.lineTo(0, -R * .62); }, null, .022, '#9A6240'); for (const s of [-1, 1]) forma(() => x.ellipse(s * R * .72, -R * .84, R * .15, R * .08, s * .8, 0, 7), '#FFD66B', .024); }
  if (A.pelo === 'cano') { for (const s of [-1, 1]) forma(() => { x.moveTo(s * R * .9, R * .1); x.bezierCurveTo(s * R * 1.14, -R * .1, s * R * 1.12, -R * .62, s * R * .8, -R * .8); x.quadraticCurveTo(s * R * .72, -R * .4, s * R * .84, -R * .14); x.closePath(); }, c, .03); forma(() => { x.moveTo(-R * .84, -R * .66); x.bezierCurveTo(-R * .7, -R * 1.24, R * .3, -R * 1.34, R * .84, -R * .66); x.bezierCurveTo(R * .4, -R * 1.0, -R * .1, -R * .98, -R * .84, -R * .66); }, c, .03); }
  if (A.pelo === 'largo') { forma(() => { x.moveTo(R * .3, -R * 1.12); x.bezierCurveTo(R * 1.1, -R * 1.2, R * 1.12, -R * .2, R * 1.0, R * .62); x.bezierCurveTo(R * .92, R * .1, R * .84, -R * .36, R * .3, -R * .76); x.bezierCurveTo(-R * .2, -R * .3, -R * .74, -R * .34, -R * .92, R * .62); x.bezierCurveTo(-R * 1.16, -R * .3, -R * 1.1, -R * 1.34, R * .3, -R * 1.12); }, c, .03); forma(() => { x.moveTo(R * .24, -R * .98); x.quadraticCurveTo(-R * .4, -R * .92, -R * .74, -R * .4); x.moveTo(R * .46, -R * .92); x.quadraticCurveTo(R * .78, -R * .7, R * .86, -R * .3); }, null, .02, '#8A4B30'); }
}
function brazo(x, A, s, c, w, lado, col, e, linea, forma) {
  const s1 = [s[0] + lado * e * .06, s[1] + e * .2], q = u => [0, 1].map(i => (1 - u) ** 2 * s1[i] + 2 * u * (1 - u) * (c[i] * 1.5 - (s1[i] + w[i]) * .25) + u * u * w[i]), P = Array.from({ length: 29 }, (_, i) => q(i / 28)), tira = (n = 28) => { x.beginPath(); P.slice(0, n + 1).forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.stroke(); };
  const lisa = A.dibujo !== 'rayas', nor = i => { const g = [P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]], l = Math.hypot(...g) || 1; return [-g[1] / l, g[0] / l]; };
  linea(.34); tira(); linea(.265, lisa ? A.ropa : A.papel); tira();
  if (A.dibujo === 'rayas') { linea(.065, A.ropa); x.lineCap = 'butt'; for (let i = 3; i < 25; i += 4) { const [a, b] = nor(i), n = e * .132; x.beginPath(); x.moveTo(P[i][0] + a * n, P[i][1] + b * n); x.lineTo(P[i][0] - a * n, P[i][1] - b * n); x.stroke(); } x.lineCap = 'round'; }
  if (A.dibujo === 'lunares') { x.fillStyle = '#fff'; for (let i = 3; i < 25; i += 4) { const [a, b] = nor(i), k = (i >> 2) % 2 ? .06 : -.06; x.beginPath(); x.arc(P[i][0] + a * e * k, P[i][1] + b * e * k, e * .036, 0, 7); x.fill(); } }
  if (A.dibujo === 'cuadros') { linea(.022, '#FFF3D3'); for (let i = 3; i < 25; i += 3) { const [a, b] = nor(i), n = e * .125; x.beginPath(); x.moveTo(P[i][0] + a * n, P[i][1] + b * n); x.lineTo(P[i][0] - a * n, P[i][1] - b * n); x.stroke(); } tira(25); }
  if (A.dibujo === 'picos') { linea(.05, '#fff'); x.lineCap = 'butt'; for (const i of [13, 16]) { const [a, b] = nor(i), n = e * .13; x.beginPath(); x.moveTo(P[i][0] + a * n, P[i][1] + b * n); x.lineTo(P[i][0] - a * n, P[i][1] - b * n); x.stroke(); } x.lineCap = 'round'; }
  // Mano, girada según el antebrazo, con su pulsera
  const u = P[28], v = P[25]; x.save(); x.translate(w[0], w[1]); x.rotate(Math.atan2(u[1] - v[1], u[0] - v[0]) - PI / 2); x.scale(lado, 1);
  const d = (cx, cy, l, g, a) => { x.save(); x.translate(cx * e, cy * e); x.rotate(a); x.beginPath(); x.roundRect(-g * e / 2, -.05 * e, g * e, l * e, g * e / 2); x.fillStyle = A.piel; x.fill(); linea(.03); x.stroke(); x.restore(); };
  d(.13, .06, .19, .085, -.75); d(-.085, .17, .2, .075, .12); d(-.03, .19, .235, .078, .03); d(.028, .19, .23, .078, -.04); d(.083, .17, .2, .075, -.12);
  x.beginPath(); x.roundRect(-e * .125, -e * .04, e * .25, e * .25, e * .08); x.fillStyle = A.piel; x.fill(); linea(.03); x.beginPath(); x.moveTo(-e * .125, e * .15); x.lineTo(-e * .125, 0); x.moveTo(e * .125, 0); x.lineTo(e * .125, e * .06); x.stroke();
  forma(() => x.roundRect(-e * .155, -e * .09, e * .31, e * .1, e * .04), col, .03); x.restore();
}
