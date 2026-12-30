import * as THREE from 'three';

/** Detector geometry shared by the wireframe builder and the track generators (scene units). */
export const DET = {
  rPixel: 1.1,
  rTracker: 2.2,
  rEcal: 3.4,
  rHcal: 5.0,
  rMuon: 7.5,
  zHalf: 10.5,
};

const ZERO = new THREE.Vector3();

/**
 * Radius of curvature for a charged particle of transverse momentum pT (GeV).
 * Real physics: R = pT / (0.3 B). Here B is folded into an artistic scale factor.
 */
export const curvatureRadius = (pT) => 1.9 * pT;

/** Unit direction from pseudorapidity and azimuth, with the beam axis along z. */
export function dirFromEtaPhi(eta, phi, out = new THREE.Vector3()) {
  const theta = 2 * Math.atan(Math.exp(-eta));
  const s = Math.sin(theta);
  return out.set(s * Math.cos(phi), s * Math.sin(phi), Math.cos(theta));
}

/** Box-Muller normal sample. */
export function gauss() {
  const u = 1 - Math.random();
  const v = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * v);
}

/**
 * Helix for a charge q (+1 or -1) in a solenoidal field along z.
 * Transverse motion is a circle of radius R; longitudinal motion is uniform.
 *   x(s) = x0 + qR (sin(phi0 + q s sinT / R) - sin phi0)
 *   y(s) = y0 - qR (cos(phi0 + q s sinT / R) - cos phi0)
 *   z(s) = z0 + s cosT
 * where s is arc length and T the polar angle. Stops at a radius, a z limit,
 * or after sweeping `maxTurn` radians in the transverse plane.
 */
export function helixPoints(dir, pT, q, { rStop, zStop, maxTurn = Infinity, origin = ZERO }) {
  const sinT = Math.hypot(dir.x, dir.y);
  const cosT = dir.z;
  const R = curvatureRadius(pT);
  const phi0 = Math.atan2(dir.y, dir.x);
  const ds = Math.min(0.3, (0.07 * R) / Math.max(sinT, 0.05));
  const pts = [];
  for (let i = 0; i <= 500; i++) {
    const s = i * ds;
    const a = phi0 + (q * s * sinT) / R;
    const x = origin.x + q * R * (Math.sin(a) - Math.sin(phi0));
    const y = origin.y - q * R * (Math.cos(a) - Math.cos(phi0));
    const z = origin.z + s * cosT;
    pts.push(new THREE.Vector3(x, y, z));
    if (Math.hypot(x, y) >= rStop || Math.abs(z) >= zStop || Math.abs(a - phi0) >= maxTurn) break;
  }
  return pts;
}

/** Length of a ray from the origin until it leaves a cylinder of radius rStop and half-length zStop. */
export function lengthToBounds(dir, rStop, zStop) {
  const sinT = Math.hypot(dir.x, dir.y);
  const lr = sinT > 1e-4 ? rStop / sinT : Infinity;
  const lz = Math.abs(dir.z) > 1e-4 ? zStop / Math.abs(dir.z) : Infinity;
  return Math.min(lr, lz);
}

export function straightPoints(dir, length, origin = ZERO) {
  const n = Math.max(8, Math.ceil(length / 0.45));
  const pts = [];
  for (let i = 0; i <= n; i++) {
    pts.push(origin.clone().addScaledVector(dir, (length * i) / n));
  }
  return pts;
}

export function pathLength(pts) {
  let len = 0;
  for (let i = 1; i < pts.length; i++) len += pts[i].distanceTo(pts[i - 1]);
  return len;
}
