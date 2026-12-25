// Diseño de la prueba con desconocidos. Cada participante pasa por las tres condiciones con momentos distintos,
// y entre participantes cada momento pasa por las tres. «sin» va siempre primero: después de ver el diccionario ya no se puede olvidar.
export const CONDICIONES = ['sin', 'dicc', 'ia'];
export function reparto(items, participante) {
  const n = Math.floor(items.length / 3), g = [0, 1, 2].map(k => items.slice(0, n * 3).filter((_, i) => i % 3 === k)), giro = participante % 3;
  const de = { sin: g[giro], dicc: g[(giro + 1) % 3], ia: g[(giro + 2) % 3] }, orden = Math.floor(participante / 3) % 2 ? ['sin', 'ia', 'dicc'] : ['sin', 'dicc', 'ia'];
  return orden.flatMap(c => de[c].map(item => ({ condicion: c, item })));
}
// respuestas: [{ p, condicion, verdad, dice, ia, seguro }]
export function resume(rs, wilson, permuta) {
  const r = {}, ps = [...new Set(rs.map(x => x.p))], tasa = v => v.length ? v.filter(x => x.dice === x.verdad).length / v.length : null;
  for (const c of CONDICIONES) { const v = rs.filter(x => x.condicion === c), k = v.filter(x => x.dice === x.verdad).length; r[c] = { k, n: v.length, tasa: tasa(v), ic: wilson(k, v.length) }; }
  const dif = (a, b) => { const d = ps.map(p => [a, b].map(c => tasa(rs.filter(x => x.p === p && x.condicion === c)))).filter(([x, y]) => x !== null && y !== null).map(([x, y]) => x - y); return { media: d.length ? d.reduce((x, y) => x + y, 0) / d.length : null, p: permuta(d), n: d.length }; };
  r.personas = ps.length; r.diccMenosSin = dif('dicc', 'sin'); r.iaMenosDicc = dif('ia', 'dicc');
  const ia = rs.filter(x => x.condicion === 'ia' && x.ia), mal = ia.filter(x => x.ia !== x.verdad); r.ia_sola = { k: ia.length - mal.length, n: ia.length }; r.arrastre = { k: mal.filter(x => x.dice === x.ia).length, n: mal.length };
  return r;
}
