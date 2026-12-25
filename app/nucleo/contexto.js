// El sitio solo desempata: cuántas veces se ha enseñado cada significado en este mismo sitio, muy suavizado.
export function contexto(entradas, lugar) {
  if (!lugar) return null; const r = {};
  for (const e of entradas) { const con = e.ejemplos.filter(x => x.lugar), aqui = con.filter(x => x.lugar === lugar).length; r[e.id] = (aqui + 1.5) / (con.length + 3); }
  return r;
}
