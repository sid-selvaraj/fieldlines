const el = (tag, cls, text) => {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
};

const TIERS = {
  1: {
    name: 'Standard Model',
    headline: 'Standard Model event',
    detail: 'Quark and gluon jets with a muon pair, as expected. Nothing here is new, but every analysis starts from this.',
    particles: ['Quarks (u, d, s)', 'Gluons', 'Muons (μ±)'],
  },
  2: {
    name: 'Higgs boson',
    headline: 'Higgs boson candidate',
    detail: 'A heavy resonance near 125 GeV decaying to four muons and a pair of b-jets, drawn in gold.',
    particles: ['Higgs boson (H)', 'Z bosons', 'b quarks', 'Muons (μ±)'],
  },
  3: {
    name: 'Dark matter',
    headline: 'Missing-energy anomaly',
    detail: 'A single jet recoils against nothing visible. Momentum is missing, as a supersymmetric dark-matter candidate would leave it.',
    particles: ['Monojet', 'Missing transverse energy', 'Neutralino candidate (χ̃⁰)'],
  },
};

/**
 * DOM overlay for the experiment. All text is set through textContent; callbacks go back to main.js.
 */
export class HUD {
  constructor(container, handlers) {
    this.container = container;
    this.h = handlers;
    this.timers = [];
    this.cleanup = [];

    const root = (this.root = el('div', 'cs-hud'));

    // top bar
    const top = el('div', 'cs-top');
    const title = el('div', 'cs-title');
    title.append(el('b', null, 'COLLIDER OPERATOR'), el('span', null, 'LHC · RUN 3 · SIMULATED'));
    this.status = el('div', 'cs-status', 'STANDBY');
    this.muteBtn = el('button', 'cs-btn cs-mute', 'SOUND: ON');
    this.muteBtn.type = 'button';
    this.muteBtn.addEventListener('click', () => handlers.onMute());
    top.append(title, this.status, this.muteBtn);

    // bottom instruments
    const bottom = el('div', 'cs-bottom');

    const energy = el('section', 'cs-card cs-energy');
    energy.append(el('div', 'cs-label', 'BEAM ENERGY'));
    const big = el('div', 'cs-big');
    this.energyVal = el('span', 'cs-num', '0.45');
    big.append(this.energyVal, el('span', 'cs-unit', 'TeV'));
    energy.append(big);
    const res = el('div', 'cs-row');
    res.append(el('span', 'cs-label', 'TARGET RESONANCE'));
    this.targetVal = el('span', 'cs-mono', '— TeV');
    res.append(this.targetVal);
    energy.append(res);
    const prox = el('div', 'cs-bar cs-prox');
    this.proxFill = el('i');
    prox.append(this.proxFill);
    energy.append(prox);

    const conf = el('section', 'cs-card cs-conf');
    const crow = el('div', 'cs-row');
    crow.append(el('span', 'cs-label', 'MAGNETIC CONFINEMENT'));
    this.stabVal = el('span', 'cs-mono', '100%');
    crow.append(this.stabVal);
    conf.append(crow);
    const gauge = el('div', 'cs-gauge');
    this.band = el('i', 'cs-band');
    this.marker = el('i', 'cs-marker');
    gauge.append(this.band, this.marker);
    conf.append(gauge);
    const stab = el('div', 'cs-bar cs-stab');
    this.stabFill = el('i');
    stab.append(this.stabFill);
    conf.append(stab);
    conf.append(el('div', 'cs-hint', 'Keep the marker in the blue window · W/S or ↑/↓'));

    const actions = el('section', 'cs-actions');
    this.fieldUp = this._holdBtn('FIELD ▲', 1);
    this.fieldDown = this._holdBtn('FIELD ▼', -1);
    this.trigBtn = el('button', 'cs-btn cs-trigger', 'TRIGGER · SPACE');
    this.trigBtn.type = 'button';
    this.trigBtn.addEventListener('click', () => handlers.onTrigger());
    actions.append(this.fieldUp, this.fieldDown, this.trigBtn);

    bottom.append(energy, conf, actions);

    // intro / abort panel
    this.intro = el('div', 'cs-panel cs-intro');
    this.introTitle = el('h2', null, 'You are the Chief Collider Operator');
    this.introBody = el('p');
    this.introBody.textContent =
      'Ramp the beam up to the target resonance. As the energy rises, the magnets must keep up: hold the confinement marker inside the window. ' +
      'Fire the trigger when the energy hits the target. A cleaner beam and a sharper trigger find rarer physics.';
    this.introBtn = el('button', 'cs-btn cs-primary', 'BEGIN RAMP · ENTER');
    this.introBtn.type = 'button';
    this.introBtn.addEventListener('click', () => handlers.onStart());
    this.intro.append(this.introTitle, this.introBody, this.introBtn);

    // scan / result panel
    this.resultPanel = el('div', 'cs-panel cs-result');
    this.resultPanel.hidden = true;

    root.append(top, bottom, this.intro, this.resultPanel);
    container.append(root);

    this.setTarget(0);
    this.setConfinement({ field: 20, req: 20, tol: 6, stability: 100 });
  }

  _holdBtn(label, dir) {
    const b = el('button', 'cs-btn cs-hold', label);
    b.type = 'button';
    const on = (e) => {
      e.preventDefault();
      this.h.onHold(dir, true);
    };
    const off = () => this.h.onHold(dir, false);
    b.addEventListener('pointerdown', on);
    b.addEventListener('pointerup', off);
    b.addEventListener('pointerleave', off);
    b.addEventListener('pointercancel', off);
    return b;
  }

  _later(fn, ms) {
    this.timers.push(setTimeout(fn, ms));
  }

  setStatus(text, mod = '') {
    this.status.textContent = text;
    this.status.className = 'cs-status ' + mod;
  }

  setMuted(m) {
    this.muteBtn.textContent = m ? 'SOUND: OFF' : 'SOUND: ON';
  }

  setEnergy(e, proximity) {
    this.energyVal.textContent = e.toFixed(2);
    this.proxFill.style.width = (proximity * 100).toFixed(0) + '%';
    this.proxFill.classList.toggle('hot', proximity > 0.9);
  }

  setTarget(t) {
    this.targetVal.textContent = t ? t.toFixed(2) + ' TeV' : '— TeV';
  }

  setConfinement({ field, req, tol, stability }) {
    this.band.style.left = Math.max(0, req - tol) + '%';
    this.band.style.width = Math.min(100, req + tol) - Math.max(0, req - tol) + '%';
    this.marker.style.left = field + '%';
    this.stabVal.textContent = stability.toFixed(0) + '%';
    this.stabFill.style.width = stability + '%';
    this.stabFill.className = stability < 30 ? 'low' : stability < 60 ? 'mid' : '';
    const inside = Math.abs(field - req) <= tol;
    this.marker.classList.toggle('ok', inside);
  }

  showIntro({ title, body, button } = {}) {
    this.introTitle.textContent = title ?? 'You are the Chief Collider Operator';
    if (body) this.introBody.textContent = body;
    this.introBtn.textContent = button ?? 'BEGIN RAMP · ENTER';
    this.resultPanel.hidden = true;
    this.intro.hidden = false;
  }

  hideIntro() {
    this.intro.hidden = true;
  }

  /** Scans the data for a moment, then reveals what the event contained. */
  showResult(result) {
    const info = TIERS[result.tier];
    const p = this.resultPanel;
    p.replaceChildren();
    p.hidden = false;
    p.dataset.tier = String(result.tier);

    const scan = el('div', 'cs-scan');
    scan.append(el('div', 'cs-label', 'SCANNING EVENT DATA'));
    const bar = el('div', 'cs-bar');
    bar.append(el('i', 'cs-scanfill'));
    scan.append(bar, el('div', 'cs-hint', 'Reconstructing tracks · matching signatures'));
    p.append(scan);

    this._later(() => {
      p.replaceChildren();
      p.append(el('div', 'cs-label', 'TIER ' + result.tier + ' · ' + info.name.toUpperCase()));
      p.append(el('h2', null, info.headline));
      p.append(el('p', null, info.detail));
      const list = el('ul', 'cs-list');
      for (const name of info.particles) list.append(el('li', null, name));
      p.append(list);
      const stats = el('div', 'cs-stats');
      const stat = (k, v) => {
        const d = el('div');
        d.append(el('span', 'cs-label', k), el('b', null, v));
        return d;
      };
      stats.append(
        stat('TRIGGER OFFSET', result.error.toFixed(2) + ' TeV'),
        stat('BEAM STABILITY', result.stability.toFixed(0) + '%'),
        stat('FIELD TRACKING', (result.accuracy * 100).toFixed(0) + '%'),
        stat('SCORE', String(result.score)),
      );
      p.append(stats);
      const again = el('button', 'cs-btn cs-primary', 'RUN AGAIN · ENTER');
      again.type = 'button';
      again.addEventListener('click', () => this.h.onStart());
      p.append(again);
    }, 1800);
  }

  hideResult() {
    this.resultPanel.hidden = true;
  }

  dispose() {
    for (const t of this.timers) clearTimeout(t);
    this.timers = [];
    this.root.remove();
  }
}
