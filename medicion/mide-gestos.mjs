// node mide-gestos.mjs <gestos.json> [salida.json] [solo=brazos,manos…] : una persona cada vez, con 1, 2 y 3 ejemplos por gesto.
import fs from 'fs'; import { lee } from '../app/almacen.js'; import { Cerebro } from '../app/nucleo/cerebro.js'; import { dado } from '../app/muestra.js';
const D = lee(fs.readFileSync(process.argv[2], 'utf8')), X = Object.entries(D).map(([f, x]) => { const [, a, s, t] = f.match(/a(\d+)_s(\d+)_t(\d+)/).map(Number); return { id: f, clase: 'a' + a, s, t, gesto: x.gesto, sonido: null }; }).filter(x => x.gesto);
const media = v => v.reduce((a, b) => a + b, 0) / v.length, sub = (r, v, n) => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v.slice(0, n); }, clases = [...new Set(X.map(x => x.clase))], P = [...new Set(X.map(x => x.s))].sort(), res = [];
for (const nc of [6, 10, 27]) for (const k of [1, 2, 3]) {
  const porP = {}, cl = { claro: [0, 0], duda: [0, 0], nuevo: [0, 0] }, raro = [0, 0], V = nc === 27 ? 1 : 6; let e2 = [0, 0];
  for (const s of P) { const r = dado(s * 100 + nc); let ok = 0, n = 0;
    for (let v = 0; v < V; v++) for (const giro of [0, 2]) {
      const cs = sub(r, clases, nc), mio = X.filter(x => x.s === s), en = x => (x.t - 1 + giro) % 4 < k, c = new Cerebro(mio.filter(x => cs.includes(x.clase) && en(x)));
      for (const x of mio.filter(x => cs.includes(x.clase) && !en(x))) { const q = c.responde(x), b = q.opciones[0].clase === x.clase; ok += b; n++; e2[0] += q.opciones.slice(0, 2).some(o => o.clase === x.clase); e2[1]++; cl[q.estado][0] += b; cl[q.estado][1]++; }
      if (nc < 27) for (const x of sub(r, mio.filter(x => !cs.includes(x.clase)), 6)) { raro[1]++; raro[0] += c.responde(x).estado === 'claro'; } // gestos que nadie le enseñó
    } porP[s] = ok / n; }
  const v = Object.values(porP), f = ([a, b]) => b ? `${Math.round(100 * a / b)} % de ${b}` : '–'; res.push({ clases: nc, ejemplos: k, acierto: media(v), min: Math.min(...v), max: Math.max(...v), entre2: e2[0] / e2[1], estados: cl, ajenosClaros: raro[1] ? raro[0] / raro[1] : null });
  console.log(`${nc} gestos, ${k} ej.: acierto ${(100 * media(v)).toFixed(0)} % (de ${(100 * Math.min(...v)).toFixed(0)} a ${(100 * Math.max(...v)).toFixed(0)}), entre 2 ${(100 * e2[0] / e2[1]).toFixed(0)} %, azar ${(100 / nc).toFixed(0)} % | «claro» acierta ${f(cl.claro)}; «duda» ${f(cl.duda)}; «no lo reconozco» ${cl.nuevo[1]} | gesto nunca enseñado y dice «claro»: ${raro[1] ? Math.round(100 * raro[0] / raro[1]) + ' %' : '–'}`);
}
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
