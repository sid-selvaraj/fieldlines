import * as THREE from 'three';

const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const clamp01 = (v) => Math.min(1, Math.max(0, v));

/**
 * Scripted camera moves around the origin, layered over OrbitControls.
 * idle      -> player controls the camera, with a slow auto-orbit
 * approach  -> dolly in while the bunches converge
 * closeup   -> snapped to the epicentre, drifting slowly
 * orbitOut  -> long ease back out to a wide shot, then control returns
 */
export class CameraDirector {
  constructor(camera, controls) {
    this.camera = camera;
    this.controls = controls;
    this.sph = new THREE.Spherical();
    this.phase = 'idle';
    this.t = 0;
    this.from = new THREE.Spherical();
    this.to = new THREE.Spherical();
    this.fovBase = camera.fov;
  }

  _read(out) {
    out.setFromVector3(this.camera.position.clone().sub(this.controls.target));
    return out;
  }

  _apply(s) {
    this.camera.position.setFromSpherical(s).add(this.controls.target);
    this.camera.lookAt(this.controls.target);
  }

  _go(phase) {
    this.phase = phase;
    this.t = 0;
    this.controls.enabled = false;
    this.controls.autoRotate = false;
  }

  approach() {
    this._read(this.from);
    this.to.set(Math.min(this.from.radius, 20), 1.25, this.from.theta + 0.4);
    this._go('approach');
  }

  closeUp() {
    this._read(this.from);
    this.sph.set(7.5, 1.3, this.from.theta + 0.5);
    this._apply(this.sph);
    this._go('closeup');
    this.camera.fov = this.fovBase * 0.8;
    this.camera.updateProjectionMatrix();
  }

  orbitOut() {
    this._read(this.from);
    this.to.set(62, 1.12, this.from.theta + 1.1);
    this._go('orbitOut');
  }

  /** Returns instantly to the idle state (used on reset). */
  release() {
    this.phase = 'idle';
    this.camera.fov = this.fovBase;
    this.camera.updateProjectionMatrix();
    this.controls.enabled = true;
    this.controls.autoRotate = true;
  }

  get busy() {
    return this.phase !== 'idle';
  }

  update(dt) {
    if (this.phase === 'idle') return;
    this.t += dt;
    if (this.phase === 'approach') {
      const k = ease(clamp01(this.t / 0.9));
      this.sph.set(
        THREE.MathUtils.lerp(this.from.radius, this.to.radius, k),
        THREE.MathUtils.lerp(this.from.phi, this.to.phi, k),
        THREE.MathUtils.lerp(this.from.theta, this.to.theta, k),
      );
      this._apply(this.sph);
    } else if (this.phase === 'closeup') {
      this._read(this.sph);
      this.sph.radius = Math.max(5.6, this.sph.radius - dt * 0.55);
      this.sph.theta += dt * 0.16;
      this._apply(this.sph);
    } else if (this.phase === 'orbitOut') {
      const k = ease(clamp01(this.t / 6.5));
      this.sph.set(
        THREE.MathUtils.lerp(this.from.radius, this.to.radius, k),
        THREE.MathUtils.lerp(this.from.phi, this.to.phi, k),
        THREE.MathUtils.lerp(this.from.theta, this.to.theta, k),
      );
      this.camera.fov = THREE.MathUtils.lerp(this.fovBase * 0.8, this.fovBase, k);
      this.camera.updateProjectionMatrix();
      this._apply(this.sph);
      if (k >= 1) {
        this.controls.enabled = true;
        this.phase = 'idle';
        this.controls.autoRotate = true;
      }
    }
  }
}
