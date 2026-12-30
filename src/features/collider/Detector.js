import * as THREE from 'three';
import { DET } from './Physics.js';

const VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aPhase;
  uniform float uTime;
  uniform float uFlash;
  uniform float uEnergy;
  varying vec3 vCol;
  void main() {
    float pulse = 0.65 + 0.35 * sin(uTime * 0.9 + aPhase);
    vCol = aColor * pulse * (1.0 + uFlash * 2.0 + uEnergy * 0.7);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;
const FRAG = /* glsl */ `
  varying vec3 vCol;
  void main() { gl_FragColor = vec4(vCol, 1.0); }
`;

const LAYERS = [
  { r: DET.rPixel, half: 4.2, sides: 24, rings: 8, c: [0.2, 0.55, 1.0] },
  { r: DET.rTracker, half: 5.4, sides: 32, rings: 10, c: [0.25, 0.5, 1.0] },
  { r: DET.rEcal, half: 6.4, sides: 48, rings: 12, c: [0.45, 0.35, 1.0] },
  { r: DET.rHcal, half: 7.6, sides: 48, rings: 10, c: [0.6, 0.3, 0.95] },
  { r: DET.rMuon, half: DET.zHalf, sides: 64, rings: 14, c: [0.8, 0.3, 0.9] },
];
const DIM = 0.3;

class Lines {
  constructor() {
    this.pos = [];
    this.col = [];
    this.phase = [];
  }
  seg(a, b, c, k = 1) {
    this.pos.push(a[0], a[1], a[2], b[0], b[1], b[2]);
    const col = [c[0] * DIM * k, c[1] * DIM * k, c[2] * DIM * k];
    this.col.push(...col, ...col);
    const ph = (a[2] * 0.5 + Math.atan2(a[1], a[0])) * 1.3;
    this.phase.push(ph, ph);
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('aColor', new THREE.Float32BufferAttribute(this.col, 3));
    g.setAttribute('aPhase', new THREE.Float32BufferAttribute(this.phase, 1));
    return g;
  }
}

const cyl = (r, a, z) => [r * Math.cos(a), r * Math.sin(a), z];

/** Honeycomb drawn on a cylinder: a flat hex lattice in (arc, z) wrapped around radius r. */
function hexSurface(L, r, half, nCols, c, k) {
  const s = (2 * Math.PI * r) / (1.5 * nCols);
  const hh = Math.sqrt(3) * s;
  const rows = Math.floor((2 * half) / hh);
  const map = (u, v) => cyl(r, u / r, v);
  for (let col = 0; col < nCols; col++) {
    const cu = col * 1.5 * s;
    for (let row = 0; row < rows; row++) {
      const cv = -half + (row + 0.5 + (col % 2) * 0.5) * hh - hh * 0.25;
      if (Math.abs(cv) + hh * 0.5 > half) continue;
      const v = [];
      for (let i = 0; i < 6; i++) {
        const a = (Math.PI / 3) * i;
        v.push(map(cu + s * Math.cos(a), cv + s * Math.sin(a)));
      }
      for (let i = 0; i < 3; i++) L.seg(v[i], v[i + 1], c, k);
    }
  }
}

/** The glowing wireframe detector: concentric barrel cages, end caps, hex grids and a beam pipe. */
export class Detector {
  constructor(scene) {
    this.scene = scene;
    const L = new Lines();

    LAYERS.forEach((layer, li) => {
      const { r, half, sides, rings, c } = layer;
      for (let k = 0; k <= rings; k++) {
        const z = -half + (2 * half * k) / rings;
        for (let i = 0; i < sides; i++) {
          L.seg(cyl(r, (i / sides) * Math.PI * 2, z), cyl(r, ((i + 1) / sides) * Math.PI * 2, z), c);
        }
      }
      for (let i = 0; i < sides; i++) {
        const a = (i / sides) * Math.PI * 2;
        L.seg(cyl(r, a, -half), cyl(r, a, half), c, 0.8);
      }
      if (li > 0) {
        // end-cap spokes bridge each layer to the one inside it
        const prev = LAYERS[li - 1];
        for (const sgn of [-1, 1]) {
          for (let i = 0; i < sides; i += 2) {
            const a = (i / sides) * Math.PI * 2;
            L.seg(cyl(prev.r, a, sgn * prev.half), cyl(r, a, sgn * half), c, 0.9);
          }
        }
      }
    });
    hexSurface(L, DET.rEcal + 0.04, 6.2, 30, [0.35, 0.5, 1.0], 1.0);
    hexSurface(L, DET.rMuon + 0.05, DET.zHalf - 0.3, 42, [0.9, 0.35, 0.95], 0.9);
    hexSurface(L, DET.rMuon + 1.0, DET.zHalf + 1.0, 54, [0.3, 0.45, 0.9], 0.55);

    // beam pipe
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      L.seg(cyl(0.3, a, -16), cyl(0.3, a, 16), [0.6, 0.8, 1.0], 1.2);
    }

    this.geometry = L.build();
    this.material = new THREE.ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      uniforms: { uTime: { value: 0 }, uFlash: { value: 0 }, uEnergy: { value: 0 } },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.mesh = new THREE.LineSegments(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = 1;
    scene.add(this.mesh);
    this.flash = 0;
  }

  /** Brief brightening of the whole cage when beams collide. */
  pulse(amount = 1) {
    this.flash = amount;
  }

  update(dt, time, energyNorm) {
    this.flash = Math.max(0, this.flash - dt * 0.9);
    const u = this.material.uniforms;
    u.uTime.value = time;
    u.uFlash.value = this.flash;
    u.uEnergy.value = energyNorm;
  }

  dispose() {
    this.scene.remove(this.mesh);
    this.geometry.dispose();
    this.material.dispose();
  }
}
