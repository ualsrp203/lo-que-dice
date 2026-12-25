// Cámara, grabación y análisis. Un vídeo recién grabado y uno de la galería siguen exactamente el mismo camino.
import { rasgos, FPS } from './nucleo/gestos.js';
import { ojo, mira, olvida } from './nucleo/ojo.js';
import { escucha, oido, HZ } from './nucleo/oido.js';
export const TOPE = 8; // segundos

export const prepara = () => Promise.all([ojo(), oido()]);

export async function camara(lado) {
  return navigator.mediaDevices.getUserMedia({ video: { facingMode: lado, width: { ideal: 640 }, height: { ideal: 480 }, frameRate: { ideal: 30 } }, audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: true } });
}
export function graba(corriente) {
  const tipo = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/webm;codecs=vp8,opus', 'video/webm', 'video/mp4'].find(t => MediaRecorder.isTypeSupported(t));
  const g = new MediaRecorder(corriente, { mimeType: tipo, videoBitsPerSecond: 1200000 }), trozos = [];
  g.ondataavailable = e => e.data.size && trozos.push(e.data);
  const fin = new Promise((ok, no) => { g.onstop = () => ok(new Blob(trozos, { type: tipo.split(';')[0] })); g.onerror = e => no(e.error); });
  g.start(); const reloj = setTimeout(() => para(), TOPE * 1000);
  const para = () => { clearTimeout(reloj); if (g.state !== 'inactive') g.stop(); return fin; };
  return { para, fin };
}

const espera = (o, ok, mal = 'error', ms = 8000) => new Promise((r, n) => { const t = setTimeout(() => n(new Error('tiempo')), ms); o.addEventListener(ok, () => { clearTimeout(t); r(); }, { once: true }); o.addEventListener(mal, () => { clearTimeout(t); n(new Error('video')); }, { once: true }); });

export async function analiza(blob, avance = () => {}) {
  const url = URL.createObjectURL(blob), v = document.createElement('video');
  v.muted = true; v.playsInline = true; v.preload = 'auto';
  try {
    const listo = espera(v, 'loadeddata'); v.src = url; await listo;
    if (!Number.isFinite(v.duration)) { const d = espera(v, 'durationchange'); v.currentTime = 1e6; await d; } // los webm recién grabados no traen duración
    const dur = Math.min(v.duration, TOPE), n = Math.max(1, Math.floor(dur * FPS)), k = Math.min(1, 480 / Math.max(v.videoWidth, v.videoHeight));
    const c = document.createElement('canvas'); c.width = Math.round(v.videoWidth * k); c.height = Math.round(v.videoHeight * k);
    const x = c.getContext('2d', { willReadFrequently: false }), fot = []; let foto;
    await olvida();
    for (let i = 0; i < n; i++) {
      const t = (i + .5) / FPS; if (Math.abs(v.currentTime - t) > .001) { const s = espera(v, 'seeked'); v.currentTime = t; await s; }
      x.drawImage(v, 0, 0, c.width, c.height); fot.push(await mira(c, c.width, c.height));
      if (i === n >> 1) foto = miniatura(c); avance((i + 1) / n);
    }
    const sonido = await sonidoDe(blob), visto = ve(fot, sonido);
    return { gesto: visto.cuerpo ? rasgos(fot) : null, sonido, foto, visto, dur };
  } finally { v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); }
}
async function sonidoDe(blob) {
  try {
    const a = await new OfflineAudioContext(1, 1, HZ).decodeAudioData(await blob.arrayBuffer()), x = new Float32Array(a.length);
    for (let c = 0; c < a.numberOfChannels; c++) { const y = a.getChannelData(c); for (let i = 0; i < x.length; i++) x[i] += y[i] / a.numberOfChannels; }
    return await escucha(x);
  } catch { return null; } // vídeo sin sonido
}
// Lo que la app ha podido ver, para que quien graba sepa si tiene que acercarse o cambiar de sitio.
export function ve(fot, sonido) {
  const p = f => fot.filter(f).length / Math.max(1, fot.length);
  return { cuerpo: p(f => f.c) > .4, manos: p(f => f.i || f.d) > .15, cara: p(f => f.f) > .4, sonido: !!sonido };
}
function miniatura(c) { const m = document.createElement('canvas'), k = 240 / c.width; m.width = 240; m.height = Math.round(c.height * k); m.getContext('2d').drawImage(c, 0, 0, m.width, m.height); return m.toDataURL('image/jpeg', .72); }
