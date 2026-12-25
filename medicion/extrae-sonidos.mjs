// node extrae-sonidos.mjs <carpeta de ReCANVo> <salida.json> : pasa cada sonido por el mismo oído que usa la app.
import fs from 'fs'; import path from 'path'; import { abre } from './servidor.mjs'; import { abreNavegador } from './navegador.mjs';
const [, , dir, sal] = process.argv, filas = fs.readFileSync(path.join(dir, 'dataset_file_directory.csv'), 'utf8').trim().split(/\r?\n/).slice(1).map(l => l.split(','));
const s = await abre(0, dir), b = await abreNavegador(), N = 4, t0 = Date.now(), out = [];
await Promise.all(Array.from({ length: N }, async (_, h) => {
  const p = await b.newPage(); await p.goto(`http://localhost:${s.puerto}/nucleo/gestos.js`); const mias = filas.filter((_, i) => i % N === h);
  for (let i = 0; i < mias.length; i += 50) {
    const lote = mias.slice(i, i + 50);
    const r = await p.evaluate(async ns => { const { escucha, HZ } = await import('/nucleo/oido.js'), o = []; for (const n of ns) { try { const a = await new OfflineAudioContext(1, 1, HZ).decodeAudioData(await (await fetch('/datos/' + encodeURIComponent(n))).arrayBuffer()); const e = await escucha(a.getChannelData(0)); o.push(e && Array.from(e, v => +v.toFixed(4))); } catch (e) { o.push('ERROR ' + e.message); } } return o; }, lote.map(f => f[0]));
    r.forEach((e, k) => out.push({ f: lote[k][0], p: lote[k][1], y: lote[k][2], e }));
  }
}));
await b.close(); s.cierra();
const mal = out.filter(o => typeof o.e === 'string'); fs.writeFileSync(sal, JSON.stringify(out.filter(o => Array.isArray(o.e))));
console.log(`${out.length} sonidos en ${((Date.now() - t0) / 1000).toFixed(0)} s; ${out.filter(o => o.e === null).length} sin voz clara; ${mal.length} con error`, mal[0]?.e || '');
