// Todo lo que se guarda va cifrado (AES-GCM) con una clave al azar, y esa clave va cerrada con la contraseña de la familia.
const BD = 'lo-que-dice', VUELTAS = 600000;
let bd, clave;
const pide = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
async function abreBd() {
  if (bd) return bd;
  const r = indexedDB.open(BD, 1); r.onupgradeneeded = () => { r.result.createObjectStore('meta'); r.result.createObjectStore('cosas'); };
  return bd = await pide(r);
}
const tabla = async (n, modo = 'readonly') => (await abreBd()).transaction(n, modo).objectStore(n);
const azar = n => crypto.getRandomValues(new Uint8Array(n));

async function llave(contrasena, sal, vueltas) {
  const m = await crypto.subtle.importKey('raw', new TextEncoder().encode(contrasena.normalize('NFC')), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', hash: 'SHA-256', salt: sal, iterations: vueltas }, m, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}
async function cierra(contrasena, cruda) {
  const sal = azar(16), iv = azar(12);
  return { version: 1, sal, vueltas: VUELTAS, iv, cerrada: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await llave(contrasena, sal, VUELTAS), cruda)) };
}
async function abreClave(contrasena, m) {
  try { return new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: m.iv }, await llave(contrasena, m.sal, m.vueltas), m.cerrada)); } catch { return null; }
}
const usa = async cruda => { clave = await crypto.subtle.importKey('raw', cruda, 'AES-GCM', false, ['encrypt', 'decrypt']); };

export const hayDatos = async () => !!(await pide((await tabla('meta')).get('clave')));
export async function crea(contrasena) { const c = azar(32), m = await cierra(contrasena, c); await pide((await tabla('meta', 'readwrite')).put(m, 'clave')); await usa(c); }
export async function entra(contrasena) { const c = await abreClave(contrasena, await pide((await tabla('meta')).get('clave'))); if (!c) return false; await usa(c); return true; }
export async function cambia(vieja, nueva) {
  const c = await abreClave(vieja, await pide((await tabla('meta')).get('clave'))); if (!c) return false;
  const m = await cierra(nueva, c); await pide((await tabla('meta', 'readwrite')).put(m, 'clave')); return true;
}
export const cerrar = () => { clave = null; };

// Las listas de números viajan dentro del JSON en base64.
const a64 = u => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const de64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
export const escribe = o => JSON.stringify(o, (k, v) => v instanceof Float32Array ? { $f: a64(new Uint8Array(v.buffer, v.byteOffset, v.byteLength)) } : v);
export const lee = s => JSON.parse(s, (k, v) => v && typeof v === 'object' && typeof v.$f === 'string' ? new Float32Array(de64(v.$f).buffer) : v);

async function cifra(k, bytes) { const iv = azar(12); return { iv, data: new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: new TextEncoder().encode(k) }, clave, bytes)) }; }
const descifra = async (k, c) => new Uint8Array(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: c.iv, additionalData: new TextEncoder().encode(k) }, clave, c.data));

export async function guarda(k, valor) { const c = await cifra(k, new TextEncoder().encode(escribe(valor))); await pide((await tabla('cosas', 'readwrite')).put(c, k)); }
export async function saca(k) { const c = await pide((await tabla('cosas')).get(k)); return c ? lee(new TextDecoder().decode(await descifra(k, c))) : undefined; }
export async function guardaVideo(k, blob) { const c = await cifra(k, new Uint8Array(await blob.arrayBuffer())); c.tipo = blob.type; await pide((await tabla('cosas', 'readwrite')).put(c, k)); }
export async function sacaVideo(k) { const c = await pide((await tabla('cosas')).get(k)); return c ? new Blob([await descifra(k, c)], { type: c.tipo }) : null; }
export async function quita(...ks) { const t = await tabla('cosas', 'readwrite'); await Promise.all(ks.map(k => pide(t.delete(k)))); }
export async function claves(prefijo) { return (await pide((await tabla('cosas')).getAllKeys())).filter(k => k.startsWith(prefijo)); }
export async function borraTodo() { clave = null; const b = await abreBd(), t = b.transaction(['meta', 'cosas'], 'readwrite'); await Promise.all([pide(t.objectStore('meta').clear()), pide(t.objectStore('cosas').clear())]); }

// Copia para otro móvil: un solo archivo con lo mismo que hay aquí, igual de cifrado. Se abre con la misma contraseña.
const MARCA = 'LOQUEDICE1\n';
export async function copia() {
  const m = await pide((await tabla('meta')).get('clave')), ks = await pide((await tabla('cosas')).getAllKeys()), indice = [], trozos = [];
  for (const k of ks) { const c = await pide((await tabla('cosas')).get(k)); indice.push({ k, iv: a64(c.iv), n: c.data.length, tipo: c.tipo }); trozos.push(c.data); }
  const j = new TextEncoder().encode(JSON.stringify({ meta: { version: m.version, sal: a64(m.sal), vueltas: m.vueltas, iv: a64(m.iv), cerrada: a64(m.cerrada) }, indice }));
  return new Blob([MARCA, new Uint32Array([j.length]), j, ...trozos], { type: 'application/octet-stream' });
}
// Comprueba la contraseña y que cada trozo se descifra ANTES de tocar lo que ya hubiera.
export async function restaura(blob, contrasena) {
  const u = new Uint8Array(await blob.arrayBuffer()), t = new TextDecoder(), z = MARCA.length;
  if (t.decode(u.slice(0, z)) !== MARCA) return 'formato';
  try {
    const n = new DataView(u.buffer).getUint32(z, true), j = JSON.parse(t.decode(u.slice(z + 4, z + 4 + n)));
    const m = { version: 1, sal: de64(j.meta.sal), vueltas: j.meta.vueltas, iv: de64(j.meta.iv), cerrada: de64(j.meta.cerrada) };
    if (!(m.vueltas >= 1e5 && m.vueltas <= 5e6)) return 'formato';
    const cruda = await abreClave(contrasena, m); if (!cruda) return 'contrasena';
    const antes = clave; await usa(cruda);
    let p = z + 4 + n; const filas = [];
    try { for (const e of j.indice) { const c = { iv: de64(e.iv), data: u.slice(p, p += e.n) }; if (e.tipo) c.tipo = e.tipo; await descifra(e.k, c); filas.push([e.k, c]); } } catch { clave = antes; return 'formato'; }
    const x = (await abreBd()).transaction(['meta', 'cosas'], 'readwrite'), hecho = new Promise((ok, no) => { x.oncomplete = ok; x.onabort = x.onerror = () => no(x.error); });
    x.objectStore('cosas').clear(); x.objectStore('meta').put(m, 'clave'); for (const [k, c] of filas) x.objectStore('cosas').put(c, k);
    await hecho; return 'ok';
  } catch { return 'formato'; }
}
