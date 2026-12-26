// Hora del día compartida por la ciudad y los interiores.
import * as THREE from 'three';
const c = h => new THREE.Color(h);
export const HORAS = {
  dia: { nombre: 'Día', sol: [-.6, .56, .57], solCol: c('#ffe9c8').multiplyScalar(3.3), cenit: c('#2f6fbd'), horiz: c('#a3c3df'), suelo: c('#7f8d92'), niebla: c('#a5c0d8'), dens: .000042, amb: c('#9dbde0').multiplyScalar(.5), noche: 0, estrellas: 0, ext: 1.15, inter: .55, solInt: 9, cieloInt: 3.2, expo: 1, nube: c('#ffffff') },
  ocaso: { nombre: 'Atardecer', sol: [-.8, .3, .5], solCol: c('#ffb072').multiplyScalar(2.05), cenit: c('#215aa6'), horiz: c('#9dbce0'), suelo: c('#5f7088'), niebla: c('#8fa9cd'), dens: .000046, amb: c('#7ba2dc').multiplyScalar(.5), noche: .5, estrellas: 0, ext: .98, inter: .85, solInt: 5.5, cieloInt: 1.9, expo: 1, nube: c('#e8b4ae') },
  noche: { nombre: 'Noche', sol: [.35, .5, -.7], solCol: c('#7f9cd6').multiplyScalar(.09), cenit: c('#0e1b40'), horiz: c('#4c4566'), suelo: c('#1a1c2c'), niebla: c('#2c2f52'), dens: .00007, amb: c('#4a5c90').multiplyScalar(.42), noche: 1, estrellas: 1, ext: .8, inter: 1, solInt: .0, cieloInt: .8, expo: 1, nube: c('#5a5478') },
};
export const uCielo = { uSol: { value: new THREE.Vector3(0, 1, 0) }, uSolCol: { value: c('#fff') }, uCenit: { value: c('#fff') }, uHoriz: { value: c('#fff') }, uSuelo: { value: c('#fff') }, uNiebla: { value: c('#fff') }, uDens: { value: 0 }, uAmb: { value: c('#fff') }, uNoche: { value: 0 }, uEstrellas: { value: 0 }, uT: { value: 0 }, uExt: { value: 1 }, uGiro: { value: 0 }, uNube: { value: c('#fff') },
  uSomb: { value: 0 }, tSomb: { value: null }, mSomb: { value: new THREE.Matrix4() }, tAlt: { value: null }, uAlt: { value: new THREE.Vector4(0, 0, 3000, 0) }, uEnt: { value: 0 }, tEnt: { value: null }, uDet: { value: 1 }, uFino: { value: 1 } };
export function ponHora(id) {
  const h = HORAS[id]; uCielo.uSol.value.set(...h.sol).normalize(); for (const [k, v] of [['uSolCol', 'solCol'], ['uCenit', 'cenit'], ['uHoriz', 'horiz'], ['uSuelo', 'suelo'], ['uNiebla', 'niebla'], ['uAmb', 'amb'], ['uNube', 'nube']]) uCielo[k].value.copy(h[v]);
  uCielo.uDens.value = h.dens; uCielo.uNoche.value = h.noche; uCielo.uEstrellas.value = h.estrellas; uCielo.uExt.value = h.ext; return h;
}
export const GLSL_CIELO = /* glsl */`
uniform vec3 uSol, uSolCol, uCenit, uHoriz, uSuelo, uNiebla, uAmb; uniform float uDens, uNoche, uEstrellas, uT, uExt, uSomb, uEnt, uDet, uFino; uniform highp sampler2DShadow tSomb; uniform sampler2D tAlt; uniform samplerCube tEnt; uniform mat4 mSomb; uniform vec4 uAlt;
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
}
// sombra del sol: mapa de profundidad de toda la ciudad, dibujado una vez por hora del día
float sombra(vec3 p, vec3 n){ if (uSomb < .5 || dot(n, uSol) < .0) return 1.; vec3 q = (mSomb * vec4(p + n * 1.1, 1.)).xyz; vec3 b = min(q, 1. - q); if (min(b.x, min(b.y, b.z)) < .003) return 1.; vec2 S = vec2(textureSize(tSomb, 0)), o = .8 / S; q.z -= .0004; if (uDet < .5) return texture(tSomb, q); return .25 * (texture(tSomb, q + vec3(o.x, o.y * .4, 0.)) + texture(tSomb, q + vec3(-o.x * .4, o.y, 0.)) + texture(tSomb, q + vec3(-o.x, -o.y * .4, 0.)) + texture(tSomb, q + vec3(o.x * .4, -o.y, 0.))); }
// cuánto cielo tapan los edificios vecinos: mapa de alturas desenfocado
float hueco(vec3 p, vec3 n){ if (uSomb < .5) return 1.; vec2 uv = (p.xz + n.xz * 10. - uAlt.xy) / uAlt.z + .5, m = min(uv, 1. - uv); float k = smoothstep(0., .04, min(m.x, m.y)); float a = textureLod(tAlt, uv, 2.6).r, b = textureLod(tAlt, uv + n.xz * 26. / uAlt.z, 4.6).r; return 1. - k * (.46 * clamp((a - p.y) / 24., 0., 1.) + .26 * clamp((b - p.y) / 60., 0., 1.)); }
// reflejo de la ciudad de verdad, captada desde el centro; más abajo se ven los vecinos más altos
vec3 refle(vec3 p, vec3 d, float lod){ vec3 c; if (uEnt < .5) c = cielo(vec3(d.x, abs(d.y), d.z)); else c = textureLod(tEnt, d - vec3(0., clamp((170. - p.y) * .0011, -.2, .17), 0.), lod).rgb / uExt; return c; }`;
export function crearCielo() {
  const m = new THREE.ShaderMaterial({ uniforms: uCielo, side: THREE.BackSide, depthWrite: false, depthTest: false, vertexShader: 'varying vec3 vD; void main(){ vD = (modelMatrix * vec4(position, 0.)).xyz; vec4 p = projectionMatrix * mat4(mat3(viewMatrix)) * vec4(vD, 1.); gl_Position = p.xyww; }',
    fragmentShader: GLSL_CIELO + /* glsl */`
    varying vec3 vD; uniform vec3 uNube;
    float nubes(vec2 p, int o){ float a = 0., k = .5; mat2 m = mat2(1.62, 1.22, -1.22, 1.62); for (int i = 0; i < o; i++){ a += k * ruido(p); p = m * p + 7.3; k *= .5; } return a; }
    void main(){ vec3 d = normalize(vD), c = cielo(d);
      if (d.y > .004){ vec2 q = d.xz / (d.y + .16) * vec2(1., 1.) + uT * .0016; vec2 w = vec2(ruido(q * 1.4 + 3.), ruido(q * 1.4 + 19.)) * .5; float gr = nubes(q * .7 + 4., 2), n = nubes(q * 1.9 + w, 6), masa = n * .72 + gr * .55; vec2 h = normalize(uSol.xz + 1e-3) * .13; float n2 = nubes((q + h) * 1.9 + w, 4) * .72 + gr * .55; float k = smoothstep(.62, .82, masa) * smoothstep(.004, .1, d.y) * (1. - .35 * smoothstep(.4, .9, d.y)); float lz = clamp(.5 + (masa - n2) * 4.2, 0., 1.); vec3 sombraN = mix(uCenit, uHoriz, .55) * .82 + uNube * .06, sol = uNube * (.62 + .3 * uSolCol / max(max(uSolCol.r, uSolCol.g), .3)); vec3 luz = mix(sombraN, sol, lz * .85 + .1); luz *= mix(1., .55, uEstrellas); c = mix(c, luz, k * mix(.9, .55, uEstrellas)); c = mix(c, mix(uHoriz, uNube, .35), smoothstep(.5, .75, nubes(q * vec2(.5, 2.4) + 40., 4)) * .22 * smoothstep(.02, .2, d.y));
        vec2 g = d.xz / (d.y + .3) * 160.; float e = h21(floor(g)); vec2 f = fract(g) - .5; c += uEstrellas * step(.9965, e) * smoothstep(.22, .0, length(f)) * (1. - k) * smoothstep(.12, .5, d.y) * .8; }
      gl_FragColor = vec4(c * uExt, 1.); }` });
  const o = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 3), m); o.frustumCulled = false; o.renderOrder = -10; return o;
}
