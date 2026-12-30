import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

import { AudioController } from './AudioController.js';
import { Beams } from './Beams.js';
import { CameraDirector } from './CameraDirector.js';
import { Detector } from './Detector.js';
import { createDarkMatterPass, Shockwaves } from './Effects.js';
import { buildEvent, COLORS } from './Events.js';
import { GameLogic } from './GameLogic.js';
import { HUD } from './HUD.js';
import { TrackSystem } from './ParticleSystem.js';

const BLOOM = { strength: 1.1, radius: 0.55, threshold: 0.45 };

/**
 * Mounts the collider experiment into `container` and returns { dispose }.
 * The container must have a height (the canvas fills it) and is resized with a ResizeObserver.
 */
export function mountCollider(container) {
  container.classList.add('cs-root');
  container.tabIndex = 0;

  const canvas = document.createElement('canvas');
  canvas.className = 'cs-canvas';
  container.prepend(canvas);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
  } catch {
    canvas.remove();
    const msg = document.createElement('div');
    msg.className = 'cs-fallback';
    msg.textContent = 'This simulation needs WebGL, which is not available in this browser.';
    container.append(msg);
    return { dispose() { msg.remove(); container.classList.remove('cs-root'); } };
  }

  const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
  renderer.setPixelRatio(pixelRatio);
  renderer.setClearColor(0x000000, 1);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.0;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(48, 1, 0.1, 400);
  camera.position.set(-36, 20, 48);

  const controls = new OrbitControls(camera, canvas);
  controls.enableDamping = true;
  controls.dampingFactor = 0.06;
  controls.enablePan = false;
  controls.minDistance = 4;
  controls.maxDistance = 95;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 0.35;
  controls.target.set(0, 0, 0);
  controls.update();

  // scene content
  const detector = new Detector(scene);
  const beams = new Beams(scene, pixelRatio);
  const tracks = new TrackSystem(scene, pixelRatio);
  const shock = new Shockwaves(scene);
  const director = new CameraDirector(camera, controls);

  // post-processing: scene -> bloom -> dark-matter distortion -> tone mapping
  const composer = new EffectComposer(renderer);
  composer.setPixelRatio(pixelRatio);
  composer.addPass(new RenderPass(scene, camera));
  const bloom = new UnrealBloomPass(new THREE.Vector2(512, 512), BLOOM.strength, BLOOM.radius, BLOOM.threshold);
  composer.addPass(bloom);
  const darkPass = createDarkMatterPass();
  composer.addPass(darkPass);
  composer.addPass(new OutputPass());

  // game state
  const logic = new GameLogic();
  const audio = new AudioController();
  const timers = [];
  const later = (fn, ms) => timers.push(setTimeout(fn, ms));
  let phase = 'idle'; // idle | ramp | converge | aftermath | done | aborted
  let timeScale = 1;
  let slowT = 99;
  let darkT = 99;
  let bloomBoost = 0;
  let clockTime = 0;

  const keys = { up: false, down: false };
  const touch = { up: false, down: false };
  let hovered = false;
  let visible = true;

  const hud = new HUD(container, {
    onStart: () => startRun(),
    onTrigger: () => trigger(),
    onMute: () => {
      audio.setMuted(!audio.muted);
      hud.setMuted(audio.muted);
    },
    onHold: (dir, down) => {
      if (dir > 0) touch.up = down;
      else touch.down = down;
    },
  });

  function resetScene() {
    tracks.clear();
    beams.reset();
    director.release();
    timeScale = 1;
    slowT = 99;
    darkT = 99;
    darkPass.enabled = false;
    bloomBoost = 0;
  }

  function startRun() {
    if (phase === 'ramp' || phase === 'converge' || phase === 'aftermath') return;
    audio.unlock().then(() => audio.tick(900));
    resetScene();
    logic.reset();
    logic.start();
    phase = 'ramp';
    hud.hideIntro();
    hud.hideResult();
    hud.setTarget(logic.target);
    hud.setStatus('RAMPING', '');
  }

  function trigger() {
    if (phase !== 'ramp') return;
    const result = logic.trigger();
    if (!result) return;
    phase = 'converge';
    hud.setStatus('BEAMS CONVERGING', 'warn');
    director.approach();
    audio.setEnergy(1, 0);
    beams.converge(0.95, () => impact(result));
  }

  function impact(result) {
    phase = 'aftermath';
    const { tier } = result;
    tracks.clear();
    buildEvent(tracks, tier, tracks.time);
    tracks.commit();

    detector.pulse(tier === 2 ? 0.9 : 0.6);
    const ring = tier === 2 ? COLORS.gold : tier === 3 ? COLORS.dark : COLORS.muon;
    shock.fire(ring, tier === 2 ? 16 : 11, tier === 2 ? 2.2 : 1.6);
    shock.fire(tier === 2 ? COLORS.gold : COLORS.quark, 8, 1.4, Math.PI / 2);
    bloomBoost = tier === 2 ? 0.4 : 0.3;

    director.closeUp();
    slowT = 0;
    timeScale = 0.22;
    if (tier === 3) darkT = 0;

    audio.boom();
    audio.chimes(tier);

    hud.setStatus(tier === 2 ? 'HIGGS CANDIDATE' : tier === 3 ? 'MISSING ENERGY' : 'EVENT RECORDED', tier === 2 ? 'gold' : tier === 3 ? '' : 'ok');
    later(() => director.orbitOut(), 2600);
    later(() => {
      hud.showResult(result);
      phase = 'done';
    }, 4600);
  }

  function abort() {
    phase = 'aborted';
    beams.dump();
    audio.abort();
    hud.setStatus('BEAM ABORT', 'warn');
    later(() => {
      hud.showIntro({ title: 'Beam aborted', body: logic.abortReason, button: 'TRY AGAIN · ENTER' });
      hud.setStatus('STANDBY', '');
    }, 1500);
  }

  // input
  const active = () => hovered || container.contains(document.activeElement);
  const unlockOnce = () => {
    audio.unlock();
  };
  const onKeyDown = (e) => {
    if (!active() || e.metaKey || e.ctrlKey || e.altKey) return;
    const k = e.key;
    const onButton = e.target instanceof HTMLElement && e.target.tagName === 'BUTTON';
    if (k === 'w' || k === 'W' || k === 'ArrowUp') {
      keys.up = true;
      e.preventDefault();
    } else if (k === 's' || k === 'S' || k === 'ArrowDown') {
      keys.down = true;
      e.preventDefault();
    } else if (k === ' ' && !onButton) {
      e.preventDefault();
      if (!e.repeat) {
        unlockOnce();
        trigger();
      }
    } else if (k === 'Enter' && !onButton) {
      e.preventDefault();
      if (!e.repeat && (phase === 'idle' || phase === 'done' || phase === 'aborted')) startRun();
    }
    if (k !== 'Tab') unlockOnce();
  };
  const onKeyUp = (e) => {
    const k = e.key;
    if (k === 'w' || k === 'W' || k === 'ArrowUp') keys.up = false;
    if (k === 's' || k === 'S' || k === 'ArrowDown') keys.down = false;
  };
  const onBlur = () => {
    keys.up = keys.down = touch.up = touch.down = false;
  };
  const onEnter = () => (hovered = true);
  const onLeave = () => (hovered = false);
  const onClick = (e) => {
    const b = e.target instanceof Element ? e.target.closest('.cs-btn') : null;
    if (b) b.blur();
  };
  container.addEventListener('pointerenter', onEnter);
  container.addEventListener('pointerleave', onLeave);
  container.addEventListener('pointerdown', unlockOnce);
  container.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  window.addEventListener('blur', onBlur);

  // sizing
  function resize() {
    const w = container.clientWidth;
    const h = container.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    composer.setSize(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    darkPass.uniforms.uAspect.value = w / h;
  }
  const ro = new ResizeObserver(resize);
  ro.observe(container);
  resize();

  const io = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting;
  });
  io.observe(container);

  hud.showIntro();

  // main loop
  let last = performance.now();
  function tick() {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible || document.hidden) return;
    clockTime += dt;

    // slow motion after impact, eased back to real time
    if (slowT < 99) {
      slowT += dt;
      timeScale = slowT < 1.6 ? 0.22 : THREE.MathUtils.lerp(0.22, 1, Math.min(1, (slowT - 1.6) / 1.6));
      if (slowT > 3.4) {
        slowT = 99;
        timeScale = 1;
      }
    }
    const sdt = dt * timeScale;

    if (phase === 'ramp') {
      const axis = (keys.up || touch.up ? 1 : 0) - (keys.down || touch.down ? 1 : 0);
      logic.update(dt, axis);
      hud.setEnergy(logic.energy, logic.proximity);
      hud.setConfinement({ field: logic.field, req: logic.required(), tol: logic.tolerance, stability: logic.stability });
      if (logic.state === 'aborted') abort();
      else hud.setStatus(logic.instability > 0.5 ? 'BEAM UNSTABLE' : logic.proximity > 0.9 ? 'IN RESONANCE WINDOW' : 'RAMPING', logic.instability > 0.5 ? 'warn' : logic.proximity > 0.9 ? 'gold' : '');
    }
    if (phase === 'ramp' || phase === 'idle' || phase === 'aborted') audio.setEnergy(logic.energyNorm, phase === 'ramp' ? logic.instability : 0);

    beams.update(dt, {
      energyNorm: logic.energyNorm,
      instability: phase === 'ramp' ? logic.instability : 0,
      idle: phase === 'idle',
    });
    detector.update(dt, clockTime, logic.energyNorm);
    tracks.update(sdt);
    shock.update(sdt);

    bloomBoost = Math.max(0, bloomBoost - dt * 0.5);
    bloom.strength = BLOOM.strength + bloomBoost;

    if (darkT < 99) {
      darkT += dt;
      const u = darkPass.uniforms;
      darkPass.enabled = darkT < 5.2;
      u.uTime.value = darkT;
      u.uAmount.value = Math.min(1, Math.max(0, 5 - darkT));
      const w0 = darkT * 0.5;
      const w1 = (darkT - 1.2) * 0.5;
      u.uWave0.value = w0 < 1.4 ? w0 : -1;
      u.uWave1.value = w1 >= 0 && w1 < 1.4 ? w1 : -1;
      if (darkT >= 5.2) darkT = 99;
    }

    director.update(dt);
    if (!director.busy) controls.update();
    composer.render(dt);
  }
  renderer.setAnimationLoop(tick);

  let disposed = false;
  function dispose() {
    if (disposed) return;
    disposed = true;
    renderer.setAnimationLoop(null);
    timers.forEach(clearTimeout);
    ro.disconnect();
    io.disconnect();
    container.removeEventListener('pointerenter', onEnter);
    container.removeEventListener('pointerleave', onLeave);
    container.removeEventListener('pointerdown', unlockOnce);
    container.removeEventListener('click', onClick);
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('blur', onBlur);
    controls.dispose();
    hud.dispose();
    audio.dispose();
    detector.dispose();
    beams.dispose();
    tracks.dispose();
    shock.dispose();
    composer.passes.forEach((p) => p.dispose?.());
    composer.dispose();
    renderer.dispose();
    renderer.forceContextLoss();
    canvas.remove();
    container.classList.remove('cs-root');
  }

  return { dispose };
}
