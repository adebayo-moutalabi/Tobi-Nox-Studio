// Le stylo du bureau, que Tobi attrape de la main droite et tient dans son poing, comme une arme ridicule.
//   STYLO pose | range ; TOBI attrape stylo ; TOBI stylo serre | brandit | baisse | lache
import * as THREE from 'three';
import { createBras } from './bras.js';
import { Part, V as P3 } from './lowpoly.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = 0.46;
function modele() { // un stylo à bille bleu, couché le long de l'axe y, la pointe vers le haut
  const p = new Part(), tour = (L, color) => p.loft(L.map(([y, r]) => Array.from({ length: 10 }, (_, j) => P3(r * Math.cos(j * 0.6283), y, r * Math.sin(j * 0.6283)))), { color, skin: 'x', vary: 0.02, capStart: true, capEnd: true });
  tour([[-0.075, 0.0056], [-0.07, 0.0072], [-0.02, 0.0072], [-0.018, 0.0062]], '#2458c9'); tour([[-0.02, 0.0062], [0.062, 0.0062]], '#f1eee6'); tour([[0.062, 0.0062], [0.084, 0.0028], [0.092, 0.0011]], '#2458c9');
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(p.c, 3)); g.computeVertexNormals();
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.42 })); m.castShadow = true; m.name = 'stylo'; return m;
}
export function createStylo(v) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi.hero, bras = createBras(H, 'R'), m = modele(); m.visible = false; let main = false;
  const POSE = V(0.842, 0.7525, -0.6), CAP = 0.35; // couché sur le bureau, à sa droite
  // Dans le poing droit : le corps du stylo passe au creux des doigts, la pointe sort du côté du pouce, un peu vers l'avant.
  const f = V(-Math.sin(A), -Math.cos(A), 0), p = V(Math.cos(A), -Math.sin(A), 0), z = V(0, 0, 1);
  const axe = z.clone().addScaledVector(f, 0.42).normalize(), creux = f.clone().multiplyScalar(0.078).addScaledVector(p, 0.03).addScaledVector(axe, 0.028);
  const accroche = () => { H.bones.hand_R.add(m); m.position.copy(creux); m.quaternion.setFromUnitVectors(V(0, 1, 0), axe); main = true; };
  const surTable = bras.monde((o) => o.copy(POSE).add(V(-0.085, 0.066, 0.0)), (o) => o.set(0.94, -0.34, 0), (o) => o.set(-0.34, -0.94, 0));
  const G = {
    serre: [bras.buste([-0.15, -0.17, 0.3], [0.42, 0.1, 0.9], [0.9, 0, -0.42]), 0.4], brandit: [bras.buste([-0.17, -0.04, 0.33], [0.4, 0.32, 0.86], [0.9, 0, -0.42]), 0.28],
    baisse: [bras.buste([-0.17, -0.3, 0.21], [0.4, -0.12, 0.9], [0.9, 0, -0.4]), 1.3],
  };
  const coude = [0.55, -1, -0.25];
  // Le pouce se referme par-dessus l'index et bloque le stylo : levé, le poing ressemblait à un « OK ».
  const W = V(), F = V(), Z = V(), Pm = V(), p0 = bras.c.p; bras.c.p = (o) => { p0(o); W.copy(o); return o; };
  bras.c.pouceBout = (o) => { if (!main || bras.c.courbe < 0.9) return false; F.set(...bras.c.doigts); Z.set(...bras.c.pouce); Pm.crossVectors(Z, F); o.copy(W).addScaledVector(F, 0.082).addScaledVector(Pm, 0.06).addScaledVector(Z, 0.024); return true; }; bras.c.poucePole = [0, 0.5, 1];
  return {
    mesh: m,
    pose() { main = false; v.scene.add(m); m.position.copy(POSE); m.rotation.set(0, 0, 0); m.quaternion.setFromEuler(new THREE.Euler(Math.PI / 2, 0, CAP)); m.visible = true; },
    range() { main = false; m.visible = false; m.removeFromParent(); bras.range(); },
    async attrape() {
      if (!m.visible) this.pose();
      bras.c.penche = 1.1; bras.c.aise = 0.92; bras.va(surTable, 0.3, { allure: 'arrive', courbe: 0.35, coude }); await v.wait(0.31);
      accroche(); bras.c.penche = 0; return v.wait(bras.va(G.brandit[0], 0.34, { via: [-0.2, -0.02, 0.44], courbe: 1.32, coude }));
    },
    async fait(k) {
      if (k === 'lache') { bras.lache(); this.range(); return undefined; }
      if (!G[k]) throw new Error(`stylo : ${k} inconnu`); if (!main) accroche(); m.visible = true;
      return v.wait(bras.va(G[k][0], G[k][1], { courbe: 1.32, coude }));
    },
    update(dt) { bras.update(dt); },
  };
}
