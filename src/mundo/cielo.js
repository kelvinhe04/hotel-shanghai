// Hora del día compartida por la ciudad y los interiores.
import * as THREE from 'three';
const c = h => new THREE.Color(h);
export const HORAS = {
  dia: { nombre: 'Día', sol: [.52, .62, .58], solCol: c('#fff1da').multiplyScalar(3.4), cenit: c('#3f7fc4'), horiz: c('#b6cfe2'), suelo: c('#8f9a9c'), niebla: c('#b4cadb'), dens: .000062, amb: c('#a9c4dc').multiplyScalar(.62), noche: 0, estrellas: 0, ext: 1.15, inter: .55, solInt: 9, cieloInt: 3.2, expo: 1 },
  ocaso: { nombre: 'Atardecer', sol: [-.86, .1, .3], solCol: c('#ff9a52').multiplyScalar(2.6), cenit: c('#35538c'), horiz: c('#f7a870'), suelo: c('#6d6470'), niebla: c('#c98a78'), dens: .000075, amb: c('#8a86a8').multiplyScalar(.45), noche: .5, estrellas: 0, ext: .85, inter: .85, solInt: 5.5, cieloInt: 1.7, expo: 1 },
  noche: { nombre: 'Noche', sol: [.35, .5, -.7], solCol: c('#7f9cd6').multiplyScalar(.09), cenit: c('#0e1b40'), horiz: c('#4c4566'), suelo: c('#1a1c2c'), niebla: c('#2c2f52'), dens: .00007, amb: c('#4a5c90').multiplyScalar(.42), noche: 1, estrellas: 1, ext: .8, inter: 1, solInt: .0, cieloInt: .8, expo: 1 },
};
export const uCielo = { uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: c('#fff') }, uCenit: { value: c('#fff') }, uHoriz: { value: c('#fff') }, uSuelo: { value: c('#fff') }, uNiebla: { value: c('#fff') }, uDens: { value: 0 }, uAmb: { value: c('#fff') }, uNoche: { value: 0 }, uEstrellas: { value: 0 }, uT: { value: 0 }, uExt: { value: 1 }, uGiro: { value: 0 } };
export function ponHora(id) {
  const h = HORAS[id]; uCielo.uSol.value.set(...h.sol).normalize(); for (const [k, v] of [['uSolCol', 'solCol'], ['uCenit', 'cenit'], ['uHoriz', 'horiz'], ['uSuelo', 'suelo'], ['uNiebla', 'niebla'], ['uAmb', 'amb']]) uCielo[k].value.copy(h[v]);
  uCielo.uDens.value = h.dens; uCielo.uNoche.value = h.noche; uCielo.uEstrellas.value = h.estrellas; uCielo.uExt.value = h.ext; return h;
}
export const GLSL_CIELO = /* glsl */`
uniform vec3 uSol, uSolCol, uCenit, uHoriz, uSuelo, uNiebla, uAmb; uniform float uDens, uNoche, uEstrellas, uT, uExt;
float h11(float p){ p = fract(p * .1031); p *= p + 33.33; p *= p + p; return fract(p); }
float h21(vec2 p){ vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
float ruido(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h21(i), h21(i + vec2(1, 0)), f.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), f.x), f.y); }
vec3 cielo(vec3 d){
  float y = max(d.y, 0.); vec3 c = mix(uHoriz, uCenit, 1. - exp(-y * 4.2));
  float s = max(dot(d, uSol), 0.); c += uSolCol * (pow(s, 900.) * 6. * (1. - uNoche * .9) + pow(s, 28.) * .1 + pow(s, 5.) * .07) * smoothstep(-.05, .02, d.y);
  c = mix(c, uNiebla, exp(-y * 16.) * .75); if (d.y < 0.) c = mix(uNiebla, uSuelo, clamp(-d.y * 3., 0., .5)); return c;
}
vec3 conNiebla(vec3 c, vec3 pos, vec3 cam){ c = clamp(c, 0., 9.); // niebla más densa cerca del suelo
  vec3 v = pos - cam; float d = length(v), a = clamp(1.25 - (pos.y + cam.y) * .5 / 700., .35, 1.25), f = 1. - exp(-pow(d * uDens * a, 1.25) * 1.15);
  vec3 dir = v / max(d, .001); float s = pow(max(dot(dir, uSol), 0.), 6.); return mix(c, uNiebla + uSolCol * s * .12 * (1. - uNoche * .8), clamp(f, 0., .97));
}`;
export function crearCielo() {
  const m = new THREE.ShaderMaterial({ uniforms: uCielo, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = (modelMatrix * vec4(position, 0.)).xyz; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(vD, 1.); gl_Position = p.xyww; }',
    fragmentShader: GLSL_CIELO + /* glsl */`
    varying vec3 vD;
    float nubes(vec2 p){ float a = 0., k = .55; for (int i = 0; i < 5; i++){ a += k * ruido(p); p = p * 2.07 + 13.7; k *= .5; } return a; }
    void main(){ vec3 d = normalize(vD), c = cielo(d);
      if (d.y > .01){ vec2 q = d.xz / (d.y + .12); float n = nubes(q * 1.15 + uT * .004), n2 = nubes(q * 1.15 + uSol.xz * .16 + uT * .004); float k = smoothstep(.5, .86, n) * smoothstep(.01, .2, d.y); vec3 luz = mix(uAmb * 1.25 + uHoriz * .32, uHoriz * .8 + uSolCol * .22, clamp(.55 + (n - n2) * 3.2, 0., 1.)); c = mix(c, luz, k * mix(.82, .5, uNoche)); 
        vec2 g = d.xz / (d.y + .3) * 160.; float e = h21(floor(g)); vec2 f = fract(g) - .5; c += uEstrellas * step(.9965, e) * smoothstep(.22, .0, length(f)) * (1. - k) * smoothstep(.12, .5, d.y) * .8; }
      gl_FragColor = vec4(c * uExt, 1.); }` });
  const o = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
