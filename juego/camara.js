// La cámara: guarda en memoria unos segundos de imágenes sueltas, las analiza aquí mismo y las suelta. Nunca crea un archivo de vídeo.
import { rasgos, FPS } from '../app/nucleo/gestos.js';
import { ojo, mira, olvida } from '../app/nucleo/ojo.js';

export const SEGUNDOS = 3.2;
let corriente;
let lista; export const carga = () => lista ??= ojo().then(olvida).catch(e => { lista = null; throw e; }); // la primera imagen es la que más tarda: mejor mientras pone «Preparando»
export async function abre(video) {
  cierra(); corriente = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: 'user', width: { ideal: 640 }, height: { ideal: 480 } } });
  video.muted = true; video.playsInline = true; video.setAttribute('playsinline', ''); video.srcObject = corriente; await video.play();
}
export function cierra() { corriente?.getTracks().forEach(p => p.stop()); corriente = null; }
addEventListener('pagehide', cierra);

export async function captura(video, avance = () => { }) {
  const k = Math.min(1, 448 / Math.max(video.videoWidth, video.videoHeight)), W = Math.round(video.videoWidth * k), H = Math.round(video.videoHeight * k), fotos = [], t0 = performance.now(), n = Math.round(SEGUNDOS * FPS);
  for (let i = 0; i < n; i++) {
    const falta = t0 + i * 1000 / FPS - performance.now(); if (falta > 0) await new Promise(r => setTimeout(r, falta));
    const c = document.createElement('canvas'); c.width = W; c.height = H; c.getContext('2d').drawImage(video, 0, 0, W, H); fotos.push(c); avance((i + 1) / n);
  }
  return fotos;
}
export async function analiza(fotos, avance = () => { }) {
  await olvida(); const f = [];
  for (let i = 0; i < fotos.length; i++) { f.push(await mira(fotos[i], fotos[i].width, fotos[i].height)); avance((i + 1) / fotos.length); if (i % 4 === 3) await new Promise(r => setTimeout(r)); }
  const cuerpo = f.filter(x => x.c).length / f.length, vistas = f.filter(x => x.c && (x.c[15][2] > .5 || x.c[16][2] > .5)).length / f.length;
  return { visto: cuerpo > .5 && vistas > .25, gesto: cuerpo > .5 ? rasgos(f) : null };
}
// Vuelve a enseñar las imágenes que hay en memoria, en espejo, como un cuaderno de dibujos.
export function cuaderno(fotos) {
  const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = fotos[0].width; c.height = fotos[0].height; let i = 0, reloj = 0;
  const pon = () => { x.save(); x.scale(-1, 1); x.drawImage(fotos[i], -c.width, 0); x.restore(); };
  c.pasa = () => { clearInterval(reloj); i = 0; pon(); reloj = setInterval(() => { if (++i >= fotos.length || !c.isConnected) { clearInterval(reloj); return; } pon(); }, 1000 / FPS); };
  pon(); return c;
}
