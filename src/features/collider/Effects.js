import * as THREE from 'three';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

/** Expanding shockwave rings released at the impact point. */
export class Shockwaves {
  constructor(scene) {
    this.scene = scene;
    this.geometry = new THREE.RingGeometry(0.94, 1, 128);
    this.items = [];
  }

  fire(color, maxScale = 12, duration = 1.6, tilt = 0) {
    const material = new THREE.MeshBasicMaterial({
      color: new THREE.Color(...color).multiplyScalar(2.2),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
      side: THREE.DoubleSide,
    });
    const mesh = new THREE.Mesh(this.geometry, material);
    mesh.rotation.x = tilt;
    mesh.renderOrder = 5;
    this.scene.add(mesh);
    this.items.push({ mesh, material, t: 0, maxScale, duration });
  }

  update(dt) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.t += dt;
      const k = Math.min(1, it.t / it.duration);
      const s = 0.2 + it.maxScale * (1 - Math.pow(1 - k, 3));
      it.mesh.scale.setScalar(s);
      it.material.opacity = Math.pow(1 - k, 2);
      if (k >= 1) this._remove(i);
    }
  }

  _remove(i) {
    const it = this.items[i];
    this.scene.remove(it.mesh);
    it.material.dispose();
    this.items.splice(i, 1);
  }

  dispose() {
    for (let i = this.items.length - 1; i >= 0; i--) this._remove(i);
    this.geometry.dispose();
  }
}

/**
 * Full-screen "gravitational wave" for the dark-matter tier: two expanding bands that
 * refract the image and flip it to negative colour as they pass.
 */
export function createDarkMatterPass() {
  const pass = new ShaderPass({
    uniforms: {
      tDiffuse: { value: null },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uAmount: { value: 0 },
      uWave0: { value: -1 },
      uWave1: { value: -1 },
    },
    vertexShader: /* glsl */ `
      varying vec2 vUv;
      void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D tDiffuse;
      uniform float uTime, uAspect, uAmount, uWave0, uWave1;
      varying vec2 vUv;
      float band(float r, float w) {
        float d = abs(r - w);
        return smoothstep(0.11, 0.0, d);
      }
      void main() {
        vec2 d = vUv - 0.5;
        d.x *= uAspect;
        float r = length(d);
        float b0 = band(r, uWave0) * step(0.0, uWave0);
        float b1 = band(r, uWave1) * step(0.0, uWave1);
        float b = clamp(b0 + b1, 0.0, 1.0) * uAmount;
        vec2 dir = d / max(r, 1e-4);
        vec2 off = dir * b * 0.045 * sin(r * 60.0 - uTime * 8.0);
        off.x /= uAspect;
        vec3 col;
        col.r = texture2D(tDiffuse, vUv + off * 1.25).r;
        col.g = texture2D(tDiffuse, vUv + off).g;
        col.b = texture2D(tDiffuse, vUv + off * 0.75).b;
        vec3 neg = vec3(1.0) - clamp(col, 0.0, 1.0);
        neg *= vec3(0.55, 0.75, 1.0); // cold negative
        col = mix(col, neg, b * 0.92);
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  pass.enabled = false;
  return pass;
}
