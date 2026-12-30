const E_INJECT = 0.45;
export const E_MAX = 14.0;
const TOLERANCE = 6; // half-width of the stable field window, in gauge units

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));

/**
 * The experiment rules, free of any rendering. The operator ramps the beam while tracking a moving
 * field requirement with W/S, then triggers the collision when the beam energy hits the resonance.
 */
export class GameLogic {
  constructor() {
    this.reset();
  }

  reset() {
    this.state = 'idle'; // idle | ramp | collision | aborted
    this.energy = E_INJECT;
    this.target = 8.5 + Math.random() * 4;
    this.time = 0;
    this.stability = 100;
    this.field = this.required(0);
    this.accSum = 0;
    this.accTime = 0;
    this.abortReason = '';
    this.result = null;
  }

  get energyNorm() {
    return clamp(this.energy / E_MAX, 0, 1);
  }
  get instability() {
    return 1 - this.stability / 100;
  }
  get tolerance() {
    return TOLERANCE;
  }
  get accuracy() {
    return this.accTime > 0 ? this.accSum / this.accTime : 1;
  }
  get proximity() {
    return clamp(1 - Math.abs(this.energy - this.target) / 2.5, 0, 1);
  }

  /** The field the magnets need at the current energy, in gauge units (0..100). */
  required(t = this.time) {
    const frac = (this.energy - E_INJECT) / (E_MAX - E_INJECT);
    return 20 + 55 * clamp(frac, 0, 1) + 5 * Math.sin(1.7 * t) + 2.5 * Math.sin(4.1 * t + 1);
  }

  start() {
    if (this.state !== 'idle') return;
    this.state = 'ramp';
    this.time = 0;
  }

  /** @param axis -1, 0 or 1: the operator's W/S input */
  update(dt, axis) {
    if (this.state !== 'ramp') return;
    this.time += dt;

    const dist = Math.abs(this.target - this.energy);
    const rate = 0.55 + 1.15 * Math.min(1, dist / 2); // slows into the resonance window
    this.energy += rate * dt;

    this.field = clamp(this.field + axis * 42 * dt, 0, 100);
    const err = Math.abs(this.field - this.required());
    const acc = clamp(1 - err / 25, 0, 1);
    this.accSum += acc * dt;
    this.accTime += dt;

    if (err <= TOLERANCE) this.stability += 9 * dt;
    else this.stability -= (err - TOLERANCE) * 1.15 * dt;
    this.stability = clamp(this.stability, 0, 100);

    if (this.stability <= 0) {
      this.state = 'aborted';
      this.abortReason = 'Beam lost: magnetic confinement failed.';
    } else if (this.energy > this.target + 1.2) {
      this.state = 'aborted';
      this.abortReason = 'Resonance window missed. Beam dumped.';
    }
  }

  /** Fires the collision and grades it. Returns null if the beam is not running. */
  trigger() {
    if (this.state !== 'ramp') return null;
    const err = Math.abs(this.energy - this.target);
    const timing = Math.pow(clamp(1 - err / 1.5, 0, 1), 1.5);
    const stab = this.stability / 100;
    const acc = this.accuracy;
    const quality = 0.5 * timing + 0.2 * stab + 0.3 * acc;

    let tier = 1;
    if (err <= 0.22 && this.stability >= 55 && acc >= 0.6) tier = 2;
    if (err <= 0.07 && this.stability >= 85 && acc >= 0.82) tier = 3;

    this.state = 'collision';
    this.result = {
      tier,
      energy: this.energy,
      target: this.target,
      error: err,
      stability: this.stability,
      accuracy: acc,
      score: Math.round(quality * 1000),
    };
    return this.result;
  }
}
