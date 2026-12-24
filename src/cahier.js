// Le cahier de cours, posé sur le bureau, que Tobi attrape de la main gauche pour chasser le moustique.
//   CAHIER pose | range ; TOBI attrape cahier ; TOBI cahier leve | pointe | frappe | bas | lache
import * as THREE from 'three';
import { Objet, MAT, plaque } from './objets.js';
import { createBras } from './bras.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), L = 0.21, l = 0.165, E = 0.009;
export function createCahier(v) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi.hero, bras = createBras(H, 'L'), A = 0.46;
  const o = new Objet(), bleu = new THREE.MeshStandardMaterial({ color: '#2f6fa8', roughness: 0.55 }), rouge = new THREE.MeshStandardMaterial({ color: '#d6473a', roughness: 0.6 });
  o.add(plaque(l, L, E, 0.007, 0.0015), bleu, 0, -E / 2, 0); o.add(plaque(l - 0.006, L - 0.007, E - 0.0036, 0.004, 0.0004), MAT.papier, 0.0052, -(E - 0.0036) / 2, 0); // les pages dépassent d'un cheveu sur trois côtés
  o.add(plaque(0.09, 0.044, 0.0005, 0.004, 0.0001), MAT.papier, 0.006, E / 2 - 0.0002, -0.045); for (const z of [-0.052, -0.04]) o.add(plaque(0.066, 0.0022, 0.0004, 0.0004, 0.0001), MAT.encre, 0.006, E / 2 + 0.0002, z); o.add(plaque(0.012, L - 0.002, 0.0004, 0.0006, 0.0001), rouge, -l / 2 + 0.012, E / 2 - 0.0001, 0);
  const m = o.mesh('cahier'); m.visible = false;
  const POSE = V(0.868, 0.7502, -0.76), YAW = 0.12; // le bord dépasse un peu du plateau : c'est par là qu'il l'attrape
  // Dans la main gauche : le cahier prolonge les doigts, qui restent dessus ; le pouce est dessous.
  const f = V(Math.sin(A), -Math.cos(A), 0), p = V(-Math.cos(A), -Math.sin(A), 0), z = V(0, 0, 1), AV = 0.168, PA = 0.0145;
  const tenu = new THREE.Matrix4().makeBasis(z.clone(), p.clone().negate(), V().crossVectors(z, p.clone().negate())).setPosition(f.clone().multiplyScalar(AV).addScaledVector(p, PA)); // x du cahier : vers le pouce ; dessus du cahier : contre la paume
  const W = V(), F = V(), Z = V(), Pm = V(), ici = (out, a, b, c) => { F.set(...bras.c.doigts); Z.set(...bras.c.pouce); Pm.crossVectors(F, Z); return out.copy(W).addScaledVector(F, a).addScaledVector(Pm, b).addScaledVector(Z, c); };
  const ecarts = [0.03, 0.01, -0.01, -0.03], p0 = bras.c.p; let main = false;
  bras.c.p = (out) => { p0(out); W.copy(out); return out; };
  bras.c.bouts = (i, out) => { if (!main) return false; ici(out, 0.152 - (i === 3 ? 0.014 : 0), PA - E / 2 - 0.007, ecarts[i]); return true; };
  bras.c.pouceBout = (out) => { if (!main) return false; ici(out, 0.082, PA + E / 2 + 0.007, 0.022); return true; }; bras.c.poucePole = [0, 0.1, 1];
  const bord = () => { const c = Math.cos(YAW), s = Math.sin(YAW); return (dx, dz) => V(POSE.x + dx * c + dz * s, POSE.y, POSE.z - dx * s + dz * c); };
  const surTable = bras.monde((out) => out.copy(bord()(-AV, 0)).setY(POSE.y + PA), (out) => out.set(Math.cos(YAW), 0, -Math.sin(YAW)), (out) => out.set(0, -1, 0));
  const P = { leve: bras.buste([0.45, 0.0, 0.08], [0.3, 1, -0.05], [-0.1, 0, 1]), pointe: bras.buste([0.13, -0.12, 0.4], [-0.1, 0.22, 1], [0, -1, 0.2]), bas: bras.buste([0.26, -0.45, 0.12], [0.06, -1, 0.16], [-1, 0, 0]), droite: bras.buste([-0.06, 0.02, 0.42], [-0.75, 0.45, 0.6], [-0.5, -0.8, 0.2]) };
  const accroche = () => { H.bones.hand_L.add(m); tenu.decompose(m.position, m.quaternion, m.scale); };
  return {
    pose() { main = false; v.scene.add(m); m.position.copy(POSE); m.rotation.set(0, YAW - Math.PI / 2, 0); m.scale.setScalar(1); m.visible = true; },
    range() { main = false; m.visible = false; m.removeFromParent(); bras.range(); },
    async attrape() {
      if (!m.visible) this.pose();
      bras.c.penche = 1.1; bras.c.aise = 0.92; bras.va(surTable, 0.42, { allure: 'arrive', courbe: 0.12, coude: [0.9, -0.6, -0.4] }); await v.wait(0.44);
      main = true; accroche(); await v.wait(0.05); bras.c.penche = 0; return v.wait(bras.va(P.leve, 0.5, { via: [0.4, -0.15, 0.5], courbe: 0.2, coude: [0.8, -1, -0.1] }));
    },
    async fait(k) {
      if (k === 'lache') { main = false; bras.lache(); this.range(); return undefined; }
      if (k === 'frappe') { // un grand coup dans le vide, puis il se remet en garde
        await v.wait(bras.va(P.leve, 0.12, { courbe: 0.2 })); await v.wait(bras.va(P.droite, 0.16, { allure: 'frappe', via: [0.18, 0.12, 0.55], courbe: 0.2 }) + 0.12); return v.wait(bras.va(P.leve, 0.4, { via: [0.18, 0.0, 0.5], courbe: 0.2 }));
      }
      if (!P[k]) throw new Error(`cahier : ${k} inconnu`);
      return v.wait(bras.va(P[k], k === 'bas' ? 0.6 : 0.35, { courbe: 0.2 }));
    },
    update(dt) { bras.update(dt); },
  };
}
