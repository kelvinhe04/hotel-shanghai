// Azar con semilla: la misma habitación siempre sale igual.
export function semilla(...partes) {
  let h = 2166136261;
  for (const c of partes.join('|')) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
export function azar(s) {
  let a = s >>> 0;
  const f = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  f.de = lista => lista[Math.floor(f() * lista.length)];
  f.entre = (a, b) => a + f() * (b - a);
  f.prob = p => f() < p;
  f.mezcla = lista => { const r = lista.slice(); for (let i = r.length - 1; i > 0; i--) { const j = Math.floor(f() * (i + 1)); [r[i], r[j]] = [r[j], r[i]]; } return r; };
  return f;
}
