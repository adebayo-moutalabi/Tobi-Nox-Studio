// Moteur d'animation commun à Tobi et Nox.
// Corps entier : AnimationMixer (locomotion, assis, sauts…).
// Haut du corps : trois couches appliquées par-dessus (objet tenu, posture, geste),
// ce qui permet de boire en marchant ou de lire assis.
import * as THREE from 'three';
import { NATURAL } from './config.js';

const LOWER = /^(hips|upleg|leg|foot|toe)/;
const SEATS = {
  chair: ['sit_down', 'sitting', 'stand_up'],
  floor: ['floor_down', 'floor_sit', 'floor_up'],
  lie: ['lie_down', 'lying', 'get_up'],
};

const PACE = 1.45;

const FIN = new THREE.Quaternion();
class Layer {
  constructor(bones) { this.bones = bones; this.clip = null; this.w = 0; this.target = 0; this.t = 0; this.q = new THREE.Quaternion(); }
  play(clip) {
    this.clip = clip; this.t = 0; this.target = clip.userData.weight ?? 1; this.top = this.target;
    this.w = this.w > 0.5 ? 0.5 : this.w;
    this.loop = !!clip.userData.loop;
    this.tracks = clip.userData.moved;
  }
  stop() { this.target = 0; }
  update(dt) {
    if (!this.clip) return;
    this.t += dt;
    const d = this.clip.duration;
    const F = this.loop ? this.clip.userData.couture || 0 : 0; // boucle filmée dont la fin ne rejoint pas le début
    if (this.loop) this.t %= d - F;
    else if (this.t >= d - 0.2) this.target = 0;
    if (NATURAL.souple) { // le geste s'installe et se retire en douceur, sans départ brusque
      const n = Math.max(1, Math.ceil(dt * 120)), h = dt / n; this.vw ||= 0;
      for (let i = 0; i < n; i++) { this.vw += ((this.target - this.w) * 144 - 24 * this.vw) * h; this.w += this.vw * h; }
      this.w = Math.min(1, Math.max(0, this.w));
    } else this.w += (this.target - this.w) * (1 - Math.exp(-dt * 6.5));
    if (this.target === 0 && this.w < 0.004) { this.vw = 0; this.clip = null; this.w = 0; return; }
    const t = Math.min(this.t, d);
    for (const { bone, it } of this.tracks) {
      this.q.fromArray(it.evaluate(t));
      if (t < F) { const k = t / F; this.q.slerp(FIN.fromArray(it.evaluate(t + d - F)), 1 - k * k * (3 - 2 * k)); } // la fin se fond dans le début : plus de saut à chaque tour
      bone.quaternion.slerp(this.q, this.w);
    }
  }
}

// Un geste filmé tremble un peu, et le capteur retourne parfois l'avant-bras d'un coup : on lisse la courbe, plus large autour de ces sauts.
function lisse(tr) {
  const v = tr.values, n = v.length / 4, A = Float32Array.from(v), saut = new Float32Array(n), q = new THREE.Quaternion(), p = new THREE.Quaternion();
  for (let i = 1; i < n; i++) {
    if (A[i * 4] * A[i * 4 - 4] + A[i * 4 + 1] * A[i * 4 - 3] + A[i * 4 + 2] * A[i * 4 - 2] + A[i * 4 + 3] * A[i * 4 - 1] < 0) for (let k = 0; k < 4; k++) A[i * 4 + k] *= -1;
    if (q.fromArray(A, i * 4).angleTo(p.fromArray(A, i * 4 - 4)) > 0.3) for (let k = Math.max(0, i - 14); k < Math.min(n, i + 14); k++) saut[k] = Math.max(saut[k], 1 - Math.abs(k - i) / 14);
  }
  for (let i = 0; i < n; i++) {
    const s = 1.8 + 4.5 * saut[i], R = Math.ceil(s * 2.5), S = [0, 0, 0, 0];
    for (let j = -R; j <= R; j++) { const k = Math.min(n - 1, Math.max(0, i + j)), w = Math.exp((-j * j) / (2 * s * s)); for (let m = 0; m < 4; m++) S[m] += A[k * 4 + m] * w; }
    const L = Math.hypot(...S) || 1; for (let m = 0; m < 4; m++) v[i * 4 + m] = S[m] / L;
  }
}

export function createMotion(root, bones, clips) {
  for (const c of clips) if (NATURAL.souple && /^(mx|rk)_/.test(c.name) && !c.userData.lisse) { c.userData.lisse = true; for (const tr of c.tracks) if (tr.name.endsWith('.quaternion') && tr.values.length > 40) lisse(tr); }
  // Rythme de la série : les gestes et transitions sont joués plus vite que leur tracé d'origine.
  for (const c of clips) {
    if (c.userData.loop || c.userData.fast) continue;
    c.userData.fast = true;
    for (const tr of c.tracks) tr.times = tr.times.map((t) => t / PACE);
    c.duration /= PACE;
  }
  const mixer = new THREE.AnimationMixer(root);
  const actions = {};
  const byName = Object.fromEntries(clips.map((c) => [c.name, c]));

  // Os réellement utilisés par chaque clip du haut du corps
  const idle = byName.idle;
  const rest = {};
  for (const tr of idle.tracks) if (tr.name.endsWith('.quaternion')) rest[tr.name] = new THREE.Quaternion().fromArray(tr.values, 0);
  const a = new THREE.Quaternion();
  for (const c of clips) {
    if (c.userData.layer === 'upper') {
      c.userData.moved = [];
      for (const tr of c.tracks) {
        const name = tr.name.split('.')[0];
        if (!tr.name.endsWith('.quaternion') || LOWER.test(name) || !rest[tr.name] || (/^(mx|rk)_/.test(c.name) && /^(head|neck)$/.test(name))) continue; // la tête garde son regard et reste tournée vers l'autre
        let max = 0;
        for (let i = 0; i < tr.values.length; i += 4) max = Math.max(max, a.fromArray(tr.values, i).angleTo(rest[tr.name]));
        if (max > 0.05) c.userData.moved.push({ bone: bones[name], it: tr.createInterpolant() });
        if (c.userData.loop && a.fromArray(tr.values, 0).angleTo(FIN.fromArray(tr.values, tr.values.length - 4)) > 0.05) c.userData.couture = Math.min(0.6, c.duration * 0.25);
      }
    } else actions[c.name] = mixer.clipAction(c);
  }

  const socle = new Map(); // pose de base de chaque os, avant les gestes
  for (const c of clips) for (const tr of c.tracks) { const bone = tr.name.endsWith('.quaternion') && bones[tr.name.split('.')[0]]; if (bone && !socle.has(bone)) socle.set(bone, bone.quaternion.clone()); }
  const layers = { hold: new Layer(), pose: new Layer(), gesture: new Layer() };
  const s = { loco: 'idle', full: null, done: null, current: null, seat: null, moving: false, poseName: null };

  function fadeTo(name, t = 0.25, once = false) {
    const act = actions[name];
    const prev = s.current && actions[s.current];
    if (prev === act && !once) return;
    act.reset();
    act.setLoop(once ? THREE.LoopOnce : THREE.LoopRepeat, once ? 1 : Infinity);
    act.timeScale = 1; act.clampWhenFinished = once; act.enabled = true; act.setEffectiveWeight(1); act.play();
    if (prev && prev !== act) prev.crossFadeTo(act, t, false);
    s.current = name;
  }
  mixer.addEventListener('finished', (e) => {
    if (!s.full || e.action !== actions[s.full]) return;
    const cb = s.done;
    s.full = null; s.done = null;
    if (cb) cb(); else fadeTo(s.loco, 0.32);
    m.onGestureEnd?.();
  });
  const runFull = (name, done, fade = 0.22) => { s.full = name; s.done = done; fadeTo(name, fade, true); };

  const m = {
    mixer, onGestureEnd: null,
    get seat() { return s.seat; },
    get sitting() { return !!s.seat && !s.full; },
    get gesture() { return s.full; }, get avancee() { const a = s.full && actions[s.full]; return a ? a.time / a.getClip().duration : 0; },
    get pose() { return s.poseName; }, get brasClip() { const c = layers.gesture.clip; return c && layers.gesture.t < c.duration * 0.68 ? c : null; }, get bras() { return this.brasClip?.name || null; }, // le geste du haut du corps en cours ; un peu avant sa fin, les mains peuvent repartir vers le clavier sans redescendre le long du corps
    get gaucheLibre() { return !!layers.hold.clip && !s.full && !layers.gesture.clip && (!s.poseName || s.poseName.startsWith('talk')); }, // un objet dans la main droite : la gauche n'a rien à faire
    get handsFree() { return !s.full && !layers.gesture.clip && !layers.hold.clip && (!s.poseName || s.poseName.startsWith('talk')); }, // aucun geste voulu où les mains se touchent
    auRepos(n) { const l = layers.pose, r = l.target > 0 && !layers.hold.clip && !layers.gesture.clip && l.clip?.userData.repos?.[n]; return !!r && r.some(([a, b]) => l.t >= a && l.t <= b); }, // pendant un geste filmé, cette main ne fait rien : elle peut se poser
    has: (name) => !!byName[name],
    get loco() { return s.loco; },
    setStride(k) { const a = actions[s.loco]; if (a && (s.loco === 'walk' || s.loco === 'run')) a.timeScale = Math.min(1.2, Math.max(0.4, k)); }, // pas plus courts quand il ralentit
    setLocomotion(name) {
      if (s.seat || s.loco === name) return;
      s.loco = name;
      if (name === 'walk' || name === 'run') { s.full = null; s.done = null; }
      if (!s.full) fadeTo(name, name === 'idle' ? 0.3 : 0.18);
    },
    play(name, done) {
      const c = byName[name];
      if (!c) { done?.(); return 0; }
      if (c.userData.layer === 'upper') {
        if (c.userData.loop) { m.togglePose(name); done?.(); return 0; }
        layers.gesture.play(c);
        if (done) setTimeout(done, c.duration * 1000);
        return c.duration;
      }
      if (c.userData.loop) { s.full = null; s.loco = name; fadeTo(name, 0.3); done?.(); return 0; }
      if (s.seat) { done?.(); return 0; }
      runFull(name, done);
      return c.duration;
    },
    togglePose(name) {
      if (!byName[name]) return false;
      if (s.poseName === name) { s.poseName = null; layers.pose.stop(); return false; }
      s.poseName = name; layers.pose.play(byName[name]); return true;
    },
    clearPose() { s.poseName = null; layers.pose.stop(); },
    setHold(on) { if (on) layers.hold.play(byName.hold_R); else layers.hold.stop(); },
    sit(kind, done) {
      if (s.seat) { done?.(); return; }
      const [down, loop] = SEATS[kind];
      s.seat = kind;
      runFull(down, () => { s.loco = loop; fadeTo(loop, 0.2); done?.(); }, 0.25);
    },
    transition(clip, loop, seat) { // passage d'une position assise/couchée à une autre
      return new Promise((res) => {
        s.seat = seat;
        runFull(clip, () => { s.loco = loop; fadeTo(loop, 0.15); res(); }, 0.15);
      });
    },
    stand(done) {
      if (!s.seat) { done?.(); return; }
      const up = SEATS[s.seat][2];
      runFull(up, () => { s.seat = null; s.loco = 'idle'; fadeTo('idle', 0.3); done?.(); });
    },
    update(dt) {
      // Le mixeur ne réécrit que les os dont l'animation change : sans cette remise à zéro, un geste terminé laissait
      // les épaules tournées de 35 à 50°, et le geste suivant (taper au clavier) croisait les bras.
      for (const [bone, q] of socle) bone.quaternion.copy(q);
      mixer.update(dt);
      for (const [bone, q] of socle) q.copy(bone.quaternion);
      layers.hold.update(dt); layers.pose.update(dt); layers.gesture.update(dt);
    },
  };
  fadeTo('idle', 0);
  return m;
}
