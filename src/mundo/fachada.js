// Fachadas con relieve: huecos y balcones con fondo, cuartos amueblados tras el cristal, reflejos de la ciudad y sombra del sol.
import * as THREE from 'three';
import { uCielo, GLSL_CIELO } from './cielo.js';

export const GLSL_FACHADA = /* glsl */`
// cuarto visto por la ventana. p: punto del cristal, t: mirada (z hacia adentro), E: medio ancho y medio alto, D: fondo
vec3 cuarto(vec2 p, vec3 t, vec2 E, float D, float r, float on, vec3 luz){
  vec2 a = mix(vec2(1e-3), t.xy, step(1e-3, abs(t.xy))), tl = (sign(a) * E - p) / a; float tz = D / t.z, m = min(min(tl.x, tl.y), tz); vec3 h = vec3(p + a * m, t.z * m);
  float k = h11(r * 513.7), j = h11(r * 217.1); vec3 mu = mix(vec3(.84, .74, .6), mix(vec3(.74, .75, .72), vec3(.68, .53, .42), step(.6, j)), step(.5, k)), c;
  float x0 = (k - .5) * E.x;
  if (m == tl.y) c = a.y > 0. ? vec3(.92, .9, .85) : mix(vec3(.44, .29, .18), vec3(.62, .55, .46), step(.5, j));
  else if (m == tz) { c = mu; c = mix(c, mu * vec3(.52, .43, .36), step(h.y, -E.y + 1.2) * step(abs(h.x - x0), 1.15)); c = mix(c, mix(vec3(.16, .27, .3), vec3(.72, .4, .2), j), step(abs(h.y - .3), .3) * step(abs(h.x - x0), .55)); }
  else c = mu * .84;
  float zm = D * (.32 + .3 * j), tm = zm / t.z; vec2 pm = p + a * tm; float cx = (j - .5) * E.x * .9, yb = pm.y + E.y; float dentro = step(tm, m), z = h.z;
  if (dentro > .5 && yb < .66 && abs(pm.x - cx) < 1.05) { c = mix(mix(vec3(.93, .9, .85), vec3(.5, .22, .16), step(.74, k)), mu * .5, step(yb, .28)); z = zm; }
  float techo = exp(-length(h - vec3(0., E.y - .15, D * .4)) * .4); c *= luz * on * (.42 + 1.75 * techo) + (uAmb * 1.25 + uSolCol * .09) * exp(-z * .5) * .62;
  vec2 dl = pm - vec2(cx + 1.32, -E.y + 1.1); c += luz * on * dentro * (exp(-dot(dl, dl) * 14.) * 1.7);
  float tc = .2 / t.z; vec2 pc = p + a * tc; float ab = mix(.42, 1.05, h11(r * 77.7)), te = smoothstep(ab - .012, ab + .012, abs(pc.x) / E.x); vec3 tela = mix(vec3(.88, .83, .74), vec3(.62, .58, .55), step(.7, k)) * (.74 + .26 * sin(pc.x * 36. + r * 9.)); return mix(c, tela * (luz * on * .62 + (uAmb * .9 + uSolCol * .1) * .55), te * step(tc, m)); }
// cristal: reflejo de la ciudad según el ángulo, y el cuarto detrás
vec3 espejo(vec3 P, vec3 N, vec3 T, vec3 v, vec2 q, float r, float lod, float A, float S){ vec3 n = normalize(N + T * ((h11(r * 91.7) - .5) * .02 + q.x * .008) + vec3(0., 1., 0.) * ((h11(r * 47.3) - .5) * .02 + q.y * .006)), d = reflect(v, n); vec3 c = refle(P, d, lod); return c * mix(mix(.5, 1., A), 1., smoothstep(-.1, .2, d.y)) + uSolCol * (pow(max(dot(d, uSol), 0.), 1500.) * 7. + pow(max(dot(d, uSol), 0.), 90.) * .16) * S * (1. - uNoche * .8); }
float fresnel(vec3 N, vec3 v, float base){ float c = 1. - abs(dot(N, v)); return base + (1. - base) * c * c * c * c * c; }
vec3 tonoLuz(float t, float b){ return mix(vec3(1., .37, .08), mix(vec3(1., .47, .14), vec3(.86, .92, 1.), step(.93, t) * step(.7, uNoche)), step(.45, b)); }`;

// tipos: 0 viviendas con balcón, 1 muro cortina, 2 bandas, 3 aletas verticales, 4 piedra del Bund, 5 ventanas
const FACHADA = /* glsl */`
vec3 fachada(vec3 P, vec3 N, vec3 v, float ub, float y, float id, float H, float tipo, float bw, float S, float A){
  float a = h11(id * 71.3), b = h11(id * 33.7), e = h11(id * 19.1), ndl = max(dot(N, uSol), 0.) * S, torre = step(.5, tipo) * step(tipo, 3.5); vec3 am = uAmb * A * (1.05 + .25 * dot(N, vec3(-.4, 0., .5)));
  vec3 pared = tipo < .5 ? mix(vec3(.74, .66, .56), mix(vec3(.8, .78, .74), mix(vec3(.66, .48, .4), vec3(.62, .6, .58), step(.75, b)), step(.5, b)), step(.28, b)) : tipo < 3.5 ? mix(vec3(.3, .34, .38), mix(vec3(.62, .64, .65), vec3(.5, .45, .4), step(.7, e)), step(.45, e)) : tipo < 4.5 ? mix(vec3(.7, .62, .5), vec3(.62, .58, .52), a) : mix(vec3(.72, .66, .58), mix(vec3(.58, .4, .33), vec3(.68, .68, .67), step(.62, b)), step(.35, b));
  float um = ub * bw; pared *= .86 + .22 * a; pared *= .93 + .1 * ruido(vec2(um, y) * .7) - .07 * ruido(vec2(um * 1.7, y * .06)) * (1. - torre);
  if (bw < .1 || H < 0. || y > H - .9) { float l = H < 0. ? .72 + .28 * smoothstep(.2, .35, abs(fract(y * 2.6) - .5)) : 1.; return pared * l * (am + uSolCol * ndl * .5); }
  float fh0 = tipo < .5 ? 3. : tipo < 3.5 ? 4. : tipo < 4.5 ? 4.6 : 3.1, fh = H / max(floor(H / fh0 + .5), 1.); vec2 g = vec2(ub, y / fh), c = floor(g), E, O = vec2(0.); vec2 w = vec2(uFino * fwidth(ub) * bw, uFino * fwidth(y)) + 1e-4; float R, pa = 2., bal = 0., cob, bajo = step(y, fh) * step(14., H);
  if (tipo < .5) { cob = .6; if (mod(c.x + floor(a * 3.), 3.) < .5) { E = vec2(.3 * bw, .27 * fh); O.y = .03 * fh; R = .18; } else { E = vec2(.5 * bw - .1, .5 * fh - .1); R = 1.25; pa = 3.; bal = 1.; } }
  else if (tipo < 1.5) { E = vec2(.5 * bw - .03, .5 * fh - .045); R = .06; pa = 1.; } else if (tipo < 2.5) { E = vec2(.5 * bw + .01, .29 * fh); O.y = .02 * fh; R = .34; pa = 1.; } else if (tipo < 3.5) { E = vec2(.5 * bw - .15, .5 * fh - .2); R = .45; pa = 1.; }
  else if (tipo < 4.5) { E = vec2(.25 * bw, .34 * fh); R = .42; } else { E = vec2(.31 * bw, .27 * fh); O.y = .03 * fh; R = .22; }
  if (bajo > .5) { E = vec2(.5 * bw - .12, .5 * fh - .35); O.y = -.12; R = .5; pa = 1.; bal = 0.; }
  if (tipo > .5) cob = 4. * E.x * E.y / (bw * fh); vec2 q = (fract(g) - .5) * vec2(bw, fh) - O; float px = max(w.x / bw, w.y / fh), cerca = 1. - smoothstep(.2, .5, px); vec2 d = abs(q) - E; float hueco = mix(cob, smoothstep(w.x * .6, -w.x * .6, d.x) * smoothstep(w.y * .6, -w.y * .6, d.y), cerca);
  vec3 T = vec3(-N.z, 0., N.x), t = vec3(dot(v, T), v.y, max(-dot(v, N), .06)), s = vec3(dot(uSol, T), uSol.y, max(dot(uSol, N), 1e-3)); vec3 muro = pared * (am + uSolCol * ndl * .5);
  // juntas del revestimiento y aparato de aire junto a la ventana
  if (cerca > .02) { if (torre < .5) { muro *= 1. - .12 * cerca * smoothstep(.04, .0, abs(q.y + O.y + fh * .5 - .06)); vec2 k = abs(q - vec2(0., -E.y - .42)) - vec2(.42, .26); if (tipo != 4. && bal < .5 && bajo < .5 && h21(c + id * 31.) > .45) muro = mix(muro, vec3(.74, .74, .72) * (.62 + .3 * step(.5, fract(q.y * 11.))) * (am + uSolCol * ndl * .5), cerca * step(max(k.x, k.y), 0.)); } }
  if (hueco < .004) return muro;
  float r = h21(c + floor(id * 997.)), t1 = h21(c.yx + id * 53.), ocup = mix(.32, .38, torre) * (.5 + .8 * a) * smoothstep(.12, .8, ruido(vec2(c.x * .21 + id * 90., c.y * .33)) + .12) * mix(uNoche * .34, 1., uNoche * uNoche * uNoche), fila = step(.95, h21(vec2(c.y, id * 19.))) * torre * step(.7, uNoche); float on = max(step(1. - ocup, r), fila * step(.12, r)); if (bajo > .5) { on = uNoche; ocup = uNoche; } on = mix(on, max(ocup, fila), smoothstep(.4, 1.1, px)); vec3 luz = tonoLuz(t1, b) * (.85 + .4 * uNoche + 1.2 * uNoche * (1. - uNoche)) * (.55 + .9 * t1);
  vec3 col; float coat = tipo < 1.5 && tipo > .5 ? .22 + .16 * b : torre > .5 ? .2 : .09; vec3 tin = torre > .5 ? mix(vec3(.56, .72, .86), mix(vec3(.55, .74, .7), vec3(.82, .66, .48), step(.8, b)), step(.45, b)) : vec3(.86, .92, .93);
  if (cerca > .01) { vec2 aa = mix(vec2(1e-3), t.xy, step(1e-3, abs(t.xy))), tl = (sign(aa) * E - q) / aa; float tz = R / t.z, tm = min(tl.x, tl.y);
    if (tm < tz) { float z = t.z * tm; vec2 p = q + aa * tm; vec3 n = tl.x < tl.y ? -sign(aa.x) * T : vec3(0., -sign(aa.y), 0.); vec2 fu = abs(p + s.xy * z / s.z) - E; float sol = step(max(fu.x, fu.y), .0) * S * step(.01, dot(uSol, N)); col = pared * (tl.x < tl.y ? .95 : aa.y > 0. ? .8 : .9) * (am * (1. - .5 * z / R) * (aa.y > 0. && tl.y < tl.x ? .6 : 1.) + uSolCol * max(dot(n, uSol), 0.) * sol * .5) + luz * on * .22 * z / R * bal; }
    else { vec2 p = q + aa * tz, fu = abs(p + s.xy * R / s.z) - E; float sol = step(max(fu.x, fu.y), 0.) * S, W = 2. * E.x / pa, fx = abs(fract((p.x + E.x) / W) - .5) * W, mz = smoothstep(W * .5 - .055 - w.x, W * .5 - .035 + w.x * .5, fx); mz = max(mz, smoothstep(E.y - .07 - w.y, E.y - .04 + w.y * .5, abs(p.y))); if (pa > 1.5 || torre > .5) mz = max(mz, smoothstep(.05 + w.y, .025, abs(p.y - E.y * .42)) * step(tipo, 5.5) * (torre > .5 ? .8 : bal > .5 ? 0. : 1.));
      float grupo = torre > .5 ? 3. : 1.; vec2 ce = vec2(floor(c.x / grupo), c.y), sala = vec2(bw * grupo * .5, fh * .46), ps = vec2(p.x + (mod(c.x, grupo) - (grupo - 1.) * .5) * bw, p.y + O.y); float rs = torre > .5 ? h21(ce + floor(id * 997.)) : r; float onS = torre > .5 ? max(step(1. - ocup, rs), fila * step(.12, rs)) : on; if (bajo > .5) onS = uNoche;
      vec3 dn = uDet > .5 ? cuarto(ps, t, sala, torre > .5 ? 7. : 4.6, rs, onS, luz) : luz * onS * .7 + uAmb * .06; if (torre > .5) { float op = smoothstep(fh * .5 - .62, fh * .5 - .56, p.y + O.y) + smoothstep(-fh * .5 + .34, -fh * .5 + .28, p.y + O.y); dn = mix(dn, pared * .3 * am, clamp(op, 0., 1.) * step(tipo, 1.5)); }
      float F = fresnel(N, v, coat); col = mix(dn * mix(vec3(1.), tin, .5), espejo(P, N, T, v, p / E, r, .5 + px * 5., A, sol * step(.01, dot(uSol, N))) * tin, F); vec3 mc = torre > .5 ? vec3(.34, .36, .38) : mix(vec3(.82), vec3(.2, .2, .21), step(.5, e)); col = mix(col, mc * (am * .9 + uSolCol * max(dot(N, uSol), 0.) * sol * .45), clamp(mz, 0., 1.)); if (bal > .5) col *= .86; }
    if (bal > .5) { float yb = q.y + E.y, en = smoothstep(1.06 + w.y, 1.04 - w.y, yb), pas = smoothstep(.05 + w.y, .02, abs(yb - 1.05)); vec3 vb = a < .55 ? mix(col * vec3(.8, .9, .88), refle(P, reflect(v, N), 2.) , .2) + uSolCol * ndl * .03 : mix(col, muro * .62, mix(.42, smoothstep(.36 - w.x * 4., .42 + w.x * 4., abs(fract(q.x * 8.) - .5)), 1. - smoothstep(.02, .07, w.x))); col = mix(col, vb, en); col = mix(col, vec3(.6, .6, .59) * (am + uSolCol * ndl * .5), pas); } }
  if (cerca < .99) { float F = fresnel(N, v, coat); vec3 lej = mix(uAmb * .05 + luz * on * .75, espejo(P, N, T, v, vec2(0.), r, 3.5, A, S) * tin, F); if (tipo < .5) lej = mix(lej, pared * am * .55, .35); lej = mix(lej, vec3(.35) * (am + uSolCol * ndl * .5), .12); col = mix(lej, col, cerca); }
  col = mix(muro, col, hueco);
  // coronas iluminadas de las torres altas
  if (uNoche > .01) { float cor = smoothstep(H - 16., H, y) * step(110., H) * step(.42, b); vec3 cc = mix(vec3(1., .55, .2), mix(vec3(.25, .6, 1.), vec3(.95, .25, .65), step(.8, a)), step(.45, a)); vec3 em = cc * cor * .75; if (tipo > 3.5 && tipo < 4.5) em += vec3(1., .6, .24) * (.22 + 1.1 * exp(-mod(y, 9.) * .34)) * (1. - hueco * .6); em += vec3(1., .66, .36) * exp(-y * .2) * .2; col += em * uNoche * uNoche; }
  return col; }`;

const V = 'varying vec3 vP, vN; varying vec4 vI; varying vec2 vU;';
const VERT = V + /* glsl */`
attribute vec4 dato; attribute float vano;
void main(){
#ifdef USE_INSTANCING
  vec3 s = vec3(length(instanceMatrix[0].xyz), length(instanceMatrix[1].xyz), length(instanceMatrix[2].xyz)); vec4 w = modelMatrix * instanceMatrix * vec4(position, 1.); vN = normalize(mat3(instanceMatrix) * (normal / (s * s))); float L = abs(normal.x) > .5 ? s.z : s.x, k = abs(normal.x) > .5 ? position.z : position.x, tp = dato.y, bw = tp < .5 ? 3.4 : tp < 3.5 ? 1.8 : 3., n = max(1., floor(L / bw + .5)); vU = vec2((k + .5) * n, position.y * s.y); vI = vec4(dato.x, s.y, tp, L / n);
#else
  vec4 w = modelMatrix * vec4(position, 1.); vN = normal; vU = vec2(dato.x, position.y); vI = vec4(dato.y, dato.z, dato.w, vano);
#endif
  vP = w.xyz; gl_Position = projectionMatrix * viewMatrix * w; }`;
export const matFachada = () => new THREE.ShaderMaterial({ uniforms: uCielo, vertexShader: VERT, fragmentShader: GLSL_CIELO + V + GLSL_FACHADA + FACHADA + /* glsl */`
void main(){ vec3 v = normalize(vP - cameraPosition), N = normalize(vN), c; float S = sombra(vP, N), A = hueco(vP, N);
  if (N.y > .5) { float a = h11(vI.x * 71.3), d = length(vP - cameraPosition), f = 1. - smoothstep(500., 1400., d); vec3 t = mix(vec3(.46, .45, .43), mix(vec3(.34, .37, .36), vec3(.5, .42, .37), step(.7, a)), step(.4, a)) * (.8 + .28 * ruido(vP.xz * .13) + .1 * ruido(vP.xz * 1.7) * f); vec2 j = abs(fract(vP.xz / 4.2) - .5); t *= 1. - .14 * f * smoothstep(.475, .495, max(j.x, j.y)); c = t * (uAmb * 1.35 * A + uSolCol * max(uSol.y, 0.) * S * .5) + vec3(1., .75, .5) * uNoche * .012; }
  else c = fachada(vP, N, v, vU.x, vU.y, vI.x, vI.y, vI.z, vI.w, S, A);
  gl_FragColor = vec4(conNiebla(c, vP, cameraPosition) * uExt, 1.); }` });

// torres de los hoteles: cada paño de cristal trae sus propias coordenadas; clase 0 cristal, 1 metal, 2 azotea, 3 rejilla técnica, 4 corona
export const uFoco = { value: new THREE.Vector4(-1, 1, 0, 2) }, uFocoT = { value: 0 };
export const matPiel = o => new THREE.ShaderMaterial({ uniforms: { ...uCielo, uH: { value: o.h }, uHot: { value: new THREE.Vector2(...o.hotel) }, uTin: { value: new THREE.Color(...o.tinte) }, uMet: { value: new THREE.Color(...o.metal) }, uCoat: { value: o.capa }, uFoco, uFocoT, uMio: { value: 0 }, uTope: { value: o.tope }, uFranja: { value: o.franja ?? 0 } }, side: o.doble ? THREE.DoubleSide : THREE.FrontSide, vertexShader: /* glsl */`
attribute vec4 dato; attribute vec2 pq; varying vec3 vP, vN, vL; varying vec2 vQ; varying vec4 vD; void main(){ vec4 w = modelMatrix * vec4(position, 1.); vP = w.xyz; vL = position; vN = normalize(mat3(modelMatrix) * normal); vQ = pq; vD = vec4(dato.xy, dato.z * .01, dato.w); gl_Position = projectionMatrix * viewMatrix * w; }`,
fragmentShader: GLSL_CIELO + GLSL_FACHADA + /* glsl */`
varying vec3 vP, vN, vL; varying vec2 vQ; varying vec4 vD; uniform float uH, uCoat, uFocoT, uMio, uTope, uFranja; uniform vec2 uHot; uniform vec3 uTin, uMet; uniform vec4 uFoco;
void main(){ vec3 v = normalize(vP - cameraPosition), N = normalize(vN); if (dot(N, v) > 0.) N = -N; float S = sombra(vP, N), A = hueco(vP, N), ndl = max(dot(N, uSol), 0.) * S, cl = floor(vD.w + .5), panel = floor(vD.x + .5), piso = floor(vD.y + .5), W = vD.z; vec3 am = uAmb * A * (1.05 + .3 * N.y), c, met = uMet * (am * 1.05 + uSolCol * ndl * .5) + refle(vP, reflect(v, N), 4.) * uMet * .3;
  float foco = uMio * step(abs(piso - uFoco.x), .5), sect = foco * step(uFoco.w, dot(normalize(vL.xz), uFoco.yz)); float hot = step(uHot.x, piso) * step(piso, uHot.y);
  if (cl > 3.5) { float u = abs(N.x) > abs(N.z) ? vP.z : vP.x; vec2 g = vec2(u / 2., vP.y / (uH * .5)), w = uFino * fwidth(g), f = abs(fract(g) - .5); float l = max(smoothstep(.47 - w.x, .49, f.x) * smoothstep(.6, .15, w.x), smoothstep(.45 - w.y, .48, f.y) * smoothstep(.6, .15, w.y)); vec3 T = vec3(-N.z, 0., N.x); c = mix(espejo(vP, N, normalize(T + 1e-4), v, vec2(0.), h21(floor(g)), 1.5, A, S) * uTin * (.4 + fresnel(N, v, uCoat)), met, l * .7) + uTin * am * .1; c += mix(vec3(1., .82, .6), vec3(.6, .8, 1.), uFranja) * uNoche * (.16 + .5 * smoothstep(uTope - 60., uTope, vP.y)) * (1. - l * .5); }
  else if (cl > 2.5) { float l = smoothstep(.2, .36, abs(fract(vQ.y * 9.) - .5)); c = met * .5 * mix(.8, .5 + .5 * l, 1. - smoothstep(.02, .12, uFino * fwidth(vQ.y) * 1.5)) + vec3(1., .74, .44) * uNoche * uNoche * .22 * (1. - vQ.y * .6); }
  else if (cl > 1.5) c = vec3(.4, .41, .41) * (am + uSolCol * ndl * .5);
  else if (cl > .5) c = met + vec3(1., .82, .58) * uNoche * .1 * hot + vec3(1., .72, .36) * foco * uFocoT * .5;
  else { vec2 E = vec2(W, uH) * .5, q = (vQ - .5) * vec2(W, uH), w = vec2(uFino * fwidth(vQ.x) * W, uFino * fwidth(vQ.y) * uH) + 1e-4; float px = max(w.x / W, w.y / uH), cerca = 1. - smoothstep(.22, .6, px); vec3 T = vec3(-N.z, 0., N.x), t = vec3(dot(v, T), v.y, max(-dot(v, N), .07)); T = normalize(T + 1e-5);
    float gr = W > 1.9 ? 2. : 3., nS = floor(panel / gr), r = h21(vec2(panel, piso) + uH * 7.), rs = h21(vec2(nS, piso * 1.7) + uH * 3.), t1 = h21(vec2(piso, nS) + 9.), zona = smoothstep(.1, .7, ruido(vec2(nS * .3, piso * .23)) + .16); float ocup = mix(.3 * zona, .5, hot) * mix(uNoche * .3, 1., uNoche * uNoche * uNoche); float on = max(step(1. - ocup, rs), max(sect, foco * .55) * uFocoT); on = mix(on, max(ocup, foco * uFocoT), smoothstep(.45, 1.2, px)); vec3 luz = mix(tonoLuz(t1, .7), vec3(1., .42, .11), hot) * (.9 + .4 * uNoche + 1.3 * uNoche * (1. - uNoche)) * (.6 + .7 * t1) + vec3(1., .62, .26) * sect * uFocoT * .9;
    vec3 dn = luz * on * .75 + uAmb * .06; if (cerca > .01 && uDet > .5) { vec3 k = cuarto(vec2(q.x + (mod(panel, gr) - (gr - 1.) * .5) * W, q.y), t, vec2(W * gr * .5, uH * .47), 7., rs, on, luz); dn = mix(dn, k, cerca); } float op = smoothstep(E.y - .58 - w.y, E.y - .54 + w.y, q.y) + smoothstep(-E.y + .42 + w.y, -E.y + .38 - w.y, q.y); dn = mix(dn, uTin * am * .2, clamp(op, 0., 1.) * .9 * cerca + (1. - cerca) * .22);
    float F = fresnel(N, v, uCoat); c = mix(dn, espejo(vP, N, T, v, q / E, r, .4 + px * 4., A, S) * uTin, F * mix(1., .55, sect * uFocoT)); float mz = max(smoothstep(E.x - .05 - w.x, E.x - .03 + w.x * .5, abs(q.x)), smoothstep(.045 + w.y, .02, abs(q.y - E.y + .56))) * cerca; c = mix(c, uMet * .7 * (am + uSolCol * ndl * .5), clamp(mz + (1. - cerca) * .1, 0., 1.)); }
  if (uFranja > .5) c += vec3(.5, .72, 1.) * uNoche * smoothstep(uTope - 70., uTope, vP.y) * .35;
  gl_FragColor = vec4(conNiebla(c, vP, cameraPosition) * uExt, 1.); }` });
