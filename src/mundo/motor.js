// Dibuja dos mundos en la misma imagen: la ciudad (kilómetros) y el interior (centímetros), cada uno con su propia profundidad.
import * as THREE from 'three';
import { EffectComposer, EffectPass, Pass, BloomEffect, ToneMappingEffect, ToneMappingMode, SMAAEffect, VignetteEffect, SMAAPreset } from 'postprocessing';
import { N8AOPostPass } from 'n8ao';
import { reflejo } from './ciudad.js';

class DosMundos extends Pass {
  constructor(m) { super('DosMundos', null, null); this.needsSwap = false; this.m = m; }
  render(r, entrada) { const m = this.m; if (m.ciudad && m.verCiudad) reflejo(r, m.ciudad, m.camCiudad); r.setRenderTarget(this.renderToScreen ? null : entrada); r.setClearColor(0x000000, 1); r.clear(true, true, true); if (m.ciudad && m.verCiudad) r.render(m.ciudad, m.camCiudad); if (m.interior && m.verInterior) { r.clearDepth(); r.render(m.interior, m.cam); } }
}
// ratio: tope de puntos por punto de pantalla; ciudad: sombra, cubo de reflejos, espejo del río y distancia a la que se ven los perfiles
export const CALIDADES = { baja: { ratio: 1.5, msaa: 0, smaa: true, ao: 'Performance', media: true, sombra: 1024, env: 128, sondas: 1.5, ciudad: { lado: 2048, cubo: 256, agua: 480, lejos: 260, det: 0, detDentro: 0 } }, media: { ratio: 1.5, msaa: 2, smaa: false, ao: 'Low', media: true, sombra: 2048, env: 256, sondas: 1.15, ciudad: { lado: 4096, cubo: 512, agua: 720, lejos: 420, det: 1, detDentro: 0 } }, alta: { ratio: 2, msaa: 4, smaa: false, ao: 'Medium', media: false, sombra: 4096, env: 256, sondas: .95, ciudad: { lado: 8192, cubo: 1024, agua: 1080, lejos: 1300, det: 1, detDentro: 1 } } };
const mejor = g => /NVIDIA|GeForce|RTX|GTX|Quadro|Radeon (RX|Pro)|Apple M|Arc\(TM\) [AB]\d/i.test(g) ? 'alta' : 'media';
export function crearMotor(lienzo, calidad = null) {
  const r = new THREE.WebGLRenderer({ canvas: lienzo, antialias: false, powerPreference: 'high-performance', stencil: false, depth: false });
  r.toneMapping = THREE.NoToneMapping; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.info.autoReset = false;
  const gl = r.getContext(), dbg = gl.getExtension('WEBGL_debug_renderer_info'), gpu = String(dbg ? gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL) : gl.getParameter(gl.RENDERER)).replace(/^ANGLE \([^,]*, | Direct3D.*$| \(0x.*$/g, ''); calidad ||= mejor(gpu);
  const m = { r, gpu, ks: [1, 1], get k() { return m.ks[+m.verInterior]; }, set k(v) { m.ks[+m.verInterior] = v; }, calidad, Q: CALIDADES[calidad], cam: new THREE.PerspectiveCamera(66, 1, .03, 160), camCiudad: new THREE.PerspectiveCamera(66, 1, 4, 16000), interior: null, ciudad: null, verCiudad: true, verInterior: true };
  m.cam.rotation.order = 'YXZ'; m.cam.layers.enable(1);
  m.ratio = () => Math.max(m.verInterior ? .65 : .85, Math.min(Math.max(devicePixelRatio, m.Q.ratio > 1.9 ? (m.verInterior ? 1.25 : 1.6) : 1), m.Q.ratio) * m.k); m.escala = k => { if (Math.abs(k - m.k) < .01) return; m.k = k; m.talla(); };
  m.monta = () => {
    const Q = m.Q; m.comp?.dispose(); r.setPixelRatio(m.ratio()); m.comp = new EffectComposer(r, { frameBufferType: THREE.HalfFloatType, multisampling: Q.msaa, stencilBuffer: false });
    m.comp.addPass(new DosMundos(m)); const ao = m.ao = new N8AOPostPass(m.interior || new THREE.Scene(), m.cam, innerWidth, innerHeight); ao.autoDetectTransparency = false; Object.assign(ao.configuration, { aoRadius: .55, distanceFalloff: .6, intensity: 2.6, halfRes: Q.media, transparencyAware: false, gammaCorrection: false, screenSpaceRadius: false }); ao.configuration.color = new THREE.Color(.04, .025, .015); ao.setQualityMode(Q.ao); m.comp.addPass(ao);
    m.bloom = new BloomEffect({ mipmapBlur: true, luminanceThreshold: 1.0, luminanceSmoothing: .35, intensity: .55, radius: .72 }); m.tono = new ToneMappingEffect({ mode: ToneMappingMode[m.tonoId || 'ACES_FILMIC'] }); m.vin = new VignetteEffect({ offset: .22, darkness: .42 });
    m.comp.addPass(new EffectPass(m.cam, m.bloom, m.tono, m.vin)); if (Q.smaa) m.comp.addPass(new EffectPass(m.cam, new SMAAEffect({ preset: SMAAPreset.MEDIUM }))); m.talla();
  };
  m.talla = (w = innerWidth, h = innerHeight) => { m.w = w; m.h = h; m.cam.aspect = w / h; m.cam.updateProjectionMatrix(); r.setPixelRatio(m.ratio()); m.comp.setSize(w, h); };
  m.ponCalidad = c => { m.calidad = c; m.Q = CALIDADES[c]; m.monta(); };
  m.dibuja = dt => { r.info.reset(); r.toneMappingExposure = 1; m.ao.scene = m.interior; m.ao.enabled = m.verInterior; m.comp.render(dt); };
  m.monta(); return m;
}
