// Decide a qué significado se parece más un momento, aprendiendo solo de los ejemplos de una persona.
import { BLOQUES, dtw } from './gestos.js';
import { huella } from './huella.js';

export const PARTES = [...BLOQUES, 'huella', 'sonido'];
// Peso de partida de cada parte; se afina con los ejemplos de la persona. El sonido pesa poco porque, medido con ReCANVo, por sí solo casi no distingue.
export const PREVIO = { brazos: 1, manos: .6, cabeza: .35, cara: .25, sonido: .5 };
const DESTACA = 1.7;
const AUSENTE = 2.2; // coste, en unidades de la persona, cuando uno de los dos tiene una parte y el otro no

export function distancias(a, b) {
  const d = {};
  for (const k of BLOQUES) d[k] = a.gesto?.[k] && b.gesto?.[k] ? dtw(a.gesto[k], b.gesto[k]) : a.gesto?.[k] || b.gesto?.[k] ? NaN : null;
  d.huella = a.huella && b.huella ? coseno(a.huella, b.huella) : null; // solo si está cargada
  d.sonido = a.sonido && b.sonido ? coseno(a.sonido, b.sonido) : a.sonido || b.sonido ? NaN : null;
  return d; // null: no está en ninguno; NaN: está solo en uno
}
export function coseno(a, b) {
  let s = 0, x = 0, y = 0;
  for (let i = 0; i < a.length; i++) { s += a[i] * b[i]; x += a[i] * a[i]; y += b[i] * b[i]; }
  return 1 - s / Math.sqrt(x * y + 1e-12);
}

const mediana = v => { const o = v.filter(Number.isFinite).sort((a, b) => a - b); return o.length ? o[o.length >> 1] : NaN; };

export class Cerebro {
  // ejemplos: [{ id, clase, gesto, sonido }]. opciones.huella: peso de la huella; sin él no se usa, porque con la misma persona no hace falta.
  constructor(ejemplos = [], opciones = {}) {
    this.k = opciones.k ?? 2; this.ph = opciones.huella || 0; this.previo = { ...PREVIO, ...opciones.previo, huella: this.ph || 1 }; this.aprende = opciones.aprende ?? true; this.mide = opciones.mide ?? distancias;
    this.e = []; this.M = []; for (const x of ejemplos) this.suma(x);
    this.ajusta();
  }
  suma(x) { x = { ...x, clase: String(x.clase), huella: this.ph ? x.huella ?? huella(x.gesto) : null }; this.M.push(this.e.map(y => this.mide(x, y))); this.e.push(x); this.listo = false; }
  d(i, j) { return i > j ? this.M[i][j] : this.M[j][i]; }

  // Unidad de cada parte: lo que cambia un mismo gesto de esta persona de una vez a otra.
  ajusta() {
    const n = this.e.length; this.clases = [...new Set(this.e.map(x => x.clase))];
    this.u = {};
    for (const p of PARTES) {
      const mismo = [], todo = [];
      for (let i = 1; i < n; i++) for (let j = 0; j < i; j++) { const v = this.M[i][j][p]; if (Number.isFinite(v)) { todo.push(v); if (this.e[i].clase === this.e[j].clase) mismo.push(v); } }
      this.u[p] = Math.max((mismo.length >= 3 ? mediana(mismo) : mediana(todo) * .6) || 1, 1e-4);
    }
    this.w = { ...this.previo }; this.t = .5; this.corte = Infinity;
    const cuenta = {}; for (const x of this.e) cuenta[x.clase] = (cuenta[x.clase] || 0) + 1;
    const con = this.e.map((x, i) => i).filter(i => cuenta[this.e[i].clase] >= 2);
    this.nPrueba = con.length;
    if (con.length >= 4 && this.clases.length >= 2) {
      if (this.aprende && con.length >= 8) this.#pesos(con);
      this.t = busca([.12, .18, .25, .35, .5, .7, 1, 1.4], t => this.#coste(con, this.w, t));
      const cerca = con.map(i => this.#cerca(j => this.d(i, j), i, this.e[i].clase)).sort((a, b) => a - b);
      this.corte = cerca[Math.min(cerca.length - 1, Math.floor(cerca.length * .95))] * 1.1;
      let bien = 0; for (const i of con) if (this.#gana(this.#puntos(j => this.d(i, j), i)) === this.e[i].clase) bien++;
      this.acierto = bien / con.length;
    } else this.acierto = null;
    this.listo = true;
  }
  #junta(d, w = this.w) {
    let s = 0, q = 0;
    for (const p of PARTES) { const v = d[p]; if (v === null) continue; s += w[p] * Math.min(Number.isNaN(v) ? AUSENTE : v / this.u[p], 6); q += w[p]; }
    return q ? s / q : 6;
  }
  #puntos(d, sin = -1, w = this.w) {
    const g = {};
    for (let j = 0; j < this.e.length; j++) if (j !== sin) (g[this.e[j].clase] ??= []).push(this.#junta(d(j), w));
    const r = {};
    for (const c in g) { g[c].sort((a, b) => a - b); const k = Math.min(this.k, g[c].length); r[c] = g[c].slice(0, k).reduce((a, b) => a + b, 0) / k; }
    return r;
  }
  #cerca(d, sin, clase) { let m = Infinity; for (let j = 0; j < this.e.length; j++) if (j !== sin && (!clase || this.e[j].clase === clase)) m = Math.min(m, this.#junta(d(j))); return m; }
  #gana(p) { return Object.keys(p).reduce((a, b) => p[b] < p[a] ? b : a); }
  #coste(con, w, t) {
    let s = 0; for (const i of con) { const p = reparte(this.#puntos(j => this.d(i, j), i, w), t); s -= Math.log(.97 * (p[this.e[i].clase] || 0) + .03 / this.clases.length); }
    return s / con.length;
  }
  // Ajuste corto de los pesos dejando un ejemplo fuera, con freno para no alejarse sin motivo de los de partida.
  #pesos(con) {
    const muestra = con.length > 60 ? con.filter((_, i) => i % Math.ceil(con.length / 60) === 0) : con, freno = 2.5 / con.length;
    const f = w => busca([.18, .35, .7], t => this.#coste(muestra, w, t), true) + freno * PARTES.reduce((s, p) => s + Math.log(w[p] / this.previo[p]) ** 2, 0);
    let mejor = f(this.w);
    for (let v = 0; v < 2; v++) for (const p of PARTES) {
      if (!this.e.some(x => p === 'sonido' || p === 'huella' ? x[p] : x.gesto?.[p])) continue;
      for (const m of [.4, 2.2]) { const w = { ...this.w, [p]: this.w[p] * m }, c = f(w); if (c < mejor - 1e-4) { mejor = c; this.w = w; } }
    }
  }

  // contexto: { clase: factor } opcional; solo desempata, por eso va con la raíz.
  responde(x, contexto) {
    if (!this.listo) this.ajusta();
    if (!this.e.length) return { estado: 'vacio', opciones: [] };
    x = { ...x, huella: this.ph ? x.huella ?? huella(x.gesto) : null };
    const ds = this.e.map(y => this.mide(x, y)), d = j => ds[j], p = reparte(this.#puntos(d), this.t);
    if (contexto) { let s = 0; for (const c in p) { p[c] *= Math.sqrt(contexto[c] ?? 1); s += p[c]; } for (const c in p) p[c] /= s; }
    const cerca = this.#cerca(d), nuevo = cerca > this.corte;
    const opciones = Object.entries(p).map(([clase, prob]) => {
      let m = null, dm = Infinity; this.e.forEach((y, j) => { if (y.clase === clase) { const v = this.#junta(ds[j]); if (v < dm) { dm = v; m = y; } } });
      return { clase, prob, ejemplo: m.id, distancia: dm };
    }).sort((a, b) => b.prob - a.prob);
    // Solo hay certeza si el segundo significado queda bastante más lejos. Elegido con 4 personas de UTD-MHAD y comprobado con otras 4:
    // baja los «claro» ante gestos que nadie enseñó del 17-22 % al 4 %, a cambio de dudar más con los conocidos.
    const destaca = opciones.length < 2 || Math.min(...opciones.slice(1).map(o => o.distancia)) >= DESTACA * opciones[0].distancia;
    const estado = nuevo ? 'nuevo' : opciones[0].prob >= .75 && destaca && this.clases.length > 1 && this.corte < Infinity ? 'claro' : 'duda';
    return { estado, opciones, cerca, corte: this.corte };
  }

  // Parejas de significados que se confunden al dejar un ejemplo fuera: sirve para avisar mientras se enseña.
  confusiones() {
    if (!this.listo) this.ajusta();
    const c = {}; this.e.forEach((x, i) => { if (this.e.filter(y => y.clase === x.clase).length < 2) return; const g = this.#gana(this.#puntos(j => this.d(i, j), i)); if (g !== x.clase) { const k = [x.clase, g].sort().join('|'); c[k] = (c[k] || 0) + 1; } });
    return Object.entries(c).map(([k, veces]) => ({ par: k.split('|'), veces })).sort((a, b) => b.veces - a.veces);
  }
}
export function reparte(p, t) { const m = Math.min(...Object.values(p)), r = {}; let s = 0; for (const c in p) s += r[c] = Math.exp(-(p[c] - m) / t); for (const c in r) r[c] /= s; return r; }
function busca(v, f, valor) { let m = Infinity, r = v[0]; for (const x of v) { const y = f(x); if (y < m) { m = y; r = x; } } return valor ? m : r; }
