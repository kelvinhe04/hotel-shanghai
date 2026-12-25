// Materiales del interior. Todos comparten el mismo programa: luz propia por zona, reflejo encajado en la caja del cuarto y rejilla de luz indirecta.
import * as THREE from 'three';
export const NF = 22; // luces blandas por zona
const cargador = new THREE.TextureLoader(), MT = {}; let medias = null, aniso = 8;
export async function prepararTexturas(r) { aniso = Math.min(8, r.capabilities.getMaxAnisotropy()); medias = await fetch('t/medias.json').then(q => q.json()); }
const uno = (r, g, b, srgb) => { const t = new THREE.DataTexture(new Uint8Array([r, g, b, 255]), 1, 1); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; return t; };
export const BLANCO = uno(255, 255, 255, true), PLANO = uno(128, 128, 255), LISO = uno(255, 255, 255);
const cargas = []; export const texturasListas = () => Promise.all(cargas.splice(0));
function imagen(url) { return MT[url] ||= (() => { let t; cargas.push(new Promise(ok => { t = cargador.load(url, ok, undefined, ok); })); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso; return t; })(); }
const NATURAL = { 'marmol-verde': [1.5, 2.9, 2.1], 'marmol-negro': [1.5, 1.45, 1.4], onix: [1.2, 1.15, 1.1] };
const juego = {}; // texturas con su escala en metros
// three descarta la rejilla cuando la normal saca el punto de la caja: el respaldo de un sofá pegado al vidrio quedaba negro
{ const a = 'vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );', b = 'vec3 margin = spacing * 0.01;', k = 'lightprobes_pars_fragment', t = THREE.ShaderChunk[k]; if (!t.includes(a) || !t.includes(b)) console.warn('three cambió la rejilla de sondas: revisar materiales.js'); THREE.ShaderChunk[k] = t.replace(a, 'vec3 samplePos = worldPos + worldNormal * .05;').replace(b, 'vec3 margin = vec3(.06);'); }
function trio(id, esc, giro) { const k = id + esc + (giro || ''); return juego[k] ||= ['c', 'n', 'r'].map(s => { const b = imagen(`t/${id}-${s}.webp`), t = b.clone(); t.colorSpace = s === 'c' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.repeat.set(1 / esc, 1 / esc); if (giro) t.rotation = giro; const espera = () => b.image?.complete ? (t.image = b.image, t.needsUpdate = true) : setTimeout(espera, 30); espera(); return t; }); }

// zona = caja de reflejo + mapa de entorno + luces; cuarto, baño y pasillo tienen la suya
export class Zona {
  constructor(nombre) { this.nombre = nombre; this.u = { zMin: { value: new THREE.Vector3(-50, -50, -50) }, zMax: { value: new THREE.Vector3(50, 50, 50) }, zPos: { value: new THREE.Vector3() }, zGiro: { value: 0 }, zCaja: { value: 1 }, fPos: { value: Array.from({ length: NF }, () => new THREE.Vector4()) }, fCol: { value: Array.from({ length: NF }, () => new THREE.Vector4()) }, fN: { value: 0 }, zAmb: { value: new THREE.Color(0, 0, 0) }, zAmb2: { value: new THREE.Color(0, 0, 0) }, zAlto: { value: 3 }, zInd: { value: 1 } }; this.env = Zona.base; this.mats = new Map(); this.sueltos = []; }
  // luces blandas: tipo 0 = foco hacia abajo, 1 = lámpara en todas direcciones
  luces(L) { const n = Math.min(NF, L.length); for (let i = 0; i < n; i++) { const l = L[i]; this.u.fPos.value[i].set(l.x, l.y, l.z, l.tipo === 'foco' ? (l.cono ?? .62) : -1); this.u.fCol.value[i].set(l.r, l.g, l.b, l.alcance ?? 7); } this.u.fN.value = n; }
  ponEnv(t, i = 1) { this.env = t; this.envI = i; for (const m of [...this.mats.values(), ...this.sueltos]) if (m.isMeshStandardMaterial) { m.envMap = t; m.envMapIntensity = i; } }
  viste(m) { this.sueltos.push(m); m.envMap = this.env; m.envMapIntensity = this.envI ?? 1; return parche(m, this); }
  // material de superficie: id de textura, color medio que se quiere, escala en metros
  m(id, color, esc = 1, o = {}) {
    const k = [id, color, esc, JSON.stringify(o)].join(); if (this.mats.has(k)) return this.mats.get(k);
    const { giro, rug = 1, normal = 1, base, ...x } = o, m = new THREE.MeshStandardMaterial({ map: BLANCO, normalMap: PLANO, roughnessMap: LISO, metalnessMap: LISO, emissiveMap: BLANCO, roughness: rug, metalness: 0, ...x });
    if (id === 'liso') { m.userData.media = [1, 1, 1]; const [, n, r] = trio(base || 'estuco', esc); m.normalMap = n; m.normalScale.setScalar(normal); m.color.set(color); } else if (id) { const [c, n, r] = trio(id, esc, giro), md = medias[id]; m.map = c; m.normalMap = n; m.roughnessMap = r; m.metalnessMap = r; m.normalScale.setScalar(normal); m.userData.media = md; if (!color && NATURAL[id]) m.color.setRGB(...NATURAL[id]); if (color) { const q = new THREE.Color(color); m.color.setRGB(q.r / md[0], q.g / md[1], q.b / md[2]); } } else m.color.set(color ?? '#fff');
    if (x.metalness) m.metalnessMap = LISO; m.envMap = this.env; m.envMapIntensity = this.envI ?? 1; this.mats.set(k, parche(m, this)); return m; }
  // material de un modelo del catálogo
  deModelo(s, tinte) { const k = s.uuid + (tinte || ''); if (this.mats.has(k)) return this.mats.get(k); const m = new THREE.MeshStandardMaterial({ map: s.map || BLANCO, normalMap: s.normalMap || PLANO, roughnessMap: s.roughnessMap || LISO, metalnessMap: s.metalnessMap || LISO, emissiveMap: s.emissiveMap || BLANCO, color: s.color, roughness: s.roughness ?? .8, metalness: s.metalness ?? 0, emissive: s.emissive ?? '#000', side: s.side, transparent: s.transparent, opacity: s.opacity, alphaTest: s.alphaTest, depthWrite: s.depthWrite, vertexColors: s.vertexColors }); if (s.normalMap) m.normalScale.copy(s.normalScale); if (s.emissiveIntensity !== undefined) m.emissiveIntensity = s.emissiveIntensity; if (tinte) m.color.multiply(new THREE.Color(tinte)); m.envMap = this.env; m.envMapIntensity = this.envI ?? 1; m.name = s.name; this.mats.set(k, parche(m, this)); return m; }
  libera() { for (const m of [...this.mats.values(), ...this.sueltos]) m.dispose(); this.mats.clear(); this.sueltos.length = 0; }
}
Zona.base = null; // entorno neutro: así los programas no cambian cuando llega el mapa verdadero
const PARS = /* glsl */`
uniform vec3 zMin, zMax, zPos, zAmb, zAmb2; uniform float zGiro, zCaja, zAlto, zInd; uniform vec4 fPos[${NF}], fCol[${NF}]; uniform int fN;
vec3 zWP; // posición en el mundo de este píxel
vec3 encaja(vec3 d){ if (zCaja < .5) return d; vec3 a = (zMax - zWP) / d, b = (zMin - zWP) / d, f = max(a, b); float k = max(min(min(f.x, f.y), f.z), 0.); return zWP + d * k - zPos; }
vec3 aEnv(vec3 d){ d = normalize(encaja(d)); float c = cos(zGiro), s = sin(zGiro); return vec3(d.x * c - d.z * s, d.y, d.x * s + d.z * c); }
`;
const FOCOS = /* glsl */`
#include <lights_fragment_begin>
#if defined( RE_Direct )
{ vec3 wN = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
  for ( int i = 0; i < ${NF}; i ++ ) { if ( i >= fN ) break; vec3 l = fPos[i].xyz - zWP; float d2 = dot( l, l ), al = fCol[i].w; if ( d2 > al * al ) continue; float d = sqrt( d2 ); l /= d; float nl = dot( wN, l ); if ( nl <= 0. ) continue;
    float at = 1. / max( d2, .02 ), q = d2 / ( al * al ); q = 1. - q * q; at *= q * q; float c = fPos[i].w; if ( c > -.5 ) at *= smoothstep( c - .16, min( c + .3, .99 ), l.y );
    if ( at < 1e-4 ) continue; directLight.color = fCol[i].rgb * at; directLight.direction = ( viewMatrix * vec4( l, 0. ) ).xyz; directLight.visible = true; RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight ); } }
#endif
#if defined( RE_IndirectDiffuse )
{ vec3 wN2 = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix ); bool cubre = false;
#if NUM_LIGHT_PROBE_GRIDS > 0
  cubre = probeGrid >= 0; irradiance *= zInd;
#endif
  if ( ! cubre ) irradiance += PI * mix( zAmb2, zAmb, clamp( .5 + .5 * wN2.y, 0., 1. ) ) * mix( .82, 1.08, clamp( zWP.y / zAlto, 0., 1. ) ); }
#endif`;
export function parche(m, z) {
  Object.defineProperty(m.userData, 'zona', { value: z, enumerable: false, configurable: true });
  m.onBeforeCompile = s => { Object.assign(s.uniforms, z.u, m.userData.u || {});
    s.fragmentShader = s.fragmentShader.replace('#include <envmap_physical_pars_fragment>', PARS + THREE.ShaderChunk.envmap_physical_pars_fragment.replace(/envMapRotation \* reflectVec/g, 'aEnv( reflectVec )').replace('return PI * envMapColor.rgb * envMapIntensity;', 'return vec3( 0. );'))
      .replace('#include <lights_fragment_begin>', 'zWP = ( ( vec4( - vViewPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;\n' + FOCOS); s.fragmentShader = s.fragmentShader.replace('#include <dithering_fragment>', '#include <dithering_fragment>\ngl_FragColor.rgb = clamp( gl_FragColor.rgb, 0., 40. );'); if (m.userData.extra) m.userData.extra(s); };
  m.customProgramCacheKey = () => 'zona' + (m.userData.clave || ''); return m;
}
