// Saca los puntos del cuerpo, las manos y la cara de cada fotograma. Todo ocurre en el propio aparato.
import { CARA } from './gestos.js';
const aqui = new URL('..', import.meta.url).href;
let promesa, reloj = 0, negro;

export function ojo(motor) { return promesa ??= abre(motor).catch(e => { promesa = null; throw e; }); }
async function abre(motor) {
  const { HolisticLandmarker, FilesetResolver } = await import('../vendor/vision/vision_bundle.mjs');
  const wasm = await FilesetResolver.forVisionTasks(aqui + 'vendor/vision');
  const crea = delegate => HolisticLandmarker.createFromOptions(wasm, { baseOptions: { modelAssetPath: aqui + 'modelos/holistic_landmarker.task', delegate }, runningMode: 'VIDEO', outputFaceBlendshapes: true });
  if (motor === 'CPU') return crea('CPU');
  try { return await crea('GPU'); } catch { return crea('CPU'); }
}
// Entre un vídeo y otro se enseñan fotogramas negros para que no arrastre la postura anterior.
export async function olvida() {
  const o = await ojo(); if (!negro) { negro = document.createElement('canvas'); negro.width = 64; negro.height = 64; negro.getContext('2d').fillRect(0, 0, 64, 64); }
  for (let i = 0; i < 2; i++) o.detectForVideo(negro, reloj += 100);
}
export async function mira(imagen, ancho, alto) {
  const o = await ojo(), r = o.detectForVideo(imagen, reloj += 100), k = alto / ancho;
  const p = v => v?.[0]?.length ? v[0].map(q => [q.x, q.y * k]) : null, b = r.faceBlendshapes?.[0]?.categories;
  const g = b?.length ? Object.fromEntries(b.map(c => [c.categoryName, c.score])) : null;
  return { c: r.poseLandmarks?.[0]?.length ? r.poseLandmarks[0].map(q => [q.x, q.y * k, q.visibility ?? 1]) : null, i: p(r.leftHandLandmarks), d: p(r.rightHandLandmarks), f: g ? CARA.map(n => g[n] ?? 0) : null };
}
