// Ayudas de pantalla. Nunca se usa innerHTML: lo que escribe la familia entra siempre como texto.
import * as A from './almacen.js'; import { fotogramas, voz, pinta } from './muestra.js'; import { FPS } from './nucleo/gestos.js'; import { HZ } from './nucleo/oido.js';
export function h(t, p, ...hijos) {
  const e = document.createElement(t);
  for (const [k, v] of Object.entries(p || {})) { if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else if (k in e && typeof v !== 'string') e[k] = v; else e.setAttribute(k, v === true ? '' : v); }
  e.append(...hijos.flat(9).filter(x => x != null && x !== false)); return e;
}
export const $ = s => document.querySelector(s), id = () => crypto.randomUUID().slice(0, 12), fecha = t => new Date(t).toLocaleDateString('es-ES', { day: 'numeric', month: 'long' });
let limpia = [];
export const suelta = (v, url) => { v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(url); };
// Lo que hay que apagar (cámara, vídeos, animaciones) va unido a su elemento y se apaga cuando ese elemento deja la pantalla.
export const alSalir = (e, f) => limpia.push([e, f]);
export function pon({ solo } = {}, ...hijos) {
  document.body.className = solo ? 'solo' : ''; $('#menu').hidden = !!solo;
  const m = $('#pantalla'); m.replaceChildren(...hijos.flat(9).filter(Boolean)); limpia = limpia.filter(([e, f]) => e.isConnected || f()); scrollTo(0, 0); m.focus({ preventScroll: true });
}
let av; export function aviso(t) { $('#aviso').textContent = t; clearTimeout(av); av = setTimeout(() => $('#aviso').textContent = '', 5000); }
export function pregunta(titulo, texto, si, no = 'Cancelar', peligro) {
  return new Promise(ok => { const d = h('dialog', { onclose: () => { d.remove(); ok(d.returnValue === 'si'); } }, h('h2', {}, titulo), h('p', {}, texto), h('div', { class: 'pila' }, h('button', { class: peligro ? 'peligro' : 'fuerte', onclick: () => d.close('si') }, si), h('button', { onclick: () => d.close('no') }, no))); document.body.append(d); d.showModal(); });
}
export function campo(nombre, rotulo, ayuda, valor = '', largo, tipo) {
  const e = h(largo ? 'textarea' : 'input', { id: nombre, type: largo ? null : tipo || 'text', autocomplete: 'off', maxLength: 400 }); e.value = valor || '';
  return h('div', {}, h('label', { for: nombre }, rotulo, ayuda && h('small', {}, ayuda)), e);
}
export const vale = n => $('#' + n).value.trim();
export function baja(blob, nombre) { const a = h('a', { href: URL.createObjectURL(blob), download: nombre }); document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 60000); }

let ctx; export function suena(x) { ctx ??= new AudioContext(); ctx.resume(); const b = ctx.createBuffer(1, x.length, HZ), s = ctx.createBufferSource(); b.copyToChannel(x, 0); s.buffer = b; s.connect(ctx.destination); s.start(); return s; }
// Enseña un ejemplo: el vídeo de la familia o, en la persona de muestra, el dibujo animado.
export function visor(ej, rotulo = 'Ver') {
  const c = h('div', { class: 'visor' });
  if (ej.dibujo) {
    const f = fotogramas(ej.dibujo.g, ej.dibujo.semilla), l = h('canvas', { width: 640, height: 480, role: 'img', 'aria-label': 'Persona dibujada haciendo un gesto' }), x = l.getContext('2d'), en = t => { const i = Math.min(f.length - 1, Math.floor(t * FPS)); pinta(x, f[i], 640, 480, { rastro: f.slice(0, i + 1) }); }; let on = 0, s; en(f.length / FPS / 2);
    const b = h('button', { onclick: () => { cancelAnimationFrame(on); s?.stop(); s = suena(voz(ej.dibujo.g, ej.dibujo.semilla)); const t0 = performance.now(), paso = () => { const t = (performance.now() - t0) / 1000; en(t); if (t < f.length / FPS) on = requestAnimationFrame(paso); else en(f.length / FPS / 2); }; paso(); } }, rotulo); c.append(l, b); alSalir(c, () => { cancelAnimationFrame(on); try { s?.stop(); } catch { } });
  } else A.sacaVideo('v:' + ej.id).then(b => { if (!b) return c.append(h('p', {}, 'Este vídeo ya no está.')); const url = URL.createObjectURL(b), v = h('video', { src: url, controls: true, playsInline: true, preload: 'metadata' }); alSalir(c, () => suelta(v, url)); c.append(v); });
  return c;
}
