// Une main posée sur un vrai objet : la souris, le haut de l'écran… Le bras se plie tout seul pour que le poignet arrive au bon endroit, même si le corps bouge.
// Marche pour Tobi, Nox et les logos : il suffit des os arm_, forearm_ et hand_.
import * as THREE from 'three';
import { addRot } from './talk.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const S = V(), E = V(), W = V(), T = V(), E2 = V(), dir = V(), pole = V(), a1 = V(), b1 = V(), q = Q(), par = Q(), cur = Q(), Z = V(), F = V(), X = V(), Y = V(), mat = new THREE.Matrix4(), AXE = new THREE.Vector3(0, 0, 1);
function tourneVers(os, de, vers) { // tourne un os pour que « de » (monde) pointe vers « vers »
  q.setFromUnitVectors(a1.copy(de).normalize(), b1.copy(vers).normalize());
  os.getWorldQuaternion(cur); os.parent.getWorldQuaternion(par); os.quaternion.copy(par.invert().multiply(q.multiply(cur)));
}

// Repère du buste, pour les gestes devant soi (bras croisés, téléphone lu) : le milieu des épaules, puis droite, haut, avant.
export function devant(hero, x, y, z) {
  const { bones: b } = hero, g = V(), d = V(), l = V(), h = V(), f = V();
  return (o) => { b.arm_L.getWorldPosition(g); b.arm_R.getWorldPosition(d); l.subVectors(g, d).normalize(); h.set(0, 1, 0).applyQuaternion(b.chest.getWorldQuaternion(Q())); f.crossVectors(l, h).normalize(); h.crossVectors(f, l); return o.addVectors(g, d).multiplyScalar(0.5).addScaledVector(l, x).addScaledVector(h, y).addScaledVector(f, z); };
}

export function createMains(root, bones, { angle, hz = 7 }) {
  const M = { L: { w: 0, but: null, c: null }, R: { w: 0, but: null, c: null } }; let penche = 0;
  return {
    // c : { p: (out) => poignet voulu dans la chambre, doigts: [x, y, z], pouce: [x, y, z], courbe } ; null : le bras reprend sa pose
    pose(n, c, vite) { M[n].but = c; if (c) M[n].c = c; if (vite) M[n].w = c ? 1 : 0; },
    tient(n) { return !!M[n].but; },
    range() { for (const m of Object.values(M)) { m.but = m.c = null; m.w = 0; } penche = 0; },
    update(dt) {
      for (const m of Object.values(M)) if (m.but?.tant && !m.but.tant()) m.but = null; // la posture est finie : le bras redescend
      if (!M.L.c && !M.R.c && penche < 0.002) return;
      let loin = 0; // trop loin pour son bras : il se penche, comme tout le monde
      for (const n of ['L', 'R']) { const m = M[n]; if (!m.but) continue; root.updateMatrixWorld(true); bones[`arm_${n}`].getWorldPosition(S); bones[`forearm_${n}`].getWorldPosition(E); bones[`hand_${n}`].getWorldPosition(W); m.c.p(T); const bras = S.distanceTo(E) + E.distanceTo(W); loin = Math.max(loin, (S.distanceTo(T) / bras - 0.9) * (m.c.penche ?? 1.1)); }
      penche += (Math.min(0.62, loin) - penche) * (1 - Math.exp(-dt * hz * 0.7));
      if (penche > 0.002) { addRot(bones.spine, penche * 0.6, 0, 0); addRot(bones.chest, penche * 0.4, 0, 0); if (bones.neck) addRot(bones.neck, -penche * 0.45, 0, 0); }
      for (const [n, s] of [['L', 1], ['R', -1]]) {
        const m = M[n]; m.w += ((m.but ? 1 : 0) - m.w) * (1 - Math.exp(-dt * hz));
        if (!m.c) continue; if (!m.but && m.w < 0.01) { m.c = null; m.w = 0; continue; }
        const k = m.w > 0.995 ? 1 : m.w * m.w * (3 - 2 * m.w), arm = bones[`arm_${n}`], fore = bones[`forearm_${n}`], hand = bones[`hand_${n}`];
        root.updateMatrixWorld(true); arm.getWorldPosition(S); fore.getWorldPosition(E); hand.getWorldPosition(W);
        const L1 = S.distanceTo(E), L2 = E.distanceTo(W); m.c.p(T); T.lerpVectors(W, T, k);
        dir.subVectors(T, S); const d = Math.max(Math.abs(L1 - L2) * 1.05, Math.min((L1 + L2) * 0.992, dir.length())); dir.normalize();
        pole.subVectors(E, S).addScaledVector(X.set(s, 0, 0).applyQuaternion(root.quaternion), L1 * 0.25); pole.y -= L1 * 0.3; pole.addScaledVector(dir, -pole.dot(dir)).normalize(); // le coude reste vers le bas et vers l'extérieur
        const a = (L1 * L1 + d * d - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a));
        E2.copy(S).addScaledVector(dir, a).addScaledVector(pole, h); T.copy(S).addScaledVector(dir, d);
        tourneVers(arm, E.sub(S), F.subVectors(E2, S)); arm.updateMatrixWorld(true);
        fore.getWorldPosition(E); hand.getWorldPosition(W); tourneVers(fore, W.sub(E), F.subVectors(T, E)); fore.updateMatrixWorld(true);
        if (m.c.doigts) {
          Z.set(...m.c.pouce).normalize(); F.set(...m.c.doigts); F.addScaledVector(Z, -F.dot(Z)).normalize(); Y.copy(F).negate(); X.crossVectors(Y, Z);
          cur.setFromRotationMatrix(mat.makeBasis(X, Y, Z)).multiply(q.setFromAxisAngle(AXE, -s * angle)); fore.getWorldQuaternion(par); hand.quaternion.slerp(par.invert().multiply(cur), k);
        }
        if (m.c.courbe != null) for (let i = 0; i < 4; i++) for (const [j, f] of [['a', 1], ['b', 1.1], ['c', 0.7]]) { // les doigts épousent l'objet ; l'index appuie quand il clique
          const os = bones[`f${i}${j}_${n}`]; if (os) os.quaternion.slerp(q.setFromAxisAngle(AXE, -s * f * (m.c.courbe + (i === 0 ? m.c.clic || 0 : 0) * 0.5)), k);
        }
      }
    },
  };
}
