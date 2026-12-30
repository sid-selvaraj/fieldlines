import * as THREE from 'three';
import { DET, dirFromEtaPhi, gauss, helixPoints, lengthToBounds, pathLength, straightPoints } from './Physics.js';

// Linear-light colours. Additive blending stacks them to white where tracks overlap.
export const COLORS = {
  muon: [0.1, 0.95, 1.0],
  quark: [1.0, 0.12, 0.8],
  gluon: [0.6, 0.3, 1.0],
  hadron: [0.2, 0.5, 1.0],
  photon: [0.75, 0.85, 1.0],
  gold: [1.0, 0.78, 0.22],
  dark: [0.85, 0.6, 1.0],
};

const lerp = THREE.MathUtils.lerp;
const rand = (a, b) => lerp(a, b, Math.random());
const sign = () => (Math.random() < 0.5 ? -1 : 1);
const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

function emit(sys, pts, color, t0, o = {}) {
  const { delay = 0, speed = 11, dash = 0, copies = 1, spread = 0.03, deposit = null } = o;
  const len = pathLength(pts);
  const dur = THREE.MathUtils.clamp(len / speed, 0.45, 1.9);
  const start = t0 + delay;
  for (let c = 0; c < copies; c++) {
    let p = pts;
    if (c > 0) {
      const off = new THREE.Vector3(gauss(), gauss(), gauss()).multiplyScalar(spread);
      p = pts.map((v) => v.clone().add(off));
    }
    sys.addPolyline(p, color, start, dur, dash);
  }
  if (deposit) sys.addDeposit(pts[pts.length - 1], deposit.color ?? color, start + dur, deposit.size);
}

function muon(sys, dir, t0, color = COLORS.muon, o = {}) {
  const pts = helixPoints(dir, rand(9, 45), sign(), { rStop: DET.rMuon + 1.8, zStop: DET.zHalf + 3 });
  emit(sys, pts, color, t0, { delay: rand(0.02, 0.1), speed: 14, deposit: { size: 0.55 }, ...o });
}

function photon(sys, dir, t0, color = COLORS.photon, o = {}) {
  const L = lengthToBounds(dir, rand(DET.rEcal * 0.9, DET.rHcal), DET.zHalf);
  emit(sys, straightPoints(dir, L), color, t0, { delay: rand(0.02, 0.2), dash: 1, deposit: { size: 0.6 }, ...o });
}

function softTracks(sys, n, t0) {
  for (let i = 0; i < n; i++) {
    const dir = dirFromEtaPhi(rand(-2.2, 2.2), rand(0, Math.PI * 2));
    const pts = helixPoints(dir, rand(0.3, 1.4), sign(), {
      rStop: rand(2.4, 3.8),
      zStop: DET.zHalf,
      maxTurn: Math.PI * 1.7,
    });
    emit(sys, pts, mix(COLORS.hadron, COLORS.gluon, Math.random()), t0, { delay: rand(0, 0.25), speed: 8 });
  }
}

/** A tight cone of tracks around `axis`, the signature of a quark or gluon hadronising. */
function jet(sys, t0, axis, { n, color, spread = 0.1, pTmin = 1.5, pTmax = 7, delay = 0.05, size = 0.5 }) {
  axis = axis.clone().normalize();
  const ref = Math.abs(axis.z) < 0.9 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(1, 0, 0);
  const u = new THREE.Vector3().crossVectors(axis, ref).normalize();
  const v = new THREE.Vector3().crossVectors(axis, u);
  for (let i = 0; i < n; i++) {
    const a = Math.abs(gauss()) * spread;
    const b = Math.random() * Math.PI * 2;
    const d = axis
      .clone()
      .addScaledVector(u, Math.sin(a) * Math.cos(b))
      .addScaledVector(v, Math.sin(a) * Math.sin(b))
      .normalize();
    const rStop = rand(DET.rEcal, DET.rHcal + 0.4);
    const dl = delay + rand(0, 0.12);
    if (Math.random() < 0.35) {
      emit(sys, straightPoints(d, lengthToBounds(d, rStop, DET.zHalf)), mix(color, [1, 1, 1], 0.45), t0, {
        delay: dl, dash: 1, deposit: { size },
      });
    } else {
      const pT = lerp(pTmin, pTmax, Math.random() ** 1.5);
      emit(sys, helixPoints(d, pT, sign(), { rStop, zStop: DET.zHalf }), color, t0, {
        delay: dl, speed: 12, deposit: { size },
      });
    }
  }
}

function backToBack(phi, etaA, etaB) {
  return [dirFromEtaPhi(etaA, phi), dirFromEtaPhi(etaB, phi + Math.PI + rand(-0.12, 0.12))];
}

/**
 * Fills the TrackSystem with one collision event.
 *   tier 1: Standard Model: dijets from quarks and gluons, a Z-like muon pair, soft background
 *   tier 2: adds a golden Higgs candidate, H -> ZZ* -> 4 mu plus H -> b bbar and gamma gamma
 *   tier 3: monojet recoiling against an invisible, dashed missing-energy track
 */
export function buildEvent(sys, tier, t0) {
  const phi = rand(0, Math.PI * 2);
  softTracks(sys, tier === 3 ? 60 : 110, t0);
  for (let i = 0; i < 36; i++) photon(sys, dirFromEtaPhi(rand(-2.4, 2.4), rand(0, 7)), t0);

  if (tier === 3) {
    const [a] = backToBack(phi, rand(-1, 1), 0);
    jet(sys, t0, a, { n: 46, color: COLORS.quark, spread: 0.07, pTmin: 3, pTmax: 12, size: 0.8 });
    const inv = dirFromEtaPhi(rand(-0.6, 0.6), phi + Math.PI);
    emit(sys, straightPoints(inv, 17), COLORS.dark, t0, { delay: 0.1, speed: 12, dash: 1, copies: 4, spread: 0.05 });
    muon(sys, dirFromEtaPhi(rand(-1.2, 1.2), phi + Math.PI * 0.5), t0);
    return;
  }

  const [a, b] = backToBack(phi, rand(-1.4, 1.4), rand(-1.4, 1.4));
  jet(sys, t0, a, { n: 26, color: COLORS.quark, spread: 0.1, size: 0.55 });
  jet(sys, t0, b, { n: 22, color: COLORS.gluon, spread: 0.14, size: 0.5 });
  if (Math.random() < 0.6) {
    jet(sys, t0, dirFromEtaPhi(rand(-2, 2), phi + rand(1.6, 2.6)), { n: 14, color: COLORS.quark, spread: 0.1, delay: 0.2 });
  }

  if (tier === 1) {
    const mphi = rand(0, Math.PI * 2);
    muon(sys, dirFromEtaPhi(rand(-1.6, 1.6), mphi), t0);
    muon(sys, dirFromEtaPhi(rand(-1.6, 1.6), mphi + Math.PI + rand(-0.8, 0.8)), t0);
    return;
  }

  // tier 2: the Higgs candidate, drawn heavier (extra copies) and in gold
  const G = COLORS.gold;
  for (let i = 0; i < 4; i++) {
    muon(sys, dirFromEtaPhi(rand(-1.5, 1.5), (i * Math.PI) / 2 + rand(-0.5, 0.5)), t0, G, { copies: 3, speed: 12, delay: 0.25 + i * 0.04 });
  }
  const [h1, h2] = backToBack(rand(0, Math.PI * 2), rand(-0.8, 0.8), rand(-0.8, 0.8));
  jet(sys, t0, h1, { n: 28, color: G, spread: 0.07, pTmin: 2, pTmax: 9, delay: 0.3, size: 0.75 });
  jet(sys, t0, h2, { n: 28, color: G, spread: 0.07, pTmin: 2, pTmax: 9, delay: 0.3, size: 0.75 });
  for (let i = 0; i < 2; i++) {
    const d = dirFromEtaPhi(rand(-1, 1), rand(0, Math.PI * 2));
    emit(sys, straightPoints(d, lengthToBounds(d, DET.rHcal, DET.zHalf)), G, t0, {
      delay: 0.3, dash: 0, copies: 3, deposit: { size: 1.1 },
    });
  }
  // golden shell of energy deposits expanding through the calorimeters
  for (let i = 0; i < 520; i++) {
    const d = new THREE.Vector3(gauss(), gauss(), gauss()).normalize();
    const r = rand(1.2, DET.rHcal - 0.4);
    sys.addDeposit(d.multiplyScalar(r), mix(G, [1, 1, 1], Math.random() * 0.4), t0 + 0.45 + r * 0.16, rand(0.18, 0.5));
  }
}
