// S'asseoir pour de vrai : les cuisses posées sur le siège, les pieds au sol, le bassin qui bascule, et jamais deux jambes identiques.
// Les jambes sont résolues depuis le sol : quand le bassin bouge, les pieds restent où ils sont, comme chez quelqu'un d'assis.
import * as THREE from 'three';
import { addRot } from './talk.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const S = V(), E = V(), W = V(), T = V(), dir = V(), pole = V(), a1 = V(), b1 = V(), q = Q(), cur = Q(), par = Q(), qr = Q(), E3 = new THREE.Euler(0, 0, 0, 'YXZ');
function tourneVers(os, de, vers) {
  q.setFromUnitVectors(a1.copy(de).normalize(), b1.copy(vers).normalize());
  os.getWorldQuaternion(cur); os.parent.getWorldQuaternion(par); os.quaternion.copy(par.invert().multiply(q.multiply(cur)));
}
// bassin : bascule (− vers l'arrière), roulis ; dos : colonne et poitrine ; pieds : [écart, avance, talon levé, ouverture, écart du genou] pour chaque jambe
const POSTURES = {
  travail: { recul: 0.004, bas: 0.012, bassin: -0.1, roulis: 0.012, dos: [0.13, 0.08], tete: -0.02, L: [0.115, 0.075, 0, 0.12, 0.5], R: [0.125, -0.07, 0.3, 0.16, 0.6] },
  detendu: { recul: -0.03, bas: 0.02, bassin: -0.26, roulis: -0.022, dos: [0.1, 0.12], tete: 0.05, L: [0.15, 0.13, 0, 0.26, 0.75], R: [0.13, -0.015, 0, 0.2, 0.6] },
  lit: { recul: 0.03, bas: 0.0, bassin: -0.14, roulis: 0.018, dos: [0.1, 0.08], tete: 0, L: [0.125, 0.05, 0, 0.16, 0.5], R: [0.13, -0.05, 0.16, 0.2, 0.5] },
};
const mele = (a, b, k) => (Array.isArray(a) ? a.map((x, i) => x + (b[i] - x) * k) : a + (b - a) * k);

// Les mains au repos sur les cuisses : la paume posée, les doigts qui tombent vers le genou. Jamais à la même hauteur des deux côtés.
export function mainsPosees(root, bones, libre) {
  const A = V(), B = V(), H = V(), droite = V();
  const pose = (n, s, u, rentre) => { const c = { doigts: [0, 0, 0], pouce: [0, 0, 0], courbe: 0.34, penche: 0, coude: [0.55, -0.8, -0.5], tant: () => libre(n) };
    c.p = (out) => { bones[`upleg_${n}`].getWorldPosition(A); bones[`leg_${n}`].getWorldPosition(B); H.set(0, 1, 0); droite.set(-s, 0, 0).applyQuaternion(root.getWorldQuaternion(q)); B.sub(A); const L = B.length(); B.divideScalar(L); H.addScaledVector(B, -H.dot(B)).normalize();
      for (let i = 0; i < 3; i++) { c.doigts[i] = B.getComponent(i) + droite.getComponent(i) * rentre - H.getComponent(i) * 0.16; c.pouce[i] = droite.getComponent(i) - H.getComponent(i) * 0.12; }
      return out.copy(A).addScaledVector(B, L * u).addScaledVector(H, 0.128).addScaledVector(droite, -0.012); };
    return c; };
  return { L: pose('L', 1, 0.36, 0.3), R: pose('R', -1, 0.5, 0.5) };
}

export function createAssise(root, bones) {
  const base = V(), ecrit = V(); let w = 0, t = 0, P = null, touche = false;
  return {
    get poids() { return w; },
    // etat : { assis, part (0 à 1 : la descente a commencé), pose, haut (siège plus haut que la chaise) }
    update(dt, etat) {
      const hips = bones.hips;
      if (!touche || hips.position.distanceToSquared(ecrit) > 1e-12) base.copy(hips.position); // le mixeur ne réécrit pas toujours la position : on ne cumule jamais
      w += ((etat.assis ? 1 : 0) - w) * (1 - Math.exp(-dt * (etat.assis ? 9 : 13)));
      if (w < 0.004) { w = 0; P = null; if (touche) { hips.position.copy(base); touche = false; } return; }
      t += dt; const but = POSTURES[etat.haut > 0.05 ? 'lit' : etat.pose === 'type' ? 'travail' : 'detendu'], k = 1 - Math.exp(-dt * 4.5);
      if (!P) P = structuredClone(but); else for (const c in but) P[c] = mele(P[c], but[c], k);
      const e = w * w * (3 - 2 * w), vie = Math.sin(t * 0.37) + 0.5 * Math.sin(t * 0.91 + 1.3); // il se replace un peu, sans rythme visible
      hips.position.copy(base); hips.position.y -= P.bas * e; hips.position.z += (P.recul + 0.003 * vie) * e; hips.position.x += 0.004 * vie * e; ecrit.copy(hips.position); touche = true;
      addRot(hips, P.bassin * e, 0, (P.roulis + 0.008 * vie) * e); addRot(bones.spine, P.dos[0] * e, 0, -P.roulis * 0.7 * e); addRot(bones.chest, P.dos[1] * e, 0, -(P.roulis * 0.5 + 0.006 * vie) * e); if (bones.neck) addRot(bones.neck, P.tete * e, 0, 0);
      root.updateMatrixWorld(true); root.getWorldQuaternion(qr); const sol = -root.position.y;
      for (const [n, s] of [['L', 1], ['R', -1]]) {
        const [ecart, avance, talon, ouvre, genou] = P[n], up = bones[`upleg_${n}`], leg = bones[`leg_${n}`], foot = bones[`foot_${n}`];
        up.getWorldPosition(S); leg.getWorldPosition(E); foot.getWorldPosition(W); const L1 = S.distanceTo(E), L2 = E.distanceTo(W);
        const tape = n === 'L' ? Math.max(0, Math.sin(t * 0.23 + 2) - 0.8) * 5 * Math.max(0, Math.sin(t * 15)) * 0.045 : 0; // de temps en temps, le pied bat la mesure
        const lev = talon + tape; T.set(s * ecart, sol + 0.125 + Math.sin(lev) * 0.105, avance - (1 - Math.cos(lev)) * 0.1).applyMatrix4(root.matrixWorld);
        T.lerpVectors(W, T, e); dir.subVectors(T, S); const d = Math.max(Math.abs(L1 - L2) * 1.05, Math.min((L1 + L2) * 0.995, dir.length())); dir.normalize();
        pole.set(s * genou * 0.35, 0.75, 1).applyQuaternion(qr); pole.addScaledVector(dir, -pole.dot(dir)).normalize();
        const a = (L1 * L1 + d * d - L2 * L2) / (2 * d), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)); T.copy(S).addScaledVector(dir, d);
        const G = dir.multiplyScalar(a).addScaledVector(pole, h).add(S); G.lerpVectors(E, G, e); // le genou
        tourneVers(up, E.sub(S), G.clone().sub(S)); up.updateMatrixWorld(true);
        leg.getWorldPosition(E); foot.getWorldPosition(W); tourneVers(leg, W.sub(E), T.sub(E)); leg.updateMatrixWorld(true);
        leg.getWorldQuaternion(par); cur.copy(qr).multiply(q.setFromEuler(E3.set(lev, s * ouvre, 0))); foot.quaternion.slerp(par.invert().multiply(cur), e); // la semelle reste à plat
        const toe = bones[`toe_${n}`]; if (toe) toe.quaternion.slerp(q.setFromEuler(E3.set(-lev, 0, 0)), e);
      }
    },
  };
}
