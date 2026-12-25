// Aura propia: el mismo código de color para las letras, la luz bajo las teclas, la barra y el reflejo en la mesa.
import * as THREE from 'three';
export const EFECTOS = ['Fijo', 'Respiración', 'Arcoíris', 'Ciclo de color', 'Reactivo', 'Degradado', 'Lluvia', 'Fuego', 'Apagado'];
export const uRGB = { rT: { value: 0 }, rModo: { value: 2 }, rVel: { value: 1 }, rBri: { value: 1 }, rA: { value: new THREE.Color('#ff1f3d') }, rB: { value: new THREE.Color('#2b5bff') }, rP: { value: Array.from({ length: 8 }, () => new THREE.Vector4(0, 0, -99, 0)) }, rK: { value: Array.from({ length: 6 }, () => new THREE.Vector4(9, 9, 0, 0)) }, rD: { value: [0, 0, 0, 0, 0, 0] } };
export const GLSL_RGB = /* glsl */`
uniform float rT, rModo, rVel, rBri; uniform vec3 rA, rB; uniform vec4 rP[8];
vec3 rH(float h){ return clamp(abs(fract(h + vec3(0., 2. / 3., 1. / 3.)) * 6. - 3.) - 1., 0., 1.); }
float rN(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5); }
vec3 aura(vec2 p){ float t = rT * rVel; vec3 c = vec3(0.);
  if (rModo < .5) c = rA; else if (rModo < 1.5) c = rA * (.06 + .94 * pow(.5 - .5 * cos(t * 1.7), 1.6)); else if (rModo < 2.5) c = rH(p.x * 2.4 - p.y * 1.1 - t * .22); else if (rModo < 3.5) c = rH(t * .07);
  else if (rModo < 4.5) c = rB * .1; else if (rModo < 5.5) c = mix(rA, rB, smoothstep(-.14, .14, p.x + p.y * .25 + sin(t * .8) * .04));
  else if (rModo < 6.5){ float k = floor(p.x / .019), s = rN(vec2(k, 3.)), y = fract(t * (.35 + s * .4) + s * 7.) * .3 - .1; c = rB * .07 + rA * smoothstep(.055, 0., y - p.y) * step(p.y, y); }
  else if (rModo < 7.5){ vec2 q = p / .02; float n = mix(rN(floor(vec2(q.x, q.y + t * 5.))), rN(floor(vec2(q.x, q.y + t * 5. + 1.))), fract(q.y + t * 5.)); c = mix(vec3(1., .05, 0.), vec3(1., .5, .04), n * smoothstep(-.06, .08, p.y)) * (.35 + n * .8); }
  if (rModo < 7.9) for (int i = 0; i < 8; i++){ float e = rT - rP[i].z; if (e < 1.8){ float d = length(p - rP[i].xy); vec3 a = rModo > 3.5 && rModo < 4.5 ? mix(rA, rH(rP[i].w), .0) : vec3(1.); c += a * (exp(-pow((d - e * .24) * 60., 2.)) * exp(-e * 2.6) * (rModo > 3.5 && rModo < 4.5 ? 1.3 : .35) + exp(-d * 95.) * exp(-e * 3.4) * 1.4); } }
  return c * c * rBri; }
`;
// teclas medidas en el modelo: [código, x, z, ancho]
const F = (z, d, s) => s.split(' ').map(t => { const [c, x, w, zz] = t.split(':'); return [c, { x: +x, z: +(zz || z), w: +(w || .015), d }]; });
export const TECLAS = new Map([
  ...F(-.0523, .008, 'AudioVolumeDown:-.0925 AudioVolumeUp:-.0734 AudioVolumeMute:-.0543 Rog:-.0352 Power:.1116'),
  ...F(-.0353, .009, 'Escape:-.1306 F1:-.1046 F2:-.0854 F3:-.0662 F4:-.0469 F5:-.0256 F6:-.0064 F7:.0128 F8:.0320 F9:.0536 F10:.0728 F11:.0920 F12:.1113 Delete:.1305'),
  ...F(-.0198, .015, 'Backquote:-.1307 Digit1:-.1117 Digit2:-.0927 Digit3:-.0737 Digit4:-.0548 Digit5:-.0358 Digit6:-.0168 Digit7:.0021 Digit8:.0211 Digit9:.0401 Digit0:.0590 Minus:.0780 Equal:.0971 Backspace:.1234:.029'),
  ...F(-.0015, .015, 'Tab:-.1259:.024 KeyQ:-.1020 KeyW:-.0830 KeyE:-.0641 KeyR:-.0451 KeyT:-.0261 KeyY:-.0072 KeyU:.0118 KeyI:.0308 KeyO:.0498 KeyP:.0687 BracketLeft:.0877 BracketRight:.1067 Backslash:.1283:.019'),
  ...F(.0155, .016, 'CapsLock:-.1235:.029 KeyA:-.0973 KeyS:-.0783 KeyD:-.0594 KeyF:-.0404 KeyG:-.0214 KeyH:-.0024 KeyJ:.0165 KeyK:.0355 KeyL:.0545 Semicolon:.0734 Quote:.0924 Enter:.1211:.034'),
  ...F(.0347, .015, 'ShiftLeft:-.1188:.039 KeyZ:-.0880 KeyX:-.0690 KeyC:-.0500 KeyV:-.0311 KeyB:-.0121 KeyN:.0069 KeyM:.0258 Comma:.0448 Period:.0638 Slash:.0828 ShiftRight:.1164:.044'),
  ...F(.0499, .012, 'ControlLeft:-.1282:.020 Fn:-.1070 MetaLeft:-.0879 AltLeft:-.0688 Space:-.0119:.091 AltRight:.0450 ControlRight:.0665:.020 ArrowUp:.1093:.017'),
  ...F(.0593, .009, 'ArrowLeft:.0885:.016 ArrowDown:.1093:.017 ArrowRight:.1298:.017'),
]);
let ip = 0; const bajas = new Map(); export function pulsa(c) { const k = TECLAS.get(c); if (!k || bajas.has(c)) return; uRGB.rP.value[ip++ % 8].set(k.x, k.z, uRGB.rT.value, Math.random()); bajas.set(c, { k, v: 0, on: true }); } export const suelta = c => { const b = bajas.get(c); if (b) b.on = false; }; export const sueltaTodo = () => bajas.forEach(b => b.on = false);
export function pasoRGB(dt) { uRGB.rT.value += dt; let i = 0; for (const [c, b] of bajas) { b.v += ((b.on ? 1 : 0) - b.v) * Math.min(1, dt * 28); if (!b.on && b.v < .02) { bajas.delete(c); continue; } if (i < 6) { uRGB.rK.value[i].set(b.k.x, b.k.z, b.k.w / 2, b.v); uRGB.rD.value[i++] = b.k.d / 2; } } for (; i < 6; i++) uRGB.rK.value[i].set(9, 9, 0, 0); }
// la misma fórmula en JavaScript, para el dibujo del teclado en la app Aura
const H = h => [0, 2 / 3, 1 / 3].map(o => Math.max(0, Math.min(1, Math.abs(((h + o) % 1 + 1) % 1 * 6 - 3) - 1))), nn = (a, b) => { const s = Math.sin(a * 41.3 + b * 289.1) * 43758.5453; return s - Math.floor(s); }, ss = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function aura(x, y) { const u = uRGB, m = u.rModo.value, t = u.rT.value * u.rVel.value, A = u.rA.value.clone().convertLinearToSRGB().toArray(), B = u.rB.value.clone().convertLinearToSRGB().toArray(), e = (a, k) => a.map(v => v * k), mz = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), sm = (a, b) => a.map((v, i) => v + b[i]); let c = [0, 0, 0];
  if (m === 0) c = A; else if (m === 1) c = e(A, .06 + .94 * Math.pow(.5 - .5 * Math.cos(t * 1.7), 1.6)); else if (m === 2) c = H(x * 2.4 - y * 1.1 - t * .22); else if (m === 3) c = H(t * .07); else if (m === 4) c = e(B, .1); else if (m === 5) c = mz(A, B, ss(-.14, .14, x + y * .25 + Math.sin(t * .8) * .04)); else if (m === 6) { const k = Math.floor(x / .019), s = nn(k, 3), z = t * (.35 + s * .4) + s * 7, yy = (z - Math.floor(z)) * .3 - .1; c = sm(e(B, .07), e(A, y <= yy ? ss(.055, 0, yy - y) : 0)); } else if (m === 7) { const n = nn(Math.floor(x / .02), Math.floor(y / .02 + t * 5)); c = e(mz([1, .05, 0], [1, .5, .04], n * ss(-.06, .08, y)), .35 + n * .8); }
  if (m < 8) for (const p of u.rP.value) { const d0 = u.rT.value - p.z; if (d0 < 1.8) { const d = Math.hypot(x - p.x, y - p.y), k = Math.exp(-(((d - d0 * .24) * 60) ** 2)) * Math.exp(-d0 * 2.6) * (m === 4 ? 1.3 : .35) + Math.exp(-d * 95) * Math.exp(-d0 * 3.4) * 1.4; c = sm(c, e(m === 4 ? A : [1, 1, 1], k)); } } return c.map(v => Math.min(1, v * u.rBri.value)); }
