// La souris du PC : Tobi la tient, clique, la pousse vers Nox ; Nox clique dessus à toute vitesse.
// SOURIS pose | range ; TOBI souris prend | clic 2 | pousse NOX | lache ; NOX souris clic 3
import * as THREE from 'three';
import { souris } from './objets.js';

const REPOS = new THREE.Vector3(0.925, 0.745, -0.785), CAP = Math.PI / 2;
export function createSouris(v) {
  const m = souris(); m.name = 'souris_pc'; m.visible = false; m.scale.setScalar(1.3); v.room.group.add(m); // un peu plus grosse que nature : la main de Tobi ne la cache pas
  const S = { t: 0, qui: null, main: 'R', glisse: null, clic: 0, bouge: 1 };
  const poignet = (recul, haut) => (out) => out.set(0, haut, -recul).applyQuaternion(m.quaternion).add(m.position);
  // La paume posée sur la coque, l'index et le majeur sur les deux boutons, le pouce et les deux derniers doigts sur les flancs.
  const coque = (x, z) => { const X = Math.min(0.98, Math.abs(x) / 0.031) ** 1.16, Z = Math.min(0.98, Math.abs(z) / 0.052) ** 1.11; return 0.004 + Math.sqrt(Math.max(0, 1 - X * X - Z * Z)) ** 0.8 * (0.031 - 0.007 * (z / 0.052)); };
  const POINTS = [[0.0125, 0.03], [-0.0105, 0.033], [-0.0325, 0.012], [-0.036, -0.01]];
  const cible = (a) => { if (a.id !== 'tobi') return { p: poignet(-0.02, 0.062), penche: 2.2, courbe: null, clic: 0 };
    const c = { doigts: [1, 0.1, 0], pouce: [0, 0.2, -1], courbe: 0.3, clic: 0, penche: 0.5, coude: [0.5, -1, -0.4], poucePole: [0, 0.3, 1], p: (out) => { m.updateWorldMatrix(true, false); return out.set(-0.0135, 0.041, -0.084).applyMatrix4(m.matrixWorld); } };
    c.bouts = (i, out) => { const [x, z] = POINTS[i], y = i < 2 ? coque(x, z) + 0.005 - (i === 0 ? 0.0035 * c.clic : 0) : i === 2 ? 0.012 : 0.006; out.set(x, y, z).applyMatrix4(m.matrixWorld); return true; };
    c.pouceBout = (out) => { out.set(0.0345, 0.011, 0.006).applyMatrix4(m.matrixWorld); return true; }; return c; };
  const prend = (a) => { S.qui = a; S.main = a.id === 'tobi' ? 'R' : 'L'; S.c = cible(a); a.hero.mains.pose(S.main, S.c); };
  const lache = () => { S.qui?.hero.mains.pose(S.main, null); S.qui = null; };
  return {
    mesh: m,
    pose() { m.visible = true; m.position.copy(REPOS); m.rotation.y = CAP; S.glisse = null; S.clic = 0; },
    range() { lache(); m.visible = false; S.glisse = null; },
    prend, lache, get tenue() { return S.qui; },
    clic() { S.clic = 1; },
    async pousse(vers) { // il la fait glisser d'un coup : sa main la lance, elle finit sa course toute seule devant l'autre
      const f = new THREE.Vector3(0, 0, 1).applyQuaternion(vers.hero.root.quaternion), c = new THREE.Vector3(f.z, 0, -f.x), but = vers.hero.root.position.clone().addScaledVector(f, 0.034).addScaledVector(c, 0.112); but.y = REPOS.y;
      but.x = Math.max(0.83, but.x);
      S.glisse = { de: m.position.clone(), but, r0: m.rotation.y, r1: Math.atan2(-f.x, -f.z) + Math.PI, t: 0, d: 0.75 }; const r = S.glisse; r.r1 = r.r0 + Math.atan2(Math.sin(r.r1 - r.r0), Math.cos(r.r1 - r.r0));
      const appui = S.qui?.hero, L = appui && new THREE.Vector3(0.8, REPOS.y + 0.075, -1.24); if (appui) appui.mains.pose('L', { p: (o) => o.copy(L), doigts: [1, -0.15, 0.2], pouce: [0, 0, 1], courbe: 0.15, penche: 0 }); // l'autre main s'appuie sur le bureau
      const R = new THREE.Vector3(0.79, REPOS.y + 0.1, -0.86);
      const e = Math.max(0.3, 1 - 0.2 / Math.max(0.21, r.de.distanceTo(but))), suit = Math.min(0.45, r.d * (1 - (1 - e) ** (1 / 2.6))); // sa main la lance et s'arrête avant l'autre : elle ne rentre jamais dedans
      await v.wait(suit); lache(); appui?.mains.pose('R', { p: (o) => o.copy(R), doigts: [1, -0.1, 0], pouce: [0, 0, -1], courbe: 0.15, penche: 0 }); await v.wait(0.35); appui?.mains.pose('L', null); appui?.mains.pose('R', null); // la main revient par-dessus le bureau, pas à travers
    },
    async clique(a, n, bruit) { // n clics ; Nox les fait en une demi-seconde
      const vite = a.id !== 'tobi'; if (S.qui !== a) { prend(a); await v.wait(vite ? 0.3 : 0.35); }
      for (let i = 0; i < n; i++) { S.clic = 1; bruit(); await v.wait(vite ? 0.15 : 0.34); }
      if (vite) { await v.wait(0.12); lache(); }
    },
    update(dt) {
      if (!m.visible) return;
      S.t += dt; S.clic = Math.max(0, S.clic - dt * 9);
      if (S.glisse) { const g = S.glisse; g.t += dt; const u = Math.min(1, g.t / g.d), e = 1 - (1 - u) ** 2.6; m.position.lerpVectors(g.de, g.but, e); m.rotation.y = g.r0 + (g.r1 - g.r0) * e; if (u >= 1) S.glisse = null; } else if (S.qui?.id === 'tobi') { // il hésite : la souris va, s'arrête, revient
        const h = Math.max(0, Math.sin(S.t * 0.9)) ** 0.6; m.position.x = REPOS.x + 0.012 * Math.sin(S.t * 2.3) * h; m.position.z = REPOS.z + 0.017 * Math.sin(S.t * 1.7 + 0.6) * h;
      }
      m.scale.y = 1.3 * (1 - 0.1 * Math.sin(Math.min(1, S.clic) * Math.PI)); // elle s'enfonce sous le clic
      if (S.c) { S.c.clic = Math.sin(Math.min(1, S.clic) * Math.PI); if (S.qui && S.qui.id !== 'tobi') S.c.p = poignet(-0.02, 0.05 + 0.014 * (1 - S.c.clic)); /* sa main reste sur la souris et tapote */ }
    },
  };
}
