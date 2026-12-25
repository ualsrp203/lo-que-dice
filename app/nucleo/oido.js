// Resume un sonido en una lista de números (YAMNet, de Google) para poder comparar dos sonidos de la misma persona.
const aqui = new URL('..', import.meta.url).href;
export const HZ = 16000;
let promesa;
export function oido() { return promesa ??= abre().catch(e => { promesa = null; throw e; }); }
async function abre() {
  const { AudioEmbedder, FilesetResolver } = await import('../vendor/audio/audio_bundle.mjs');
  return AudioEmbedder.createFromOptions(await FilesetResolver.forAudioTasks(aqui + 'vendor/audio'), { baseOptions: { modelAssetPath: aqui + 'modelos/yamnet_embedder.tflite' } });
}
// Se queda con el tramo que suena. Devuelve null si casi todo es silencio.
export function tramo(x, hz = HZ) {
  const p = Math.round(hz * .02), n = Math.floor(x.length / p), e = [];
  for (let i = 0; i < n; i++) { let s = 0; for (let k = i * p; k < (i + 1) * p; k++) s += x[k] * x[k]; e.push(10 * Math.log10(s / p + 1e-10)); }
  if (!e.length) return null;
  const o = e.slice().sort((a, b) => a - b), ruido = o[Math.floor(n * .15)], pico = o[Math.floor(n * .98)];
  if (pico < -48 || pico - ruido < 9 && pico < -30) return null;
  const u = Math.max(pico - 25, Math.min(ruido + 6, pico - 6)), a = e.findIndex(v => v > u), z = n - 1 - e.slice().reverse().findIndex(v => v > u);
  if (z - a < 4) return null;
  return x.slice(Math.max(0, a - 4) * p, Math.min(n, z + 5) * p);
}
export async function escucha(x) {
  const t = tramo(x); if (!t) return null;
  let m = 0; for (const v of t) m = Math.max(m, Math.abs(v));
  let y = t.map(v => v * .7 / (m || 1)); const L = Math.ceil(HZ * .98);
  if (y.length < L) { const r = new Float32Array(L); for (let i = 0; i < L; i++) r[i] = y[i % y.length]; y = r; } // los sonidos cortos se repiten
  const r = (await oido()).embed(y, HZ), v = r.map(q => q.embeddings[0].floatEmbedding), D = v[0].length, s = new Float32Array(2 * D);
  for (let k = 0; k < D; k++) { let a = 0, b = -Infinity; for (const q of v) { a += q[k]; b = Math.max(b, q[k]); } s[k] = a / v.length; s[D + k] = b; }
  return s;
}
