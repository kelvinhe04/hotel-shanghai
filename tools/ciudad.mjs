// OSM -> public/ciudad.json (compacto). Origen: centro de la Torre de Shanghái. x = este, z = sur, metros con un decimal.
import fs from 'node:fs';
const LAT = 31.23558, LON = 121.50125, KX = 111320 * Math.cos(LAT * Math.PI / 180), KZ = 110860;
const P = p => [Math.round((p.lon - LON) * KX * 5) / 5, Math.round(-(p.lat - LAT) * KZ * 5) / 5];
const area = r => { let a = 0; for (let i = 0; i < r.length; i++) { const p = r[i], q = r[(i + 1) % r.length]; a += p[0] * q[1] - q[0] * p[1]; } return a / 2; };
const cen = r => [r.reduce((s, p) => s + p[0], 0) / r.length, r.reduce((s, p) => s + p[1], 0) / r.length];
const dentro = (p, r) => { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) if ((r[i][1] > p[1]) !== (r[j][1] > p[1]) && p[0] < (r[j][0] - r[i][0]) * (p[1] - r[i][1]) / (r[j][1] - r[i][1]) + r[i][0]) c = !c; return c; };
function limpia(g, tol = .6) { // quita puntos repetidos y casi colineales
  let r = g.map(P); if (r.length > 1 && r[0][0] === r.at(-1)[0] && r[0][1] === r.at(-1)[1]) r.pop();
  for (let k = 0; k < 2; k++) r = r.filter((p, i) => { const a = r[(i + r.length - 1) % r.length], b = r[(i + 1) % r.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return Math.abs((b[0] - a[0]) * (a[1] - p[1]) - (a[0] - p[0]) * (b[1] - a[1])) / L > tol || r.length < 4; });
  return r;
}
function anillos(e) { // way cerrado o relación con tramos sueltos
  if (e.type === 'way') return [e.geometry];
  const t = (e.members || []).filter(m => m.role !== 'inner' && m.geometry).map(m => m.geometry.slice()), o = [], k = p => p.lat + ',' + p.lon;
  while (t.length) { let a = t.shift(), ok = true; while (ok && k(a[0]) !== k(a.at(-1))) { ok = false; for (let i = 0; i < t.length; i++) { const b = t[i]; if (k(b[0]) === k(a.at(-1))) a = a.concat(b.slice(1)); else if (k(b.at(-1)) === k(a.at(-1))) a = a.concat(b.slice().reverse().slice(1)); else if (k(b.at(-1)) === k(a[0])) a = b.concat(a.slice(1)); else if (k(b[0]) === k(a[0])) a = b.slice().reverse().concat(a.slice(1)); else continue; t.splice(i, 1); ok = true; break; } } o.push(a); }
  return o;
}
const num = v => { const n = parseFloat(String(v ?? '').replace(',', '.')); return isFinite(n) ? n : 0; };
const E = JSON.parse(fs.readFileSync('modelos/osm/edificios.json')).elements, S = JSON.parse(fs.readFileSync('modelos/osm/suelo.json')).elements;
const partes = [], bases = [];
for (const e of E) for (const g of anillos(e)) {
  if (!g || g.length < 4) continue; const r = limpia(g); if (r.length < 3) continue; const a = Math.abs(area(r)); if (a < 25) continue;
  const t = e.tags || {}, h = num(t.height) || num(t['building:levels']) * 3.7;
  (t['building:part'] ? partes : bases).push({ id: e.id, r: area(r) < 0 ? r.reverse() : r, a, h, m: num(t.min_height) || num(t['building:min_level']) * 3.7, n: t['name:en'] || t.name, t: t.building, lv: num(t['building:levels']) });
}
const EXC = [165792123, 10691100, 376075961]; // torres con modelo propio
const zona = [[0, 0, 62], [171, -111, 46], [16, -186, 46], [-571, -698, 60]]; // [x,z,r] Shanghai Tower, SWFC, Jin Mao, Perla Oriental
const enZona = r => { const c = cen(r); return zona.some(z => Math.hypot(c[0] - z[0], c[1] - z[1]) < z[2]); };
const out = []; let sinH = 0;
for (const b of bases) {
  if (EXC.includes(b.id)) continue; const c = cen(b.r), D = Math.hypot(...c);
  if (enZona(b.r) && b.a < 9000 && (b.h > 100 || Math.hypot(c[0], c[1]) < 50)) continue;
  const ps = partes.filter(p => p.h > 0 && dentro(cen(p.r), b.r)); if (ps.length > 1 && ps.reduce((s, p) => s + (p.m < 5 ? p.a : 0), 0) > b.a * .5) continue;
  let h = b.h; if (!h) { sinH++; const s = Math.abs(Math.sin(b.id * 12.9898) * 43758.5453) % 1; h = b.a < 250 ? 6 + s * 9 : b.a < 900 ? 16 + s * 22 : 18 + s * (D < 1600 && c[0] > -300 ? 60 : 22); }
  out.push([Math.round(b.m), Math.round(h * 10) / 10, ...b.r.flat()]);
}
for (const p of partes) if (p.h > 0 && !enZona(p.r)) out.push([Math.round(p.m), p.h, ...p.r.flat()]);
const agua = [], verde = [], calle = [];
for (const e of S) { const t = e.tags || {};
  if (t.highway) { const w = { motorway: 22, trunk: 22, primary: 18, secondary: 14, tertiary: 10 }[t.highway] || 7; calle.push([w, t.bridge ? 1 : 0, ...e.geometry.map(P).flat()]); continue; }
  for (const g of anillos(e)) { if (!g || g.length < 4) continue; const r = limpia(g, 1.5); if (r.length < 3 || Math.abs(area(r)) < 400) continue; (t.natural === 'water' ? agua : verde).push(r.flat()); } }
fs.writeFileSync('public/ciudad.json', JSON.stringify({ e: out, agua, verde, calle }));
console.log('edificios', out.length, 'sin altura', sinH, 'agua', agua.length, 'verde', verde.length, 'calles', calle.length, Math.round(fs.statSync('public/ciudad.json').size / 1024) + ' KB');
console.log('altos', bases.concat(partes).filter(b => b.h > 180 && b.m < 5).map(b => [b.n || b.id, b.h, ...cen(b.r).map(Math.round), Math.round(b.a)].join(' ')).join(' | '));
