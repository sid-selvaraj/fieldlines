import * as THREE from 'three';

const MAX_LINE_VERTS = 220000;
const MAX_DEPOSITS = 14000;

const LINE_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute float aS;       // 0..1 position along the track
  attribute vec3 aTim;      // x: start time, y: duration, z: dashed flag
  uniform float uTime;
  varying vec3 vCol;
  varying float vS;
  varying float vProg;
  varying float vAge;
  varying float vDash;
  void main() {
    vCol = aColor;
    vS = aS;
    vProg = clamp((uTime - aTim.x) / aTim.y, 0.0, 1.0);
    vAge = uTime - (aTim.x + aTim.y);
    vDash = aTim.z;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const LINE_FRAG = /* glsl */ `
  uniform float uFade;
  varying vec3 vCol;
  varying float vS;
  varying float vProg;
  varying float vAge;
  varying float vDash;
  void main() {
    if (vS > vProg) discard;
    if (vDash > 0.5 && fract(vS * 34.0) > 0.55) discard;
    float behind = max(vProg - vS, 0.0);
    float live = 1.0 - smoothstep(0.0, 0.7, vAge);
    float head = exp(-behind * 16.0) * live;
    float core = 1.0 - 0.35 * vS;
    vec3 col = vCol * (0.55 * core + 2.6 * head) * uFade;
    gl_FragColor = vec4(col, 1.0);
  }
`;

const DEP_VERT = /* glsl */ `
  attribute vec3 aColor;
  attribute vec2 aTim;      // x: appear time, y: size
  uniform float uTime;
  uniform float uPx;
  varying vec3 vCol;
  varying float vFlash;
  void main() {
    float t = uTime - aTim.x;
    vCol = aColor;
    vFlash = exp(-max(t, 0.0) * 2.4);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    float grow = smoothstep(0.0, 0.12, t);
    gl_PointSize = t < 0.0 ? 0.0 : aTim.y * grow * (1.0 + 2.0 * vFlash) * uPx * (26.0 / -mv.z);
  }
`;

const DEP_FRAG = /* glsl */ `
  uniform float uFade;
  varying vec3 vCol;
  varying float vFlash;
  void main() {
    float d = length(gl_PointCoord - 0.5) * 2.0;
    if (d > 1.0) discard;
    float k = exp(-d * d * 4.5);
    gl_FragColor = vec4(vCol * k * (0.7 + 2.2 * vFlash) * uFade, 1.0);
  }
`;

/**
 * Renders every particle track and calorimeter deposit of an event in two draw calls.
 * Tracks are LineSegments revealed in the vertex/fragment shader from a single time uniform,
 * so animating thousands of them costs nothing on the CPU.
 */
export class TrackSystem {
  constructor(scene, pixelRatio = 1) {
    this.scene = scene;
    this.time = 0;
    this.fade = 1;
    this.lineCount = 0;
    this.depCount = 0;

    this.linePos = new Float32Array(MAX_LINE_VERTS * 3);
    this.lineCol = new Float32Array(MAX_LINE_VERTS * 3);
    this.lineS = new Float32Array(MAX_LINE_VERTS);
    this.lineTim = new Float32Array(MAX_LINE_VERTS * 3);

    this.lineGeo = new THREE.BufferGeometry();
    this.lineGeo.setAttribute('position', new THREE.BufferAttribute(this.linePos, 3));
    this.lineGeo.setAttribute('aColor', new THREE.BufferAttribute(this.lineCol, 3));
    this.lineGeo.setAttribute('aS', new THREE.BufferAttribute(this.lineS, 1));
    this.lineGeo.setAttribute('aTim', new THREE.BufferAttribute(this.lineTim, 3));
    this.lineGeo.setDrawRange(0, 0);

    this.lineMat = new THREE.ShaderMaterial({
      vertexShader: LINE_VERT,
      fragmentShader: LINE_FRAG,
      uniforms: { uTime: { value: 0 }, uFade: { value: 1 } },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.lines = new THREE.LineSegments(this.lineGeo, this.lineMat);
    this.lines.frustumCulled = false;
    this.lines.renderOrder = 2;
    scene.add(this.lines);

    this.depPos = new Float32Array(MAX_DEPOSITS * 3);
    this.depCol = new Float32Array(MAX_DEPOSITS * 3);
    this.depTim = new Float32Array(MAX_DEPOSITS * 2);
    this.depGeo = new THREE.BufferGeometry();
    this.depGeo.setAttribute('position', new THREE.BufferAttribute(this.depPos, 3));
    this.depGeo.setAttribute('aColor', new THREE.BufferAttribute(this.depCol, 3));
    this.depGeo.setAttribute('aTim', new THREE.BufferAttribute(this.depTim, 2));
    this.depGeo.setDrawRange(0, 0);
    this.depMat = new THREE.ShaderMaterial({
      vertexShader: DEP_VERT,
      fragmentShader: DEP_FRAG,
      uniforms: { uTime: { value: 0 }, uFade: { value: 1 }, uPx: { value: pixelRatio } },
      blending: THREE.AdditiveBlending,
      transparent: true,
      depthWrite: false,
      depthTest: false,
    });
    this.deposits = new THREE.Points(this.depGeo, this.depMat);
    this.deposits.frustumCulled = false;
    this.deposits.renderOrder = 3;
    scene.add(this.deposits);
  }

  setPixelRatio(pr) {
    this.depMat.uniforms.uPx.value = pr;
  }

  /** Adds one track as a polyline. `start` and `dur` are in track-clock seconds. */
  addPolyline(pts, color, start, dur, dash = 0) {
    const segs = pts.length - 1;
    if (segs < 1 || this.lineCount + segs * 2 > MAX_LINE_VERTS) return;
    let v = this.lineCount;
    for (let i = 0; i < segs; i++) {
      for (let k = 0; k < 2; k++) {
        const p = pts[i + k];
        this.linePos[v * 3] = p.x;
        this.linePos[v * 3 + 1] = p.y;
        this.linePos[v * 3 + 2] = p.z;
        this.lineCol[v * 3] = color[0];
        this.lineCol[v * 3 + 1] = color[1];
        this.lineCol[v * 3 + 2] = color[2];
        this.lineS[v] = (i + k) / segs;
        this.lineTim[v * 3] = start;
        this.lineTim[v * 3 + 1] = dur;
        this.lineTim[v * 3 + 2] = dash;
        v++;
      }
    }
    this.lineCount = v;
  }

  addDeposit(p, color, appear, size) {
    if (this.depCount >= MAX_DEPOSITS) return;
    const i = this.depCount++;
    this.depPos[i * 3] = p.x;
    this.depPos[i * 3 + 1] = p.y;
    this.depPos[i * 3 + 2] = p.z;
    this.depCol[i * 3] = color[0];
    this.depCol[i * 3 + 1] = color[1];
    this.depCol[i * 3 + 2] = color[2];
    this.depTim[i * 2] = appear;
    this.depTim[i * 2 + 1] = size;
  }

  /** Uploads everything added since the last commit. Call once per event. */
  commit() {
    for (const g of [this.lineGeo, this.depGeo]) {
      for (const name of Object.keys(g.attributes)) g.attributes[name].needsUpdate = true;
    }
    this.lineGeo.setDrawRange(0, this.lineCount);
    this.depGeo.setDrawRange(0, this.depCount);
  }

  clear() {
    this.lineCount = 0;
    this.depCount = 0;
    this.lineGeo.setDrawRange(0, 0);
    this.depGeo.setDrawRange(0, 0);
    this.fade = 1;
    this.lineMat.uniforms.uFade.value = 1;
    this.depMat.uniforms.uFade.value = 1;
  }

  setFade(f) {
    this.fade = f;
    this.lineMat.uniforms.uFade.value = f;
    this.depMat.uniforms.uFade.value = f;
  }

  update(dt) {
    this.time += dt;
    this.lineMat.uniforms.uTime.value = this.time;
    this.depMat.uniforms.uTime.value = this.time;
  }

  dispose() {
    this.scene.remove(this.lines, this.deposits);
    this.lineGeo.dispose();
    this.depGeo.dispose();
    this.lineMat.dispose();
    this.depMat.dispose();
  }
}
