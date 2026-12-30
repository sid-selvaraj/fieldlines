import * as THREE from 'three';
import { gauss } from './Physics.js';

export const RING_R = 34;

const VERT = /* glsl */ `
  attribute vec3 aJit;     // x along beam, y radial, z vertical offsets within the bunch
  attribute float aA0;     // bunch angle around the ring
  attribute float aSeed;
  uniform float uPhase;
  uniform float uDir;
  uniform float uTime;
  uniform float uJitter;
  uniform float uPx;
  uniform float uR;
  uniform vec3 uColor;
  uniform float uAlpha;
  varying vec3 vCol;
  void main() {
    float a = aA0 + uDir * uPhase;
    vec3 base = vec3(uR * (1.0 - cos(a)), 0.0, uR * sin(a));  // ring passes through the origin along z
    vec3 t = vec3(sin(a), 0.0, cos(a));
    vec3 n = vec3(cos(a), 0.0, -sin(a));
    float w = uJitter * (0.4 + 0.6 * fract(aSeed * 7.13));
    vec2 wob = vec2(sin(uTime * 13.0 + aSeed * 40.0), cos(uTime * 11.0 + aSeed * 23.0)) * w;
    vec3 p = base + t * aJit.x + n * (aJit.y + wob.x) + vec3(0.0, aJit.z + wob.y, 0.0);
    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uPx * (0.6 + 0.9 * fract(aSeed * 3.7)) * (34.0 / -mv.z);
    vCol = uColor * uAlpha * (0.6 + 0.8 * fract(aSeed * 5.3));
  }
`;
const FRAG = /* glsl */ `
  varying vec3 vCol;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    gl_FragColor = vec4(vCol * exp(-d * d * 4.0), 1.0);
  }
`;

class BunchTrain {
  constructor(parent, { count, perBunch, spacing, angles, sigma, color, dir, px }) {
    const n = count * perBunch;
    const jit = new Float32Array(n * 3);
    const a0 = new Float32Array(n);
    const seed = new Float32Array(n);
    const pos = new Float32Array(n * 3); // unused by the shader, required by three.js
    for (let b = 0; b < count; b++) {
      const angle = angles ? angles[b] : (b / count) * Math.PI * 2;
      for (let i = 0; i < perBunch; i++) {
        const k = b * perBunch + i;
        jit[k * 3] = gauss() * sigma[0];
        jit[k * 3 + 1] = gauss() * sigma[1];
        jit[k * 3 + 2] = gauss() * sigma[2];
        a0[k] = angle;
        seed[k] = Math.random();
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.geometry.setAttribute('aJit', new THREE.BufferAttribute(jit, 3));
    this.geometry.setAttribute('aA0', new THREE.BufferAttribute(a0, 1));
    this.geometry.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1));
    this.baseColor = new THREE.Color(...color);
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: {
        uPhase: { value: 0 },
        uDir: { value: dir },
        uTime: { value: 0 },
        uJitter: { value: 0 },
        uPx: { value: px },
        uR: { value: RING_R },
        uColor: { value: this.baseColor.clone() },
        uAlpha: { value: 1 },
      },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
    this.points.renderOrder = 4;
    parent.add(this.points);
    this.parent = parent;
  }
  dispose() {
    this.parent.remove(this.points);
    this.geometry.dispose();
    this.material.dispose();
  }
}

/** Two counter-rotating proton beams on the LHC ring, plus the pair of bunches that collide on trigger. */
export class Beams {
  constructor(scene, pixelRatio = 1) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    const BEAM_A = [0.35, 0.85, 1.0];
    const BEAM_B = [1.0, 0.4, 0.9];
    const common = { count: 40, perBunch: 70, sigma: [0.55, 0.07, 0.07], px: pixelRatio };
    this.a = new BunchTrain(this.group, { ...common, color: BEAM_A, dir: 1 });
    this.b = new BunchTrain(this.group, { ...common, color: BEAM_B, dir: -1 });
    this.colA = new THREE.Color(...BEAM_A);
    this.colB = new THREE.Color(...BEAM_B);
    this.warn = new THREE.Color(1.0, 0.25, 0.1);

    const hot = { count: 1, perBunch: 260, angles: [0], sigma: [0.5, 0.12, 0.12], px: pixelRatio };
    this.hotA = new BunchTrain(this.group, { ...hot, color: [1.4, 1.9, 2.2], dir: 1 });
    this.hotB = new BunchTrain(this.group, { ...hot, color: [2.2, 1.2, 2.0], dir: -1 });
    this.hotA.points.visible = this.hotB.points.visible = false;

    const N = 360;
    const ringPts = [];
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      ringPts.push(RING_R * (1 - Math.cos(a)), 0, RING_R * Math.sin(a));
    }
    this.ringGeo = new THREE.BufferGeometry();
    this.ringGeo.setAttribute('position', new THREE.Float32BufferAttribute(ringPts, 3));
    this.ringMat = new THREE.LineBasicMaterial({
      color: new THREE.Color(0.06, 0.12, 0.3),
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
    });
    this.ring = new THREE.LineLoop(this.ringGeo, this.ringMat);
    this.group.add(this.ring);

    this.phase = 0;
    this.time = 0;
    this.alpha = 1;
    this.conv = null;
  }

  setPixelRatio(pr) {
    for (const t of [this.a, this.b, this.hotA, this.hotB]) t.material.uniforms.uPx.value = pr;
  }

  /** Starts the final approach of the hot bunches. `onImpact` fires when they meet at the origin. */
  converge(duration, onImpact) {
    this.conv = { t: 0, duration, onImpact };
    this.hotA.points.visible = this.hotB.points.visible = true;
  }

  /** Beams dumped: the bunches fade out. */
  dump() {
    this.dumping = true;
  }

  reset() {
    this.conv = null;
    this.dumping = false;
    this.alpha = 1;
    this.hotA.points.visible = this.hotB.points.visible = false;
  }

  update(dt, { energyNorm, instability, idle }) {
    this.time += dt;
    const speed = 0.25 + 3.2 * energyNorm * energyNorm + (idle ? 0 : 0.5);
    this.phase += dt * speed;

    const targetAlpha = this.dumping ? 0 : this.conv ? 0.35 : 1;
    this.alpha += (targetAlpha - this.alpha) * Math.min(1, dt * 3);

    const jitter = 0.03 + instability * instability * 1.6;
    for (const [t, base] of [[this.a, this.colA], [this.b, this.colB]]) {
      const u = t.material.uniforms;
      u.uPhase.value = this.phase;
      u.uTime.value = this.time;
      u.uJitter.value = jitter;
      u.uAlpha.value = this.alpha * (0.8 + 1.2 * energyNorm);
      u.uColor.value.copy(base).lerp(this.warn, Math.min(1, instability * 1.2));
    }
    this.ringMat.color.setRGB(0.05 + 0.1 * energyNorm, 0.1 + 0.1 * energyNorm, 0.28 + 0.25 * energyNorm);

    if (this.conv) {
      const c = this.conv;
      c.t += dt;
      const k = Math.min(1, c.t / c.duration);
      const ang = 1.1 * (1 - k * k * k);
      for (const t of [this.hotA, this.hotB]) {
        const u = t.material.uniforms;
        u.uPhase.value = ang;
        u.uTime.value = this.time;
        u.uJitter.value = 0.02;
      }
      if (k >= 1) {
        const cb = c.onImpact;
        this.conv = null;
        this.hotA.points.visible = this.hotB.points.visible = false;
        cb?.();
      }
    }
  }

  dispose() {
    for (const t of [this.a, this.b, this.hotA, this.hotB]) t.dispose();
    this.group.remove(this.ring);
    this.ringGeo.dispose();
    this.ringMat.dispose();
    this.scene.remove(this.group);
  }
}
