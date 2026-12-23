// Adapte au squelette de Tobi des gestes filmés au format FBX « Rokoko Default » (pack gratuit « Everyday Actions 2 » d'Anderson Rohr).
// Usage : node tools/pack/lancer.mjs dossier-des-fbx   ->  ajoute les gestes rk_ dans src/mocap-mixamo.json, qui reste privé. Avec « mesure », n'écrit rien.
// Licence du pack : usage libre dans un projet, mais jamais redistribué. Ni les FBX ni les gestes adaptés ne vont dans le dépôt.
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import * as THREE from 'three';
import { FBXLoader } from 'three/addons/loaders/FBXLoader.js';
import { createCharacter } from '../../src/character.js';

const FPS = 20, SORTIE = 'src/mocap-mixamo.json', [dossier, mode] = process.argv.slice(2);
const GESTES = { // nom : [fichier, début, fin en secondes, hauteur sous laquelle la main de l'acteur est au repos (0 bassin, 1 tête)]
  rk_parle_assis_1: ['19_Seated_Conversation.fbx', 4, 7, 0.1],
  rk_parle_assis_2: ['19_Seated_Conversation.fbx', 7.6, 11.4, 0.1],
  rk_parle_assis_3: ['19_Seated_Conversation.fbx', 11.6, 16.6, 0.1],
  rk_parle_assis_4: ['20_Virtual_Meeting.fbx', 14.6, 21.2, 0.22],
};
const MAP = { hips: 'Hips', spine: 'Spine2', chest: 'Spine4', neck: 'Neck', head: 'Head' }, AIM = {};
for (const [n, S] of [['L', 'Left'], ['R', 'Right']]) {
  Object.assign(MAP, { [`shoulder_${n}`]: `${S}Shoulder`, [`arm_${n}`]: `${S}Arm`, [`forearm_${n}`]: `${S}ForeArm`, [`hand_${n}`]: `${S}Hand`, [`upleg_${n}`]: `${S}Thigh`, [`leg_${n}`]: `${S}Shin`, [`foot_${n}`]: `${S}Foot`, [`toe_${n}`]: `${S}Toe`, [`th_a_${n}`]: `${S}Finger1Metacarpal`, [`th_b_${n}`]: `${S}Finger1Proximal` });
  for (let i = 0; i < 4; i++) { const F = `${S}Finger${i + 2}`; Object.assign(MAP, { [`f${i}a_${n}`]: `${F}Proximal`, [`f${i}b_${n}`]: `${F}Medial`, [`f${i}c_${n}`]: `${F}Distal` }); AIM[`f${i}a_${n}`] = `f${i}b_${n}`; AIM[`f${i}b_${n}`] = `f${i}c_${n}`; }
  Object.assign(AIM, { [`shoulder_${n}`]: `arm_${n}`, [`arm_${n}`]: `forearm_${n}`, [`forearm_${n}`]: `hand_${n}`, [`hand_${n}`]: `f1a_${n}`, [`upleg_${n}`]: `leg_${n}`, [`leg_${n}`]: `foot_${n}`, [`foot_${n}`]: `toe_${n}`, [`th_a_${n}`]: `th_b_${n}` });
}
globalThis.document ||= { createElementNS: () => ({ addEventListener() {}, removeEventListener() {} }) }; // le chargeur prépare des images dont on n'a pas besoin
const dit = console.warn; console.warn = () => {};

const hero = createCharacter(); hero.root.updateMatrixWorld(true);
const T = hero.bones, V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const prive = existsSync(SORTIE) ? JSON.parse(readFileSync(SORTIE, 'utf8')) : null;
const profondeur = (n) => { let k = 0, x = T[n]; while (x.parent?.isBone) { k++; x = x.parent; } return k; };
const ordre = prive ? prive.bones : Object.keys(MAP).sort((a, b) => profondeur(a) - profondeur(b));
const sources = {};
function ouvre(f) {
  if (sources[f]) return sources[f];
  const b = readFileSync(`${dossier}/${f}`), o = new FBXLoader().parse(b.buffer.slice(b.byteOffset, b.byteOffset + b.length), ''), os = {};
  o.traverse((x) => { if (x.name && !os[x.name]) os[x.name] = x; });
  const mixer = new THREE.AnimationMixer(o); mixer.clipAction(o.animations[0]).play();
  const a = (t) => { mixer.setTime(t); o.updateMatrixWorld(true); };
  a(0); // le premier instant est la pose en T : c'est la pose de repos
  const q0 = {}, p0 = {}; for (const b2 of ordre) { if (!os[MAP[b2]]) throw new Error(`${f} : os ${MAP[b2]} introuvable`); q0[b2] = os[MAP[b2]].getWorldQuaternion(Q()); p0[b2] = os[MAP[b2]].getWorldPosition(V()); }
  const A = {}; for (const b2 of ordre) { A[b2] = Q(); const c = AIM[b2]; if (!c) { const p = T[b2].parent?.name; if (A[p]) A[b2].copy(A[p]); continue; }
    A[b2].setFromUnitVectors(T[c].getWorldPosition(V()).sub(T[b2].getWorldPosition(V())).normalize(), p0[c].clone().sub(p0[b2]).normalize()); }
  return (sources[f] = { os, a, q0, A });
}
const res = prive || { fps: FPS, bones: ordre, clips: {} };
for (const [nom, [f, debut, fin, bas]] of Object.entries(GESTES)) {
  const repos = { L: [], R: [] }, h = V(), y = (b) => s.os[MAP[b]].getWorldPosition(h).y;
  const s = ouvre(f), N = Math.round((fin - debut) * FPS), q = new Float32Array((N + 1) * ordre.length * 4), monde = {}, iq = Q(), suite = Object.fromEntries(ordre.map((b) => [b, []]));
  for (let i = 0; i <= N; i++) { s.a(debut + i / FPS);
    for (const n of ['L', 'R']) if ((y(`hand_${n}`) - y('hips')) / (y('head') - y('hips')) < bas) { const l = repos[n], d = l[l.length - 1]; if (d && i / FPS - d[1] < 0.2) d[1] = i / FPS; else l.push([i / FPS, i / FPS]); } // quand la main redescend, Tobi pose la sienne sur sa cuisse
    ordre.forEach((b, j) => {
      monde[b] = s.os[MAP[b]].getWorldQuaternion(Q()).multiply(s.q0[b].clone().invert()).multiply(s.A[b]);
      iq.copy(monde[b]); const p = T[b].parent?.isBone ? monde[T[b].parent.name] : null; if (p) iq.premultiply(p.clone().invert());
      if (b === 'hips') iq.identity(); // le bassin garde la place que lui donne la posture assise
      iq.toArray(q, (i * ordre.length + j) * 4); suite[b].push(iq.clone());
    }); }
  if (mode === 'mesure') { // combien chaque os bouge autour de sa position moyenne, en degrés
    const m = {}; for (const b of ['spine', 'chest', 'neck', 'head', 'shoulder_L', 'shoulder_R', 'arm_L', 'arm_R', 'forearm_R', 'hand_R']) { const x = suite[b], moy = Q().copy(x[0]); x.forEach((y, k) => moy.slerp(y, 1 / (k + 1))); const e = x.map((y) => y.angleTo(moy) * 57.3).sort((u, v) => u - v); m[b] = `${e[Math.floor(e.length / 2)].toFixed(1)} / ${e[e.length - 1].toFixed(1)}`; }
    console.log(nom, `${(fin - debut).toFixed(1)} s`, 'médiane / plus grand écart :', m); continue; }
  for (const n of ['L', 'R']) repos[n] = repos[n].filter(([a, b]) => b - a > 0.3).map(([a, b]) => [+Math.max(0, a - 0.3).toFixed(2), +(b - 0.1).toFixed(2)]); // la main vise la cuisse dès qu'elle redescend
  res.clips[nom] = { d: +(fin - debut).toFixed(3), r: repos, q: Buffer.from(Int16Array.from(q, (x) => Math.round(Math.max(-1, Math.min(1, x)) * 32767)).buffer).toString('base64'), p: Array.from({ length: (N + 1) * 3 }, (_, k) => [0, 0.538, -0.3][k % 3]) };
  console.log(nom, `${(fin - debut).toFixed(1)} s ajouté`, JSON.stringify(repos));
}
console.warn = dit;
if (mode !== 'mesure') writeFileSync(SORTIE, JSON.stringify(res));
