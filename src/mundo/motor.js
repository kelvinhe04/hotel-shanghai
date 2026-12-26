// Dibuja dos mundos en la misma imagen: la ciudad (kilómetros) y el interior (centímetros), cada uno con su propia profundidad.
import * as THREE from 'three';
import { EffectComposer, EffectPass, Pass, BloomEffect, ToneMappingEffect, ToneMappingMode, VignetteEffect } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { reflejo } from './ciudad.js'; import { Nitidez } from './nitidez.js'; import { uCielo } from './cielo.js';
// las texturas se leen un poco más finas de lo normal: la suma de cuadros se encarga del parpadeo
THREE.ShaderChunk.map_fragment = THREE.ShaderChunk.map_fragment.replace('texture2D( map, vMapUv )', 'texture2D( map, vMapUv, -.7 )'); THREE.ShaderChunk.normal_fragment_maps = THREE.ShaderChunk.normal_fragment_maps.replaceAll('texture2D( normalMap, vNormalMapUv )', 'texture2D( normalMap, vNormalMapUv, -.5 )');

const CASCO = 5, ciego = new THREE.MeshBasicMaterial({ colorWrite: false });
class DosMundos extends Pass {
  constructor(m) { super('DosMundos', null, null); this.needsSwap = false; this.needsDepthBlit = true; this.m = m; }
  // deja la profundidad de los muros pegada a la cámara: detrás de ellos la ciudad se descarta sin calcularse
  tapa(r) { const m = this.m; if (r.shadowMap.needsUpdate) return; const c = m.cam, k = c.layers.mask, f = m.interior.overrideMaterial, bg = m.interior.background, gl = r.getContext(); c.layers.set(CASCO); m.interior.overrideMaterial = ciego; m.interior.background = null; const ac = r.autoClear; r.autoClear = false; gl.depthRange(0, 0); r.render(m.interior, c); gl.depthRange(0, 1); r.autoClear = ac; m.interior.overrideMaterial = f; m.interior.background = bg; c.layers.mask = k; }
  render(r, entrada) { const m = this.m, cs = [m.cam, m.camCiudad]; if (m.ciudad && m.verCiudad) reflejo(r, m.ciudad, m.camCiudad); r.setRenderTarget(this.renderToScreen ? null : entrada); r.setClearColor(0x000000, 1); r.clear(true, true, true); m.des = m.nit.desplaza(); const g = cs.map(c => { const e = c.projectionMatrix.elements, v = [e[8], e[9]]; e[8] -= m.des[0] * 2 / m.lw; e[9] -= m.des[1] * 2 / m.lh; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); return v; }); uCielo.uFino.value = m.lw / m.aw;
    if (m.ciudad && m.verCiudad) { if (m.interior && m.verInterior) this.tapa(r); r.render(m.ciudad, m.camCiudad); } if (m.interior && m.verInterior) { r.clearDepth(); r.render(m.interior, m.cam); } uCielo.uFino.value = 1; cs.forEach((c, i) => { const e = c.projectionMatrix.elements; e[8] = g[i][0]; e[9] = g[i][1]; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }); }
}
// los muros, pisos y techos grandes se anotan una vez; con ellos la ciudad no gasta en lo que no se ve
export function marcaCasco(G) { G.traverse(o => { const a = o.material, n = o.isMesh && (o.geometry.index ? o.geometry.index.count : o.geometry.attributes.position.count) / 3; if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && !Array.isArray(a) && !a.transparent && !a.alphaTest && !a.alphaMap && a.side === THREE.FrontSide && a.depthWrite && a.colorWrite && n < 4000 && !o.morphTargetInfluences) o.layers.enable(CASCO); }); }
// tope: puntos por punto de pantalla de la imagen final; dibuja: millones de puntos que se calculan por cuadro (el resto lo completa la suma de cuadros); ciudad: sombra, cubo de reflejos, espejo del río y distancia a la que se ven los perfiles
export const CALIDADES = { baja: { tope: 2, dibuja: .75, msaa: 0, ao: 'Performance', media: true, sombra: 1024, env: 128, sondas: 1.5, ciudad: { lado: 2048, cubo: 256, agua: 480, lejos: 260, det: 0, detDentro: 0 } }, media: { tope: 2, dibuja: 1.25, msaa: 0, ao: 'Low', media: true, sombra: 2048, env: 256, sondas: 1.15, ciudad: { lado: 4096, cubo: 512, agua: 720, lejos: 420, det: 1, detDentro: 0 } }, alta: { tope: 2, dibuja: 6, msaa: 4, ao: 'Medium', media: false, sombra: 4096, env: 256, sondas: .95, ciudad: { lado: 8192, cubo: 1024, agua: 1080, lejos: 1300, det: 1, detDentro: 1 } } };
const mejor = g => /NVIDIA|GeForce|RTX|GTX|Quadro|Radeon (RX|Pro)|Apple M|Arc\(TM\) [AB]\d/i.test(g) ? 'alta' : 'media';
export function crearMotor(lienzo, calidad = null) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
  const gl = r.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).replace(/^ANGLE \([^,]*, | Direct3D.*$| \(0x.*$/g, ''); calidad ||= mejor(gpu);
  const m = { r, gpu, ks: [1, 1], get k() { return m.ks[+m.verInterior]; }, set k(v) { m.ks[+m.verInterior] = v; }, calidad, Q: CALIDADES[calidad], cam: new THREE.PerspectiveCamera(66, 1, .03, 160), camCiudad: new THREE.PerspectiveCamera(66, 1, 4, 16000), interior: null, ciudad: null, verCiudad: true, verInterior: true };
  m.cam.rotation.order = 'YXZ'; m.cam.layers.enable(1);
  // cuánto se dibuja de verdad respecto a la pantalla: entre la mitad y todo
  m.parte = () => { const d = Math.min(devicePixelRatio, m.Q.tope), px = innerWidth * innerHeight * d * d / 1e6; return Math.max(.5, Math.min(1, Math.sqrt(m.Q.dibuja / px)) * m.k); }; m.escala = k => { if (Math.abs(k - m.k) < .01) return; m.k = k; m.talla(); }; m.des = [0, 0];
  m.monta = () => {
    const Q = m.Q; m.comp?.dispose(); m.comp = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: Q.msaa, stencilBuffer: false });
    m.comp.addPass(new DosMundos(m)); const ao = m.ao = new N8AOPostPass(m.interior || new THREE.Scene(), m.cam, innerWidth, innerHeight); ao.autoDetectTransparency = false; Object.assign(ao.configuration, { aoRadius: .55, distanceFalloff: .6, intensity: 2.6, halfRes: Q.media, transparencyAware: false, gammaCorrection: false, screenSpaceRadius: false }); ao.configuration.color = new THREE.Color(.04, .025, .015); ao.setQualityMode(Q.ao); m.comp.addPass(ao);
    m.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: .35, intensity: .55, radius: .72 }); m.tono = new ToneMappingEffect({ mode: ToneMappingMode[m.tonoId || 'ACES_FILMIC'] }); m.vin = new VignetteEffect({ offset: .22, darkness: .42 });
    m.comp.addPass(new EffectPass(m.cam, m.bloom, m.tono, m.vin)); m.comp.addPass(m.nit = new Nitidez(m)); m.talla();
  };
  m.talla = (w = innerWidth, h = innerHeight) => { m.w = w; m.h = h; m.cam.aspect = w / h; m.cam.updateProjectionMatrix(); r.setPixelRatio(Math.min(devicePixelRatio, m.Q.tope)); r.setSize(w, h); const t = r.getDrawingBufferSize(new THREE.Vector2()), f = m.parte(), c = m.comp; m.aw = t.x; m.ah = t.y; m.lw = Math.round(t.x * f); m.lh = Math.round(t.y * f); c.inputBuffer.setSize(m.lw, m.lh); c.outputBuffer.setSize(m.lw, m.lh); c.depthRenderTarget?.setSize(m.lw, m.lh); for (const p of c.passes) p.setSize(m.lw, m.lh); m.nit.alto(t.x, t.y); };
  m.dib = () => `${m.lw}x${m.lh}`;
  m.ponCalidad = c => { m.calidad = c; m.Q = CALIDADES[c]; m.monta(); };
  m.dibuja = dt => { r.info.reset(); r.toneMappingExposure = 1; m.ao.scene = m.interior; m.ao.enabled = m.verInterior; m.comp.render(dt); };
  m.monta(); return m;
}
