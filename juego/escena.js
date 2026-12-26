// Un lienzo con un personaje vivo: respira, parpadea y hace gestos cuando se le pide.
import { posa, vozDe, PERSONAJES } from '../app/personajes.js';
import { pinta } from '../app/dibujo.js';
import { CARA } from '../app/nucleo/gestos.js';

const FPS = 24, HZ = 22050, OJOS = ['eyeBlinkLeft', 'eyeBlinkRight'].map(n => CARA.indexOf(n)), SONRISA = ['mouthSmileLeft', 'mouthSmileRight'].map(n => CARA.indexOf(n));
export const calma = matchMedia('(prefers-reduced-motion: reduce)');
export const sonido = { on: (() => { try { return localStorage.getItem('sonido') !== 'no'; } catch { return true; } })(), cambia() { this.on = !this.on; localStorage.setItem('sonido', this.on ? 'si' : 'no'); if (!this.on) calla(); return this.on; } };
let audio, fuente;
export function calla() { try { fuente?.stop(); } catch { } fuente = null; }
function suena(quien, g) {
  calla(); if (!sonido.on) return; const v = vozDe(quien, g, HZ); if (!v) return;
  try { audio ??= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); const b = audio.createBuffer(1, v.length, HZ); b.copyToChannel(v, 0); const s = fuente = audio.createBufferSource(), vol = audio.createGain(); vol.gain.value = .7; s.buffer = b; s.connect(vol).connect(audio.destination); s.start(); } catch { }
}

const vivas = new Set(); let bucle = 0;
function late(t) { bucle = 0; for (const e of vivas) { if (!e.c.isConnected && e.vista) { vivas.delete(e); continue; } if (e.c.isConnected) { e.vista = true; e.paso(t); } } if (vivas.size && !document.hidden) bucle = requestAnimationFrame(late); }
const arranca = () => { if (!bucle && vivas.size) bucle = requestAnimationFrame(late); };
document.addEventListener('visibilitychange', () => document.hidden ? calla() : arranca());

export class Escena {
  constructor(quien, { lado = 900, fondo = null, rastro = true } = {}) {
    this.c = document.createElement('canvas'); this.c.width = this.c.height = lado; this.x = this.c.getContext('2d'); this.fondo = fondo; this.conRastro = rastro; this.cambia(quien); vivas.add(this); arranca();
  }
  cambia(quien) { this.quien = quien; this.quieto = posa(quien, Object.keys(PERSONAJES[quien].gestos)[0], 1, 4)[0]; this.f = null; this.sucio = true; this.parpadeo = 1500 + Math.random() * 3000; }
  // Hace el gesto y, al acabar, se queda en la postura más clara, con su trazo a la vista.
  haz(g, semilla = 1, { voz = true, fin } = {}) {
    this.f = posa(this.quien, g, semilla, FPS); this.t0 = null; this.fin = fin; this.alto = Math.floor(this.f.length * .7); this.i = -1; if (voz) suena(this.quien, g);
    if (calma.matches) { this.i = this.alto; this.dibuja(this.f[this.alto], this.f.slice(0, this.alto + 1)); this.t0 = -1e9; this.fin?.(); this.fin = null; }
    arranca();
  }
  descansa() { this.f = null; this.sucio = true; }
  dibuja(f, rastro, pulso) { pinta(this.x, f, this.c.width, this.c.height, { quien: this.quien, rastro: this.conRastro ? rastro : [], fondo: this.fondo, pulso }); }
  paso(t) {
    if (this.f) {
      this.t0 ??= t; const i = Math.min(this.alto, Math.floor((t - this.t0) / 1000 * FPS)); if (i === this.i) return; this.i = i;
      this.dibuja(this.f[i], this.f.slice(0, i + 1), i / 6 | 0); if (i === this.alto) { const y = this.fin; this.fin = null; y?.(); }
      return;
    }
    if (calma.matches && !this.sucio) return;
    const n = Math.floor(t / 180); if (n === this.n && !this.sucio) return; this.n = n; this.sucio = false;
    const f = { ...this.quieto, f: this.quieto.f.slice() }; for (const k of SONRISA) f.f[k] = .35; if (t % this.parpadeo < 190) for (const k of OJOS) f.f[k] = 1; this.dibuja(f, [], n / 2 | 0);
  }
}
