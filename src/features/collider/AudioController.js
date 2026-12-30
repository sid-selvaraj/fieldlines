/**
 * Procedural audio for the collider. Nothing is loaded: every sound is synthesised with the Web Audio API.
 * The AudioContext is only created inside unlock(), which must be called from a user gesture.
 */
export class AudioController {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nodes = [];
  }

  get ready() {
    return !!this.ctx;
  }

  async unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return false;
      this.ctx = new AC();
      this._build();
    }
    if (this.ctx.state === 'suspended') await this.ctx.resume();
    return true;
  }

  _impulse(seconds, decay) {
    const ctx = this.ctx;
    const len = Math.floor(ctx.sampleRate * seconds);
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let c = 0; c < 2; c++) {
      const d = buf.getChannelData(c);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  _noiseBuffer(seconds = 2) {
    const ctx = this.ctx;
    const buf = ctx.createBuffer(1, ctx.sampleRate * seconds, ctx.sampleRate);
    const d = buf.getChannelData(0);
    let last = 0;
    for (let i = 0; i < d.length; i++) {
      last = last * 0.96 + (Math.random() * 2 - 1) * 0.2; // brownish noise
      d[i] = last;
    }
    return buf;
  }

  _build() {
    const ctx = this.ctx;
    this.master = ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.8;
    const comp = ctx.createDynamicsCompressor();
    this.master.connect(comp).connect(ctx.destination);

    // shared reverb and a dark echo bus
    this.reverb = ctx.createConvolver();
    this.reverb.buffer = this._impulse(3.2, 2.4);
    const wet = ctx.createGain();
    wet.gain.value = 0.6;
    this.send = ctx.createGain();
    this.send.connect(this.reverb).connect(wet).connect(this.master);

    this.echoIn = ctx.createGain();
    const delay = ctx.createDelay(1);
    delay.delayTime.value = 0.31;
    const fb = ctx.createGain();
    fb.gain.value = 0.42;
    const tone = ctx.createBiquadFilter();
    tone.type = 'lowpass';
    tone.frequency.value = 3200;
    this.echoIn.connect(delay).connect(tone).connect(fb).connect(delay);
    tone.connect(this.send);
    tone.connect(this.master);

    // idle hum: three detuned oscillators through a low-pass, with a tremolo
    this.humLevel = ctx.createGain();
    this.humLevel.gain.value = 0;
    this.trem = ctx.createGain();
    this.trem.gain.value = 0.85;
    this.lfo = ctx.createOscillator();
    this.lfo.frequency.value = 4;
    this.lfoDepth = ctx.createGain();
    this.lfoDepth.gain.value = 0.12;
    this.lfo.connect(this.lfoDepth).connect(this.trem.gain);
    this.humLP = ctx.createBiquadFilter();
    this.humLP.type = 'lowpass';
    this.humLP.frequency.value = 170;
    this.humLP.Q.value = 2;

    this.o1 = ctx.createOscillator();
    this.o1.type = 'sawtooth';
    this.o2 = ctx.createOscillator();
    this.o2.type = 'sine';
    this.o3 = ctx.createOscillator();
    this.o3.type = 'triangle';
    const g1 = ctx.createGain(), g2 = ctx.createGain(), g3 = ctx.createGain();
    g1.gain.value = 0.22;
    g2.gain.value = 0.3;
    g3.gain.value = 0.38;
    this.o1.connect(g1).connect(this.humLP);
    this.o2.connect(g2).connect(this.humLP);
    this.o3.connect(g3).connect(this.humLP);

    const air = ctx.createBufferSource();
    air.buffer = this._noiseBuffer(3);
    air.loop = true;
    const airBP = ctx.createBiquadFilter();
    airBP.type = 'bandpass';
    airBP.frequency.value = 420;
    const airG = ctx.createGain();
    airG.gain.value = 0.1;
    air.connect(airBP).connect(airG).connect(this.humLP);

    this.humLP.connect(this.humLevel).connect(this.trem).connect(this.master);
    this.trem.connect(this.send);
    this.setEnergy(0, 0);

    for (const n of [this.o1, this.o2, this.o3, this.lfo, air]) {
      n.start();
      this.nodes.push(n);
    }
    this.humLevel.gain.setTargetAtTime(0.5, ctx.currentTime, 1.2);
  }

  /** Hum rises in pitch and tremolo rate with beam energy; instability adds roughness. */
  setEnergy(norm, instability = 0) {
    if (!this.ctx) return;
    const t = this.ctx.currentTime;
    const f = 38 * (1 + 3.2 * norm);
    this.o1.frequency.setTargetAtTime(f, t, 0.08);
    this.o2.frequency.setTargetAtTime(f * 2.007, t, 0.08);
    this.o3.frequency.setTargetAtTime(f * 0.5, t, 0.08);
    this.humLP.frequency.setTargetAtTime(170 + 950 * norm, t, 0.1);
    this.lfo.frequency.setTargetAtTime(4 + 14 * norm, t, 0.1);
    this.lfoDepth.gain.setTargetAtTime(0.12 + 0.5 * instability, t, 0.1);
    this.humLevel.gain.setTargetAtTime(0.5 + 0.45 * norm, t, 0.1);
  }

  _duckHum(seconds, to = 0.08) {
    const t = this.ctx.currentTime;
    this.humLevel.gain.cancelScheduledValues(t);
    this.humLevel.gain.setTargetAtTime(to, t, 0.04);
    this.humLevel.gain.setTargetAtTime(0.5, t + seconds, 0.6);
  }

  /** Deep sub-bass drop plus a filtered noise blast, sent through the reverb. */
  boom() {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this._duckHum(1.4);

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(100, t);
    sub.frequency.exponentialRampToValueAtTime(24, t + 1.8);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, t);
    sg.gain.exponentialRampToValueAtTime(1.0, t + 0.012);
    sg.gain.exponentialRampToValueAtTime(0.0005, t + 3.6);
    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < curve.length; i++) curve[i] = Math.tanh(((i / 512) - 1) * 2.4);
    shaper.curve = curve;
    sub.connect(shaper).connect(sg);
    sg.connect(this.master);
    sg.connect(this.send);
    sub.start(t);
    sub.stop(t + 3.8);

    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(2.5);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(3600, t);
    lp.frequency.exponentialRampToValueAtTime(110, t + 2.0);
    const ng = ctx.createGain();
    ng.gain.setValueAtTime(1.6, t);
    ng.gain.exponentialRampToValueAtTime(0.001, t + 2.4);
    noise.connect(lp).connect(ng);
    ng.connect(this.master);
    ng.connect(this.send);
    noise.start(t);
    noise.stop(t + 2.5);
  }

  /** Crystalline chimes that shimmer in as the tracks draw themselves. */
  chimes(tier = 1) {
    if (!this.ctx) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const scales = {
      1: [880, 987.8, 1174.7, 1318.5, 1568], // A major pentatonic
      2: [880, 880 * 2.01, 880 * 2.76, 880 * 4.07, 880 * 5.4, 1318.5], // golden bell partials
      3: [740, 830.6, 932, 1108.7, 1396.9, 1661], // uneasy, unresolved
    };
    const scale = scales[tier] || scales[1];
    const n = tier === 1 ? 16 : 24;
    for (let i = 0; i < n; i++) {
      const when = now + 0.35 + (i / n) * 1.5 + Math.random() * 0.06;
      let f = scale[Math.floor(Math.random() * scale.length)] * (Math.random() < 0.35 ? 2 : 1);
      if (tier === 3) f *= 1 - (i / n) * 0.35; // sinking pitch
      if (f > 9000) f /= 2;
      const o = ctx.createOscillator();
      o.type = tier === 2 ? 'triangle' : 'sine';
      o.frequency.value = f;
      if (tier === 3) o.detune.value = (Math.random() - 0.5) * 40;
      const g = ctx.createGain();
      const peak = 0.05 + Math.random() * 0.07;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(peak, when + 0.005);
      g.gain.exponentialRampToValueAtTime(0.0002, when + 1.6 + Math.random() * 1.0);
      const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
      if (pan) {
        pan.pan.value = Math.random() * 1.6 - 0.8;
        o.connect(g).connect(pan);
        pan.connect(this.master);
        pan.connect(this.send);
        pan.connect(this.echoIn);
      } else {
        o.connect(g);
        g.connect(this.master);
        g.connect(this.send);
      }
      o.start(when);
      o.stop(when + 3);
    }
  }

  /** Falling whine when the beam is lost. */
  abort() {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    this._duckHum(1.8, 0.03);
    const o = ctx.createOscillator();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(380, t);
    o.frequency.exponentialRampToValueAtTime(34, t + 1.4);
    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, t);
    lp.frequency.exponentialRampToValueAtTime(90, t + 1.4);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.35, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    o.connect(lp).connect(g);
    g.connect(this.master);
    g.connect(this.send);
    o.start(t);
    o.stop(t + 1.7);
  }

  /** Short confirmation tick for UI actions. */
  tick(freq = 1400) {
    if (!this.ctx) return;
    const ctx = this.ctx, t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.frequency.value = freq;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.06, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.14);
    o.connect(g).connect(this.master);
    o.start(t);
    o.stop(t + 0.16);
  }

  setMuted(m) {
    this.muted = m;
    if (this.ctx) this.master.gain.setTargetAtTime(m ? 0 : 0.8, this.ctx.currentTime, 0.05);
  }

  dispose() {
    for (const n of this.nodes) {
      try { n.stop(); } catch { /* already stopped */ }
    }
    this.nodes = [];
    if (this.ctx) this.ctx.close().catch(() => {});
    this.ctx = null;
  }
}
