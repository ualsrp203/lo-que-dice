// Servidor local: node servidor.mjs [puerto] [carpeta extra]. La app en /, los datos de medición en /datos/.
import http from 'http'; import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const app = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'app');
const T = { html: 'text/html; charset=utf-8', js: 'text/javascript', mjs: 'text/javascript', css: 'text/css', json: 'application/json', webmanifest: 'application/manifest+json', wasm: 'application/wasm', woff2: 'font/woff2', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg' };
export function abre(puerto = 0, datos) {
  return new Promise((ok, no) => { const s = http.createServer((q, r) => {
    const u = decodeURIComponent(q.url.split('?')[0]), d = datos && u.startsWith('/datos/'), raiz = path.resolve(d ? datos : app), f = path.resolve(path.join(raiz, d ? u.slice(7) : u === '/' ? 'index.html' : u));
    if (!f.startsWith(raiz) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': T[f.split('.').pop()] || 'application/octet-stream', 'Cache-Control': 'no-cache' }); fs.createReadStream(f).pipe(r);
  }).on('error', no).listen(puerto, '127.0.0.1', () => ok({ puerto: s.address().port, cierra: () => s.close() })); });
}
if (process.argv[1] === fileURLToPath(import.meta.url)) { const n = +process.argv[2] || 8917; try { await abre(n, process.argv[3]); console.log(`Abierta en http://localhost:${n}`); } catch (e) { console.log(e.code === 'EADDRINUSE' ? 'Ya estaba abierta en otra ventana (o ese puerto lo usa otro programa).' : e.message); } }
