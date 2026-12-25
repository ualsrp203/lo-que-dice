// Pruebas del núcleo sin navegador, con la persona de muestra: node prueba-nucleo.mjs
import assert from 'assert'; import { rasgos, dtw } from '../app/nucleo/gestos.js'; import { Cerebro, reparte } from '../app/nucleo/cerebro.js'; import { fotogramas, ENTRADAS } from '../app/muestra.js'; import { wilson, permuta } from '../app/nucleo/estadistica.js'; import { contexto } from '../app/nucleo/contexto.js';
const G = ENTRADAS.map(e => e[0]), ej = (g, s) => ({ id: g + s, clase: g, gesto: rasgos(fotogramas(g, s)), sonido: null });
const c = new Cerebro(G.flatMap((g, i) => [1, 2, 3, 4].map(s => ej(g, s + 10 * i)))); let ok = 0, n = 0; for (const g of G) for (let s = 500; s < 515; s++) { n++; if (c.responde(ej(g, s)).opciones[0].clase === g) ok++; }
console.log(`muestra, solo gestos: ${ok}/${n}; pesos`, c.w, 't', c.t); assert(ok / n > .9);
const a = ej('agua', 1).gesto.brazos; assert(dtw(a, a) === 0); assert(Math.abs(dtw(a, ej('mas', 2).gesto.brazos) - dtw(ej('mas', 2).gesto.brazos, a)) < 1e-6, 'dtw no simétrica');
// Mover o escalar a la persona en el encuadre no cambia el gesto.
const mueve = f => f.map(q => ({ ...q, c: q.c.map(([x, y, v]) => [x * .7 + .1, y * .7 + .05, v]), i: q.i?.map(([x, y]) => [x * .7 + .1, y * .7 + .05]) ?? null, d: q.d?.map(([x, y]) => [x * .7 + .1, y * .7 + .05]) ?? null })), f0 = fotogramas('salir', 9); assert(dtw(rasgos(f0).brazos, rasgos(mueve(f0)).brazos) < 1e-3, 'depende del encuadre');
assert(rasgos(f0.map(q => ({ ...q, c: null, i: null, d: null, f: null }))).brazos === null); // nadie en la imagen
assert(new Cerebro().responde(ej('agua', 1)).estado === 'vacio'); assert(new Cerebro([ej('agua', 1)]).responde(ej('agua', 2)).opciones[0].clase === 'agua');
const s = Object.values(reparte({ a: 1, b: 2 }, .5)).reduce((x, y) => x + y); assert(Math.abs(s - 1) < 1e-9);
assert.deepEqual(wilson(8, 10).map(v => +v.toFixed(2)), [.49, .94]); assert(permuta([1, 1, 1, 1, 1, 1]) === 2 / 64); assert(permuta([1, -1]) === 1);
assert(contexto([{ id: 'x', ejemplos: [{ lugar: 'casa' }] }], null) === null); console.log('núcleo: todo bien');
