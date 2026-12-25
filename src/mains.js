// Une main posée sur un vrai objet : la souris, le haut de l'écran… Le bras se plie tout seul pour que le poignet arrive au bon endroit, même si le corps bouge.
// Marche pour Tobi, Nox et les logos : il suffit des os arm_, forearm_ et hand_.
import * as THREE from 'three';
import { addRot } from './talk.js';

const V = () => new THREE.Vector3(), Q = () => new THREE.Quaternion();
const S = V(), E = V(), W = V(), T = V(), E2 = V(), dir = V(), pole = V(), a1 = V(), b1 = V(), q = Q(), par = Q(), cur = Q(), Z = V(), F = V(), X = V(), Y = V(), mat = new THREE.Matrix4(), AXE = new THREE.Vector3(0, 0, 1), bout = V();
function tourneVers(os, de, vers) { // tourne un os pour que « de » (monde) pointe vers « vers »
  q.setFromUnitVectors(a1.copy(de).normalize(), b1.copy(vers).normalize());
  os.getWorldQuaternion(cur); os.parent.getWorldQuaternion(par); os.quaternion.copy(par.invert().multiply(q.multiply(cur)));
}

// Un doigt va toucher un vrai point (une touche, le dos du téléphone, le flanc de la souris). Trois phalanges dans un plan :
// on plie juste assez pour que la longueur tombe bien, puis on oriente le doigt vers sa cible. Repère de la main : f le long des doigts, v vers la paume, z vers le pouce.
const AX = { f: V(), v: V(), z: new THREE.Vector3(0, 0, 1) }, dt0 = V(), qa = Q(), qb = Q(), LONG = [0.072, 0.08, 0.074, 0.058]; // longueur des doigts, comme dans character.js
function plie(l1, l2, l3, d) { // pli de la deuxième phalange pour que la corde du doigt mesure d ; la dernière suit aux deux tiers
  let a = 0.06, b = 2; const corde = (k) => Math.hypot(l1 + l2 * Math.cos(k) + l3 * Math.cos(k * 1.66), l2 * Math.sin(k) + l3 * Math.sin(k * 1.66));
  for (let i = 0; i < 13; i++) { const m = (a + b) / 2; if (corde(m) > d) a = m; else b = m; } return (a + b) / 2;
}
function doigtVers(bones, n, s, angle, i, cible, k) {
  const os = ['a', 'b', 'c'].map((j) => bones[`f${i}${j}_${n}`]); if (!os[0]) return;
  AX.f.set(s * Math.sin(angle), -Math.cos(angle), 0); AX.v.set(-s * Math.cos(angle), -s * s * Math.sin(angle), 0);
  bones[`hand_${n}`].worldToLocal(dt0.copy(cible)).sub(os[0].position);
  const u = dt0.dot(AX.f), h = dt0.dot(AX.v), w = dt0.z, L = LONG[i], l1 = L * 0.44, l2 = L * 0.3, l3 = L * 0.26;
  const ecart = Math.max(-0.38, Math.min(0.38, Math.atan2(w, Math.max(0.012, Math.hypot(u, h * 0.6))))), U = Math.max(-0.02, u / Math.cos(ecart)), d = Math.min(L * 0.995, Math.max(L * 0.3, Math.hypot(U, h)));
  const b = plie(l1, l2, l3, d), c = b * 0.66, a = Math.max(-0.5, Math.min(1.65, Math.atan2(h, U) - Math.atan2(l2 * Math.sin(b) + l3 * Math.sin(b + c), l1 + l2 * Math.cos(b) + l3 * Math.cos(b + c))));
  qa.setFromAxisAngle(X.crossVectors(AX.f, AX.z).normalize(), ecart).multiply(qb.setFromAxisAngle(Y.crossVectors(AX.f, AX.v).normalize(), a)); os[0].quaternion.slerp(qa, k);
  os[1].quaternion.slerp(qb.setFromAxisAngle(Y, b), k); os[2].quaternion.slerp(qb.setFromAxisAngle(Y, c), k);
}
const t1 = V(), t2 = V(), tp = V(), td = V(), tm = V();
function pouceVers(bones, n, s, angle, cible, k, pole) { // deux phalanges : l'articulation du milieu reste du côté du pouce
  const A = bones[`th_a_${n}`], B = bones[`th_b_${n}`]; if (!A) return;
  t1.copy(B.position); t2.set(-s * 0.001, -0.036, 0.01).applyAxisAngle(AXE, s * angle); const l1 = t1.length(), l2 = t2.length();
  bones[`hand_${n}`].worldToLocal(td.copy(cible)).sub(A.position); const d = Math.max(Math.abs(l1 - l2) + 0.004, Math.min((l1 + l2) * 0.995, td.length())); td.normalize();
  if (pole) tp.set(...pole).applyAxisAngle(AXE, s * angle); else tp.set(0, 0, 1); tp.addScaledVector(td, -tp.dot(td)).normalize();
  const a = (l1 * l1 + d * d - l2 * l2) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - a * a)); tm.copy(td).multiplyScalar(a).addScaledVector(tp, h);
  qa.setFromUnitVectors(t1.normalize(), tp.copy(tm).normalize()); A.quaternion.slerp(qa, k);
  tp.copy(td).multiplyScalar(d).sub(tm).normalize().applyQuaternion(qa.invert()); B.quaternion.slerp(qb.setFromUnitVectors(t2.normalize(), tp), k);
}

// Repère du buste, pour les gestes devant soi (bras croisés, téléphone lu) : le milieu des épaules, puis droite, haut, avant.
export function devant(hero, x, y, z) {
  const { bones: b } = hero, g = V(), d = V(), l = V(), h = V(), f = V();
  return (o) => { b.arm_L.getWorldPosition(g); b.arm_R.getWorldPosition(d); l.subVectors(g, d).normalize(); h.set(0, 1, 0).applyQuaternion(b.chest.getWorldQuaternion(Q())); f.crossVectors(l, h).normalize(); h.crossVectors(f, l); return o.addVectors(g, d).multiplyScalar(0.5).addScaledVector(l, x).addScaledVector(h, y).addScaledVector(f, z); };
}

export function createMains(root, bones, { angle, hz = 7 }) {
  const M = { L: { w: 0, but: null, c: null }, R: { w: 0, but: null, c: null } }; let penche = 0, cote = 0;
  // D'une prise à une autre (téléphone, puis cuisse), la main sautait de 40 cm en une image. Elle part maintenant de là où elle est et rejoint la suivante en 0,3 s.
  const DUREE = 0.3, doigtsDe = (n) => ['0', '1', '2', '3'].flatMap((i) => ['a', 'b', 'c'].map((j) => bones[`f${i}${j}_${n}`])).concat(bones[`th_a_${n}`], bones[`th_b_${n}`]).filter(Boolean);
  function pont(n) {
    const hand = bones[`hand_${n}`], ch = bones.chest; hand.updateWorldMatrix(true, false); ch.updateWorldMatrix(true, false);
    return { t: 0, p: ch.worldToLocal(hand.getWorldPosition(V())), q: ch.getWorldQuaternion(Q()).invert().multiply(hand.getWorldQuaternion(Q())), d: doigtsDe(n).map((o) => [o, o.quaternion.clone()]) };
  }
  return {
    // c : { p: (out) => poignet voulu dans la chambre, doigts: [x, y, z], pouce: [x, y, z], courbe } ; null : le bras reprend sa pose
    // bouts(i, out) : le point que touche le doigt i (0 index … 3 auriculaire) ; pouceBout(out) ; coude: [dehors, haut, avant] : où part le coude
    pose(n, c, vite) { if (vite || !c) { if (vite) M[n].pont = null; } else if (M[n].c && M[n].c !== c && M[n].w > 0.05) M[n].pont = M[n].fin ? { ...M[n].fin, t: 0 } : null; M[n].but = c; if (c) M[n].c = c; if (vite) M[n].w = c ? 1 : 0; },
    tient(n) { return !!M[n].but; }, prise(n) { return M[n].but; },
    range() { for (const m of Object.values(M)) { m.but = m.c = m.pont = m.fin = null; m.w = 0; } penche = cote = 0; },
    update(dt) { this.corps(dt); this.bras(dt); },
    corps(dt) { // d'abord le buste : il se penche si l'objet est trop loin
      for (const m of Object.values(M)) if (m.but?.tant && !m.but.tant()) m.but = null; // la posture est finie : le bras redescend
      if (!M.L.c && !M.R.c && penche < 0.002) return;
      let loin = 0, versLui = 0; // trop loin pour son bras : il se penche, comme tout le monde
      for (const n of ['L', 'R']) { const m = M[n]; if (!m.but) continue; root.updateMatrixWorld(true); bones[`arm_${n}`].getWorldPosition(S); bones[`forearm_${n}`].getWorldPosition(E); bones[`hand_${n}`].getWorldPosition(W); m.c.p(T); const bras = S.distanceTo(E) + E.distanceTo(W); const besoin = (S.distanceTo(T) / bras - (m.c.aise ?? 0.9)) * (m.c.penche ?? 1.1); if (besoin > loin) { loin = besoin; if (m.c.vers) { X.subVectors(T, S).applyQuaternion(q.copy(root.quaternion).invert()); versLui = Math.max(-1.1, Math.min(1.1, Math.atan2(X.x, X.z))); } else versLui = 0; } }
      penche += (Math.min(0.62, loin) - penche) * (1 - Math.exp(-dt * hz * 0.7)); cote += (versLui - cote) * (1 - Math.exp(-dt * hz));
      if (penche > 0.002 && !bones.spine) { addRot(bones.chest, penche, 0, 0); addRot(bones.head, -penche * 0.55, 0, 0); } // Nox : un seul os pour le buste, il se plie d'un bloc et garde la tête levée
      else if (penche > 0.002) { const cx = Math.cos(cote), cz = -Math.sin(cote); addRot(bones.spine, penche * 0.6 * cx, 0, penche * 0.6 * cz); addRot(bones.chest, penche * 0.4 * cx, 0, penche * 0.4 * cz); /* vers : il se penche du côté de l'objet, pas droit devant lui */ if (bones.neck) addRot(bones.neck, -penche * 0.45, 0, 0); }
    },
    bras(dt) { // puis les bras, une fois que le regard et la respiration ont fini de tourner le buste : avant, la main quittait l'objet de plusieurs centimètres
      if (!M.L.c && !M.R.c) return;
      for (const [n, s] of [['L', 1], ['R', -1]]) {
        const m = M[n]; if (m.but) m.w += (1 - m.w) * (1 - Math.exp(-dt * hz)); else m.w = Math.max(0, m.w - (dt * hz) / 2.9); // il lâche : le bras redescend en 0,4 s, sans à-coup
        if (!m.c) continue; if (!m.but && m.w < 0.01) { m.c = m.pont = m.fin = null; m.w = 0; continue; }
        const k = m.w > 0.995 ? 1 : m.w * m.w * (3 - 2 * m.w), arm = bones[`arm_${n}`], fore = bones[`forearm_${n}`], hand = bones[`hand_${n}`];
        root.updateMatrixWorld(true); arm.getWorldPosition(S); fore.getWorldPosition(E); hand.getWorldPosition(W);
        const L1 = S.distanceTo(E), L2 = E.distanceTo(W); m.c.p(T); const fy = T.y, fx = T.x; T.lerpVectors(W, T, k);
        const pt = m.pont; let kp = 1; if (pt) { pt.t += dt / DUREE; const u = Math.min(1, pt.t); kp = u * u * (3 - 2 * u); bones.chest.updateWorldMatrix(true, false); T.lerpVectors(X.copy(pt.p).applyMatrix4(bones.chest.matrixWorld), T, kp); }
        if (fx > 0.68 && fy > 0.74 && fy < 1 && T.y < fy) T.y += (Math.min(fy, 0.83) - Math.min(fy, T.y)) * THREE.MathUtils.smoothstep(T.x, 0.58, 0.7); // vers le bureau, la main passe au-dessus du bord, jamais à travers
        dir.subVectors(T, S); const d = Math.max(Math.abs(L1 - L2) * 1.05, Math.min((L1 + L2) * 0.992, dir.length())); dir.normalize();
        if (m.c.coude) pole.set(s * m.c.coude[0], m.c.coude[1], m.c.coude[2]).applyQuaternion(root.quaternion); else { pole.subVectors(E, S).addScaledVector(X.set(s, 0, 0).applyQuaternion(root.quaternion), L1 * 0.25); pole.y -= L1 * 0.3; } pole.addScaledVector(dir, -pole.dot(dir)).normalize(); // le coude reste vers le bas et vers l'extérieur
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
        if (m.c.bouts || m.c.pouceBout) { // chaque doigt va chercher son vrai point de contact
          hand.updateMatrixWorld(true);
          if (m.c.bouts) for (let i = 0; i < 4; i++) if (m.c.bouts(i, bout)) doigtVers(bones, n, s, angle, i, bout, k);
          if (m.c.pouceBout && m.c.pouceBout(bout)) pouceVers(bones, n, s, angle, bout, k, m.c.poucePole);
        }
        if (pt) { fore.updateWorldMatrix(true, false); cur.copy(pt.q).premultiply(bones.chest.getWorldQuaternion(par)).premultiply(fore.getWorldQuaternion(par).invert()); hand.quaternion.slerpQuaternions(cur, q.copy(hand.quaternion), kp); for (const [o, d] of pt.d) o.quaternion.slerpQuaternions(d, q.copy(o.quaternion), kp); if (kp >= 1) m.pont = null; }
        m.fin = pont(n); // où est vraiment la main, pour partir de là au prochain changement
      }
    },
  };
}
