// Convierte modelos/originales y modelos/ph en public/m/*.glb ligeros y escribe public/m/catalogo-N.json.
// Uso: node tools/modelos.mjs parte total [filtro]
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, flatten, join, textureCompress, meshopt, getBounds, dequantize, unpartition, clearNodeTransform, metalRough, resample } from '@gltf-transform/functions';
import { MeshoptEncoder, MeshoptDecoder, MeshoptSimplifier } from 'meshoptimizer';
import draco3d from 'draco3dgltf';
import sharp from 'sharp';
import fs from 'node:fs';
import { CATEGORIAS, MODELOS, PH, FUERA, CON_PUERTAS, APOYO } from './ajustes.mjs';
import { compactPrimitive } from '@gltf-transform/functions';

const [parte = 0, total = 1, filtro = ''] = process.argv.slice(2);
sharp.concurrency(2);
await Promise.all([MeshoptEncoder.ready, MeshoptDecoder.ready, MeshoptSimplifier.ready]);
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({
  'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder, 'draco3d.decoder': await draco3d.createDecoderModule(),
});
const sel = JSON.parse(fs.readFileSync('tools/seleccion.json', 'utf8'));
const lista = [
  ...sel.map(s => ({ id: s.id, archivo: `modelos/originales/${s.id}.glb`, cat: s.id.replace(/-\d+$/, ''), ...(CATEGORIAS[s.id.replace(/-\d+$/, '')] || {}), ...(MODELOS[s.id] || {}) })),
  ...Object.entries(PH).map(([k, v]) => ({ id: k.toLowerCase().replaceAll('_', '-'), archivo: `modelos/ph/${k}/${k}.gltf`, cat: 'ph', t: 6000, tx: 1024, ...v })),
].filter(m => !FUERA.includes(m.id)).map(m => CON_PUERTAS.includes(m.id) ? { ...m, t: 1e6, puertas: true } : m).filter(m => !filtro || new RegExp(filtro).test(m.id)).filter((_, i) => i % +total === +parte);
// altura a la que se apoyan cosas: mediana del punto más alto en una rejilla central
function apoyo(root, b) {
  const T = []; for (const me of root.listMeshes()) for (const p of me.listPrimitives()) { const P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray(); for (let i = 0; i < I.length; i++) T.push(P[I[i] * 3], P[I[i] * 3 + 1], P[I[i] * 3 + 2]); }
  const r = []; for (let gx = -2; gx <= 2; gx++) for (let gz = -2; gz <= 2; gz++) {
    const x = (b.max[0] - b.min[0]) * gx * .15 + .0013, z = (b.max[2] - b.min[2]) * gz * .13 + .0017; let y = -1;
    for (let i = 0; i < T.length; i += 9) { const x1 = T[i], z1 = T[i + 2], x2 = T[i + 3], z2 = T[i + 5], x3 = T[i + 6], z3 = T[i + 8], d = (z2 - z3) * (x1 - x3) + (x3 - x2) * (z1 - z3); if (Math.abs(d) < 1e-9) continue; const u = ((z2 - z3) * (x - x3) + (x3 - x2) * (z - z3)) / d, v = ((z3 - z1) * (x - x3) + (x1 - x3) * (z - z3)) / d; if (u < 0 || v < 0 || u + v > 1) continue; y = Math.max(y, u * T[i + 1] + v * T[i + 4] + (1 - u - v) * T[i + 7]); }
    if (y >= 0) r.push(y); }
  r.sort((a, b) => a - b); return +(r[r.length >> 1] || 0).toFixed(3);
}
function piezas(p) {
  const P = p.getAttribute('POSITION').getArray(), I = p.getIndices().getArray(), n = P.length / 3, par = new Int32Array(n).map((_, i) => i), f = i => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const mp = new Map(); for (let i = 0; i < n; i++) { const k = [0, 1, 2].map(j => Math.round(P[i * 3 + j] * 2000)).join(); if (mp.has(k)) par[f(i)] = f(mp.get(k)); else mp.set(k, i); }
  for (let i = 0; i < I.length; i += 3) { par[f(I[i])] = f(I[i + 1]); par[f(I[i + 2])] = f(I[i + 1]); }
  const c = new Map(); for (let i = 0; i < I.length; i += 3) { const r = f(I[i]); if (!c.has(r)) c.set(r, { I: [], a: [1e9, 1e9, 1e9], b: [-1e9, -1e9, -1e9] }); const o = c.get(r); for (let k = 0; k < 3; k++) { o.I.push(I[i + k]); for (let j = 0; j < 3; j++) { const v = P[I[i + k] * 3 + j]; o.a[j] = Math.min(o.a[j], v); o.b[j] = Math.max(o.b[j], v); } } }
  return [...c.values()];
}
function separaPuertas(doc, esc) { // cada puerta queda en un nodo «puerta-N»; el mueble por dentro es hueco
  const nodo = doc.getRoot().listNodes().find(n => n.getMesh()), prim = nodo.getMesh().listPrimitives()[0], C = piezas(prim), zf = Math.max(...C.map(c => c.b[2]));
  const hojas = C.filter(c => c.a[2] > zf * .72 && c.b[0] - c.a[0] > .3 && c.b[1] - c.a[1] > 1.1 && c.b[2] - c.a[2] > .008).sort((x, y) => x.a[0] - y.a[0]).map(c => ({ ...c, J: [c], man: null }));
  const fijo = [];
  for (const c of C) { if (hojas.some(h => h.J[0] === c)) continue; const m = [0, 1, 2].map(j => (c.a[j] + c.b[j]) / 2), h = hojas.filter(h => m[0] > h.a[0] && m[0] < h.b[0] && m[1] > h.a[1] - .02 && m[1] < h.b[1] + .02 && m[2] >= h.a[2]).sort((x, y) => Math.abs(m[2] - x.b[2]) - Math.abs(m[2] - y.b[2]))[0]; if (h) { h.J.push(c); if (c.b[0] - c.a[0] < .1) h.man = m[0]; } else fijo.push(c); }
  const idx = L => doc.createAccessor().setType('SCALAR').setArray(new Uint32Array(L.flatMap(c => c.I))).setBuffer(doc.getRoot().listBuffers()[0]);
  const crea = L => { const q = doc.createPrimitive().setMaterial(prim.getMaterial()).setIndices(idx(L)); for (const s of prim.listSemantics()) q.setAttribute(s, prim.getAttribute(s).clone()); compactPrimitive(q); return q; };
  const desl = hojas.length === 2 && hojas[0].b[0] > hojas[1].a[0] + .01;
  const out = hojas.map((h, i) => { esc.addChild(doc.createNode('puerta-' + i).setMesh(doc.createMesh('puerta-' + i).addPrimitive(crea(h.J)))); const cx = (h.a[0] + h.b[0]) / 2, iz = h.man !== null ? h.man > cx : i < hojas.length / 2; return [h.a[0], h.b[0], h.a[1], h.b[1], h.a[2], desl ? 0 : iz ? -1 : 1].map(v => +v.toFixed(3)); });
  nodo.setMesh(doc.createMesh('cuerpo').addPrimitive(crea(fijo))); return out;
}
function recortaBase(root, b, f) { // quita el disco de la base
  const lim = b.min[1] + (b.max[1] - b.min[1]) * f; for (const me of root.listMeshes()) for (const p of me.listPrimitives()) { const L = piezas(p).filter(c => c.b[1] > lim); p.setIndices(p.getIndices().clone().setArray(new Uint32Array(L.flatMap(c => c.I)))); compactPrimitive(p); }
}
fs.mkdirSync('public/m', { recursive: true });
const cat = {};
for (const m of lista) {
  try {
    const doc = await io.read(m.archivo); const root = doc.getRoot(); doc.setLogger({ debug() {}, info() {}, warn() {}, error: console.error });
    root.listAnimations().forEach(a => a.dispose()); root.listSkins().forEach(a => a.dispose()); root.listCameras().forEach(a => a.dispose());
    for (const me of root.listMeshes()) for (const p of me.listPrimitives()) {
      p.listTargets().forEach(t => p.removeTarget(t));
      if (p.getMode() !== 4) { p.dispose(); continue; }
      if (m.quita?.test(p.getMaterial()?.getName() || '')) { p.dispose(); continue; } // piezas del modelo que no hacen falta
      for (const s of p.listSemantics()) if (/^(COLOR|JOINTS|WEIGHTS|TANGENT|TEXCOORD_[1-9])/.test(s)) p.setAttribute(s, null);
    }
    if (/^(bata|biombo-1|copas|pantuflas|reloj-mano)$/.test(m.id)) for (const t of root.listMaterials()) { if (!t.getBaseColorTexture() && t.getEmissiveTexture()) t.setBaseColorTexture(t.getEmissiveTexture()).setBaseColorFactor([1, 1, 1, 1]); t.setEmissiveTexture(null).setEmissiveFactor([0, 0, 0]); } // escaneos que venían con luz propia
    if (m.blanca) for (const t of root.listMaterials().map(x => x.getBaseColorTexture()).filter(Boolean)) t.setImage(new Uint8Array(await sharp(t.getImage()).grayscale().linear(.3, 168).toColourspace('srgb').png().toBuffer())).setMimeType('image/png'); // ropa de hotel: blanca
    await doc.transform(metalRough(), dequantize(), flatten(), dedup(), join(), prune({ keepAttributes: false }), weld());
    const esc = root.getDefaultScene() || root.listScenes()[0];
    const caras = () => root.listMeshes().flatMap(x => x.listPrimitives()).reduce((s, p) => s + (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3, 0);
    const antes = caras();
    if (antes > m.t) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: m.t / antes, error: antes / m.t > 12 ? .02 : .006 }));
    if (caras() > m.t * 2.2) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: m.t / caras(), error: .06 }));
    if (m.duro && caras() > m.t * 1.5) await doc.transform(simplify({ simplifier: MeshoptSimplifier, ratio: m.t / caras(), error: m.duro }));
    if (m.ry) { const g = doc.createNode(); const a = m.ry * Math.PI / 360; g.setRotation([0, Math.sin(a), 0, Math.cos(a)]); esc.listChildren().forEach(h => g.addChild(h)); esc.addChild(g); }
    // centra en x/z, apoya en y=0 y escala a metros
    let b = getBounds(esc); const dim = i => b.max[i] - b.min[i];
    const k = m.w ? m.w / Math.max(dim(0), dim(2)) : m.h ? m.h / dim(1) : m.d ? m.d / dim(2) : 1;
    const c = [(b.max[0] + b.min[0]) / 2, b.min[1], (b.max[2] + b.min[2]) / 2];
    const n = doc.createNode(m.id).setScale([k, k, k]).setTranslation(c.map(v => -v * k));
    esc.listChildren().forEach(h => n.addChild(h)); esc.addChild(n);
    await doc.transform(flatten(), join());
    root.listNodes().forEach(x => x.getMesh() && clearNodeTransform(x));
    if (m.base) recortaBase(root, getBounds(esc), m.base);
    b = getBounds(esc);
    const pu = m.puertas ? separaPuertas(doc, esc) : null, top = APOYO.test(m.id) ? apoyo(root, b) : null;
    const T = m.tx || 512;
    await doc.transform(
      textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(baseColor|emissive)/, resize: [T, T], quality: 80 }),
      textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^normal/, resize: [Math.min(T, 1024), Math.min(T, 1024)], quality: 78 }),
      textureCompress({ encoder: sharp, targetFormat: 'webp', slots: /^(metallic|occlusion|clearcoat|transmission|specular|sheen)/, resize: [512, 512], quality: 70 }),
      prune(), unpartition(), meshopt({ encoder: MeshoptEncoder, level: 'high' }));
    const glb = await io.writeBinary(doc); fs.writeFileSync(`public/m/${m.id}.glb`, glb);
    cat[m.id] = { c: m.cat, s: [0, 1, 2].map(i => +(b.max[i] - b.min[i]).toFixed(3)), t: Math.round(caras()), kb: Math.round(glb.length / 1024), mt: root.listMaterials().length, ...(top ? { top } : {}), ...(pu ? { pu } : {}) };
  } catch (e) { console.log('FALLO', m.id, String(e.stack || e).slice(0, 300)); }
}
fs.writeFileSync(`modelos/catalogo-${filtro ? 'f' : ''}${parte}.json`, JSON.stringify(cat));
console.log('parte', parte, Object.keys(cat).length, Math.round(Object.values(cat).reduce((s, x) => s + x.kb, 0) / 1024) + ' MB');
