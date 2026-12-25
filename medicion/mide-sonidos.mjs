// node mide-sonidos.mjs <sonidos.json> [salida.json] : acierto por persona, aprendiendo de unos días y examinando con otros.
import fs from 'fs'; import { Cerebro } from '../app/nucleo/cerebro.js'; import { dado } from '../app/muestra.js';
const X = JSON.parse(fs.readFileSync(process.argv[2])).map(o => ({ ...o, e: Float32Array.from(o.e), s: o.f.split('_').slice(0, 2).join('_') })), VUELTAS = 40;
const baraja = (v, r) => { v = v.slice(); for (let i = v.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [v[i], v[j]] = [v[j], v[i]]; } return v; }, media = v => v.reduce((a, b) => a + b, 0) / v.length;
const res = {};
for (const modo of ['otros días', 'mezclado']) for (const k of [3, 5, 10]) for (const p of [...new Set(X.map(o => o.p))].sort()) {
  const mio = X.filter(o => o.p === p), r = dado(7), ac = [], dos = [], cl = { ok: 0, n: 0, total: 0 }; let nc = 0;
  for (let v = 0; v < VUELTAS; v++) {
    const ses = baraja([...new Set(mio.map(o => o.s))], r), prueba = new Set(ses.slice(0, Math.max(1, Math.round(ses.length * .35))));
    const ap = {}, ex = {}; for (const o of baraja(mio, r)) { const a = modo === 'mezclado' ? r() < .65 : !prueba.has(o.s); ((a ? ap : ex)[o.y] ??= []).push(o); }
    const cs = Object.keys(ap).filter(c => ap[c].length >= k && (ex[c]?.length || 0) >= 3); if (cs.length < 3) continue; nc = Math.max(nc, cs.length);
    const c = new Cerebro(cs.flatMap(y => ap[y].slice(0, k).map((o, i) => ({ id: y + i, clase: y, gesto: null, sonido: o.e }))));
    const porClase = [], por2 = []; for (const y of cs) { let b = 0, b2 = 0; const t = ex[y].slice(0, 8); for (const o of t) { const q = c.responde({ gesto: null, sonido: o.e }); if (q.opciones[0].clase === y) b++; if (q.opciones.slice(0, 2).some(z => z.clase === y)) b2++; cl.total++; if (q.estado === 'claro') { cl.n++; if (q.opciones[0].clase === y) cl.ok++; } } porClase.push(b / t.length); por2.push(b2 / t.length); }
    ac.push({ a: media(porClase), z: 1 / cs.length }); dos.push(media(por2));
  }
  if (ac.length >= 10) (res[`${modo}|${k}`] ??= []).push({ p, acierto: media(ac.map(a => a.a)), entre2: media(dos), azar: media(ac.map(a => a.z)), clases: nc, claro: cl.n / cl.total, aciertoClaro: cl.n ? cl.ok / cl.n : null });
}
for (const q in res) { const v = res[q], m = f => (100 * media(v.map(f))).toFixed(0); console.log(q.padEnd(16), `personas ${v.length}  acierto ${m(x => x.acierto)} %  entre 2: ${m(x => x.entre2)} %  azar ${m(x => x.azar)} %  | por persona`, v.map(x => `${x.p}:${(x.acierto * 100).toFixed(0)}/${(x.azar * 100).toFixed(0)}`).join(' '), `| dice «claro» ${m(x => x.claro)} %`); }
if (process.argv[3]) fs.writeFileSync(process.argv[3], JSON.stringify(res, null, 1));
