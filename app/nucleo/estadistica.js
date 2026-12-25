// Intervalo de Wilson al 95 % para una proporción, y prueba de permutación para diferencias dentro de cada persona.
export function wilson(k, n, z = 1.96) { if (!n) return [0, 1]; const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n), s = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n)); return [Math.max(0, (c - s) / d), Math.min(1, (c + s) / d)]; }
export function permuta(dif, azar = Math.random, vueltas = 20000) {
  const n = dif.length, m = Math.abs(dif.reduce((a, b) => a + b, 0)) - 1e-12; if (!n) return 1; let k = 0, N = 0;
  if (n <= 14) { N = 2 ** n; for (let b = 0; b < N; b++) { let s = 0; for (let i = 0; i < n; i++) s += b >> i & 1 ? dif[i] : -dif[i]; if (Math.abs(s) >= m) k++; } return k / N; }
  for (N = 0; N < vueltas; N++) { let s = 0; for (const d of dif) s += azar() < .5 ? d : -d; if (Math.abs(s) >= m) k++; } return (k + 1) / (vueltas + 1);
}
