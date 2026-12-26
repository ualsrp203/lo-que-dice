// node mide-copia.mjs <gestos.json de UTD-MHAD> : gente de verdad haciendo gestos parecidos a los de los personajes, contra los modelos dibujados.
import fs from 'fs'; import { lee } from '../app/almacen.js'; import { juzga, tallas } from '../app/nucleo/copia.js'; import { PERSONAJES, QUIENES, rasgosDe } from '../app/personajes.js';
const D = lee(fs.readFileSync(process.argv[2], 'utf8')), X = Object.entries(D).map(([f, x]) => { const [, a, s, t] = f.match(/a(\d+)_s(\d+)_t(\d+)/).map(Number); return { a, s, t, gesto: x.gesto }; }).filter(x => x.gesto?.brazos);
const PAR = { 3: ['noa', 'ven'], 4: ['pablo', 'mas'], 6: ['pablo', 'para'], 9: ['tomas', 'paseo'], 10: ['tomas', 'paseo'] };
const modelos = Object.fromEntries(QUIENES.map(q => [q, Object.fromEntries(Object.keys(PERSONAJES[q].gestos).filter(g => g !== 'si').map(g => [g, [1, 2].flatMap(s => tallas(rasgosDe(q, g, s)))]))]));
for (const [a, [q, g]] of Object.entries(PAR)) {
  const v = X.filter(x => x.a === +a), r = v.map(x => juzga(x.gesto, modelos[q], g)), n = k => r.filter(x => x.estado === k).length;
  const d = r.map(x => x.orden.find(o => o.g === g)?.d ?? 9).sort((x, y) => x - y);
  console.log(`acción ${a} como ${q}/${g}: primero ${r.filter(x => x.orden[0]?.g === g).length} de ${v.length}; bien ${n('bien')}, duda ${n('duda')}, otro ${n('otro')}, quieto ${n('quieto')}; distancia mediana ${d[d.length >> 1].toFixed(2)} máx ${d.at(-1).toFixed(2)}`);
}
// Gestos que no son el pedido: cuántas veces se dan por buenos.
let mal = 0, tot = 0; const usados = new Set(Object.keys(PAR).map(Number));
for (const x of X.filter(x => !usados.has(x.a) && x.a < 21 && x.t === 1)) for (const q of QUIENES) for (const g in modelos[q]) { tot++; if (juzga(x.gesto, modelos[q], g).estado === 'bien') mal++; }
console.log(`otros gestos dados por buenos: ${mal} de ${tot} (${(100 * mal / tot).toFixed(1)} %)`);
