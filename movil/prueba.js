// Solo en las compilaciones de prueba: comprueba dentro del teléfono que arranca el modelo que mira posturas y luego pasea por las pantallas para las capturas.
const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:8px;right:8px;bottom:60px;padding:10px;background:#16235A;color:#fff;font:600 15px/1.35 monospace;z-index:99;border-radius:8px'; d.textContent = 'PRUEBA: cargando'; 
const di = t => { d.textContent = 'PRUEBA: ' + t; console.log('PRUEBA', t); }, espera = ms => new Promise(r => setTimeout(r, ms));
addEventListener('error', e => di('ERROR ' + e.message)); addEventListener('unhandledrejection', e => di('ERROR ' + (e.reason?.message || e.reason)));
const q = s => document.querySelector(s), va = async (...v) => { for (const s of v) { q(s).click(); await espera(60); } await espera(7000); };
try { await espera(9000); await va('.amigo.vera'); await va('.barra button', '.amigo.noa', '.acciones button'); await va('.barra button', '.barra button', '.amigo.tomas', '.acciones button:nth-child(2)'); await va('.barra button', '.barra button', '.modo:nth-child(2)'); await va('.trazos button:nth-child(2)'); await va('.barra button', '.barra button', '.modo:nth-child(3)'); } catch (e) { document.body.append(d); di('PASEO ' + e.message); }
document.body.append(d); await espera(2500);
try {
  const motor = /Android/.test(navigator.userAgent) ? 'CPU' : undefined; // el emulador de Android no tiene tarjeta gráfica
  const { ojo, mira } = await import('./app/nucleo/ojo.js'), t0 = performance.now(); await ojo(motor); const t1 = performance.now(), c = document.createElement('canvas'); c.width = 320; c.height = 240; const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 320, 240); await mira(c, 320, 240); const t2 = performance.now(); for (let i = 0; i < 6; i++) await mira(c, 320, 240); const t3 = performance.now();
  di(`modelo OK (${motor || 'GPU'}) en ${(t1 - t0).toFixed(0)} ms; primera ${(t2 - t1).toFixed(0)} ms; luego ${((t3 - t2) / 6).toFixed(0)} ms por imagen; camara ${navigator.mediaDevices?.getUserMedia ? 'si' : 'NO'}; idioma ${document.documentElement.lang}; ${innerWidth}x${innerHeight}`);
} catch (e) { di('FALLO ' + (e?.message || e)); }
