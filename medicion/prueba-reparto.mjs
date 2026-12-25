import assert from 'assert'; import { reparto, resume, CONDICIONES } from '../app/nucleo/reparto.js'; import { wilson, permuta } from '../app/nucleo/estadistica.js';
const it = [...Array(12).keys()], veces = {};
for (let p = 0; p < 6; p++) { const r = reparto(it, p); assert.equal(r.length, 12); assert.equal(new Set(r.map(x => x.item)).size, 12, 'repite momentos'); assert.deepEqual(r.slice(0, 4).map(x => x.condicion), Array(4).fill('sin')); for (const x of r) veces[x.item + x.condicion] = (veces[x.item + x.condicion] || 0) + 1; }
assert.equal(Object.keys(veces).length, 36); assert(Object.values(veces).every(v => v === 2), 'no equilibrado');
const rs = [1, 2].flatMap(p => [['sin', 'a', 'b', null], ['dicc', 'a', 'a', null], ['ia', 'a', 'b', 'b'], ['ia', 'a', 'a', 'a']].map(([condicion, verdad, dice, ia]) => ({ p, condicion, verdad, dice, ia }))), R = resume(rs, wilson, permuta);
assert.equal(R.sin.tasa, 0); assert.equal(R.dicc.tasa, 1); assert.deepEqual(R.ia_sola, { k: 2, n: 4 }); assert.deepEqual(R.arrastre, { k: 2, n: 2 }); assert.equal(R.diccMenosSin.media, 1); assert.equal(R.iaMenosDicc.media, -.5); console.log('reparto: todo bien');
