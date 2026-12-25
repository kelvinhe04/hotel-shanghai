// Plano de cada piso. Todo en metros; x = este, z = sur, centro de la torre en 0,0.
// Un cuarto es un trapecio en su propio marco: el pasillo en z=0 (de a0 a a1) y la fachada en z=D (de b0 a b1).
import { HOTELES, tipoDePiso } from './hoteles.js';

const resta = (a, b) => [a[0] - b[0], a[1] - b[1]], suma = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
const largo = v => Math.hypot(v[0], v[1]), uni = v => { const l = largo(v); return [v[0] / l, v[1] / l]; };
const punto = (a, b) => a[0] * b[0] + a[1] * b[1];

function fachada(h, piso) {
  const f = h.forma;
  if (f.tipo === 'regular') { const n = h.porPlanta(piso) || 14, R = f.apotema / Math.cos(Math.PI / n), g = 6.764 + (piso - 88) * .06; return Array.from({ length: n }, (_, i) => { const a = g + i * 2 * Math.PI / n; return [Math.cos(a) * R, Math.sin(a) * R]; }); }
  if (f.tipo === 'octogono') { const a = f.lado, c = f.corte * .74; return [[a, -a + c], [a, a - c], [a - c, a], [-a + c, a], [-a, a - c], [-a, -a + c], [-a + c, -a], [a - c, -a]]; }
  if (f.tipo === 'cortado') { const a = f.lado, c = 11 + (piso - 79) * .55; return [[a, -a + c], [a, a], [-a + c, a], [-a, a - c], [-a, -a], [a - c, -a]]; }
  const a = f.lado, b = f.lado2; return [[a, -b], [a, b], [-a, b], [-a, -b]];
}
// polígono convexo desplazado hacia adentro
export function adentro(P, d) {
  const n = P.length, L = P.map((p, i) => { const q = P[(i + 1) % n], u = uni(resta(q, p)), nn = [-u[1], u[0]]; return { p: suma(p, nn, d), u }; });
  return L.map((l, i) => { const k = L[(i + n - 1) % n], c = k.u[0] * l.u[1] - k.u[1] * l.u[0], w = resta(l.p, k.p), t = (w[0] * l.u[1] - w[1] * l.u[0]) / c; return suma(k.p, k.u, t); });
}
export function cuentas(h, piso, F, C) { // habitaciones por lado, repartidas según su largo
  const total = h.porPlanta(piso), n = F.length;
  const recto = i => { const a = uni(resta(F[(i + 1) % n], F[i])), b = uni(resta(F[(i + 2) % n], F[(i + 1) % n])); return Math.abs(punto(a, b)) < .08; };
  const esq = F.map((_, i) => recto(i)), L = C.map((c, i) => largo(resta(C[(i + 1) % n], c)) - (esq[i] ? 2.3 : 0));
  let quedan = total - esq.filter(Boolean).length; const k = L.map(() => 0);
  while (quedan-- > 0) { let m = 0; for (let i = 1; i < n; i++) if (L[i] / (k[i] + 1) > L[m] / (k[m] + 1) + 1e-6) m = i; k[m]++; }
  return { k, esq };
}

const memo = new Map();
export function planta(hid, piso) {
  const clave = hid + piso; if (memo.has(clave)) return memo.get(clave);
  const h = HOTELES[hid], f = h.forma, tipo = tipoDePiso(h, piso), F = fachada(tipo === 'cuartos' ? h : { ...h, porPlanta: () => 16 }, piso), C = adentro(F, f.fondo), N = adentro(C, f.pasillo), n = F.length;
  const pl = { hid, h, piso, tipo, F, C, N, y: piso * h.porPiso, techo: h.techo, cuartos: [], atrio: !!f.atrio, fondo: f.fondo, pasillo: f.pasillo };
  // lado del ascensor: el más largo del núcleo
  const LN = N.map((p, i) => largo(resta(N[(i + 1) % n], p)));
  pl.ladoAsc = LN.indexOf(Math.max(...LN)); if (f.tipo === 'regular') pl.ladoAsc = N.map((p, i) => { const q = N[(i + 1) % n]; return (p[0] + q[0]) * .9 + (p[1] + q[1]) * .44; }).reduce((m, v, i, a) => v > a[m] ? i : m, 0);
  if (tipo === 'cuartos') {
    const { k, esq } = cuentas(h, piso, F, C); let i0 = 0;
    for (let i = 0; i < n; i++) {
      const c0 = C[i], c1 = C[(i + 1) % n], f0 = F[i], f1 = F[(i + 1) % n], u = uni(resta(c1, c0)), nn = [u[1], -u[0]], L = largo(resta(c1, c0));
      const e = 2.3, fin = L - (esq[i] ? e : 0), antes = esq[(i + n - 1) % n]; const s = p => punto(resta(p, c0), u);
      // en el atrio, el ascensor ocupa un hueco entre cuartos del lado 0
      const hueco = pl.atrio && i === pl.ladoAsc ? 4.6 : 0, libre = fin - hueco, m = k[i], corte = hueco ? Math.ceil(m / 2) : -1;
      const pone = (s0, s1, t0, t1, puerta, lat) => {
        const mid = (s0 + s1) / 2, o = suma(c0, u, mid), rot = Math.atan2(nn[0], nn[1]);
        // ex local = (nz, -nx); u puede ir al revés
        const ex = [nn[1], -nn[0]], sg = punto(ex, u) > 0 ? 1 : -1, x = v => (v - mid) * sg, A = [x(s0), x(s1)].sort((a, b) => a - b), B = [x(t0), x(t1)].sort((a, b) => a - b), Pt = [x(puerta[0]), x(puerta[1])].sort((a, b) => a - b);
        pl.cuartos.push({ i: i0, num: piso * 100 + ++i0, hid, piso, o, rot, a0: A[0], a1: A[1], b0: B[0], b1: B[1], D: f.fondo, p0: Pt[0], p1: Pt[1], fa: sg > 0 ? !!lat[0] : !!lat[1], fb: sg > 0 ? !!lat[1] : !!lat[0], techo: h.techo });
      };
      for (let j = 0; j < m; j++) {
        const d = libre / m, s0 = j * d + (corte >= 0 && j >= corte ? hueco : 0), s1 = s0 + d;
        const t0 = j === 0 && !antes ? s(f0) : s0, t1 = j === m - 1 && !esq[i] ? s(f1) : s1;
        pone(s0, s1, t0, t1, [s0, s1], [0, 0]);
      }
      if (hueco) { const d = libre / m, s0 = corte * d; pl.alcoba = { lado: i, s0, s1: s0 + hueco, enAnillo: true }; }
      if (esq[i]) { // cuarto de esquina: dos fachadas
        const s1 = L + f.fondo; pone(fin, s1, fin, s1, [fin, L], [0, 1]);
      }
    }
  }
  if (!pl.alcoba) { const i = pl.ladoAsc, m = LN[i] / 2; pl.alcoba = { lado: i, s0: m - 2.6, s1: m + 2.6, enAnillo: false }; }
  const A = pl.alcoba, base = A.enAnillo ? C : N, a = base[A.lado], b = base[(A.lado + 1) % n], u = uni(resta(b, a)), fuera = [u[1], -u[0]], dir = A.enAnillo ? fuera : [-fuera[0], -fuera[1]];
  A.p = suma(a, u, (A.s0 + A.s1) / 2); A.w = A.s1 - A.s0; A.d = 4.2; A.dir = dir; A.u = u; A.rot = Math.atan2(dir[0], dir[1]);
  memo.set(clave, pl); return pl;
}
// punto del marco del cuarto -> piso
export const alPiso = (c, x, z) => { const s = Math.sin(c.rot), k = Math.cos(c.rot); return [c.o[0] + x * k + z * s, c.o[1] - x * s + z * k]; };
export const alCuarto = (c, px, pz) => { const s = Math.sin(c.rot), k = Math.cos(c.rot), dx = px - c.o[0], dz = pz - c.o[1]; return [dx * k - dz * s, dx * s + dz * k]; };
