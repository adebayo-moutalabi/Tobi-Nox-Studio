// Petits objets faits pour une histoire, et la main de Tobi dessus.
//   ECOUTEUR met | coupe | range          un écouteur sans fil dans son oreille ; « coupe » : son voyant passe au rouge
//   MULTIPRISE pose | range               une multiprise bon marché, son gros bouton rouge ; TOBI multiprise vise | touche | lache
//   MUG pose | range                      un mug emballé, avec son nœud, sur l'étagère au-dessus du bureau
//   TOBI pompes [stop]                    de toutes petites pompes, les paumes à plat sur le tapis, qui n'en bougent pas
//   TOBI sieste [stop]                    assis au bureau, le front posé sur ses bras croisés
import * as THREE from 'three';
import { createBras } from './bras.js';
import { Objet, plaque, bloc, cyl, livres, MAT } from './objets.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), COURS = 0.745;
const mat = (color, roughness = 0.5, o = {}) => new THREE.MeshStandardMaterial({ color, roughness, ...o });

function ecouteur() { // une coque dans l'oreille, une tige vers la joue, un voyant
  const g = new THREE.Group(), blanc = mat('#f4f4f1', 0.28), led = new THREE.MeshBasicMaterial({ color: '#58c8ff', toneMapped: false });
  const coque = new THREE.Mesh(new THREE.SphereGeometry(0.019, 20, 14), blanc); coque.scale.set(0.72, 1, 1);
  const tige = new THREE.Mesh(new THREE.CapsuleGeometry(0.0068, 0.034, 6, 14), blanc); tige.position.set(0.004, -0.03, 0.009); tige.rotation.x = -0.24;
  const v = new THREE.Mesh(new THREE.SphereGeometry(0.0046, 12, 8), led); v.position.set(0.0115, 0.002, 0.004); g.add(coque, tige, v); g.traverse((m) => { if (m.isMesh) m.castShadow = true; }); g.name = 'ecouteur'; return { g, led };
}
function multiprise() { // quatre prises, un interrupteur rouge à une extrémité, le câble qui part vers le mur
  const o = new Objet(), L = 0.29, blanc = mat('#ece9e1', 0.55); o.add(plaque(0.062, L, 0.034, 0.014, 0.005), blanc);
  for (let i = 0; i < 4; i++) { const z = -0.095 + i * 0.052; o.add(cyl(0.0205, 0.0205, 0.0016, 26), MAT.gris, 0, 0.0345, z); o.add(cyl(0.0172, 0.0172, 0.0022, 26), MAT.sombre, 0, 0.0346, z); }
  const g = new THREE.Group(), corps = o.mesh('multiprise'); g.add(corps); // deux chargeurs branchés
  const chargeur = new Objet(); for (const [z, h] of [[-0.095, 0.044], [0.009, 0.036]]) chargeur.add(bloc(0.036, h, 0.036, 0.006), MAT.blanc, 0, 0.034 + h / 2, z); g.add(chargeur.mesh('multiprise'));
  const rouge = mat('#e0261f', 0.32, { emissive: '#ff1a10', emissiveIntensity: 0.55 }), socle = new THREE.Mesh(new RoundedBoxGeometry(0.044, 0.006, 0.05, 3, 0.0028), MAT.sombre), bouton = new THREE.Mesh(new RoundedBoxGeometry(0.036, 0.016, 0.042, 4, 0.005), rouge); socle.position.set(0, 0.036, 0.112); bouton.position.set(0, 0.042, 0.112); g.add(socle, bouton);
  const fil = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([V(0, 0.016, -0.143), V(0.03, 0.008, -0.175), V(0.12, 0.005, -0.2), V(0.26, 0.005, -0.17), V(0.42, 0.006, -0.15)]), 40, 0.0042, 10), MAT.blanc); g.add(fil);
  g.traverse((m) => { if (m.isMesh) { m.castShadow = m.receiveShadow = true; m.name = 'multiprise'; } }); g.name = 'multiprise'; return { g, bouton };
}
function mug() { // un paquet en papier kraft, ruban rouge et nœud
  const g = new THREE.Group(), kraft = mat('#c9985f', 0.85), ruban = mat('#c62f3b', 0.45); const met = (geo, m, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); q.castShadow = q.receiveShadow = true; q.name = 'mug_emballe'; g.add(q); return q; };
  met(new RoundedBoxGeometry(0.108, 0.112, 0.108, 4, 0.006), kraft, 0, 0.056, 0); met(new RoundedBoxGeometry(0.0225, 0.1145, 0.1105, 2, 0.001), ruban, 0, 0.0565, 0); met(new RoundedBoxGeometry(0.1105, 0.1145, 0.0225, 2, 0.001), ruban, 0, 0.0565, 0);
  for (const s of [-1, 1]) { const b = met(new THREE.TorusGeometry(0.0175, 0.0062, 10, 26), ruban, s * 0.019, 0.127, 0, 0, 0.35 * s, s * 0.5); b.scale.set(1.15, 0.72, 1.5); } met(new THREE.SphereGeometry(0.0095, 14, 10), ruban, 0, 0.12, 0); g.name = 'mug_emballe'; return g;
}

export function createAccessoires(v, sfx) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi.hero, R = createBras(H, 'R'), L = createBras(H, 'L');
  const E = ecouteur(), M = multiprise(), C = mug(), S = { t: 0, appuie: 0, sieste: false }; for (const g of [E.g, M.g, C]) { g.visible = false; v.scene.add(g); }
  M.g.position.set(0.88, COURS, -0.74); C.position.set(1.15, 1.4315, -0.725); C.rotation.y = 0.25;
  // Le paquet prend la place des derniers livres : la rangée est plus courte tant qu'il est là.
  let rang = null; const court = livres({ x: 1.2, y: 1.4315, z: -1.055, len: 0.2, seed: 2, penche: false }); court.visible = false; v.scene.add(court); v.scene.traverse((o) => { if (o.name === 'mobilier_livres' && o !== court && new THREE.Box3().setFromObject(o).min.z < -1) rang = o; });
  const offre = (on) => { C.visible = court.visible = on; if (rang) rang.visible = !on; };
  const pc = v.room.laptop.group, PC0 = pc.position.x;
  const inv = H.skeleton.boneInverses[H.skeleton.bones.indexOf(H.bones.head)];
  // Le doigt sur le bouton : la main arrive par-dessus, l'index descend sur le rouge, les autres doigts restent repliés.
  const bout = (o) => M.bouton.getWorldPosition(o).add(V(-0.004, 0.0085 + 0.02 * (1 - S.appuie), 0)), surBouton = R.monde((o) => bout(o).add(V(-0.128, 0.076, -0.004)), (o) => o.set(0.9, -0.44, 0), (o) => o.set(-0.42, -0.9, 0));
  let doigt = false; R.c.bouts = (i, o) => { if (!doigt || i) return false; bout(o); return true; };
  // La sieste : les avant-bras croisés au bord du bureau, le front dessus.
  const z0 = () => H.root.position.z, bras = { R: R.monde((o) => o.set(0.845, COURS + 0.034, z0() - 0.125), (o) => o.set(0.05, 0, -1), (o) => o.set(0, -1, 0)), L: L.monde((o) => o.set(0.805, COURS + 0.058, z0() + 0.12), (o) => o.set(0.1, -0.16, 1), (o) => o.set(0, -1, 0)) };
  return {
    ecouteur(k) { if (k === 'range') { E.g.visible = false; return; } if (k === 'coupe') { E.led.color.set('#ff3b30'); return; } E.led.color.set('#58c8ff'); H.bones.head.add(E.g); E.g.position.set(...(inv ? V(-0.166, 1.532, -0.02).applyMatrix4(inv).toArray() : [0, 0, 0])); E.g.rotation.set(0, Math.PI, 0); E.g.visible = true; },
    pose(k, quoi) { if (k === 'mug') offre(quoi !== 'range'); else M.g.visible = quoi !== 'range'; },
    async main(k) {
      if (k === 'lache') { S.appuie = 0; doigt = false; R.c.penche = 0.5; const d = R.va(R.buste([-0.2, -0.33, 0.24], [0.1, -0.2, 0.95], [0.3, -0.9, -0.2]), 0.9, { courbe: 0.3, coude: [0.5, -1, -0.3] }); await v.wait(d); R.lache(); return v.wait(0.2); } // tout doucement, sans rien toucher
      if (k === 'touche') { S.appuie = 1; return v.wait(0.15); }
      M.g.visible = true; doigt = true; R.c.penche = 1.1; R.c.aise = 0.9; return v.wait(R.va(surBouton, 0.5, { allure: 'arrive', via: [-0.3, -0.12, 0.42], courbe: 1.05, coude: [0.7, -0.7, -0.35] }));
    },
    pompes(k) {
      if (k === 'stop') { S.pompes = false; L.lache(); R.lache(); H.play('idle'); return v.wait(0.5); }
      H.play('pushups_petit'); S.pompes = true; H.root.updateMatrixWorld(true); const q = H.root.quaternion, av = V(0, 0, 1).applyQuaternion(q), co = V(1, 0, 0).applyQuaternion(q), o = H.root.position.clone();
      for (const [b, s] of [[L, 1], [R, -1]]) { const main = o.clone().addScaledVector(av, 0.55).addScaledVector(co, 0.235 * s).setY(0.052); b.c.penche = 0; b.c.aise = 1; b.va(b.monde((p) => p.copy(main), (p) => p.copy(av).addScaledVector(co, -0.12 * s), (p) => p.set(0, -1, 0)), 0.12, { courbe: 0.08, coude: [0.9, 0.2, -0.6] }); }
      return v.wait(0.2);
    },
    async sieste(k) {
      if (k === 'stop') { S.sieste = false; H.sieste = 0; if (k === 'stop') pc.position.x = PC0; L.lache(); R.lache(); return v.wait(0.4); }
      S.sieste = true; H.sieste = 1; pc.position.x = PC0 + 0.115; // il a poussé son PC pour poser les bras
      for (const b of [L, R]) { b.c.penche = 0; } R.va(bras.R, 0.35, { courbe: 0.12, coude: [1, -0.2, 0.5] }); return v.wait(L.va(bras.L, 0.4, { courbe: 0.16, coude: [1, -0.2, 0.5] }));
    },
    range() { offre(false); E.g.visible = M.g.visible = false; S.appuie = 0; S.sieste = S.pompes = false; H.sieste = 0; pc.position.x = PC0; doigt = false; R.range(); L.range(); },
    update(dt) { S.t += dt; R.update(dt); L.update(dt); },
  };
}
