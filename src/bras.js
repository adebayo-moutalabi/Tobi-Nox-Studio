// Une main qui va d'un endroit à un autre : on donne des poses clés (à côté de la tête, sur la joue, vers le bureau…), le trajet se fait tout seul.
// Le coude et l'épaule suivent (src/mains.js). Les poses sont dans le repère du buste : elles bougent avec lui.
import * as THREE from 'three';
import { devant } from './mains.js';

const V = () => new THREE.Vector3(), AXE = new THREE.Vector3(0, 0, 1);
const lisse = (u) => u * u * (3 - 2 * u);
export const ALLURE = { doux: lisse, frappe: (u) => u ** 2.4, arrive: (u) => 1 - (1 - u) ** 3 };

export function createBras(hero, n, angle = 0.46) {
  const s = n === 'L' ? 1 : -1, O = V(), L = V(), H = V(), F = V(), a = V(), b = V(), X = V(), Y = V(), Z = V(), M = new THREE.Matrix4(), q0 = new THREE.Quaternion(), q1 = new THREE.Quaternion(), qk = new THREE.Quaternion();
  const o = devant(hero, 0, 0, 0), l = devant(hero, 1, 0, 0), h = devant(hero, 0, 1, 0), f = devant(hero, 0, 0, 1);
  const buste = () => { o(O); l(L).sub(O); h(H).sub(O); f(F).sub(O); };
  const monde = (out, x, y, z) => out.set(0, 0, 0).addScaledVector(L, x).addScaledVector(H, y).addScaledVector(F, z);
  const oriente = (q, doigts, paume) => { // doigts et paume dans la chambre ; le pouce s'en déduit
    Y.copy(doigts).normalize(); if (s > 0) Z.crossVectors(paume, Y); else Z.crossVectors(Y, paume); Z.normalize(); Y.negate(); X.crossVectors(Y, Z); return q.setFromRotationMatrix(M.makeBasis(X, Y, Z));
  };
  const S = { actif: false, t: 1, dur: 1, allure: lisse, vers: null, via: null, de: { p: V(), q: new THREE.Quaternion() }, courbe: 0.3, courbe0: 0.3 };
  const c = { doigts: [0, -1, 0], pouce: [0, 0, 1], courbe: 0.3, coude: [0.6, -1, 0.1], penche: 0 };
  function calcule(out) {
    buste(); const u = Math.min(1, S.t / S.dur), k = S.allure(u);
    S.vers.lieu(b); S.vers.sens(q1); // l'arrivée peut bouger : la joue suit la tête
    a.copy(O).addScaledVector(L, S.de.p.x).addScaledVector(H, S.de.p.y).addScaledVector(F, S.de.p.z);
    M.makeBasis(L, H, F); q0.setFromRotationMatrix(M).multiply(S.de.q);
    if (S.via) { X.copy(O).addScaledVector(L, S.via[0]).addScaledVector(H, S.via[1]).addScaledVector(F, S.via[2]); const w = 1 - k; out.set(0, 0, 0).addScaledVector(a, w * w).addScaledVector(X, 2 * w * k).addScaledVector(b, k * k); } else out.lerpVectors(a, b, k);
    qk.slerpQuaternions(q0, q1, k); Y.set(0, -1, 0).applyQuaternion(qk).toArray(c.doigts); Z.set(0, 0, 1).applyQuaternion(qk).toArray(c.pouce);
    c.courbe = S.courbe0 + (S.courbe - S.courbe0) * k; return out;
  }
  c.p = calcule;
  return {
    c, get actif() { return S.actif; }, get lieu() { return calcule(V()); },
    // pose du buste : [gauche, haut, avant] pour le poignet ; doigts et paume dans le même repère
    buste: (p, doigts, paume) => ({ lieu: (v) => { v.copy(O).addScaledVector(L, p[0]).addScaledVector(H, p[1]).addScaledVector(F, p[2]); }, sens: (q) => oriente(q, monde(V(), ...doigts), monde(V(), ...paume)) }),
    // pose dans la chambre : p, doigts et paume sont des fonctions
    monde: (p, doigts, paume) => ({ lieu: (v) => p(v), sens: (q) => oriente(q, doigts(V()), paume(V())) }),
    va(vers, dur = 0.4, { allure = 'doux', via = null, courbe = 0.3, coude } = {}) {
      buste(); const P = V(), Q = new THREE.Quaternion();
      if (S.actif) { calcule(P); Q.copy(qk); S.courbe0 = c.courbe; } else { const m = hero.bones[`hand_${n}`]; m.getWorldPosition(P); m.getWorldQuaternion(Q).multiply(new THREE.Quaternion().setFromAxisAngle(AXE, s * angle)); S.courbe0 = 0.3; } // part de là où est vraiment sa main
      P.sub(O); S.de.p.set(P.dot(L), P.dot(H), P.dot(F)); S.de.q.setFromRotationMatrix(M.makeBasis(L, H, F)).invert().multiply(Q);
      Object.assign(S, { t: 0, dur, allure: ALLURE[allure], vers, via, courbe, actif: true }); if (coude) c.coude = coude;
      hero.mains.pose(n, c, true); return dur;
    },
    lache() { if (S.actif) hero.mains.pose(n, null); S.actif = false; },
    range() { S.actif = false; },
    update(dt) { if (S.actif) S.t += dt; },
  };
}
