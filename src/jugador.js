// El huésped: camina, mira y choca. Teclado y ratón (con el puntero capturado o arrastrando) y pantalla táctil.
import * as THREE from 'three';
export class Jugador {
  constructor(cam, W, lienzo) {
    Object.assign(this, { cam, W, lienzo, x: 0, z: 0, yaw: 0, pitch: 0, activo: false, arrastra: false, vx: 0, vz: 0, paso_: 0, bob: 0, sens: 1, joy: null, ojo: 1.64, alPaso: () => {}, alUsar: () => {} }); this.T = new Set(); this.dir = new THREE.Vector3();
    const teclas = { KeyW: 'f', ArrowUp: 'f', KeyS: 'b', ArrowDown: 'b', KeyA: 'l', KeyD: 'r', ArrowLeft: 'gl', ArrowRight: 'gr', ShiftLeft: 'run', ShiftRight: 'run' };
    addEventListener('keydown', e => { if (!this.activo || e.ctrlKey || e.metaKey || /input|textarea|select/i.test(e.target.tagName)) return; const t = teclas[e.code]; if (t) { this.T.add(t); e.preventDefault(); } else if ((e.code === 'KeyE' || e.code === 'Enter') && !e.repeat && e.target.tagName !== 'BUTTON') { e.preventDefault(); this.alUsar(); } });
    addEventListener('keyup', e => { const t = teclas[e.code]; if (t) this.T.delete(t); }); addEventListener('blur', () => this.T.clear());
    const mira = (dx, dy, k) => { this.yaw -= dx * k * this.sens; this.pitch = Math.max(-1.45, Math.min(1.45, this.pitch - dy * k * this.sens)); };
    addEventListener('mousemove', e => { if (this.activo && this.preso) mira(Math.max(-120, Math.min(120, e.movementX)), Math.max(-120, Math.min(120, e.movementY)), .0021); });
    document.addEventListener('pointerlockchange', () => { this.preso = document.pointerLockElement === lienzo; document.body.classList.toggle('preso', this.preso); if (!this.preso) this.T.clear(); });
    const P = new Map(); lienzo.addEventListener('pointerdown', e => {
      if (!this.activo) return; if (e.pointerType === 'mouse') { if (this.preso) { this.alUsar(); return; } if (!this.sinCaptura) { const p = lienzo.requestPointerLock?.(); p?.catch?.(() => { this.sinCaptura = true; }); if (!lienzo.requestPointerLock) this.sinCaptura = true; } }
      lienzo.setPointerCapture?.(e.pointerId); P.set(e.pointerId, { x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: performance.now(), palanca: e.pointerType !== 'mouse' && e.clientX < innerWidth * .42 && ![...P.values()].some(q => q.palanca) }); });
    lienzo.addEventListener('pointermove', e => { const q = P.get(e.pointerId); if (!q || !this.activo || this.preso) return; if (q.palanca) { const dx = (e.clientX - q.x0) / 56, dy = (e.clientY - q.y0) / 56, l = Math.max(1, Math.hypot(dx, dy)); this.joy = { x: dx / l, y: dy / l, x0: q.x0, y0: q.y0 }; } else mira(e.clientX - q.x, e.clientY - q.y, e.pointerType === 'mouse' ? .0034 : .0052); q.x = e.clientX; q.y = e.clientY; });
    const suelta = e => { const q = P.get(e.pointerId); if (!q) return; P.delete(e.pointerId); if (q.palanca) this.joy = null; else if (this.activo && !this.preso && performance.now() - q.t < 260 && Math.hypot(e.clientX - q.x0, e.clientY - q.y0) < 7 && (e.pointerType !== 'mouse' || this.sinCaptura)) this.alUsar([e.clientX, e.clientY]); }; lienzo.addEventListener('pointerup', suelta); lienzo.addEventListener('pointercancel', suelta);
    W.alMover = (f, dr) => { [this.x, this.z] = f(this.x, this.z); this.yaw += dr; this.vx = this.vz = 0; this.pon(); };
  }
  suelta() { this.T.clear(); this.joy = null; if (document.pointerLockElement) document.exitPointerLock(); }
  ponEn(x, z, yaw, pitch = 0) { Object.assign(this, { x, z, yaw, pitch, vx: 0, vz: 0 }); this.pon(); }
  pon() { const c = this.cam; c.position.set(this.x, this.ojo + this.bob, this.z); c.rotation.set(this.pitch, this.yaw, 0); c.updateMatrixWorld(); }
  hacia(px, py) { return px === undefined ? this.dir.set(0, 0, -1).applyQuaternion(this.cam.quaternion) : this.dir.set(px / innerWidth * 2 - 1, 1 - py / innerHeight * 2, .5).unproject(this.cam).sub(this.cam.position).normalize(); }
  paso(dt) {
    const T = this.T, corre = T.has('run') || (this.joy && Math.hypot(this.joy.x, this.joy.y) > .97), v = corre ? 3.9 : 1.95; let f = (T.has('f') ? 1 : 0) - (T.has('b') ? 1 : 0), l = (T.has('r') ? 1 : 0) - (T.has('l') ? 1 : 0); if (this.joy) { f -= this.joy.y; l += this.joy.x; } const n = Math.max(1, Math.hypot(f, l)); f /= n; l /= n; this.yaw += ((T.has('gl') ? 1 : 0) - (T.has('gr') ? 1 : 0)) * dt * 1.9;
    const s = Math.sin(this.yaw), c = Math.cos(this.yaw), tx = (-s * f + c * l) * v, tz = (-c * f - s * l) * v, k = 1 - Math.exp(-dt * 11); this.vx += (tx - this.vx) * k; this.vz += (tz - this.vz) * k; const X = this.x, Z = this.z, N = Math.max(1, Math.ceil(Math.hypot(this.vx, this.vz) * dt / .08));
    for (let i = 0; i < N; i++) [this.x, this.z] = this.W.empuja(this.x + this.vx * dt / N, this.z + this.vz * dt / N, .2); const d = Math.hypot(this.x - X, this.z - Z); if (d > 0 && d < 1) { this.vx = (this.x - X) / dt; this.vz = (this.z - Z) / dt; }
    this.paso_ += d; const a = Math.min(1, d / dt / 1.9) || 0; this.bob += (Math.sin(this.paso_ * 4.4) * .011 * a - this.bob) * Math.min(1, dt * 14); const z = Math.floor(this.paso_ / .72); if (z !== this.z_) { this.z_ = z; if (a > .2) this.alPaso(); } this.pon();
  }
}
