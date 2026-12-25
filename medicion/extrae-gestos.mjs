// node extrae-gestos.mjs <carpeta de mp4> <salida.json> [n] : pasa cada vídeo por «analiza», la misma función que usa la app.
import fs from 'fs'; import { abre } from './servidor.mjs'; import { abreNavegador } from './navegador.mjs';
const [, , dir, sal, tope] = process.argv, fs0 = fs.readdirSync(dir).filter(f => f.endsWith('.mp4')).sort().slice(0, +tope || 1e9), s = await abre(0, dir), N = Math.min(6, fs0.length), t0 = Date.now(), out = {}; let mal = 0;
await Promise.all(Array.from({ length: N }, async (_, h) => {
  const b = await abreNavegador(), p = await b.newPage(); // un navegador por hilo: las pestañas de fondo van frenadas
  await p.goto(`http://localhost:${s.puerto}/nucleo/gestos.js`);
  for (const f of fs0.filter((_, i) => i % N === h)) { const r = await p.evaluate(async f => { try { const { analiza } = await import('/captura.js'), { escribe } = await import('/almacen.js'); const { foto, ...x } = await analiza(await (await fetch('/datos/' + f)).blob()); return escribe(x); } catch (e) { return 'ERROR ' + e.message; } }, f); if (r.startsWith('ERROR')) { mal++; console.log(f, r); } else out[f] = JSON.parse(r); const n = Object.keys(out).length; if (n % 100 === 0) console.log(n, ((Date.now() - t0) / 1000).toFixed(0) + ' s'); }
  await b.close();
}));
s.cierra(); fs.writeFileSync(sal, JSON.stringify(out)); const v = Object.values(out), pc = k => Math.round(100 * v.filter(x => x.visto[k]).length / v.length);
console.log(`${v.length} vídeos en ${((Date.now() - t0) / 1000).toFixed(0)} s; ${mal} con error; se ve cuerpo ${pc('cuerpo')} %, manos ${pc('manos')} %, cara ${pc('cara')} %`);
