// Les mains de Tobi sur lui-même ou sur le bureau.
//   TOBI frotte yeux | stop : au réveil, lunettes relevées sur le front, les deux poings sur les yeux ; « stop » remet les lunettes.
//   TOBI appuie bureau | stop : debout, les deux mains à plat sur le bureau, penché en avant.
//   TOBI main ventre | capuche | stop : la main gauche sur le ventre, ou qui ajuste le bord de la capuche.
import * as THREE from 'three';
import { createBras } from './bras.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), OREILLE = V(0, -0.045, -0.05);
export function createMainsVisage(v) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi.hero, tete = H.bones.head, buste = H.bones.chest, lun = H.glasses, base = lun.position.clone();
  const B = { L: createBras(H, 'L'), R: createBras(H, 'R') }, S = { t: 0, frotte: 0, haut: 0, but: 0 }, inv = H.skeleton.boneInverses[H.skeleton.bones.indexOf(tete)];
  const REL = new THREE.Matrix4(), TM = new THREE.Matrix4(), retient = () => { buste.updateWorldMatrix(true, true); REL.copy(buste.matrixWorld).invert().multiply(tete.matrixWorld); }, vraie = () => { buste.updateWorldMatrix(true, false); return TM.multiplyMatrices(buste.matrixWorld, REL); }; // la tête telle qu'elle est à l'image (voir claque.js)
  retient(); const dirT = (o, x, y, z) => o.set(x, y, z).transformDirection(vraie());
  // Le poing contre la paupière : le poignet est en bas, sur le côté ; les phalanges touchent l'œil et tournent en petits ronds.
  const poing = (s) => { const F = V(-s * 0.5, 0.74, -0.45).normalize(), Pm = V(-s * 0.42, 0.2, -0.88).normalize(), oeil = V(s * 0.068, 1.574, 0.214).applyMatrix4(inv);
    return B[s > 0 ? 'L' : 'R'].monde((o) => { const a = S.t * 13 + (s > 0 ? 0 : 1.3), r = 0.0075 * S.frotte; o.copy(oeil); o.x += s * r * Math.cos(a); o.y += r * Math.sin(a); o.applyMatrix4(vraie()); return o.addScaledVector(dirT(V(), ...F.toArray()), -0.088).addScaledVector(dirT(V(), ...Pm.toArray()), -0.036); }, (o) => dirT(o, ...F.toArray()), (o) => dirT(o, ...Pm.toArray())); };
  const POING = { L: poing(1), R: poing(-1) };
  const branche = (s) => B[s > 0 ? 'L' : 'R'].monde((o) => { o.set(s * 0.2, 0.05 + 0.1 * S.haut, 0.16).applyMatrix4(vraie()); return o; }, (o) => dirT(o, -s * 0.35, 0.75, 0.2), (o) => dirT(o, -s, 0, -0.2)); // les doigts sur les branches, pour redescendre les lunettes
  const BRANCHE = { L: branche(1), R: branche(-1) };
  const plat = (s) => B[s > 0 ? 'L' : 'R'].monde((o) => o.set(0.835, 0.79, tobi.hero.root.position.z - (s > 0 ? 0.19 : -0.08)), (o) => o.set(0.95, -0.2, s > 0 ? 0.14 : -0.42), (o) => o.set(-0.2, -0.95, 0)); // face au bureau, sa gauche est vers la fenêtre ; la droite reste à côté de Nox, posé au bout du bureau
  const PLAT = { L: plat(1), R: plat(-1) };
  const ventre = B.L.buste([0.12, -0.3, 0.232], [-0.86, -0.26, 0.24], [-0.1, 0, -1]);
  const capuche = B.L.monde((o) => { o.set(0.226, 1.545 + 0.007 * Math.sin(S.t * 5.2), 0.112).applyMatrix4(inv).applyMatrix4(vraie()); return o.addScaledVector(dirT(V(), -0.12, 0.93, 0.1), -0.075); }, (o) => dirT(o, -0.12, 0.93, 0.1), (o) => dirT(o, -0.9, -0.1, -0.35)); // il pince le bord de sa capuche et l'ajuste
  const pose = (P, dur, o) => { B.L.va(P.L, dur, o); return B.R.va(P.R, dur, o); }, lache = () => { B.L.lache(); B.R.lache(); };
  return {
    async frotte(k) {
      if (k === 'stop') { S.frotte = 0; await v.wait(pose(BRANCHE, 0.3, { courbe: 0.55, coude: [0.8, -1, 0.1] })); S.but = 0; await v.wait(0.3); lache(); return v.wait(0.2); }
      S.but = S.haut = 1; S.frotte = 1; return v.wait(pose(POING, 0.02, { courbe: 1.2, coude: [0.7, -1, 0.35] })); // il est déjà en train de se frotter les yeux
    },
    async appuie(k) {
      for (const b of Object.values(B)) { b.c.penche = k === 'stop' ? 0 : 1; b.c.aise = 0.93; }
      if (k === 'stop') { lache(); return v.wait(0.35); } return v.wait(pose(PLAT, 0.45, { allure: 'arrive', courbe: 0.06, coude: [0.7, -0.5, -0.5] }));
    },
    async ventre(k) { if (k === 'capuche') { B.L.c.penche = 0; return v.wait(B.L.va(capuche, 0.45, { via: [0.36, -0.05, 0.3], courbe: 0.75, coude: [1, -0.8, 0.1] })); } if (k === 'stop') { B.L.lache(); return v.wait(0.3); } B.L.c.penche = 0; return v.wait(B.L.va(ventre, 0.6, { courbe: 0.2, coude: [0.9, -0.8, -0.2] })); },
    range() { B.L.range(); B.R.range(); S.frotte = S.haut = S.but = 0; H.paupieres = 0; this.lunettes(); },
    lunettes() { // relevées : elles pivotent autour des oreilles et se posent sur le front
      const k = S.haut, a = -0.62 * k, c = Math.cos(a), s = Math.sin(a), dy = -OREILLE.y, dz = -OREILLE.z; lun.rotation.x = a;
      lun.position.set(base.x, base.y + OREILLE.y + dy * c - dz * s + 0.012 * k, base.z + OREILLE.z + dy * s + dz * c + 0.036 * k);
    },
    update(dt) { S.t += dt; retient(); H.paupieres += (S.frotte - H.paupieres) * (1 - Math.exp(-dt * (S.frotte ? 40 : 7))); if (H.paupieres < 0.01) H.paupieres = 0; B.L.update(dt); B.R.update(dt); if (S.haut !== S.but) { S.haut += Math.sign(S.but - S.haut) * Math.min(Math.abs(S.but - S.haut), dt / 0.26); } if (S.haut || lun.rotation.x) this.lunettes(); },
  };
}
