// Una persona inventada y dibujada, para probar la app sin grabar a nadie. Los gestos y los sonidos salen de fórmulas.
import { rasgos, CARA, FPS } from './nucleo/gestos.js';
import { escucha, HZ } from './nucleo/oido.js';
import { contorno, ROJO, AZUL } from './trazo.js';

export function dado(s) { return () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const S = Math.sin, PI = Math.PI, sube = (t, a, b) => { const q = Math.max(0, Math.min(1, (t - a) / (b - a))); return q * q * (3 - 2 * q); }, meseta = t => sube(t, .1, .35) * (1 - sube(t, .75, .95));
// Cada gesto da, para t de 0 a 1: muñecas (en anchos de hombro desde el centro de los hombros), cabeza y cara.
const GESTOS = {
  agua: t => { const m = meseta(t); return { d: [-.6 + .5 * m, 1.6 - 1.86 * m + .06 * S(t * 20)], cara: { mouthPucker: .7 * m } }; },
  mas: t => { const m = meseta(t), p = .28 * Math.abs(S(t * PI * 4)); return { d: [-.6 + (.5 - p) * m, 1.6 - .9 * m], i: [.6 - (.5 - p) * m, 1.6 - .9 * m], cara: { jawOpen: .3 * m } }; },
  duele: t => { const m = meseta(t); return { i: [.6 - .05 * m, 1.6 - 2.12 * m], cab: [.12 * m, .02, .35 * m], cara: { browDownLeft: .8 * m, mouthFrownLeft: .7 * m, mouthFrownRight: .7 * m, eyeBlinkLeft: .6 * m, eyeBlinkRight: .6 * m } }; },
  salir: t => { const m = meseta(t); return { d: [-.6 - 1.05 * m, 1.6 - 1.7 * m + .1 * S(t * 25) * m], cab: [-.1 * m, 0, 0], cara: { jawOpen: .5 * m, browInnerUp: .5 * m } }; },
  para: t => { const m = meseta(t); return { d: [-.6 + .9 * m, 1.6 - 1.7 * m], i: [.6 - .9 * m, 1.6 - 1.7 * m], cab: [.22 * m * S(t * PI * 6), 0, 0], cara: { mouthRollLower: .8 * m, browDownLeft: .5 * m } }; },
  sigue: t => { const m = meseta(t); return { d: [-.6 - .15 * m * S(t * 30), 1.6 - .5 * m], i: [.6 + .15 * m * S(t * 30), 1.6 - .5 * m], cab: [.1 * S(t * PI * 5) * m, 0, .12 * S(t * PI * 5) * m], cara: { mouthSmileLeft: .1 * m, mouthSmileRight: .1 * m, jawOpen: .5 * m, browInnerUp: .4 * m } }; },
};
// Tono (Hz) a lo largo del sonido, cuántos golpes de voz y cuánto «aire».
const VOCES = { agua: [t => 150 + 8 * S(t * 9), 1, .02, .9], mas: [t => 260 - 40 * t, 2, .05, .25], duele: [t => 420 - 190 * t, 1, .08, .35], salir: [t => 190 + 170 * t, 1, .06, .2], para: [t => 125 - 15 * t, 3, .25, .7], sigue: [t => 480 + 70 * S(t * 40), 1, .04, .4] };

export const PERSONA = { nombre: 'Pablo (muestra)', saluda: 'Ponte delante y di su nombre antes de tocarle.', si: 'Mira hacia arriba y sonríe.', no: 'Aparta la cara.', ojo: 'Si no contesta, espera diez segundos. Necesita tiempo.', contacto: '', muestra: true };
export const ENTRADAS = [
  ['agua', 'Quiere agua', 'Se lleva la mano a la boca y hace «mmm».', 'Dale su vaso con pajita y espera a que lo coja.', 'Después de comer o de moverse mucho.'],
  ['mas', 'Quiere más', 'Junta las manos dos veces y dice «eh, eh».', 'Repite lo que estabais haciendo.', 'Jugando o comiendo.'],
  ['duele', 'Le duele algo', 'Ladea la cabeza, se toca la oreja y se queja hacia abajo.', 'Mira primero el oído y avisa a su madre.', 'Más por la noche.'],
  ['salir', 'Quiere salir', 'Estira el brazo hacia un lado con un «aaah» que sube.', 'Enséñale el abrigo. Si lo mira, es que sí.', 'Cuando hay mucho ruido.'],
  ['para', 'Quiere que pares', 'Cruza los brazos delante y mueve la cabeza.', 'Para enseguida y dale espacio.', 'Si le tocan sin avisar.'],
  ['sigue', 'Le gusta, sigue', 'Se balancea y mueve las manos con un sonido agudo.', 'Sigue igual, no subas la voz.', 'Con música.'],
];

export function fotogramas(g, semilla) {
  const r = dado(semilla), dur = 2.4 + 1.1 * r(), n = Math.round(dur * FPS), amp = .85 + .3 * r(), ca = .09 + .02 * r(), cx = .5 + .06 * (r() - .5), cy = .42 + .04 * (r() - .5), dx = .12 * (r() - .5), dy = .12 * (r() - .5), pot = .8 + .4 * r(), f = [];
  for (let i = 0; i < n; i++) {
    const q = GESTOS[g]((i / (n - 1)) ** pot), ru = () => .012 * (r() - .5), P = (x, y) => [cx + ca * 2 * x + ru() * .3, cy + ca * 2 * y + ru() * .3, 1];
    const w = (v, rx) => v ? [rx + (v[0] - rx) * amp + dx, 1.6 + (v[1] - 1.6) * amp + dy] : [rx + .1 * dx, 1.6 + .1 * dy], md = w(q.d, -.6), mi = w(q.i, .6), [hx, hy, inc] = q.cab || [0, 0, 0];
    const c = Array(33).fill(0).map(() => P(0, 0)), cab = (x, y) => P(hx * amp + x * Math.cos(inc) - y * S(inc), -.75 + hy + x * S(inc) + y * Math.cos(inc));
    c[0] = cab(0, 0); c[7] = cab(.33, -.05); c[8] = cab(-.33, -.05); c[11] = P(.5, 0); c[12] = P(-.5, 0);
    const codo = (h, m) => [h * .5 + (m[0] - h * .5) * .5 + h * .16, .5 * m[1] + .22]; c[13] = P(...codo(1, mi)); c[14] = P(...codo(-1, md)); c[15] = P(...mi); c[16] = P(...md);
    const mano = (m, h) => m[1] > 1.35 ? null : Array.from({ length: 21 }, (_, k) => { const d = k ? (k - 1) >> 2 : 0, l = k ? ((k - 1) & 3) + 1 : 0, a = -PI / 2 + h * (d - 2) * .28; return P(m[0] + l * .07 * Math.cos(a), m[1] + l * .07 * S(a)); });
    f.push({ c, i: mano(mi, 1), d: mano(md, -1), f: CARA.map(k => Math.max(0, (q.cara?.[k] || 0) * amp + .04 * (r() - .5))) });
  }
  return f;
}
export function voz(g, semilla) {
  const r = dado(semilla + 77), [tono, golpes, aire, cierre] = VOCES[g], k = .93 + .14 * r(), dur = .9 + .5 * r(), n = Math.round(dur * HZ), x = new Float32Array(n + HZ * .6); let fase = 0, lp = 0;
  for (let i = 0; i < n; i++) {
    const t = i / n, u = t * golpes % 1, e = Math.min(1, u * 9, (1 - u) * 5) ** 1.2; fase += 2 * PI * tono(t) * k / HZ;
    let v = 0; for (let h = 1; h < 14; h++) v += S(h * fase) / h ** 1.1; v += aire * 9 * (r() - .5); lp += (v - lp) * (1 - cierre * .93); x[i + Math.round(HZ * .3)] = .22 * e * lp;
  }
  return x;
}
export async function ejemplo(g, semilla) { return { gesto: rasgos(fotogramas(g, semilla)), sonido: await escucha(voz(g, semilla)), dibujo: { g, semilla }, visto: { cuerpo: true, manos: true, cara: true, sonido: true } }; }

// Dibuja a Pablo a lápiz: un azul y un rojo, como los de dos puntas. «rastro» son los fotogramas ya vistos y deja el camino de las manos.
const TINTA = '#16235A', FONDO = '#E3EBF8';
export function pinta(x, f, W, H, { rastro = [], fondo = FONDO } = {}) {
  const p = q => [q[0] * W, q[1] * W * .98 - H * .04], A = p(f.c[11]), B = p(f.c[12]), esc = Math.hypot(A[0] - B[0], A[1] - B[1]), hx = (A[0] + B[0]) / 2, hy = (A[1] + B[1]) / 2, cara = n => f.f[CARA.indexOf(n)] || 0;
  // El pulso cambia cada tres fotogramas, como en una animación dibujada a mano.
  const r = dado(7 + (rastro.length / 3 | 0) % 4), t = (n = .012) => (r() - .5) * esc * n * 2, linea = (g, c = TINTA) => { x.lineWidth = esc * g; x.strokeStyle = c; };
  if (fondo) { x.fillStyle = fondo; x.fillRect(0, 0, W, H); } else x.clearRect(0, 0, W, H); x.lineCap = x.lineJoin = 'round';
  // Jersey de rayas
  const torso = new Path2D(), a = esc * .64; torso.moveTo(hx - esc * .2, hy - esc * .2); torso.quadraticCurveTo(hx - esc * .24, hy - esc * .06, hx - a + t(), hy + esc * .1); torso.quadraticCurveTo(hx - a * 1.12, hy + esc, hx - a * 1.02 + t(), H + 20); torso.lineTo(hx + a * 1.02 + t(), H + 20); torso.quadraticCurveTo(hx + a * 1.12, hy + esc, hx + a + t(), hy + esc * .1); torso.quadraticCurveTo(hx + esc * .24, hy - esc * .06, hx + esc * .2, hy - esc * .2); torso.quadraticCurveTo(hx, hy + esc * .08, hx - esc * .2, hy - esc * .2);
  x.fillStyle = '#fff'; x.fill(torso); x.save(); x.clip(torso); linea(.075, AZUL); for (let y = hy + esc * .22; y < H + 20; y += esc * .22) { x.beginPath(); x.moveTo(hx - esc, y + t(.02)); x.quadraticCurveTo(hx, y + esc * .07, hx + esc, y + t(.02)); x.stroke(); } x.restore(); linea(.04); x.stroke(torso);
  // Cabeza
  const [nx, ny] = p(f.c[0]), [o1, o2] = [p(f.c[7]), p(f.c[8])], R = esc * .47; x.save(); x.translate(nx, ny - R * .12); x.rotate(Math.atan2(o1[1] - o2[1], o1[0] - o2[0])); x.fillStyle = '#fff'; linea(.04);
  x.beginPath(); x.rect(-R * .36, R * .7, R * .72, R * .62); x.fill(); x.beginPath(); x.moveTo(-R * .36, R * .8); x.lineTo(-R * .38, R * 1.3); x.moveTo(R * .36, R * .8); x.lineTo(R * .38, R * 1.3); x.stroke();
  for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * R * .88, R * .08, R * .15, R * .23, s * -.15, 0, 7); x.fill(); x.stroke(); }
  x.beginPath(); x.moveTo(-R * .86, -R * .3); x.bezierCurveTo(-R * .94, R * .5, -R * .55, R * 1.06, t(), R * 1.06); x.bezierCurveTo(R * .55, R * 1.06, R * .94, R * .5, R * .86, -R * .3); x.bezierCurveTo(R * .7, -R * 1.1, -R * .7, -R * 1.1, -R * .86, -R * .3); x.fill(); x.stroke();
  x.fillStyle = TINTA; x.beginPath(); x.moveTo(-R * .93, R * .02); const pelo = [[-1.08, -.42], [-1.02, -.86], [-.78, -.92], [-.72, -1.26], [-.42, -1.14], [-.2, -1.44], [.06, -1.18], [.36, -1.38], [.5, -1.08], [.86, -1.08], [.84, -.76], [1.1, -.5], [.93, .02], [.78, -.36], [.5, -.62], [.2, -.46], [-.08, -.68], [-.4, -.44], [-.74, -.5]]; for (const [u, v] of pelo) x.lineTo(u * R + t(.01), v * R + t(.01)); x.closePath(); x.fill();
  const cierra = cara('eyeBlinkLeft') > .35, ceja = (cara('browInnerUp') - cara('browDownLeft')) * R * .16;
  for (const s of [-1, 1]) { linea(.035); x.beginPath(); if (cierra) { x.moveTo(s * R * .5, -R * .02); x.quadraticCurveTo(s * R * .36, R * .1, s * R * .2, R * .02); x.stroke(); } else { x.ellipse(s * R * .36, 0, R * .062, R * .1, 0, 0, 7); x.fill(); } linea(.05); x.beginPath(); x.moveTo(s * R * .58, -R * .24 + ceja * .2); x.quadraticCurveTo(s * R * .38, -R * .34 - ceja * .4, s * R * .18, -R * .25 - ceja); x.stroke(); }
  linea(.032); x.beginPath(); x.moveTo(R * .02, R * .06); x.lineTo(-R * .1, R * .32); x.lineTo(R * .05, R * .34); x.stroke();
  const son = (cara('mouthSmileLeft') - cara('mouthFrownLeft')) * R * .3, ab = cara('jawOpen') * R * .55, an = R * (.33 - .2 * cara('mouthPucker')), y0 = R * .6 - son * .35; x.beginPath(); x.moveTo(-an, y0); x.quadraticCurveTo(0, R * .6 + son + ab, an, y0); if (ab > R * .08) { x.quadraticCurveTo(0, R * .6 + son * .3 - ab * .15, -an, y0); x.fillStyle = ROJO; x.fill(); } x.stroke(); x.restore();
  // Camino de las manos
  for (const [k, c] of [[15, ROJO], [16, AZUL]]) { const q = rastro.map(z => p(z.c[k])); if (q.length < 4) continue; const xs = q.map(v => v[0]), ys = q.map(v => v[1]); if (Math.max(...xs) - Math.min(...xs) + Math.max(...ys) - Math.min(...ys) < esc * .5) continue; const o = contorno(q, esc * .05, esc * .17); x.fillStyle = c; x.globalAlpha = .9; x.beginPath(); o.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.fill(); x.globalAlpha = 1; }
  // Brazos con su manga de rayas y manos del color de su trazo
  for (const [h, c, m, col] of [[11, 13, 15, ROJO], [12, 14, 16, AZUL]]) {
    const s = p(f.c[h]), e = p(f.c[c]), w = p(f.c[m]), lado = h === 11 ? 1 : -1, s1 = [s[0] + lado * esc * .06, s[1] + esc * .2], q = u => [0, 1].map(i => (1 - u) ** 2 * s1[i] + 2 * u * (1 - u) * (e[i] * 1.5 - (s1[i] + w[i]) * .25) + u * u * w[i]), P = Array.from({ length: 25 }, (_, i) => q(i / 24)), tira = () => { x.beginPath(); P.forEach((v, i) => i ? x.lineTo(...v) : x.moveTo(...v)); x.stroke(); };
    linea(.34); tira(); linea(.26, '#fff'); tira(); linea(.06, AZUL); x.lineCap = 'butt';
    for (let i = 3; i < 23; i += 4) { const g = [P[i + 1][0] - P[i - 1][0], P[i + 1][1] - P[i - 1][1]], l = Math.hypot(...g) || 1, n = esc * .13; x.beginPath(); x.moveTo(P[i][0] - g[1] / l * n, P[i][1] + g[0] / l * n); x.lineTo(P[i][0] + g[1] / l * n, P[i][1] - g[0] / l * n); x.stroke(); } x.lineCap = 'round';
    // Mano: palma, dedos juntos y pulgar, girada según el antebrazo
    const u = P[24], v = P[21]; x.save(); x.translate(w[0], w[1]); x.rotate(Math.atan2(u[1] - v[1], u[0] - v[0]) - PI / 2); x.scale(lado, 1); x.fillStyle = col; linea(.04);
    x.beginPath(); x.moveTo(-esc * .115, -esc * .08); x.bezierCurveTo(-esc * .17, esc * .1, -esc * .15, esc * .33, -esc * .02, esc * .34); x.bezierCurveTo(esc * .1, esc * .34, esc * .13, esc * .22, esc * .12, esc * .12); x.bezierCurveTo(esc * .2, esc * .16, esc * .25, esc * .1, esc * .2, esc * .04); x.quadraticCurveTo(esc * .15, -esc * .04, esc * .115, -esc * .08); x.closePath(); x.fill(); x.stroke();
    linea(.028); x.beginPath(); x.moveTo(-esc * .03, esc * .19); x.lineTo(-esc * .035, esc * .31); x.moveTo(esc * .045, esc * .19); x.lineTo(esc * .04, esc * .3); x.stroke(); x.restore();
  }
}
