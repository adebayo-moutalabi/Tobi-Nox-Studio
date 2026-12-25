// Nox, la mascotte : petit robot à visage écran. Modèle déterministe ; son corps est moulé dans nox-corps.js.
// Construit sur une base de 1 unité, puis ramené à sa taille réelle : 45 cm, celle d'un chat ou d'un petit chien.
import * as THREE from 'three';
import { V, clamp } from './lowpoly.js';
import { Moule, mouleNox, dalle, vitre, voyant } from './nox-corps.js';
import { buildNoxClips } from './nox-clips.js';
import { createRessorts, createEcrase } from './souplesse.js';
import { createMains } from './mains.js';
import { createMotion } from './motion.js';
import { createTalk, stepTalk, talkShape, talkBody, lifeBody, addRot, clearRot } from './talk.js';

export const NOX_HEIGHT = 0.45;

export const NOX_PALETTE = {
  body: '#c9981f', bezel: '#846414', metal: '#97989a', panel: '#929498', dark: '#3f434b', joint: '#14161b',
  screen: '#03050a', dalle: '#0a1830', ball: '#3f9fd0', light: '#46d8ff', lightHaut: '#93edff', halo: '#39d0f2',
};

// Repères relevés sur l'image (1 m = 590 px)
const HEAD_Y = 0.59, HEAD_PIVOT = 0.4, SCREEN_Y = 0.576, SCREEN_Z = 0.148, CHEST_Y = 0.29;
const ARM_ANGLE = 0.476, ARM_LEN = 0.19;
const SHOULDER = (s) => V(s * 0.15, 0.347, 0);
const ARM_DIR = (s) => V(s * Math.sin(ARM_ANGLE), -Math.cos(ARM_ANGLE), 0);
const WRIST = (s) => SHOULDER(s).addScaledVector(ARM_DIR(s), ARM_LEN);

// Une forme (les logos des Aînés, voir logos.js) garde ce squelette et donc tous les gestes de Nox, avec ses propres repères.
function makeBones(f) {
  const shoulder = f?.shoulder || SHOULDER, len = f?.armLen ?? ARM_LEN;
  const defs = [
    ['hips', null, V(0, 0.15, 0)], ['chest', 'hips', V(0, 0.29, 0)], ['head', 'chest', V(0, f?.pivot ?? HEAD_PIVOT, 0)], ['antenna', 'head', V(0, 0.795, 0)],
  ];
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const at = (k) => shoulder(s).addScaledVector(ARM_DIR(s), len * k);
    defs.push([`arm_${n}`, f ? 'head' : 'chest', shoulder(s)]); // sur un logo, tout le corps est la tête : les bras tournent avec elle
    defs.push([`forearm_${n}`, `arm_${n}`, at(0.5)]);
    defs.push([`hand_${n}`, `forearm_${n}`, at(1)]);
    defs.push([`leg_${n}`, 'hips', V(s * (f?.legX ?? 0.088), f?.legY ?? 0.13, 0)]);
    defs.push([`foot_${n}`, `leg_${n}`, V(s * (f?.legX ?? 0.082), f?.footY ?? 0.06, 0)]);
  }
  return defs;
}

// ---- Visage écran : chaque trait est une bande (bord haut / bord bas) -------
export const NOX_MORPHS = ['blinkL', 'blinkR', 'happy', 'sad', 'angry', 'wide', 'heart', 'lookL', 'lookR', 'lookU', 'lookD', 'smile', 'frown', 'open', 'round', 'flat', 'smirk'];

function eyeShape(u, side, m) {
  const r = 0.0305, H = r * 1.12, c = Math.sqrt(Math.max(0, 1 - u * u)); // un peu plus hauts que larges : plus doux, et lisibles sur un téléphone
  let x = u * r, t = c * H, b = -c * H;
  const a = Math.abs(u);
  switch (m) {
    case 'blinkL': case 'blinkR':
      if ((m === 'blinkL') === (side > 0)) { x *= 1.14; t = 0.0042 * Math.sqrt(c); b = -t; }
      break;
    case 'happy': { x *= 1.16; t = r * 0.95 * (1 - u * u) - r * 0.1; b = t - 0.0135 * Math.sqrt(c); break; }
    case 'sad': { const k = 0.5 + 0.5 * side * u; t = c * H - H * k * c; break; }
    case 'angry': { const k = 0.5 - 0.5 * side * u; t = c * H - H * k * c; break; }
    case 'wide': x *= 1.26; t *= 1.26; b *= 1.26; break;
    case 'heart': {
      x = u * r * 1.28;
      t = r * (0.72 * Math.sqrt(Math.max(0, 1 - (2 * a - 1) ** 2)) + 0.46 * (1 - a ** 6));
      b = -r * 1.3 * (1 - a ** 1.15);
      break;
    }
    case 'lookL': x += 0.017; break;
    case 'lookR': x -= 0.017; break;
    case 'lookU': t += 0.013; b += 0.013; break;
    case 'lookD': t -= 0.013; b -= 0.013; break;
    default:
  }
  return [x, t, b];
}
function mouthShape(u, m) {
  const w = 0.0262, h = 0.0074, th = h * Math.sqrt(Math.max(0, 1 - u ** 4)), c = Math.sqrt(Math.max(0, 1 - u * u));
  let x = u * w, t = th, b = -th;
  switch (m) {
    case 'smile': { const y = 0.018 * u * u - 0.008; x *= 1.42; t += y; b += y; break; }
    case 'frown': { const y = -0.017 * u * u + 0.007; x *= 1.25; t += y; b += y; break; }
    case 'open': x *= 1.18; t += 0.008 * c; b -= 0.042 * c; break;
    case 'round': x *= 0.62; t += 0.012 * c; b -= 0.02 * c; break;
    case 'flat': x *= 1.5; t *= 0.68; b *= 0.68; break;
    case 'smirk': { const y = 0.012 * (u + 1) - 0.006; x *= 1.22; t += y; b += y; break; }
    default:
  }
  return [x, t, b];
}
const TRAITS = [
  { n: 28, cx: 0.085, cy: 0.592, fn: (u, m) => eyeShape(u, 1, m), eye: true },
  { n: 28, cx: -0.085, cy: 0.592, fn: (u, m) => eyeShape(u, -1, m), eye: true },
  { n: 24, cx: 0, cy: 0.537, fn: mouthShape, eye: false },
];
const DES_YEUX = ['blinkL', 'blinkR', 'happy', 'sad', 'angry', 'wide', 'heart', 'lookL', 'lookR', 'lookU', 'lookD'];
// Contour de chaque trait, à « pad » du bord. Sans pad : le trait plein. Avec pad : un halo qui s'éteint en douceur, du bord vers l'extérieur.
function faceGeometry(pad, z) {
  const K = pad ? [0, 0.16, 0.36, 0.62, 1] : [0], F = [1, 0.5, 0.2, 0.055, 0];
  const build = (m) => {
    const pos = [];
    for (const f of TRAITS) for (let i = 0; i <= f.n; i++) {
      const u = -Math.cos((Math.PI * i) / f.n), c = Math.sqrt(Math.max(0, 1 - u * u)), skip = m && f.eye !== DES_YEUX.includes(m);
      const [x, t, b] = f.fn(u, skip ? null : m);
      for (const k of K) { const e = pad * k, px = f.cx + x + e * u, y = f.cy - HEAD_PIVOT; pos.push(px, y + t + e * c, z, px, y + b - e * c, z); }
    }
    return pos;
  };
  const neutral = build(null), idx = [], col = [], k = K.length, L = k * 2;
  const haut = new THREE.Color(NOX_PALETTE.lightHaut), bas = new THREE.Color(NOX_PALETTE.light);
  let base = 0;
  for (const f of TRAITS) {
    for (let i = 0; i <= f.n; i++) for (let q = 0; q < k; q++) for (const c of [haut, bas]) { if (pad) col.push(F[q], F[q], F[q]); else col.push(c.r, c.g, c.b); }
    for (let i = 0; i < f.n; i++) {
      const a = base + i * L, d = a + L;
      if (!pad) idx.push(a, a + 1, d, d, a + 1, d + 1);
      else for (let q = 0; q < k - 1; q++) for (const o of [q * 2, q * 2 + 1]) idx.push(a + o, a + o + 2, d + o, d + o, a + o + 2, d + o + 2);
    }
    base += (f.n + 1) * L;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(neutral, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  g.morphTargetsRelative = true;
  g.morphAttributes.position = NOX_MORPHS.map((m) => {
    const v = build(m).map((c, i) => c - neutral[i]);
    const at = new THREE.Float32BufferAttribute(v, 3); at.name = m; return at;
  });
  return g;
}

const EXPRESSIONS = {
  neutre: {},
  sourire: { smile: 0.85 },
  joie: { happy: 1, open: 0.55, smile: 0.55 },
  surprise: { wide: 1, round: 1, lookU: 0.2 },
  colere: { angry: 0.45, frown: 0.7, flat: 0.2 },
  tristesse: { sad: 0.22, frown: 0.7, lookD: 0.5 },
  doute: { flat: 0.55, lookL: 0.45, lookU: 0.25 },
  peur: { wide: 0.5, frown: 0.7, round: 0.3 },
  clin: { blinkR: 1, smile: 0.9, smirk: 0.2 },
  amour: { heart: 1, smile: 0.75 },
  sommeil: { blinkL: 0.96, blinkR: 0.96, flat: 0.5 },
  dort: { blinkL: 0.96, blinkR: 0.96, flat: 0.5 },
  vide: { flat: 0.75, blinkL: 0.22, blinkR: 0.22 }, // regard vide, bouche droite
  blase: { blinkL: 0.52, blinkR: 0.52, flat: 0.5 }, // yeux mi-clos, rien ne l'impressionne
  veille: { blinkL: 0.68, blinkR: 0.68, flat: 0.4 }, // batterie faible : les yeux mi-clos
  oeil: { blinkL: 0.96, flat: 0.4 }, // batterie vide : il n'ouvre plus qu'un œil
};
// Part de l'expression gardée sur la bouche pendant la parole
const TALK_EASE = { smirk: 0.1, smile: 0.35, frown: 0.3 };
// Le doute et la tristesse passent par la tête : les yeux restent ronds.
// Changer d'émotion se voit dans tout le corps : il se tasse, puis s'étire (une « prise » de dessin animé).
const SURSAUT = { surprise: -3.2, peur: -2.6, joie: -2.2, colere: -1.8, amour: -1.8 };
const TILT = { doute: [0.03, 0, 0.15], tristesse: [0.14, 0, -0.05], peur: [-0.06, 0, 0] };
const VISEMES = {
  a: { open: 0.72 }, e: { open: 0.32, flat: 0.5 }, i: { open: 0.14, flat: 0.8 }, o: { round: 0.9, open: 0.15 }, u: { round: 0.65 },
  m: { flat: 0.2 }, f: { open: 0.12 }, t: { open: 0.24 }, s: { open: 0.1, flat: 0.5 }, r: { open: 0.22, round: 0.25 }, ' ': {},
};
const visemeOf = (ch) => {
  const c = ch.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  for (const [k, set] of [['a', 'a'], ['e', 'e'], ['i', 'iy'], ['o', 'o'], ['u', 'uw'], ['m', 'mbp'], ['f', 'fv'], ['t', 'tdnlk'], ['s', 'szcjgxq'], ['r', 'rh']]) if (set.includes(c)) return k;
  return ' ';
};

export function createNox({ scale = 1, form = null } = {}) {
  const P = NOX_PALETTE;
  const root = new THREE.Group(); root.name = form ? 'aine' : 'nox';

  const bones = {}, world = {}, list = [];
  for (const [name, parent, pos] of makeBones(form)) {
    const b = new THREE.Bone(); b.name = name; bones[name] = b; world[name] = pos; list.push(b);
    if (parent) { bones[parent].add(b); b.position.copy(pos).sub(world[parent]); } else b.position.copy(pos);
  }
  root.add(bones.hips);
  root.updateMatrixWorld(true);
  const skeleton = new THREE.Skeleton(list);
  const index = Object.fromEntries(list.map((b, i) => [b.name, i]));

  const clips = buildNoxClips(bones);
  const motion = createMotion(root, bones, clips);
  const bras = (n) => ({ [`arm_${n}`]: [4.2, 0.5, 0.4], [`forearm_${n}`]: [3.6, 0.45, 0.45], [`hand_${n}`]: [3.2, 0.42, 0.5] });
  const ressorts = createRessorts(bones, { spine: [4, 0.52, 0.22], chest: [3.8, 0.5, 0.22], ...bras('L'), ...bras('R') });
  const mains = createMains(root, bones, { angle: ARM_ANGLE, hz: 12 }); // une main posée sur un vrai objet (src/mains.js)
  let ecrase = null;
  const mixer = motion.mixer;
  const rig = form?.build({ bones, dir: ARM_DIR });

  let bodyMesh = null, face = null, led = null, ledHalo = null, halos = [], faceMeshes = [], reflets = [];
  if (!form) {
  const skinned = (geo, name, mat) => {
    const m = new THREE.SkinnedMesh(geo, mat);
    m.name = name; m.frustumCulled = false; m.castShadow = true; m.receiveShadow = true;
    root.add(m); m.bind(skeleton); return m;
  };
  // Trois matières : la coque vernie, le métal clair, le caoutchouc
  const matiere = (name, o) => Object.assign(new THREE.MeshPhysicalMaterial({ vertexColors: true, metalness: 0, side: THREE.DoubleSide, ...o }), { name });
  const coque = matiere('nox', { roughness: 0.5, clearcoat: 0.4, clearcoatRoughness: 0.34 }), metal = matiere('nox_metal', { roughness: 0.38, metalness: 0.25 }), gomme = matiere('nox_gomme', { roughness: 0.62 });
  const M = new Moule(P); mouleNox(M, { HEAD_Y, SCREEN_Y, ARM_LEN, SHOULDER, ARM_DIR, WRIST });
  bodyMesh = skinned(M.geometrie(['coque', 'metal', 'gomme'], index), 'corps', [coque, metal, gomme]);
  const ballMat = matiere('antenne', { roughness: 0.42, clearcoat: 0.5, clearcoatRoughness: 0.3, emissive: P.ball, emissiveIntensity: 0.12 });
  { // boule de l'antenne, un peu plus claire en haut
    const g = new THREE.SphereGeometry(0.058, 40, 28), A = g.attributes.position, n = A.count, c = new THREE.Color(P.ball), col = [], si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
    for (let i = 0; i < n; i++) { const e = 0.92 + 0.2 * clamp(A.getY(i) / 0.058 * 0.5 + 0.5); col.push(c.r * e, c.g * e, c.b * e); si[i * 4] = index.antenna; sw[i * 4] = 1; }
    g.translate(0, 0.944, 0); g.deleteAttribute('uv'); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4));
    skinned(g, 'balle', ballMat);
  }

  // Écran : la dalle, le visage, le halo, puis la vitre bombée par-dessus
  const surTete = (geo, mat, name, ordre = 0) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.renderOrder = ordre; bones.head.add(m); return m; };
  const screen = surTete(dalle(SCREEN_Z + 0.001, SCREEN_Y - HEAD_PIVOT, 0.186, 0.124, P.dalle, P.screen), new THREE.MeshBasicMaterial({ vertexColors: true, side: THREE.DoubleSide }), 'ecran');
  screen.material.name = 'ecran';
  const lightMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(1.25, 1.25, 1.25), vertexColors: true, toneMapped: false, side: THREE.DoubleSide });
  lightMat.name = 'lumiere';
  face = surTete(faceGeometry(0, SCREEN_Z + 0.0045), lightMat, 'visage'); face.updateMorphTargets();
  face.morphTargetDictionary = Object.fromEntries(NOX_MORPHS.map((k, i) => [k, i]));
  const haloMat = (o) => new THREE.MeshBasicMaterial({ color: P.halo, vertexColors: true, toneMapped: false, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  halos = [surTete(faceGeometry(0.02, SCREEN_Z + 0.003), haloMat(0.6), 'halo', 1)]; halos[0].updateMorphTargets();
  const verre = surTete(vitre(SCREEN_Z + 0.0055, SCREEN_Y - HEAD_PIVOT, 0.1825, 0.1205, 0.0095), new THREE.MeshPhysicalMaterial({ color: '#000000', roughness: 0.2, metalness: 0, specularIntensity: 0.22, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }), 'vitre', 2);
  verre.material.name = 'vitre'; halos.push(verre);

  // Voyant de poitrine : il suit la plaque
  led = new THREE.Mesh(voyant(0.017, 0.0048, 0.0013, CHEST_Y), new THREE.MeshBasicMaterial({ color: P.light, toneMapped: false, side: THREE.DoubleSide }));
  led.name = 'voyant'; bones.chest.add(led);
  ledHalo = new THREE.Mesh(voyant(0.03, 0.0165, 0.0018, CHEST_Y, true), haloMat(0.3));
  ledHalo.name = 'halo'; bones.chest.add(ledHalo);
  // La pièce se reflète un peu dans la coque et la vitre, même le soir
  reflets = [[coque, 0.26], [metal, 0.4], [ballMat, 0.4], [verre.material, 3]];
  faceMeshes = [face, halos[0]];
  }

  const weights = Object.fromEntries(NOX_MORPHS.map((m) => [m, 0]));
  const state = {
    expr: {}, exprName: 'neutre', blinkT: 2, blink: 0, blinkDir: 0, glanceT: 3, glance: { lookL: 0, lookR: 0, lookU: 0, lookD: 0 },
    talk: null, viseme: {}, current: null, loco: 'idle', gesture: null, time: 0,
    spring: { x: 0, v: 0, z: 0, vz: 0, last: V(0, 0.8, 0), lastV: V(0, 0, 0) },
  };
  const apply = (w) => {
    rig?.face(w);
    for (const mesh of faceMeshes) NOX_MORPHS.forEach((m, i) => { mesh.morphTargetInfluences[i] = w[m]; });
  };
  const tip = new THREE.Vector3();
  const api = {
    root, bones, skeleton, clips, mixer, morphCount: NOX_MORPHS.length, meshes: { body: bodyMesh, face },
    motion,
    refletPiece(env) { for (const [m, k] of reflets) { m.envMap = env; m.envMapIntensity = k; m.needsUpdate = true; } },
    sourire(on) { rig?.sourire?.(on); }, // seul Codex en a un
    get seat() { return motion.seat; },
    get gesture() { return motion.gesture; },
    get expression() { return state.exprName; },
    get talking() { return !!state.talk; },
    blink() { if (!state.blinkDir) state.blinkDir = 1; }, // on cligne en changeant de regard, comme tout le monde
    cligne() { state.lent = true; state.blinkDir = 1; }, // NOX cligne : une fois, très lentement
    eyes(x, y) { state.glance = { lookL: Math.max(0, x), lookR: Math.max(0, -x), lookU: Math.max(0, y), lookD: Math.max(0, -y) }; state.glanceT = 0.5; }, // les yeux partent avant la tête
    setLocomotion: motion.setLocomotion, mains,
    play: motion.play,
    off: false, peek: false, veille: false, // éteint : tête et buste tombent ; peek : il rouvre un œil le temps d'une réplique
    setExpression(name) { if (api.off) name = api.veille ? 'veille' : api.peek ? 'oeil' : 'sommeil'; if (name !== state.exprName && SURSAUT[name]) ecrase.elan(SURSAUT[name]); state.exprName = name; state.expr = EXPRESSIONS[name] || {}; },
    say(text, onEnd, duration, env) {
      const seq = [];
      for (const ch of text) {
        const v = visemeOf(ch), punct = /[.,;:!?]/.test(ch);
        seq.push({ v: punct ? ' ' : v, d: punct ? 0.24 : (v === ' ' ? 0.07 : 0.078) });
      }
      seq.push({ v: ' ', d: 0.1 });
      state.talk = createTalk(seq, onEnd, duration, env);
    },
    setMorphs(obj) { Object.assign(weights, obj); apply(weights); },
    finit(dt) { if (!rig) mains.bras(dt); }, // les bras en dernier, après le regard
    update(dt, ensuite) {
      clearRot([bones.head, bones.chest, bones.spine, bones.arm_L, bones.arm_R, bones.forearm_L, bones.forearm_R]);
      motion.update(dt);
      if (state.placeX !== undefined && Math.hypot(root.position.x - state.placeX, root.position.z - state.placeZ) > 0.35) ressorts.pose(); // changé de place d'un coup (coupe au montage)
      state.placeX = root.position.x; state.placeZ = root.position.z;
      ecrase.update(dt, root.position.y + bones.hips.position.y * NOX_HEIGHT, api.off ? 0 : 0.007 * Math.sin((state.time || 0) * 1.9) + (state.talk ? 0.02 * (state.beat || 0) : 0));
      lifeBody(state, dt, { chest: bones.chest, spine: bones.spine, neck: bones.head });
      talkBody(state, dt, bones.head, null, 1.5 * (api.energy || 1), !rig && motion.handsFree ? [bones.forearm_L, bones.forearm_R, bones.arm_L, bones.arm_R] : null);
      const tilt = TILT[state.exprName] || [0, 0, 0], kt = 1 - Math.exp(-dt * 7);
      state.tilt = (state.tilt || [0, 0, 0]).map((x, i) => x + (tilt[i] - x) * kt);
      addRot(bones.head, ...state.tilt);
      state.off = (state.off || 0) + ((api.off ? (api.veille ? 0.5 : api.peek ? 0.45 : 1) : 0) - (state.off || 0)) * (1 - Math.exp(-dt * 3.2));
      if (state.off > 0.004) { addRot(bones.chest, 0.22 * state.off, 0, 0.1 * state.off); addRot(bones.head, 0.3 * state.off, 0, 0.2 * state.off); }
      ressorts.update(dt); // en dernier : gestes et parole passent par la même souplesse
      if (!rig) { mains.corps(dt); if (!ensuite) mains.bras(dt); }
      state.time += dt;
      state.blinkT -= dt;
      if (state.blinkT <= 0 && !state.blinkDir) { state.blinkDir = 1; state.blinkT = 2.4 + Math.random() * 3.4; }
      if (state.blinkDir) {
        state.blink += state.blinkDir * dt / (state.lent ? 0.3 : 0.055);
        if (state.blink >= 1) { state.blink = 1; state.blinkDir = -1; }
        if (state.blink <= 0) { state.blink = 0; state.blinkDir = 0; state.lent = false; }
      }
      state.glanceT -= dt;
      if (state.glanceT <= 0) {
        state.glanceT = 1.4 + Math.random() * 3;
        const gx = (Math.random() - 0.5) * 1.1, gy = (Math.random() - 0.5) * 0.6;
        state.glance = { lookL: Math.max(0, gx), lookR: Math.max(0, -gx), lookU: Math.max(0, gy), lookD: Math.max(0, -gy) };
      }
      state.viseme = {};
      if (state.talk) {
        const T = state.talk;
        if (stepTalk(T, dt)) { const f = T.onEnd; state.talk = null; f?.(); } else state.viseme = talkShape(VISEMES[T.seq[T.i].v] || {}, T);
      }
      const k = 1 - Math.exp(-dt * 9), kv = 1 - Math.exp(-dt * 20);
      const mouth = ['open', 'round', 'flat'];
      const sleeping = state.exprName === 'sommeil';
      for (const m of NOX_MORPHS) {
        let target = state.expr[m] || 0;
        if (m in state.glance && !sleeping) target += state.glance[m];
        if (state.talk && mouth.includes(m)) target = target * 0.15 + (state.viseme[m] || 0);
        else if (state.talk && m in TALK_EASE) target *= TALK_EASE[m]; // la bouche reste centrée quand il parle
        weights[m] += (target - weights[m]) * (state.talk ? kv : k);
      }
      const out = { ...weights };
      out.blinkL = Math.max(out.blinkL, state.blink); out.blinkR = Math.max(out.blinkR, state.blink);
      if (rig && api.gaze) { // un logo tourne moins la tête que Nox : ses yeux finissent de viser celui qui parle
        const [gx, gy] = api.gaze;
        out.lookL = Math.max(0, gx); out.lookR = Math.max(0, -gx); out.lookU = Math.max(0, gy); out.lookD = Math.max(0, -gy);
      }
      apply(out);
      if (rig) { rig.update(dt, { talking: !!state.talk, level: state.beat || 0, time: state.time }); return; }
      // Voyant : respiration lente, vif quand il parle
      const pulse = state.talk ? 0.72 + 0.28 * Math.sin(state.time * 24) : 0.82 + 0.18 * Math.sin(state.time * 2.2);
      led.material.color.set(P.light).multiplyScalar(pulse * 1.4);
      ledHalo.material.opacity = 0.3 * pulse;
      // Antenne souple
      const sp = state.spring;
      bones.antenna.getWorldPosition(tip);
      const vel = tip.clone().sub(sp.last).multiplyScalar(1 / (Math.max(dt, 1e-3) * NOX_HEIGHT));
      sp.last.copy(tip);
      const acc = vel.clone().sub(sp.lastV); sp.lastV.copy(vel);
      const inv = root.quaternion.clone().invert();
      acc.applyQuaternion(inv);
      const steps = Math.ceil(dt / 0.008), h = dt / steps; // pas fixes : stable même à faible cadence
      for (let i = 0; i < steps; i++) {
        sp.v += (-sp.x * 130 - sp.v * 7 + clamp(acc.z, -3, 3) * 26 / steps) * h; sp.x += sp.v * h;
        sp.vz += (-sp.z * 130 - sp.vz * 7 - clamp(acc.x, -3, 3) * 26 / steps) * h; sp.z += sp.vz * h;
      }
      // L'antenne dit l'humeur : lente au calme, penchée quand il doute ou pique, qui tremble quand il a peur, boule qui clignote rouge et cyan en colère.
      const mood = state.exprName, tt = state.time;
      const sway = mood === 'doute' ? 0.2 : mood === 'peur' ? 0.06 * Math.sin(tt * 30) : mood === 'neutre' || mood === 'sourire' ? 0.05 * Math.sin(tt * 1.3) : 0; // la peur fait trembler
      bones.antenna.rotation.set(clamp(sp.x, -0.5, 0.5) * -1, 0, clamp(sp.z, -0.5, 0.5) * -1 + sway);
      if (api.grey) { const b = state.ballM; if (b) { b.emissive.set('#000000'); b.emissiveIntensity = 0; b.color.set('#6f7378'); } led.material.color.set('#555b60'); return; } // hors ligne : antenne et voyant gris
      if (state.ballM && state.ballM.color.getHex() !== 0xffffff) state.ballM.color.set('#ffffff');
      const ballM = state.ballM ??= (() => { let m = null; root.traverse((o) => { if (o.material?.name === 'antenne') m = o.material; }); return m; })();
      if (ballM && mood === 'colere') { const on = Math.sin(tt * 38) > 0; ballM.emissive.set(on ? '#ff2a2a' : '#22e6ff'); ballM.emissiveIntensity = 0.9; }
      else if (ballM && ballM.emissiveIntensity !== 0.12) { ballM.emissive.set(P.ball); ballM.emissiveIntensity = 0.12; }
    },
  };
  root.scale.setScalar(NOX_HEIGHT * scale);
  ecrase = createEcrase(root); // la taille de base est connue : il peut se tasser et s'étirer autour d'elle
  // Points d'attache des objets (échelle compensée : objets réduits à 62 % dans ses mains)
  const holder = (bone, pos, rot, scale = 1) => { const g = new THREE.Group(); g.position.copy(pos); g.quaternion.copy(rot); g.scale.setScalar(scale); bones[bone].add(g); return g; };
  const handRot = (s) => new THREE.Quaternion().setFromAxisAngle(V(0, 0, 1), s * ARM_ANGLE).multiply(new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), Math.PI / 2));
  const palm = (s) => V(-s * 0.012, -0.065, 0.01).applyAxisAngle(V(0, 0, 1), s * ARM_ANGLE);
  const k = 0.62 / NOX_HEIGHT;
  api.sockets = {
    R: holder('hand_R', palm(-1), handRot(-1), k),
    L: holder('hand_L', palm(1), handRot(1), k),
    back: holder('chest', V(0, -0.03, -0.125), new THREE.Quaternion(), 0.72),
  };
  api.bagOptions = { straps: false };
  api.seatProp = { name: 'stool', z: 0 };
  api.hideForExport = () => { [...halos, ledHalo].forEach((h) => { h.visible = false; }); face.material.color.set('#ffffff'); }; // un fichier 3D n'accepte pas une couleur plus lumineuse que le blanc
  return api;
}
