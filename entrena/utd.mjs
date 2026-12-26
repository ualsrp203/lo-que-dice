// node utd.mjs <gestos.json> <salida.jsonl> : UTD-MHAD en el mismo formato que PopSign. Solo para examinar, nunca para entrenar.
import fs from 'fs'; import { lee } from '../app/almacen.js'; const D = lee(fs.readFileSync(process.argv[2], 'utf8')), o = [];
for (const [f, x] of Object.entries(D)) { if (!x.gesto) continue; const r = { f }; for (const b of ['brazos', 'manos', 'cabeza']) r[b] = x.gesto[b]?.map(v => Array.from(v.slice(0, v.length / 2), y => +y.toFixed(3))) || null; o.push(JSON.stringify(r)); }
fs.writeFileSync(process.argv[3], o.join('\n')); console.log(o.length);
