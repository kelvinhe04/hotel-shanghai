// Amuebla un cuarto. Lógica pura (sin three): recibe el trapecio del plano y el catálogo de medidas y devuelve muros, muebles y luces.
// Trabaja en un marco «virtual» donde la puerta siempre queda del lado de x menor; al final refleja con m = ±1.
import { azar, semilla } from '../azar.js';
import { ESTILOS } from './estilos.js';
import { HOTELES, MIA } from './hoteles.js';

const TAU = Math.PI * 2;
export const esquinas = o => { const c = Math.cos(o.r), s = Math.sin(o.r), w = o.w / 2, d = o.d / 2; return [[-w, -d], [w, -d], [w, d], [-w, d]].map(([x, z]) => [o.x + x * c + z * s, o.z - x * s + z * c]); };
export function chocan(A, B) { // ejes separadores entre dos rectángulos girados
  const P = esquinas(A), Q = esquinas(B);
  for (const r of [A.r, B.r]) for (const e of [[Math.cos(r), -Math.sin(r)], [Math.sin(r), Math.cos(r)]]) { const p = P.map(v => v[0] * e[0] + v[1] * e[1]), q = Q.map(v => v[0] * e[0] + v[1] * e[1]); if (Math.max(...p) <= Math.min(...q) + 1e-4 || Math.max(...q) <= Math.min(...p) + 1e-4) return false; }
  return true;
}
const dentroPoli = (p, P) => { for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length]; if ((b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]) < -1e-3) return false; } return true; };
const pared = (a, b, tipo) => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]), u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; return { a, b, l, u, n: [-u[1], u[0]], r: Math.atan2(-u[1], u[0]), tipo }; };

function intento(cu, cat, vuelta) {
  const mia = cu.hid === MIA.hotel && cu.num === MIA.num, H = HOTELES[cu.hid];
  const R = azar(semilla(cu.hid, cu.piso, cu.num, ...(vuelta ? [vuelta] : []))), Rp = azar(semilla(cu.hid, 'piso', cu.piso));
  // el piso inclina el estilo; cada cuarto puede salirse un poco
  const base = Rp.de(H.estilos), estilo = mia ? 'nuevaChina' : R.prob(.62) ? base : R.de(H.estilos), E = ESTILOS[estilo];
  const enIzq = cu.p1 < cu.a1 - .5, enDer = cu.p0 > cu.a0 + .5, m = enIzq ? 1 : enDer ? -1 : R.prob(.5) ? 1 : -1;
  const [va0, va1] = m > 0 ? [cu.a0, cu.a1] : [-cu.a1, -cu.a0], [vb0, vb1] = m > 0 ? [cu.b0, cu.b1] : [-cu.b1, -cu.b0], [fI, fD] = m > 0 ? [cu.fa, cu.fb] : [cu.fb, cu.fa];
  const D = cu.D, G = .1, kI = Math.hypot(1, (vb0 - va0) / D) * G, kD = Math.hypot(1, (vb1 - va1) / D) * G;
  const XL = z => va0 + (vb0 - va0) * z / D + kI, XR = z => va1 + (vb1 - va1) * z / D - kD, Z0 = G, Z1 = D - .12;
  const w0 = XR(Z0) - XL(Z0), medida = id => { const s = cat[id]?.s || [.5, .5, .5]; return { w: s[0], h: s[1], d: s[2] }; };

  const o = { estilo, E, m, mia, items: [], muros: [], luces: [], zonas: {}, puntos: {}, ocupada: mia || R.prob(.55), semilla: R() };
  const ocup = []; // rectángulos ocupados en el suelo
  const poli = [[XL(Z0), Z0], [XR(Z0), Z0], [XR(Z1), Z1], [XL(Z1), Z1]];
  const libre = (q, P = poli, pad = 0) => esquinas({ ...q, w: q.w - .004, d: q.d - .004 }).every(p => dentroPoli(p, P)) && !ocup.some(k => chocan(pad ? { ...q, w: q.w + pad * 2, d: q.d + pad * 2 } : q, k));
  const pon = (id, x, z, r, x2 = {}) => { const s = medida(id); const it = { id, x, z, r, y: 0, ...s, ...x2 }; o.items.push(it); if (!it.sinChoque) ocup.push({ x, z, r, w: it.w, d: it.d, h: it.h, it }); return it; };
  const reserva = (x, z, w, d, r = 0) => ocup.push({ x, z, w, d, r, reserva: true });
  const junto = (p, s, d, sep = .02) => [p.a[0] + p.u[0] * s + p.n[0] * (d / 2 + sep), p.a[1] + p.u[1] * s + p.n[1] * (d / 2 + sep)];
  // prueba posiciones a lo largo de una pared; frente = espacio libre que debe quedar delante
  const intenta = (id, paredes, { frente = .6, sep = .02, P = poli, x2 = {}, desde = 0, hasta = 1, orden = null } = {}) => {
    const s = { ...medida(id), ...x2 };
    for (const p of paredes) { if (!p) continue; const a = p.l * desde + s.w / 2 + .03, b = p.l * hasta - s.w / 2 - .03; if (b < a) continue; const n = Math.max(1, Math.ceil((b - a) / .22)), T = orden === 'fin' ? Array.from({ length: n + 1 }, (_, i) => b - (b - a) * i / n) : orden === 'ini' ? Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n) : orden === 'centro' ? Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n).sort((x, y) => Math.abs(x - (a + b) / 2) - Math.abs(y - (a + b) / 2)) : R.mezcla(Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n));
      for (const t of T) { const [x, z] = junto(p, t, s.d, sep), q = { x, z, r: p.r, w: s.w, d: s.d }; if (!libre(q, P)) continue; if (frente) { const [fx, fz] = junto(p, t, s.d, sep + (s.d + frente) / 2), f = { x: fx, z: fz, r: p.r, w: Math.min(s.w, .9), d: frente - .02 }; if (!libre(f, P)) continue; } return { ...pon(id, x, z, p.r, x2), pared: p, t }; } }
    return null;
  };
  const sobre = (it, id, dx, dz, r = 0, x2 = {}) => { if (!it) return null; const c = Math.cos(it.r), s = Math.sin(it.r); return pon(id, it.x + dx * c + dz * s, it.z - dx * s + dz * c, it.r + r, { y: (it.y || 0) + (it.apoyo ?? cat[it.id]?.top ?? it.h), sinChoque: true, ...x2 }); };
  const luz = (x, y, z, tipo, i = 1) => o.luces.push({ x, y, z, tipo, i });

  // ---------- franja de servicio: vestíbulo, baño y armario ----------
  const B = +(R.entre(3.15, 3.55)).toFixed(2), T = .1;
  const caso = !enIzq && !enDer && w0 >= 7.7 && !mia ? (R.prob(.65) ? 'vestidor' : 'hall') : w0 >= 4.75 ? (R.prob(mia ? 1 : .58) ? 'hall' : 'dorm') : 'dorm';
  const x0 = XL(Z0); let hI, hD; // límites del vestíbulo
  if (caso === 'vestidor') { hI = x0 + 2.15; hD = hI + 1.6; } else { hI = x0; hD = x0 + (caso === 'hall' ? 2.22 : 1.5); }
  const topeBano = Math.min(...[Z0, B].map(XR)), anchoB = Math.min(topeBano - hD - T, w0 > 9 ? 4.7 : 6), llega = hD + T + anchoB > topeBano - .05, xB1 = llega ? null : hD + T + anchoB;
  const pD = caso === 'vestidor' ? hI + .8 : x0 + .16 + .5 + (caso === 'hall' ? .1 : .08);
  o.puerta = { x: pD, w: .98 }; reserva(pD, .1 + .55, 1.04, 1.1);
  if (caso !== 'vestidor') reserva(hI + .62 + (caso === 'hall' ? .1 : .1), 1.1 + (B - 1.0) / 2, .9, B - .9); else reserva((hI + hD) / 2, B / 2 + .3, .95, B);
  // puerta del baño, siempre desde el vestíbulo
  const zP = caso === 'hall' ? .75 : R.entre(1.15, 1.7), vidrio = !mia && R.prob(.28);
  o.muros.push({ a: [hD + T / 2, 0], b: [hD + T / 2, B], t: T, hueco: { s: zP + .1, w: .82, h: 2.2, tipo: 'corredera' } });
  o.muros.push({ a: [hD, B - T / 2], b: [xB1 ?? XR(B) + .06, B - T / 2], t: T, vidrio });
  if (xB1 !== null) o.muros.push({ a: [xB1 - T / 2 + T, 0], b: [xB1 - T / 2 + T, B], t: T });
  reserva(hD - .3, zP + .1, .6, .8); reserva(hD + T + .42, zP + .1, .84, .8);
  const bI = hD + T, bD = z => xB1 !== null ? xB1 - T / 2 : XR(z), pB = [[bI, Z0], [bD(Z0), Z0], [bD(B - T), B - T], [bI, B - T]];
  o.zonas.bano = pB; o.zonas.hall = [[hI, Z0], [hD, Z0], [hD, B], [caso === 'vestidor' ? hI : XL(B), B]];
  if (caso === 'vestidor') {
    const pV = [[XL(Z0), Z0], [hI - T, Z0], [hI - T, B - T], [XL(B - T), B - T]]; o.zonas.vestidor = pV;
    o.muros.push({ a: [hI - T / 2, 0], b: [hI - T / 2, B], t: T, hueco: { s: B / 2 + .3, w: 1.05, h: 2.4, tipo: 'paso' } }, { a: [XL(B) - .06, B - T / 2], b: [hI, B - T / 2], t: T });
    reserva(hI - T - .3, B / 2 + .3, .6, 1);
    const fondo = pared([XL(B - T), B - T], [XL(Z0), Z0], 'lat'), arr = pared([hI - T, B - T], [XL(B - T), B - T], 'int'), ab = pared([XL(Z0), Z0], [hI - T, Z0], 'int');
    o.ropero = intenta(R.de(E.ropero), [ab, arr, fondo], { P: pV, frente: .65, orden: 'centro' }) || intenta('ropero-6', [ab, arr, fondo], { P: pV, frente: .6 });
    intenta(R.de(['ropero-5', 'ropero-6']), [arr, fondo, ab], { P: pV, frente: .5 }); intenta('espejo-2', [fondo, arr], { P: pV, frente: .5 }); intenta(R.de(['puf-1', 'puf-2']), [fondo, arr], { P: pV, frente: 0 });
    luz((XL(B / 2) + hI) / 2, H.techo - .05, B / 2, 'foco');
  }
  if (caso === 'hall') { const pr = pared([hD, zP + .62], [hD, B - .04], 'int'); o.ropero = null; for (const id of [...R.mezcla(E.ropero), 'ropero-5', 'ropero-6']) { if (medida(id).d > .64 || o.ropero) continue; o.ropero = intenta(id, [pr], { frente: 0, orden: 'fin' }); } }
  luz((hI + hD) / 2 + (caso === 'hall' ? -.3 : 0), H.techo - .05, 1.1, 'foco', .9); luz((hI + hD) / 2 + (caso === 'hall' ? -.3 : 0), H.techo - .05, 2.6, 'foco', .7);

  // ---------- baño ----------
  {
    const PB = [pared([bI, Z0], [bD(Z0), Z0], 'int'), pared([bD(Z0), Z0], [bD(B - T), B - T], 'lat'), pared([bD(B - T), B - T], [bI, B - T], vidrio ? 'vidrio' : 'int'), pared([bI, B - T], [bI, Z0], 'int')], [ab, der, arr, izq] = PB, op = { P: pB };
    const anchoTocador = anchoB > 4 ? 1.9 : anchoB > 3 ? 1.5 : 1.15;
    const tina = R.de(anchoB > 3.4 ? ['banera-1', 'banera-2', 'banera-3', 'banera-4'] : ['banera-1', 'banera-3']), giraTina = tina === 'banera-4';
    const cabeTina = anchoB > 2.9; if (cabeTina) { if (giraTina) { const s = medida(tina); const p = der, t = p.l / 2, [x, z] = junto(p, t, s.w, .12); if (libre({ x, z, r: p.r + Math.PI / 2, w: s.w, d: s.d }, pB)) o.tina = pon(tina, x, z, p.r + Math.PI / 2, {}); } o.tina ||= intenta('banera-1', [der, arr], { ...op, frente: .5, sep: tina === 'banera-1' ? .1 : .04, orden: 'centro' }); if (o.tina && !giraTina && tina !== 'banera-1') { const s = medida(tina); Object.assign(o.tina, {}); const q = o.items.find(i => i.x === o.tina.x && i.z === o.tina.z); const oq = ocup.find(k => k.it === q); if (s.w <= q.w + .06 && s.d <= q.d + .12) { q.id = tina; Object.assign(q, s); Object.assign(oq, { w: s.w, d: s.d }); } } }
    const tocador = { w: anchoTocador, h: .84, d: .56, apoyo: .84 };
    o.tocador = intenta('tocador', [ab, arr, izq].filter(p => p.tipo !== 'vidrio'), { ...op, frente: .62, x2: tocador, orden: 'centro' }) || intenta('tocador', PB.filter(p => p.tipo !== 'vidrio'), { ...op, frente: .5, x2: { ...tocador, w: .95 } });
    o.inodoro = intenta('inodoro-2', R.mezcla([arr, ab, der, izq]), { ...op, frente: .5, orden: R.de(['ini', 'fin']) }) || intenta('inodoro-2', PB, { ...op, frente: .4 });
    for (const l of [1.25, 1.05, .9]) if (!o.regadera) o.regadera = intenta('regadera', R.mezcla([der, arr, ab, izq]), { ...op, frente: .5, sep: 0, x2: { w: l, d: .95, h: 2.15 }, orden: R.de(['ini', 'fin']) });
    if (o.tocador) { const t = o.tocador; if (t.w > 1.3) sobre(t, R.de(['orquidea', 'jarron-9', 'ceramic-vase-01']), t.w / 2 - .14, -.1); for (let q = 0; q < 3; q++) sobre(t, 'toalla', -t.w / 2 + .17, .06, [.02, -.03, .01][q], { y: .84 + q * .018 }); if (o.ocupada && R.prob(.7)) sobre(t, R.prob(.6) ? 'neceser' : 'secador', t.w > 1.3 ? t.w * .12 : .1, .08, R.entre(-.4, .4)); luz(t.x, H.techo - .05, t.z, 'foco', 1); }
    if (R.prob(.6)) intenta(R.de(['taburete-1', 'taburete-2', 'puf-1']), PB, { ...op, frente: 0, sep: .06 });
    if (o.tina) luz(o.tina.x, H.techo - .05, o.tina.z, 'foco', .8);
    luz((bI + bD(B / 2)) / 2, H.techo - .05, B / 2, 'centro', .8);
  }
  // el bloque de servicio queda prohibido para lo demás
  const bloque = (x1, x2, z1, z2) => reserva((x1 + x2) / 2, (z1 + z2) / 2, x2 - x1, z2 - z1);
  bloque(hD, xB1 !== null ? xB1 + .05 : Math.max(XR(0), XR(B)) + 1, -.5, B); if (caso === 'vestidor') bloque(Math.min(XL(0), XL(B)) - 1, hI, -.5, B);

  // ---------- zona principal ----------
  const nicho = xB1 !== null, zI = caso === 'vestidor' ? B : caso === 'hall' || caso === 'dorm' ? B - .4 : B;
  const PI_ = pared([XL(Z1), Z1], [XL(zI), zI], fI ? 'ventana' : 'lat'), PD = pared([XR(nicho ? Z0 : B), nicho ? Z0 : B], [XR(Z1), Z1], fD ? 'ventana' : 'lat');
  const Pb = pared([hD + .02, B], [xB1 !== null ? xB1 + .05 : XR(B), B], vidrio ? 'vidrio' : 'int'), PF = pared([XR(Z1), Z1], [XL(Z1), Z1], 'ventana'), Pv = caso === 'vestidor' ? pared([XL(B), B], [hI, B], 'int') : null;
  const W = (z => XR(z) - XL(z))((B + Z1) / 2), prof = Z1 - B, llano = p => p && p.tipo !== 'ventana';
  o.ancho = W; o.prof = prof; reserva((hI + hD) / 2, B + .35, .9, .7);

  // cama con sus mesas de noche
  const noche = R.de(E.noche), sN = medida(noche), lamp = R.de(E.lampara);
  const camas = [...R.mezcla(E.cama), 'cama-8', 'cama-4', 'cama-3'];
  const ponCama = (p, cual) => {
    for (const id of cual) for (const dos of [true, false]) {
      const s = medida(id), g = s.w + (dos ? 2 : 1) * (sN.w + .08), hueco = p === Pb || p === Pv ? .95 : Math.min(1.3, (XR(B + 2) - XL(B + 2)) - s.d - .1);
      if (hueco < .72) continue; const a = g / 2 + .05, b = p.l - g / 2 - .05; if (b < a) continue;
      const ini = p === PD ? 1 : 0, T = [0, .15, .3, .5, .75, 1].map(k => ini ? a + (b - a) * k : b - (b - a) * k); // cerca del baño, lejos de la ventana
      for (const t of T) { const off = dos ? 0 : (sN.w + .08) / 2 * (ini ? -1 : 1), [x, z] = junto(p, t + off * 0, s.d, .03), q = { x, z, r: p.r, w: g, d: s.d }; if (!libre(q)) continue; const [fx, fz] = junto(p, t, s.d, .03 + (s.d + hueco) / 2); if (!libre({ x: fx, z: fz, r: p.r, w: s.w * .9, d: hueco - .04 })) continue;
        const lado = dos ? 0 : (sN.w + .08) / 2, cx = x + p.u[0] * -lado, cz = z + p.u[1] * -lado, c = pon(id, cx, cz, p.r); o.cama = { ...c, pared: p, t };
        for (const l of dos ? [-1, 1] : [1]) { const [nx, nz] = junto(p, 0, sN.d, .03), k = l * (s.w / 2 + sN.w / 2 + .05), y = c.x * p.u[0] + c.z * p.u[1] + k, bb = nx * p.u[0] + nz * p.u[1]; const nt = pon(noche, nx + p.u[0] * (y - bb), nz + p.u[1] * (y - bb), p.r); (o.noches ||= []).push(nt); const L = sobre(nt, lamp, l * .02, -.04, 0, { encendida: true }); luz(L.x, L.y + L.h * .72, L.z, 'lampara', .8); }
        return true; }
    } return false; };
  const orden = R.mezcla([PD, PI_, Pb, Pv].filter(p => llano(p) && p.tipo !== 'vidrio' && p.l > 2.4)); if (mia) orden.sort((a, b) => (b === PD) - (a === PD));
  orden.some(p => ponCama(p, camas)) || [Pb, PD, PI_].filter(p => llano(p)).some(p => ponCama(p, ['cama-8', 'cama-3', 'cama-4']));
  const C = o.cama;
  if (C) { // cojines y libro
    const cj = R.de(E.cojin), sC = medida(cj), nC = sC.w > .55 ? 1 : 2; for (let i = 0; i < nC; i++) sobre(C, cj, nC === 1 ? 0 : (i - .5) * .62, -C.d / 2 + .72, R.entre(-.12, .12), { inclina: -.55, y: cat[C.id].top + .06 });
    if (o.noches[1]) sobre(o.noches[1], R.de(['telefono', 'libros-1', 'telefono']), 0, .08, R.entre(-.3, .3), {}); if (o.ocupada && R.prob(.5)) sobre(o.noches[0], 'reloj-mano', .1, .12, R.entre(0, 6));
    const p = C.pared; o.cabecera = { pared: p, s: (C.x - p.a[0]) * p.u[0] + (C.z - p.a[1]) * p.u[1], w: C.w };
  }
  // banco al pie de la cama
  if (C && R.prob(.7)) { const id = R.de(E.banco), s = medida(id), k = C.d / 2 + s.d / 2 + .06, x = C.x + Math.sin(C.r) * k, z = C.z + Math.cos(C.r) * k; if (libre({ x, z, r: C.r, w: s.w, d: s.d }) && libre({ x: x + Math.sin(C.r) * .75, z: z + Math.cos(C.r) * .75, r: C.r, w: .8, d: .75 })) pon(id, x, z, C.r); }

  // mi escritorio va primero: mirando a la ciudad
  const ponEscritorio = (ps, mio) => {
    const id = mio ? 'escritorio-2' : R.de(E.escritorio), s = medida(id), si = mio ? 'silla-4' : R.de(E.silla), t = medida(si);
    for (const p of ps) { if (!p) continue; const a = s.w / 2 + .15, b = p.l - s.w / 2 - .15, K = mio ? [.5, .42, .58, .3, .7] : R.mezcla([0, .2, .4, .6, .8, 1]); if (b < a) continue;
      for (const k of K) { const c = a + (b - a) * k, sep = p.tipo === 'ventana' ? .28 : .03, [x, z] = junto(p, c, s.d, sep); if (!libre({ x, z, r: p.r, w: s.w, d: s.d })) continue; const [cx, cz] = junto(p, c, t.d, sep + s.d - .12), [fx, fz] = junto(p, c, .5, sep + s.d + t.d - .14); const q = { x: cx, z: cz, r: p.r + Math.PI, w: t.w, d: t.d - .3 }; const [qx, qz] = junto(p, c, t.d - .3, sep + s.d + .02); if (!libre({ ...q, x: qx, z: qz }) || !libre({ x: fx, z: fz, r: p.r, w: .7, d: .5 })) continue;
        o.escritorio = { ...pon(id, x, z, p.r), pared: p }; const ch = pon(si, cx, cz, p.r + Math.PI, { sinChoque: true, silla: true }); ocup.push({ x: qx, z: qz, r: p.r, w: t.w, d: t.d - .3, h: t.h, it: ch }); o.silla = ch; return true; } }
    return false; };
  if (mia) ponEscritorio([PF], true) || ponEscritorio([PI_, PD], true);

  // televisor frente a la cama
  if (C) {
    const p = C.pared, op0 = p === PD ? PI_ : p === PI_ ? PD : llano(PD) ? PD : PI_, op = llano(op0) ? op0 : [Pb, PD, PI_].find(q => llano(q) && q !== p && q.tipo !== 'vidrio' && q.l > 1.7), id = R.de(E.consola), s = medida(id), tv = { w: 1.45, h: .83, d: .05 };
    if (op && llano(op)) { const t0 = Math.max(.9, Math.min(op.l - .9, (C.x - op.a[0]) * op.u[0] + (C.z - op.a[1]) * op.u[1])); let hecho = null;
      for (const dt of [0, .2, -.2, .4, -.4, .7, -.7, 1, -1]) { const t = t0 + dt; if (t < .8 || t > op.l - .8) continue; const [x, z] = junto(op, t, s.d, .02); if (!hecho && s.w < op.l && libre({ x, z, r: op.r, w: s.w, d: s.d }) && libre({ x: junto(op, t, .6, s.d + .02)[0], z: junto(op, t, .6, s.d + .02)[1], r: op.r, w: .8, d: .58 })) { hecho = pon(id, x, z, op.r); o.consola = { ...hecho, pared: op }; const [tx, tz] = junto(op, t, tv.d, .01); o.tv = pon('tv', tx, tz, op.r, { ...tv, y: Math.max(.95, s.h + .16), sinChoque: true }); } }
      if (!hecho) { const [tx, tz] = junto(op, t0, tv.d, .01); if (!ocup.some(k => k.it && k.it.h > .9 && chocan(k, { x: tx, z: tz, r: op.r, w: tv.w, d: .2 }))) o.tv = pon('tv', tx, tz, op.r, { ...tv, y: 1.0, sinChoque: true }); }
    } }
  if (caso === 'dorm') { o.ropero = null; for (const id of [...R.mezcla(E.ropero), 'ropero-5', 'ropero-6']) if (!o.ropero) o.ropero = intenta(id, R.mezcla([PI_, PD, Pb]).filter(p => llano(p) && p.tipo !== 'vidrio'), { frente: .62, orden: R.de(['ini', 'fin']) }); }
  if (!mia) ponEscritorio(R.prob(.45) ? [PF, PD, PI_] : R.mezcla([PD, PI_, PF, Pb]));
  if (o.escritorio) {
    const e = o.escritorio; const L = sobre(e, lamp, e.w / 2 - .17, -.08, 0, { encendida: true, escala: Math.min(1, .48 / medida(lamp).h) }); luz(L.x, L.y + .3, L.z, 'lampara', .6);
    if (mia) { o.laptop = sobre(e, 'laptop', -.05, .05, 0, { w: .354, h: .24, d: .264 }); sobre(e, 'auriculares', -e.w / 2 + .14, -.12, .5); sobre(e, 'camara', -e.w / 2 + .13, .14, .4); }
    else { if (R.prob(.6)) sobre(e, 'libros-1', -e.w / 2 + .22, .02, R.entre(-.4, .4)); if (o.ocupada && R.prob(.4)) sobre(e, R.de(['auriculares', 'camara']), .02, .06, R.entre(-1, 1)); }
  }
  // sala: grupo completo si hay sitio, rincón de lectura si no
  const grupo = (cx, cz, r, idS, idC, idA, idR) => { // sofá mirando +z local, mesa delante, sillón al lado
    const S = medida(idS), K = medida(idC), A = idA && medida(idA), L = (x, z) => [cx + x * Math.cos(r) + z * Math.sin(r), cz - x * Math.sin(r) + z * Math.cos(r)], q = [];
    const zS = 0, zK = S.d / 2 + .42 + K.d / 2; q.push([idS, 0, zS, 0, S], [idC, S.d > 1.2 ? -.35 : 0, S.d > 1.2 ? zK - .35 : zK, 0, K]);
    const pr = q.map(([id, x, z, rr, s]) => ({ id, x: L(x, z)[0], z: L(x, z)[1], r: r + rr, w: s.w, d: s.d })); if (!pr.every(k => libre(k))) return false;
    if (idA) { const l = R.prob(.5) ? 1 : -1; for (const [ax, az, ar] of [[l * (S.w / 2 - .05), zK + .25, -l * 2.2], [-l * (S.w / 2 - .05), zK + .25, l * 2.2], [0, zK + K.d / 2 + A.d / 2 + .3, Math.PI]]) { const k = { id: idA, x: L(ax, az)[0], z: L(ax, az)[1], r: r + ar, w: A.w, d: A.d }; if (libre(k) && !pr.some(j => chocan(j, k))) { pr.push(k); break; } } }
    for (const k of pr) o.sala = [...(o.sala || []), pon(k.id, k.x, k.z, k.r)];
    if (idR) { const s = medida(idR), [x, z] = L(0, zK - .1); if (esquinas({ x, z, r, w: s.w, d: s.d }).every(p => dentroPoli(p, poli)) && !ocup.some(k => k.reserva && k.w > 1.2 && chocan(k, { x, z, r, w: s.w, d: s.d }))) pon(idR, x, z, r, { sinChoque: true, alfombra: true }); }
    const mesa = o.sala.at(idA && o.sala.length > 2 ? -2 : -1); o.centro = mesa; sobre(mesa, R.de(['fruta', 'libros-1', 'tea-set-01', 'peonias', 'flores-2', 'orquidea']), 0, 0, R.entre(-.5, .5), medida(mesa.id).w < .9 ? { escala: .8 } : {});
    return true; };
  const ponSala = () => {
    const sofas = R.mezcla(E.sofa), cen = R.de(E.centro), sil = R.de(E.sillon), alf = R.de(E.alfombra);
    for (const idS of [...sofas, 'sofa-1', 'sofa-4']) { const S = medida(idS); for (const p of R.mezcla([PD, PI_, Pb, Pv, PF].filter(Boolean))) { if (p.l < S.w + .1) continue; const a = S.w / 2 + .08, b = p.l - a; if (b < a) continue; const sep = p.tipo === 'ventana' ? .3 : .05; for (const k of [1, .8, .6, .4, .2, 0]) { const t = p === PI_ ? b - (b - a) * k : a + (b - a) * k, [x, z] = junto(p, t, S.d, sep); if (grupo(x, z, p.r, idS, cen, sil, alf)) return true; } }
      for (const z of [B + 1.6, B + 2.4, B + 3.2, B + 4]) for (const x of [.3, .5, .7]) for (const r of [Math.PI, 0]) if (grupo(XL(z) + (XR(z) - XL(z)) * x, z, r, idS, cen, sil, alf)) return true; }
    return false; };
  const rincon = () => { const id = R.de(E.sillon), s = medida(id), au = R.de(E.auxiliar), sa = medida(au);
    for (const [x, l] of R.mezcla([[XL(Z1 - .9) + .75, 1], [XR(Z1 - .9) - .75, -1]])) for (const z of [Z1 - .85, Z1 - 1.3, Z1 - 1.9]) { const r = l * Math.PI * .72, q = { x, z, r, w: s.w, d: s.d }; if (!libre(q)) continue; o.sala = [pon(id, x, z, r)]; for (const [ax, az] of [[x + l * .75, z + .2], [x, z - .85], [x + l * .1, z + .7]]) if (libre({ x: ax, z: az, r: 0, w: sa.w, d: sa.d })) { const k = pon(au, ax, az, 0); o.centro = k; sobre(k, R.de(['orquidea', 'libros-1', 'jarron-9']), 0, 0, 0, { escala: .8 }); break; } return true; } return false; };
  ponSala() || rincon();
  // suites: comedor, segunda sala, piezas grandes
  if (W * prof > 62 || nicho) {
    const c = R.de(['comedor-1', 'comedor-2', 'comedor-3']), s = medida(c), sid = R.de(['sillon-4', 'sillon-8', 'sillon-9']), t = medida(sid); let ok = false;
    for (let i = 0; i < 160 && !ok; i++) { const z = nicho && i % 2 ? R.entre(1.3, B) : R.entre(B, Z1), x = XL(z) + (XR(z) - XL(z)) * R(), r = 0; if (!libre({ x, z, r, w: s.w + 1.5, d: s.d + 1.5 })) continue; ok = true; const me = pon(c, x, z, r); o.comedor = me; for (const [dx, dz, rr] of [[0, -s.d / 2 - .32, 0], [0, s.d / 2 + .32, Math.PI], [-s.w / 2 - .32, 0, Math.PI / 2], [s.w / 2 + .32, 0, -Math.PI / 2]]) pon(sid, x + dx, z + dz, rr, { d: t.d }); sobre(me, R.de(['flores-1', 'peonias', 'tea-set-01']), 0, 0); luz(x, H.techo - .9, z, 'colgante'); }
    for (let i = 0; i < 2; i++) intenta(R.de([...E.extra.filter(k => cat[k] && medida(k).w > .7), 'comoda-2', 'divan-1']), R.mezcla([PD, PI_, Pv, Pb].filter(llano)), { frente: .7 }); ponSala();
  }
  // bar de la habitación
  { const id = R.de(['consola-1', 'consola-2', 'comoda-4', 'consola-5']); const b = intenta(id, R.mezcla([PI_, PD, Pb, Pv].filter(p => llano(p) && p.tipo !== 'vidrio')), { frente: .6 }); if (b) { o.bar = b; sobre(b, 'cafetera-2', -b.w / 2 + .24, -.02, 0, { escala: .8 }); sobre(b, R.de(['vinos', 'cubitera']), b.w / 2 - .27, 0, 0, { escala: .8 }); } }
  // detalles de pie
  { const id = R.de(E.pie), k = intenta(id, R.mezcla([PI_, PD, PF].filter(Boolean)), { frente: 0, sep: .12, orden: R.de(['ini', 'fin']) }); if (k) { k.encendida = true; o.items.at(-1).encendida = true; luz(k.x, k.h * .88, k.z, 'lampara', .9); } }
  for (const id of R.mezcla(['potted-plant-01', 'potted-plant-02', 'maceta-2']).slice(0, 2)) { const k = intenta(id, R.mezcla([PF, PI_, PD]), { frente: 0, sep: .1, orden: R.de(['ini', 'fin']) }); if (k && id === 'maceta-2') sobre(k, 'bonsai', 0, 0, 0, { y: .58 }); }
  if (R.prob(.5)) { const id = R.de(E.jarron); if (medida(id).h > .45) intenta(id, R.mezcla([PI_, PD]), { frente: 0, sep: .08 }); }
  if (o.consola) { const c = o.consola; sobre(c, R.de(E.jarron.filter(k => medida(k).h < .56)) || 'jarron-9', -c.w / 2 + .18, 0, R() * TAU); if (c.w > 1.2) sobre(c, R.de(['horse-statue-01', 'brass-vase-03', 'jarron-7', 'bonsai-2']), c.w / 2 - .18, 0, R.entre(-.5, .5)); }
  // equipaje: solo si está ocupada
  if (o.ocupada) { for (const id of R.mezcla(['maleta-1', 'maleta-2', 'maleta-3', 'maleta-4']).slice(0, mia ? 1 : 1 + (R.prob(.5) ? 1 : 0))) intenta(id, R.mezcla([PI_, PD, Pb, Pv].filter(p => p && p.tipo !== 'ventana')), { frente: 0, sep: .05 }); if (o.sala && R.prob(.6)) { const s = o.sala[0]; sobre(s, R.de(['bolso-1', 'bolso-2']), Math.min(.45, s.w / 4), .02, R.entre(-.3, .3)); } intenta('pantuflas', C ? [C.pared] : [PD], { frente: 0, sep: C ? C.d * .55 : .2 }); }
  // espejo de cuerpo entero en el vestíbulo
  { const p = caso === 'vestidor' ? pared([hI, B - .05], [hI, Z0 + 1.2], 'int') : pared([XL(B - .1), B - .1], [XL(1.25), 1.25], fI ? 'ventana' : 'lat'); if (llano(p) && caso !== 'vestidor') { const [x, z] = junto(p, p.l * .5, .04, .01); o.espejo = pon('espejo-2', x, z, p.r, { sinChoque: true, y: .12 }); } }
  // cuadros
  const cuelga = (p, t, id, y) => { const [x, z] = junto(p, t, .04, .012); return pon(id, x, z, p.r, { y, sinChoque: true, cuadro: true }); };
  if (C && !E.mural) { const id = R.de(E.cuadro), s = medida(id), k = s.w < .7 ? 2 : 1, y = Math.max(cat[C.id].s[1] + .12, 1.45); if (y + s.h < H.techo - .2) for (let i = 0; i < k; i++) cuelga(C.pared, o.cabecera.s + (i - (k - 1) / 2) * (s.w + .12), i ? R.de(E.cuadro.filter(q => Math.abs(medida(q).h - s.h) < .06)) : id, y); }
  { const s = o.sala?.[0]; if (s) for (const p of [PD, PI_].filter(llano)) { const d = (s.x - p.a[0]) * p.n[0] + (s.z - p.a[1]) * p.n[1]; if (d < 1 && Math.abs(Math.atan2(Math.sin(s.r - p.r), Math.cos(s.r - p.r))) < .1) cuelga(p, (s.x - p.a[0]) * p.u[0] + (s.z - p.a[1]) * p.u[1], R.de(E.cuadro), 1.35); } }

  // luces generales
  const nx = Math.max(2, Math.round(W / 2.6)), nz = Math.max(2, Math.round(prof / 2.6));
  for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) { const z = B + prof * (j + .5) / nz, x = XL(z) + (XR(z) - XL(z)) * (i + .5) / nx; luz(x, H.techo - .02, z, 'foco', .55); }
  { const z = B + prof * .5, x = (XL(z) + XR(z)) / 2; o.lampTecho = { id: R.de(E.colgante), x, z }; luz(x, H.techo - .7, z, 'colgante', 1); }
  Object.assign(o, { B, Z1, D, hI, hD, xB1, vidrio, caso, poli, fI, fD, PF, PI_, PD, Pb, Pv, ocup, XLa: [XL(0), XL(D)], XRa: [XR(0), XR(D)] });
  // a coordenadas reales
  const f = v => m * v; for (const i of o.items) { i.x = f(i.x); i.r = f(i.r); }
  for (const l of o.luces) l.x = f(l.x);
  o.lampTecho.x = f(o.lampTecho.x); o.puerta.x = f(o.puerta.x);
  o.choques = ocup.filter(k => k.it).map(k => ({ x: f(k.x), z: k.z, r: f(k.r), w: k.w, d: k.d, h: k.h ?? 1, it: k.it }));
  return o;
}

// rejilla de 10 cm: por dónde puede pasar una persona, entrando por la puerta
export function malla(c, o) {
  const paso = .1, r = .23, x0 = Math.min(c.a0, c.b0) - .5, x1 = Math.max(c.a1, c.b1) + .5, nx = Math.ceil((x1 - x0) / paso), nz = Math.ceil((c.D + .2) / paso), m = o.m, libre = new Uint8Array(nx * nz);
  for (let j = 1; j < nz; j++) { const z = j * paso, t = z / c.D, e = .1 + r, A = c.a0 + (c.b0 - c.a0) * t + e * Math.hypot(1, (c.b0 - c.a0) / c.D), B = c.a1 + (c.b1 - c.a1) * t - e * Math.hypot(1, (c.b1 - c.a1) / c.D); if (z < e || z > c.D - e) continue; for (let i = 0; i < nx; i++) { const x = x0 + i * paso; if (x > A && x < B) libre[j * nx + i] = 1; } }
  const tapa = (x, z, rr, w, d) => { const co = Math.cos(rr), s = Math.sin(rr), R = Math.hypot(w, d) / 2 + r, i0 = Math.max(0, Math.floor((x - R - x0) / paso)), i1 = Math.min(nx - 1, Math.ceil((x + R - x0) / paso)), j0 = Math.max(0, Math.floor((z - R) / paso)), j1 = Math.min(nz - 1, Math.ceil((z + R) / paso)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const dx = x0 + i * paso - x, dz = j * paso - z, lx = Math.abs(dx * co - dz * s) - w / 2, lz = Math.abs(dx * s + dz * co) - d / 2; if (Math.hypot(Math.max(lx, 0), Math.max(lz, 0)) < r) libre[j * nx + i] = 0; } };
  for (const [a, b, t] of tramos(o)) tapa((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.atan2(-(b[1] - a[1]), b[0] - a[0]), Math.hypot(b[0] - a[0], b[1] - a[1]), t);
  for (const k of o.choques) if (k.h > .12) tapa(k.x, k.z, k.r, k.w, k.d);
  const vis = new Uint8Array(nx * nz), cola = [], pi = Math.round((o.puerta.x - x0) / paso); for (let j = 3; j < 10; j++) { const k = j * nx + pi; if (libre[k]) { cola.push(k); vis[k] = 1; break; } }
  while (cola.length) { const k = cola.pop(); for (const d of [1, -1, nx, -nx]) { const q = k + d; if (q >= 0 && q < vis.length && libre[q] && !vis[q]) { vis[q] = 1; cola.push(q); } } }
  const cerca = (x, z, d) => { const n = Math.ceil(d / paso), ci = Math.round((x - x0) / paso), cj = Math.round(z / paso); for (let j = Math.max(0, cj - n); j <= Math.min(nz - 1, cj + n); j++) for (let i = Math.max(0, ci - n); i <= Math.min(nx - 1, ci + n); i++) if (vis[j * nx + i] && Math.hypot(x0 + i * paso - x, j * paso - z) < d) return true; return false; };
  return { vis, libre, nx, nz, x0, paso, cerca };
}
// tabiques en coordenadas reales, partidos por sus huecos
export const tramos = o => o.muros.flatMap(w => { const L = Math.hypot(w.b[0] - w.a[0], w.b[1] - w.a[1]), u = [(w.b[0] - w.a[0]) / L, (w.b[1] - w.a[1]) / L], p = s => [o.m * (w.a[0] + u[0] * s), w.a[1] + u[1] * s]; return w.hueco ? [[p(0), p(w.hueco.s - w.hueco.w / 2), w.t], [p(w.hueco.s + w.hueco.w / 2), p(L), w.t]] : [[p(0), p(L), w.t]]; });
export function defectos(c, o) {
  const g = malla(c, o), m = o.m, f = [], lejos = (k, d) => o[k] && !g.cerca(m * o[k].x, o[k].z, d);
  for (const k of ['cama', 'noches', 'ropero', 'escritorio', 'inodoro', 'tocador', 'regadera', 'tv', 'sala', 'bar']) if (!o[k]) f.push('sin ' + k);
  if (o.noches?.length < 2) f.push('una mesa'); for (const [k, d] of [['cama', 1.55], ['escritorio', 1.35], ['ropero', 1.05], ['inodoro', .95], ['tocador', .95], ['regadera', 1.05], ['bar', 1.05]]) if (lejos(k, d)) f.push(k + ' inalcanzable');
  if (!g.cerca((c.b0 + c.b1) / 2, c.D - .5, 1.9)) f.push('ventana inalcanzable'); return f;
}
// si algo quedó tapado, se vuelve a tirar con otra semilla y se guarda el mejor resultado
export function distribuir(cu, cat) {
  let mejor = null, nota = 1e9;
  for (let v = 0; v < 14 && nota > 0; v++) { const o = intento(cu, cat, v), f = defectos(cu, o), k = f.reduce((s, q) => s + (/sin (tv|bar)|una/.test(q) ? 1 : 4), 0); if (k < nota) { nota = k; mejor = o; mejor.defectos = f; mejor.vuelta = v; } }
  return mejor;
}
