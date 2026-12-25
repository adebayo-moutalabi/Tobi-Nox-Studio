// Le téléphone passe de la main de Tobi au bureau, puis à Nox.
//   TOBI telephone pose | tend | repose ; NOX tape telephone (trois appuis, puis l'envoi)
// Prise : les doigts sous le bas du téléphone, le pouce dessus. Sur le bureau, le bas dépasse un peu du plateau : c'est par là qu'il le pose et le reprend.
import * as THREE from 'three';
import { createBras } from './bras.js';

const HAUT = new THREE.Vector3(0, 1, 0), V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), A = 0.46, AV = 0.168, PA = 0.0135; // AV : du poignet au milieu du téléphone
export function createPorteTelephone(v, telephone, sfx) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), nox = v.actors.find((a) => a.id === 'nox'), H = tobi.hero, bras = createBras(H, 'R'), g = telephone.objet;
  const f = V(-Math.sin(A), -Math.cos(A), 0), p = V(Math.cos(A), -Math.sin(A), 0), z = V(0, 0, 1); // main droite : doigts, paume, pouce
  const W = V(), F = V(), Z = V(), Pm = V(), ici = (o, a, b, c) => { F.set(...bras.c.doigts); Z.set(...bras.c.pouce); Pm.crossVectors(Z, F); return o.copy(W).addScaledVector(F, a).addScaledVector(Pm, b).addScaledVector(Z, c); };
  const p0 = bras.c.p; let main = false, clic = null; bras.c.p = (o) => { p0(o); W.copy(o); return o; };
  bras.c.bouts = (i, o) => { if (!main) return false; ici(o, i === 3 ? 0.108 : 0.117, PA - 0.013, [0.026, 0.008, -0.011, -0.028][i]); return true; };
  bras.c.pouceBout = (o) => { if (!main) return false; ici(o, 0.107, PA + 0.0115, 0.02); return true; }; bras.c.poucePole = [0, 0.4, 1];
  // Repère du téléphone : le haut de l'écran suit les doigts, l'écran regarde comme la paume.
  const tenu = new THREE.Matrix4().makeBasis(f.clone(), p.clone(), V().crossVectors(f, p)).setPosition(f.clone().multiplyScalar(AV).addScaledVector(p, PA));
  // Le téléphone ne saute jamais : quand il change de main ou de support, il rejoint sa nouvelle place en 0,14 s.
  const gp = V(), p1 = V(), q1 = new THREE.Quaternion(), s1 = V(); let gl = null;
  const place = () => { if (main) tenu.decompose(p1, q1, s1); else { p1.copy(telephone.lieu); q1.setFromAxisAngle(HAUT, telephone.cap); } };
  const glisse = () => { gl = { t: 0, p: g.position.clone(), q: g.quaternion.clone() }; };
  const accroche = (net) => { H.bones.hand_R.updateWorldMatrix(true, false); H.bones.hand_R.attach(g); main = true; if (net) { gl = null; tenu.decompose(g.position, g.quaternion, g.scale); } else glisse(); };
  // La main n'est pas arrivée tant que le buste n'a pas fini de se pencher : on attend qu'elle touche vraiment le téléphone.
  let tour = 0; const arrive = async (vers, change) => { for (let i = 0; i < 16 && !change(); i++) { vers.lieu(gp); H.bones.hand_R.getWorldPosition(p1); if (gp.distanceTo(p1) < 0.012) return; await v.wait(0.03); } };
  const surTable = bras.monde((o) => { const c = telephone.lieu, a = telephone.cap; return o.set(c.x - Math.cos(a) * AV, c.y - PA, c.z + Math.sin(a) * AV); }, (o) => { const a = telephone.cap; return o.set(Math.cos(a), 0, -Math.sin(a)); }, (o) => o.set(0, 1, 0));
  const versNox = () => { const e = H.bones.arm_R.getWorldPosition(V()); return nox.hero.root.position.clone().sub(e).setY(0).normalize(); }; // de son épaule vers Nox
  const tendu = bras.monde((o) => { const d = versNox(); return o.copy(nox.hero.root.position).addScaledVector(d, -0.158 - AV * 0.97).add(V(0, 0.105, 0)); }, (o) => { const d = versNox(); return o.copy(d).setY(0.2).normalize(); }, (o) => { const d = versNox(); return o.copy(d).multiplyScalar(-0.2).setY(0.98); }); // à plat devant son ventre, l'écran un peu tourné vers lui
  const coude = [0.35, -1, -0.35], libre = (net) => { if (net) { v.scene.add(g); telephone.place(telephone.lieu); gl = null; } else { v.scene.attach(g); glisse(); } g.scale.setScalar(1); main = false; };
  return {
    get enMain() { return main; },
    async fait(k) {
      const moi = ++tour, change = () => moi !== tour; // un nouvel ordre remplace celui qui n'est pas fini : deux ordres se disputaient son bras
      bras.c.penche = 1.25; bras.c.aise = 0.93; bras.c.vers = true;
      if (k === 'pose') { if (tobi.held?.name === 'phone') v.stash(tobi); g.visible = true; bras.va(bras.buste([-0.06, -0.24, 0.24], [0.1, 0.12, 0.99], [0, 0.99, -0.12]), 0.01, { courbe: 0.2, coude }); accroche(true); await v.wait(0.03); if (change()) return; }
      if (k === 'tend') {
        if (!main) { await v.wait(bras.va(surTable, 0.38, { allure: 'arrive', via: [-0.2, -0.34, 0.3], courbe: 0.15, coude }) + 0.03); await arrive(surTable, change); if (change()) return; accroche(); } // déjà en main : il le tend directement
        return v.wait(bras.va(tendu, 0.5, { courbe: 0.2, coude }));
      }
      if (k === 'pose' || k === 'repose') { await v.wait(bras.va(surTable, 0.5, { courbe: 0.2, coude }) + 0.03); await arrive(surTable, change); if (change()) return; libre(); sfx('pose'); await v.wait(0.05); if (change()) return; bras.c.penche = 0; bras.c.vers = false; bras.lache(); return v.wait(0.25); }
      throw new Error(`téléphone : ${k} inconnu`);
    },
    async tape() { // Nox se penche et tape trois fois sur l'écran tendu, en une seconde
      const h = nox.hero.mains, B = V(), but = (o) => { g.getWorldPosition(B); const d = versNox(); return o.copy(B).addScaledVector(d, -0.045 - 0.012 * (clic?.x || 0)).add(V(0, 0.052 - 0.026 * (clic?.bas || 0), 0)); };
      clic = { bas: 0, x: 0 }; const main1 = nox.hero.root.worldToLocal(g.getWorldPosition(V())).x > 0 ? 'L' : 'R'; h.pose(main1, { p: but, penche: 2.2, aise: 0.8 }); await v.wait(0.3); sfx('tapote');
      for (const x of [0, 1, -0.6]) { clic.x = x; clic.vers = 1; await v.wait(0.08); clic.vers = 0; await v.wait(0.12); } clic.x = 0; await v.wait(0.12); clic.vers = 1; await v.wait(0.1); clic.vers = 0; await v.wait(0.2); h.pose(main1, null); return v.wait(0.1);
    },
    range() { tour++; if (main || gl) libre(true); main = false; clic = null; bras.range(); },
    update(dt) { bras.update(dt);
      if (gl) { gl.t += dt / 0.14; const u = Math.min(1, gl.t), k = u * u * (3 - 2 * u); place(); g.position.lerpVectors(gl.p, p1, k); g.quaternion.slerpQuaternions(gl.q, q1, k); if (u >= 1) gl = null; }
      if (clic) clic.bas += ((clic.vers || 0) - clic.bas) * (1 - Math.exp(-dt * 38)); },
  };
}
