// Una persona inventada y dibujada, para probar la app sin grabar a nadie. Los gestos y los sonidos salen de fórmulas.
import { rasgos, CARA, FPS } from './nucleo/gestos.js';
import { escucha, HZ } from './nucleo/oido.js';
import { pinta as dibuja } from './dibujo.js';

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

// El dibujo es el mismo que el del juego.
export const pinta = (x, f, W, H, o = {}) => dibuja(x, f, W, H, { quien: 'pablo', ...o });
