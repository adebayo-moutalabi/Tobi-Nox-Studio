// Objets soignés de la chambre : ordinateurs, imprimante, livres, bouteilles, lampe…
// Tout est dessiné ici, sans fichier à télécharger. Les bords sont arrondis : c'est eux qui accrochent la lumière et donnent du relief.
// Un objet = un seul maillage avec plusieurs matières : la caméra peut l'effacer d'un coup s'il gêne un plan.
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { mergeGeometries, toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { hash } from './lowpoly.js';

export { bloc, cyl };
const M4 = () => new THREE.Matrix4();
const std = (color, roughness = 0.6, o = {}) => Object.assign(new THREE.MeshStandardMaterial({ color, roughness, ...o }), { name: 'objet_soigne' });
// Matières partagées. « reflet » : la matière reflète la pièce, même le soir (réglé dans refletObjets).
export const MAT = {
  alu: std('#c9cbcf', 0.34, { metalness: 0.55 }), aluFonce: std('#a5a7ac', 0.4, { metalness: 0.5 }),
  blanc: std('#efede7', 0.42), gris: std('#d6d4ce', 0.5), sombre: std('#2b2d32', 0.5), puits: std('#17181b', 0.75), noir: std('#0d0e12', 0.16),
  papier: std('#fbf9f3', 0.9, { side: THREE.DoubleSide }), encre: std('#7f8187', 0.9), teal: std('#c6dfe0', 0.7), tealFonce: std('#8fbcc0', 0.7),
  creme: std('#efe9dc', 0.45), bambou: std('#c99a5e', 0.6), bouchon: std('#f4f3ef', 0.4), eau: std('#7fc3dd', 0.08, { transparent: true, opacity: 0.42, depthWrite: false }), liquide: std('#9ed4e6', 0.1, { transparent: true, opacity: 0.6, depthWrite: false }),
  jaune: std('#f4dc4e', 0.85, { side: THREE.DoubleSide }), rose: std('#f3a3b4', 0.85, { side: THREE.DoubleSide }), stylo: std('#33353b', 0.8), corde: std('#1d1e22', 0.6),
  plante: std('#4f8f4e', 0.75, { side: THREE.DoubleSide }), planteClaire: std('#77b265', 0.75, { side: THREE.DoubleSide }), terre: std('#4a382b', 1), terreCuite: std('#c8704a', 0.75),
  laiton: std('#c8a15a', 0.35, { metalness: 0.6 }), vertLampe: std('#24584d', 0.38, { side: THREE.DoubleSide }), semelle: std('#4b4e6a', 0.8), sangle: std('#33364f', 0.75),
  ampoule: new THREE.MeshBasicMaterial({ color: '#ffe3b0', toneMapped: false }), voyant: new THREE.MeshBasicMaterial({ color: '#59e0a0', toneMapped: false }), mini: new THREE.MeshBasicMaterial({ color: '#7fd8ea', toneMapped: false }),
};
for (const k of ['alu', 'aluFonce', 'noir', 'laiton', 'eau']) MAT[k].userData.reflet = { alu: 0.5, aluFonce: 0.45, noir: 0.5, laiton: 0.7, eau: 0.8 }[k];
const COUVERTURES = ['#2f8f9d', '#d6702a', '#6a8f3c', '#3b4fa0', '#e0b93f', '#b5232b', '#7a5aa8', '#e7e0d2', '#26425f'].map((c) => std(c, 0.55));
export function refletObjets(scene) { for (const m of Object.values(MAT)) if (m.userData.reflet) { m.envMap = scene.environment; m.envMapIntensity = m.userData.reflet; m.needsUpdate = true; } }

// ---- Formes -----------------------------------------------------------------
const net = (g, crease = 0.62) => { const n = toCreasedNormals(g.index ? g.toNonIndexed() : g, crease); for (const k of Object.keys(n.attributes)) if (k !== 'position' && k !== 'normal') n.deleteAttribute(k); n.clearGroups(); return n; };
function rect(w, d, r) { // rectangle aux coins ronds, centré
  const s = new THREE.Shape(), x = -w / 2, y = -d / 2; r = Math.min(r, w / 2 - 1e-4, d / 2 - 1e-4);
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0); s.lineTo(x + w, y + d - r); s.absarc(x + w - r, y + d - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + d); s.absarc(x + r, y + d - r, r, Math.PI / 2, Math.PI); s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5); return s;
}
// Plaque posée à plat : largeur x, profondeur z, hauteur y à partir de 0. Coins arrondis vus de dessus, arêtes adoucies.
export function plaque(w, d, h, r = 0.01, b = 0.003, seg = 5) {
  b = Math.min(b, h * 0.45);
  const g = new THREE.ExtrudeGeometry(rect(w, d, r), { depth: Math.max(1e-5, h - 2 * b), bevelEnabled: b > 0, bevelThickness: b, bevelSize: b, bevelOffset: -b, bevelSegments: 3, curveSegments: seg });
  g.rotateX(-Math.PI / 2); g.translate(0, b, 0); return net(g);
}
const bloc = (w, h, d, r = 0.004, s = 3) => net(new RoundedBoxGeometry(w, h, d, s, Math.min(r, w / 2.01, h / 2.01, d / 2.01)));
const tour = (pts, n = 28) => net(new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), n), 0.7);
const cyl = (r0, r1, h, n = 20) => net(new THREE.CylinderGeometry(r1, r0, h, n), 0.7);
const tube = (pts, r, n = 24, k = 8) => net(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((q) => new THREE.Vector3(...q))), n, r, k), 1.2);

export class Objet {
  constructor() { this.parts = new Map(); }
  add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) {
    const g = geo.clone(); g.applyMatrix4(M4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(1, 1, 1)));
    if (!this.parts.has(mat)) this.parts.set(mat, []); this.parts.get(mat).push(g); return this;
  }
  mesh(name) {
    const mats = [...this.parts.keys()], geo = mergeGeometries(mats.map((m) => mergeGeometries(this.parts.get(m), false)), true);
    const m = new THREE.Mesh(geo, mats.length > 1 ? mats : mats[0]); m.name = name; m.castShadow = true; m.receiveShadow = true; return m;
  }
}

// ---- Ordinateur portable ----------------------------------------------------
// Mêmes cotes que l'ancien (0,34 x 0,24 m, charnière en z = -0,115) : les mains de Tobi tombent toujours sur les touches.
export function portableBase({ touches = false } = {}) {
  const o = new Objet();
  o.add(plaque(0.34, 0.24, 0.0145, 0.016, 0.0042), MAT.alu, 0, 0.0015, 0);
  o.add(plaque(0.314, 0.13, 0.0011, 0.006, 0.0003), MAT.puits, 0, 0.0155, -0.0285);
  o.add(plaque(0.112, 0.066, 0.0009, 0.006, 0.0003), MAT.aluFonce, 0, 0.0155, 0.079);
  o.add(bloc(0.07, 0.004, 0.006, 0.002), MAT.aluFonce, 0, 0.0142, 0.1185); // encoche pour l'ouvrir
  o.add(cyl(0.0062, 0.0062, 0.27, 16), MAT.sombre, 0, 0.0135, -0.1165, 0, 0, Math.PI / 2);
  for (const s of [-1, 1]) for (const [z, l] of [[-0.085, 0.013], [-0.06, 0.013], [-0.032, 0.007]]) o.add(bloc(0.002, 0.0034, l, 0.0009, 2), MAT.puits, s * 0.1697, 0.0085, z);
  for (const x of [-0.14, 0.14]) for (const z of [-0.095, 0.095]) o.add(cyl(0.007, 0.007, 0.002, 12), MAT.sombre, x, 0.001, z);
  if (touches) { const t = bloc(0.0205, 0.004, 0.0205, 0.0016, 1); for (let r = 0; r < 4; r++) for (let c = 0; c < 13; c++) o.add(t, MAT.sombre, (c - 6) * 0.0234 + (r % 2) * 0.004, 0.0182, -0.08 + r * 0.0234); o.add(bloc(0.115, 0.004, 0.0205, 0.0016, 1), MAT.sombre, 0, 0.0182, -0.08 + 4 * 0.0234); }
  return o.mesh('base');
}
export function portableEcran() { // dans le repère de la charnière, dalle en z = 0,0056
  const o = new Objet();
  o.add(plaque(0.34, 0.23, 0.0082, 0.014, 0.003), MAT.alu, 0, 0.115, -0.0041, Math.PI / 2);
  o.add(plaque(0.333, 0.223, 0.0011, 0.011, 0.0004), MAT.noir, 0, 0.115, 0.0038, Math.PI / 2);
  o.add(cyl(0.0022, 0.0022, 0.0006, 12), MAT.sombre, 0, 0.2215, 0.0051, Math.PI / 2);
  o.add(net(new THREE.TorusGeometry(0.013, 0.0016, 8, 28)), MAT.aluFonce, 0, 0.12, -0.0042); // marque neutre au dos : la boule de l'antenne de Nox
  o.add(cyl(0.0022, 0.0022, 0.012, 10), MAT.aluFonce, 0, 0.1, -0.0042);
  return o.mesh('capot');
}

// ---- Imprimante -------------------------------------------------------------
// Repère : façade vers +Z, posée en y = 0. Corps 0,36 x 0,27 x 0,143 ; le bac dépasse de 11 cm devant.
export const IMPRIMANTE = { haut: 0.143 };
export function imprimante() {
  const o = new Objet(), L = 0.36, P = 0.27, f = P / 2;
  for (const x of [-0.15, 0.15]) for (const z of [-0.1, 0.1]) o.add(cyl(0.013, 0.013, 0.006, 14), MAT.sombre, x, 0.003, z);
  o.add(plaque(L, P, 0.1, 0.022, 0.006), MAT.blanc, 0, 0.005, 0);
  o.add(plaque(L - 0.012, P - 0.012, 0.008, 0.018, 0.001), MAT.puits, 0, 0.104, 0); // jour entre le corps et le capot du scanner
  o.add(plaque(L, P, 0.033, 0.022, 0.009), MAT.blanc, 0, 0.11, 0);
  o.add(bloc(0.075, 0.006, 0.006, 0.0028), MAT.gris, 0, 0.1135, f - 0.0005); // poignée du capot
  o.add(bloc(0.262, 0.05, 0.004, 0.0019), MAT.gris, -0.028, 0.044, f + 0.0004); // cadre de la sortie papier
  o.add(bloc(0.246, 0.036, 0.004, 0.0019), MAT.puits, -0.028, 0.044, f + 0.0016);
  o.add(bloc(0.25, 0.006, 0.02, 0.0028), MAT.gris, -0.028, 0.066, f + 0.006); // casquette
  o.add(plaque(0.222, 0.105, 0.006, 0.014, 0.0022), MAT.gris, -0.028, 0.024, f + 0.045); // bac
  o.add(bloc(0.05, 0.016, 0.004, 0.0018), MAT.gris, -0.028, 0.035, f + 0.094);
  for (let i = 0; i < 4; i++) o.add(plaque(0.2, 0.112, 0.0011, 0.002, 0.0002, 2), MAT.papier, -0.028 + (hash(i, 1, 2) - 0.5) * 0.006, 0.0305 + i * 0.0013, f + 0.036, 0, (hash(i, 4, 2) - 0.5) * 0.05);
  for (let i = 0; i < 5; i++) o.add(bloc(i === 0 ? 0.09 : 0.15 - (i % 3) * 0.02, 0.0005, 0.0035, 0.0002, 1), MAT.encre, -0.028 - (i === 0 ? 0.035 : (i % 3) * 0.01), 0.0362, f + 0.012 + i * 0.0125);
  // Commandes : un petit écran, trois boutons, un voyant
  o.add(bloc(0.062, 0.07, 0.005, 0.0024), MAT.noir, 0.143, 0.052, f + 0.0006);
  o.add(bloc(0.044, 0.024, 0.002, 0.0009, 2), MAT.mini, 0.143, 0.07, f + 0.0028);
  for (const [x, y] of [[0.13, 0.04], [0.143, 0.04], [0.156, 0.04]]) o.add(cyl(0.0042, 0.0042, 0.003, 14), MAT.gris, x, y, f + 0.0036, Math.PI / 2);
  o.add(cyl(0.0024, 0.0024, 0.003, 10), MAT.voyant, 0.143, 0.027, f + 0.0036, Math.PI / 2);
  for (const s of [-1, 1]) for (let i = 0; i < 6; i++) o.add(bloc(0.003, 0.03, 0.0045, 0.0014, 2), MAT.puits, s * (L / 2 - 0.0006), 0.055, -0.07 + i * 0.012); // aérations
  return o.mesh('mobilier_objets');
}

// ---- Petits objets du bureau ------------------------------------------------
export function gourde() {
  const o = new Objet();
  o.add(tour([[0, 0], [0.029, 0], [0.0335, 0.005], [0.0338, 0.15], [0.032, 0.172], [0.026, 0.188], [0.0225, 0.194], [0.0225, 0.2], [0, 0.2]]), MAT.creme);
  o.add(tour([[0, 0], [0.0245, 0], [0.0255, 0.003], [0.0255, 0.03], [0.0235, 0.034], [0, 0.034]]), MAT.bambou, 0, 0.199, 0);
  o.add(net(new THREE.TorusGeometry(0.013, 0.0026, 8, 24)), MAT.sombre, 0, 0.243, 0);
  o.add(tour([[0.0341, 0], [0.0344, 0.001], [0.0344, 0.012], [0.0341, 0.013]]), MAT.tealFonce, 0, 0.045, 0);
  return o.mesh('mobilier_objets');
}
export function bouteille() {
  const o = new Objet(), prof = [[0, 0.002], [0.028, 0], [0.0325, 0.006], [0.0325, 0.05], [0.0312, 0.058], [0.0325, 0.066], [0.0325, 0.15], [0.029, 0.178], [0.018, 0.205], [0.0145, 0.216], [0.0145, 0.232]];
  o.add(tour(prof.slice(0, 8).map(([r, y]) => [Math.max(0, r - 0.0022), Math.min(0.135, y + 0.0015)])), MAT.liquide);
  o.add(tour(prof), MAT.eau); o.add(cyl(0.0165, 0.0165, 0.02, 24), MAT.bouchon, 0, 0.24, 0); o.add(tour([[0.0328, 0], [0.0331, 0.001], [0.0331, 0.04], [0.0328, 0.041]]), MAT.papier, 0, 0.085, 0);
  return o.mesh('mobilier_objets');
}
export function mouchoirs() {
  const o = new Objet();
  o.add(bloc(0.13, 0.088, 0.24, 0.009, 4), MAT.teal, 0, 0.0445, 0); o.add(bloc(0.1306, 0.018, 0.2406, 0.006, 2), MAT.tealFonce, 0, 0.022, 0);
  o.add(net(new THREE.CylinderGeometry(0.024, 0.024, 0.0014, 24).scale(1, 1, 2.9)), MAT.puits, 0, 0.0884, 0);
  const t = new THREE.PlaneGeometry(0.1, 0.075, 14, 8), a = t.attributes.position; // le mouchoir qui dépasse, plissé
  for (let i = 0; i < a.count; i++) { const u = a.getX(i) / 0.05, v = (a.getY(i) + 0.0375) / 0.075, k = 0.35 + 0.65 * v; a.setXYZ(i, Math.sin(u * 5 + v) * 0.012 * k + 0.012 * v * v, 0.082 + v * (0.058 - 0.022 * u * u), u * 0.042 * k); }
  o.add(net(t, 1), MAT.papier); return o.mesh('mobilier_objets');
}
export function potACrayons() {
  const o = new Objet();
  o.add(tour([[0, 0], [0.031, 0], [0.034, 0.004], [0.034, 0.088], [0.0325, 0.09], [0.031, 0.088], [0.031, 0.006], [0, 0.006]]), MAT.vertLampe);
  [['#2458c9', 0.15, -0.012, 0.18, 0.1], ['#c9352c', 0.158, 0.012, -0.16, 0.14], ['#e0b93f', 0.142, 0.002, 0.05, -0.2], ['#2b2d32', 0.165, -0.004, -0.06, -0.08]].forEach(([c, h, x, rz, rx], i) => {
    const m = COUVERTURES.find((k) => `#${k.color.getHexString()}` === c) || std(c, 0.5); o.add(cyl(0.0042, 0.0042, h, 10), m, x, h / 2 + 0.008, (i - 1.5) * 0.009, rx, 0, rz); o.add(cyl(0.0044, 0.0044, 0.012, 10), MAT.bouchon, x - Math.sin(rz) * h * 0.46, h * 0.96 + 0.006, (i - 1.5) * 0.009 + Math.sin(rx) * h * 0.46, rx, 0, rz);
  });
  return o.mesh('mobilier_objets');
}
export function lampeBureau() { // éteinte le jour, allumée le soir : elle explique la lumière chaude du bureau
  const o = new Objet();
  o.add(tour([[0, 0], [0.052, 0], [0.056, 0.004], [0.055, 0.012], [0.02, 0.019], [0.012, 0.024], [0, 0.024]]), MAT.vertLampe);
  o.add(tube([[0, 0.02, 0], [0.012, 0.16, 0], [0.004, 0.3, 0], [-0.045, 0.385, 0], [-0.115, 0.405, 0]], 0.0045, 40, 10), MAT.laiton);
  o.add(net(new THREE.SphereGeometry(0.0085, 16, 12)), MAT.laiton, -0.118, 0.405, 0);
  const tete = tour([[0.012, 0.045], [0.024, 0.043], [0.034, 0.03], [0.05, 0], [0.0485, 0], [0.032, 0.028], [0.022, 0.04], [0.012, 0.042]]);
  o.add(tete, MAT.vertLampe, -0.128, 0.362, 0, 0, 0, -0.28);
  o.add(net(new THREE.SphereGeometry(0.019, 18, 14)), MAT.ampoule, -0.131, 0.369, 0);
  return o.mesh('mobilier_objets');
}
export function plante(pot = MAT.terreCuite) {
  const o = new Objet();
  o.add(tour([[0, 0], [0.034, 0], [0.037, 0.003], [0.046, 0.058], [0.05, 0.06], [0.05, 0.076], [0.045, 0.077], [0.043, 0.066], [0, 0.064]]), pot); o.add(cyl(0.043, 0.043, 0.004, 20), MAT.terre, 0, 0.066, 0);
  for (let i = 0; i < 13; i++) { // feuilles allongées, courbées, chacune un peu différente
    const g = new THREE.PlaneGeometry(1, 1, 2, 8), a = g.attributes.position, L = 0.09 + hash(i, 1, 7) * 0.07, w = 0.017 + hash(i, 3, 1) * 0.008, c = 0.4 + hash(i, 5, 2) * 0.9;
    for (let k = 0; k < a.count; k++) { const v = a.getY(k) + 0.5, u = a.getX(k) * 2, l = Math.sin(Math.PI * Math.min(1, v * 0.92 + 0.06)) ** 0.75; a.setXYZ(k, u * w * l, L * v * Math.cos(c * v * 0.9), L * v * Math.sin(c * v * 0.9) + Math.abs(u) * 0.004); }
    o.add(net(g, 1.2), i % 3 ? MAT.plante : MAT.planteClaire, 0, 0.066, 0, 0, i * 2.4 + hash(i, 2, 2), 0);
  }
  return o.mesh('mobilier_objets');
}
export function corbeille() {
  const o = new Objet();
  o.add(tour([[0, 0], [0.097, 0], [0.102, 0.004], [0.134, 0.296], [0.139, 0.3], [0.139, 0.306], [0.132, 0.306], [0.127, 0.296], [0.096, 0.01], [0, 0.01]], 36), MAT.sombre);
  for (const y of [0.08, 0.15, 0.22]) o.add(tour([[0.1035 + y * 0.108, 0], [0.105 + y * 0.108, 0.003], [0.1055 + y * 0.108, 0.006]], 36), MAT.puits, 0, y, 0);
  for (const [x, y, z, r] of [[0.03, 0.2, 0.02, 0.045], [-0.045, 0.19, -0.02, 0.05], [0.0, 0.235, -0.05, 0.04]]) { const g = new THREE.IcosahedronGeometry(r, 2), a = g.attributes.position; for (let i = 0; i < a.count; i++) { const k = 0.82 + 0.3 * hash(Math.round(a.getX(i) * 900), Math.round(a.getY(i) * 900), Math.round(a.getZ(i) * 900)); a.setXYZ(i, a.getX(i) * k, a.getY(i) * k, a.getZ(i) * k); } o.add(net(g, 0.2), MAT.papier, x, y, z); }
  return o.mesh('mobilier_objets');
}
export function claquettes() {
  const o = new Objet();
  for (const s of [-1, 1]) { o.add(plaque(0.25, 0.094, 0.026, 0.045, 0.007, 8), MAT.semelle, 0, 0, s * 0.062); o.add(plaque(0.225, 0.074, 0.004, 0.036, 0.0015, 8), MAT.sangle, 0, 0.0245, s * 0.062);
    const g = new THREE.CylinderGeometry(0.049, 0.05, 0.085, 24, 1, true, 0, Math.PI), h = new THREE.CylinderGeometry(0.045, 0.046, 0.085, 24, 1, true, 0, Math.PI); for (const q of [g, h]) { q.rotateY(-Math.PI / 2); q.rotateX(Math.PI / 2); q.rotateY(Math.PI / 2); }
    MAT.sangle.side = THREE.DoubleSide; o.add(net(g, 0.7), MAT.sangle, -0.045, 0.014, s * 0.062); o.add(net(h, 0.7), MAT.semelle, -0.045, 0.014, s * 0.062); }
  return o.mesh('mobilier_objets');
}
export function detecteur() { const o = new Objet(); o.add(tour([[0, 0], [0.045, 0], [0.056, 0.006], [0.062, 0.02], [0.062, 0.034], [0, 0.034]]), MAT.blanc); o.add(cyl(0.003, 0.003, 0.002, 10), MAT.voyant, 0.03, -0.0005, 0); return o.mesh('mobilier_objets'); }
// Post-it : collé en haut, il se décolle un peu en bas, avec deux ou trois mots griffonnés. Repère : dos au mur, face vers +Z.
export function postits(liste) {
  const o = new Objet(), g = new THREE.PlaneGeometry(0.075, 0.075, 2, 8), a = g.attributes.position;
  for (let i = 0; i < a.count; i++) { const v = Math.max(0, (0.0375 - a.getY(i)) / 0.075); a.setZ(i, 0.0012 + 0.013 * v ** 2.4 + 0.002 * v * (a.getX(i) / 0.0375)); }
  const f = net(g, 1.2);
  liste.forEach(([x, y, r, m], i) => {
    o.add(f, MAT[m] || MAT.jaune, x, y, 0, 0, 0, r);
    for (let k = 0; k < 3; k++) { const L = 0.05 - hash(i, k, 1) * 0.022, yy = 0.018 - k * 0.014, v = (0.0375 - yy) / 0.075; o.add(bloc(L, 0.0024, 0.0008, 0.0003, 1), MAT.stylo, x + (-0.003 - (0.05 - L) / 2) * Math.cos(r) - yy * Math.sin(r), y + yy * Math.cos(r) + (-0.003 - (0.05 - L) / 2) * Math.sin(r), 0.0018 + 0.013 * v ** 2.4, 0, 0, r); }
  });
  return o.mesh('mobilier_objets');
}
export function cable(pts, r = 0.0022) { const o = new Objet(); o.add(tube(pts, r, 48, 6), MAT.corde); const m = o.mesh('mobilier_objets'); m.castShadow = false; return m; }

// ---- Livres -----------------------------------------------------------------
// Rangée de livres : dos arrondi vers -X, pages en retrait, étiquette sur le dos. Le dernier penche contre les autres.
export function livres({ x, y, z, len, seed, prof = 0.17, penche = true }) {
  const o = new Objet(); let q = 0, i = seed;
  const un = (e, h, d, mat, zz, inc = 0) => {
    const base = M4().makeTranslation(x, y, z + zz).multiply(M4().makeRotationX(inc)), put = (g, m, a, b, c) => { const k = g.clone(); k.applyMatrix4(M4().makeTranslation(a, b, c)); k.applyMatrix4(base); if (!o.parts.has(m)) o.parts.set(m, []); o.parts.get(m).push(k); };
    const dos = new THREE.CylinderGeometry(e / 2, e / 2, h, 14, 1, false, Math.PI, Math.PI); dos.scale(0.55, 1, 1); put(net(dos, 0.7), mat, -d / 2 + 0.004, h / 2, e / 2);
    for (const s of [0, 1]) put(bloc(d - 0.004, h, 0.0026, 0.0011, 2), mat, 0.002, h / 2, s ? e - 0.0013 : 0.0013);
    put(bloc(d - 0.012, h - 0.01, Math.max(0.004, e - 0.0045), 0.0012, 1), MAT.papier, 0.003, h / 2, e / 2);
    const t = hash(i, 9, 3); // étiquette et filets sur le dos
    const lab = (yy, hh, m, k = 1) => { const g = new THREE.CylinderGeometry((e / 2) * 1.02, (e / 2) * 1.02, hh, 12, 1, true, Math.PI + 0.25, Math.PI - 0.5); g.scale(0.58 * k, 1, 1); put(net(g, 0.7), m, -d / 2 + 0.004, yy, e / 2); };
    const clair = mat === COUVERTURES[7] || mat === COUVERTURES[4] ? MAT.stylo : MAT.creme;
    if (t > 0.6) lab(h * 0.7, h * 0.15, clair); else { lab(h * 0.82, 0.004, clair); lab(h * 0.77, 0.004, clair); }
    lab(h * 0.12, 0.006, clair);
  };
  while (q < len) {
    const e = 0.019 + hash(i, 1, 2) * 0.024, h = 0.17 + hash(i, 3, 4) * 0.09, d = prof - hash(i, 7, 1) * 0.03;
    un(e, h, d, COUVERTURES[i % COUVERTURES.length], q); q += e + 0.0012; i += 1;
  }
  if (penche) { const h = 0.19, inc = -0.17; un(0.022, h, prof - 0.02, COUVERTURES[(i + 3) % COUVERTURES.length], q + 0.004 + h * Math.sin(-inc), inc); }
  return o.mesh('mobilier_livres');
}
export function linge(couleurs, w, d) { // vêtements pliés, empilés
  const o = new Objet(); let y = 0; couleurs.forEach(([c, h], i) => { const m = std(c, 0.95); o.add(bloc(w - i * 0.012, h, d - i * 0.02, h * 0.42, 4), m, (hash(i, 2, 2) - 0.5) * 0.01, y + h / 2, (hash(i, 3, 5) - 0.5) * 0.015, 0, (hash(i, 6, 1) - 0.5) * 0.06); y += h * 0.96; }); return o.mesh('mobilier_objets');
}

// ---- Souris du PC -----------------------------------------------------------
export function souris() { // une coque bombée, la molette, la fente entre les deux boutons ; l'avant est en +z
  const o = new Objet(), g = new THREE.SphereGeometry(1, 36, 24, 0, Math.PI * 2, 0, Math.PI / 2), P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), l = 0.031 * (1 - 0.13 * Math.exp(-((z - 0.1) ** 2) * 9)); P.setXYZ(i, Math.sign(x) * Math.abs(x) ** 0.86 * l, 0.004 + (y ** 0.8) * (0.031 - 0.007 * z), Math.sign(z) * Math.abs(z) ** 0.9 * 0.052); }
  o.add(net(g, 1.2), MAT.blanc); o.add(plaque(0.056, 0.098, 0.005, 0.026, 0.0015), MAT.sombre);
  o.add(cyl(0.0062, 0.0062, 0.0052, 20), MAT.puits, 0, 0.0305, 0.026, 0, 0, Math.PI / 2); o.add(bloc(0.0011, 0.004, 0.03, 0.0004, 1), MAT.gris, 0, 0.0287, 0.036, 0.42); return o.mesh('souris');
}

// ---- Lit, tapis et petites pièces de la chambre --------------------------------
const plis = (x, z) => 0.0055 * Math.sin(z * 7.3 + 2.1 * Math.sin(x * 5.1) + x * 4) + 0.0035 * Math.sin(z * 15 - x * 9 + 1.3) + 0.0045 * Math.max(0, Math.sin(z * 4.1 + x * 11 + 0.6)) ** 3;
function drape(bx, bz, bl) { // le drap : posé sur le matelas, il arrondit le bord puis retombe en ondulant
  const nu = 46, nv = 78, top = 0.523, r = 0.034, P = [], I = [], bord = bx + 0.425, pied = bz - bl / 2 + 0.012, q = (r * Math.PI) / 2;
  const tombe = (e) => (e <= 0 ? [0, 0] : e < q ? [r * Math.sin(e / r), r * (1 - Math.cos(e / r))] : [r, r + e - q]);
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) {
    const a = bx - 0.45 + (i / nu) * 1.16, b = pied - 0.2 + (j / nv) * (bl - 0.27), ex = Math.max(0, a - bord), ez = Math.max(0, pied - b), [ox, dx] = tombe(ex), [oz, dz] = tombe(ez);
    const bas = Math.min(1, dx / 0.18), k = bas * bas; let x = Math.min(a, bord) + ox, z = Math.max(b, pied) - oz, y = top - dx - dz;
    if (!ex && !ez) y += plis(x, z); else x += k * (0.008 * Math.sin(z * 21 + 0.8 * Math.sin(z * 6)) + 0.004 * Math.sin(z * 47)) + 0.004;
    if (ex) y += k * 0.02 * Math.sin(z * 5.2 + 1); P.push(x, Math.max(0.29, y), z);
  }
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, c = a + nu + 1; I.push(a, c, a + 1, a + 1, c, c + 1); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return net(g, 1.2);
}
function oreiller(L, l, e) { // deux faces bombées cousues au bord
  const n = 28, P = [], I = []; for (const s of [1, -1]) { const d = P.length / 3; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) { const u = (i / n) * 2 - 1, v = (j / n) * 2 - 1, m = ((1 - u ** 4) * (1 - v ** 4)) ** 0.42, c = 1 - 0.07 * (1 - Math.abs(u * v)) * (Math.max(Math.abs(u), Math.abs(v)) ** 6);
    P.push(u * L * c, s * e * m * (s > 0 ? 1 - 0.16 * Math.exp(-(u * u * 3 + v * v * 4)) : 0.7) + s * 0.002 * Math.sin(u * 14 + v * 5) * m, v * l * c); }
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = d + j * (n + 1) + i, b = a + n + 1; if (s > 0) I.push(a, b, a + 1, a + 1, b, b + 1); else I.push(a, a + 1, b, a + 1, b + 1, b); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return net(g, 1.1);
}
const DRAP = std('#eceae4', 0.92, { side: THREE.DoubleSide }), TAIE = std('#faf8f3', 0.9), MATELAS = std('#dcd9d1', 0.95);
export function lit(bx, bz, bl) {
  const o = new Objet(); o.add(bloc(0.885, 0.165, bl - 0.03, 0.035, 5), MATELAS, bx, 0.427, bz); o.add(drape(bx, bz, bl), DRAP);
  o.add(bloc(0.91, 0.03, 0.27, 0.014, 4), TAIE, bx + 0.004, 0.537, bz + bl / 2 - 0.5); o.add(oreiller(0.31, 0.2, 0.078), TAIE, bx, 0.592, bz + bl / 2 - 0.225, 0.05, 0.03, 0); return o.mesh('mobilier_lit');
}
export function tapis(mat) { const o = new Objet(); o.add(plaque(1.15, 1.9, 0.013, 0.02, 0.005), mat); const m = o.mesh('mobilier_sol'); m.castShadow = false; return m; }
export function radiateur() {
  const o = new Objet(), b = MAT.blanc; o.add(bloc(1.25, 0.54, 0.02, 0.008), b, 0, 0.46, -1.868);
  for (let i = 0; i < 16; i++) o.add(bloc(0.056, 0.545, 0.042, 0.019, 4), b, -0.5775 + i * 0.077, 0.46, -1.838); // ailettes bombées
  o.add(bloc(1.27, 0.02, 0.066, 0.008), b, 0, 0.744, -1.845); for (let i = 0; i < 22; i++) o.add(bloc(0.036, 0.002, 0.034, 0.0009, 1), MAT.puits, -0.577 + i * 0.055, 0.7545, -1.845);
  o.add(cyl(0.011, 0.011, 0.16, 14), MAT.alu, 0.655, 0.1, -1.845); o.add(cyl(0.02, 0.023, 0.062, 20), b, 0.665, 0.66, -1.845, 0, 0, Math.PI / 2); for (let i = 0; i < 4; i++) o.add(cyl(0.0235, 0.0235, 0.003, 20), MAT.gris, 0.655 + i * 0.012, 0.66, -1.845, 0, 0, Math.PI / 2);
  return o.mesh('mobilier_fenetre');
}
export function poignees(liste, zone) { // barres rondes sur deux plots : [x, y, z, longueur, axe, profondeur vers -X ou +X]
  const o = new Objet(); for (const [x, y, z, L, axe, d] of liste) { const v = axe === 'y'; o.add(net(new THREE.CapsuleGeometry(0.0062, L - 0.012, 6, 14)), MAT.alu, x + d, y, z, v ? 0 : Math.PI / 2);
    for (const s of [-1, 1]) o.add(cyl(0.0042, 0.0042, Math.abs(d), 12), MAT.alu, x + d / 2, v ? y + s * L * 0.36 : y, v ? z : z + s * L * 0.36, 0, 0, Math.PI / 2); } return o.mesh('quinc_' + zone);
}
export function boutons(liste, zone) { const o = new Objet(), b = tour([[0, 0], [0.006, 0], [0.006, 0.012], [0.0125, 0.017], [0.0135, 0.022], [0.0115, 0.026], [0, 0.027]], 20); for (const [x, y, z, s] of liste) o.add(b, MAT.alu, x, y, z, 0, 0, (s * -Math.PI) / 2); return o.mesh('quinc_' + zone); }
export function interrupteurs(liste) { const o = new Objet(); for (const [x, y, z, ry, prise] of liste) { const p = (g, m, a, b, c, rx = 0) => { const k = g.clone(); if (rx) k.rotateX(rx); k.translate(a, b, c); o.add(k, m, x, y, z, 0, ry); }; p(bloc(0.082, 0.082, 0.009, 0.004), MAT.blanc, 0, 0, 0.0045); if (prise) { p(cyl(0.021, 0.021, 0.003, 24), MAT.gris, 0, 0, 0.0085, Math.PI / 2); for (const s of [-1, 1]) p(cyl(0.0026, 0.0026, 0.002, 10), MAT.puits, s * 0.0095, 0, 0.0106, Math.PI / 2); } else p(bloc(0.044, 0.052, 0.006, 0.0025), MAT.blanc, 0, 0, 0.0095, 0.09); } return o.mesh('quinc_murs'); }
export function applique() {
  const o = new Objet(); o.add(plaque(0.07, 0.11, 0.014, 0.018, 0.004), MAT.laiton, -0.95, 1.5, 0.948, -Math.PI / 2); o.add(tube([[-0.95, 1.5, 0.94], [-0.95, 1.5, 0.86], [-0.95, 1.525, 0.81], [-0.95, 1.555, 0.8]], 0.0055, 20, 10), MAT.laiton);
  o.add(tour([[0.0265, 0.094], [0.03, 0.094], [0.066, 0], [0.0635, 0], [0.0275, 0.09]], 32), MAT.creme, -0.95, 1.456, 0.8); o.add(net(new THREE.SphereGeometry(0.02, 18, 14)), MAT.ampoule, -0.95, 1.49, 0.8); return o.mesh('mobilier_applique');
}
export function casseroles() {
  const o = new Objet(), y = 0.913; for (const [z, r, h] of [[1.08, 0.095, 0.1], [1.4, 0.07, 0.085]]) { o.add(tour([[0, 0], [r * 0.9, 0], [r * 0.97, 0.006], [r, h], [r * 1.03, h + 0.003], [r, h + 0.005], [0, h + 0.004]], 36), MAT.sombre, 1.14, y, z); o.add(tour([[0, 0.02], [r * 0.5, 0.017], [r * 0.93, 0.004], [r * 0.96, 0], [0, 0]], 36), MAT.aluFonce, 1.14, y + h + 0.004, z); o.add(net(new THREE.SphereGeometry(0.013, 16, 12)), MAT.puits, 1.14, y + h + 0.034, z);
    const m = new THREE.CapsuleGeometry(0.009, 0.12, 6, 12); m.scale(1, 1, 1.5); o.add(net(m), MAT.puits, 1.14 - r - 0.068, y + h * 0.8, z, 0, 0, Math.PI / 2); } return o.mesh('mobilier_kitchenette');
}

// ---- Objets tenus en main (mêmes prises que props.js) -------------------------
export const ASSISE = 0.365; // hauteur du siège : la longueur du mollet de Tobi
export const JOLIS = {
  phone() {
    const o = new Objet(), debout = (w, h, e, r, m, z, b) => o.add(plaque(w, h, e, r, b), m, -0.03, 0.05, z, Math.PI / 2);
    debout(0.078, 0.158, 0.012, 0.012, MAT.sombre, -0.006, 0.003); debout(0.073, 0.153, 0.0008, 0.0095, MAT.noir, 0.0058, 0.0003);
    o.add(plaque(0.026, 0.03, 0.0022, 0.007, 0.0008), MAT.noir, -0.05, 0.106, -0.0078, Math.PI / 2); for (const y of [0.099, 0.113]) o.add(cyl(0.0052, 0.0052, 0.0016, 16), MAT.aluFonce, -0.05, y, -0.0083, Math.PI / 2);
    return o.mesh('phone');
  },
  mug() {
    const o = new Objet(); o.add(tour([[0, -0.045], [0.033, -0.045], [0.037, -0.041], [0.041, 0.03], [0.042, 0.044], [0.0405, 0.046], [0.0385, 0.044], [0.037, 0.03], [0, 0.03]]), MAT.creme); o.add(cyl(0.037, 0.037, 0.002, 28), std('#5a3a25', 0.35), 0, 0.031, 0);
    o.add(net(new THREE.TorusGeometry(0.021, 0.0052, 10, 24, Math.PI * 1.1)), MAT.creme, 0.04, 0.004, 0, 0, 0, -Math.PI * 0.55); return o.mesh('mug');
  },
  bottle() {
    const o = new Objet(), bleu = std('#2f93a6', 0.32, { metalness: 0.25 }); o.add(tour([[0, -0.1], [0.033, -0.1], [0.037, -0.094], [0.037, 0.05], [0.033, 0.07], [0.024, 0.087], [0, 0.088]]), bleu); o.add(tour([[0.0374, -0.04], [0.0378, -0.039], [0.0378, -0.016], [0.0374, -0.015]]), MAT.creme);
    o.add(tour([[0, 0], [0.0255, 0], [0.0265, 0.002], [0.0265, 0.028], [0.022, 0.033], [0, 0.033]]), MAT.sombre, 0, 0.086, 0); o.add(net(new THREE.TorusGeometry(0.014, 0.003, 8, 24, Math.PI)), MAT.sombre, 0, 0.118, 0); return o.mesh('bottle');
  },
  book() {
    const o = new Objet(), m = COUVERTURES[8]; for (const z of [-0.0165, 0.0165]) o.add(bloc(0.15, 0.21, 0.004, 0.0018, 2), m, -0.075, 0.08, z);
    o.add(bloc(0.141, 0.2, 0.0295, 0.001, 1), MAT.papier, -0.0775, 0.08, 0); const d = new THREE.CylinderGeometry(0.0185, 0.0185, 0.21, 16, 1, false, 0, Math.PI); d.scale(0.5, 1, 1); o.add(net(d, 0.7), m, -0.003, 0.08, 0);
    o.add(bloc(0.09, 0.022, 0.0012, 0.0005, 1), MAT.bambou, -0.075, 0.13, 0.0189); o.add(bloc(0.06, 0.008, 0.0012, 0.0005, 1), MAT.creme, -0.075, 0.105, 0.0189); return o.mesh('book');
  },
  chair() { // coque moulée d'une seule pièce, bords roulés, pieds en tube ; dessinée à 42 cm puis mise à la hauteur ASSISE
    const o = new Objet(), nu = 14, nv = 22, coque = std('#f4f2ed', 0.38, { side: THREE.DoubleSide }), pt = (u, v, e) => { // e : dessus (0) ou dessous (1)
      const bord = Math.abs(u) ** 3, w = v < 0.45 ? 0.222 - 0.016 * (1 - v / 0.45) ** 3 : 0.2 * (1 - 0.2 * Math.max(0, (v - 0.8) / 0.2) ** 2), t = Math.max(0, Math.min(1, (v - 0.36) / 0.2)), s = t * t * (3 - 2 * t);
      const as = { y: 0.414 + 0.016 * bord - 0.01 * Math.cos(u * 1.4) * Math.sin(Math.min(1, v / 0.45) * Math.PI), z: 0.215 - v * 0.9 }, dz = v - 0.42, dos = { y: 0.415 + dz * 0.83, z: -0.19 - dz * 0.1 + 0.028 * bord };
      const nz = s, ny = 1 - s, k = e * 0.009; return new THREE.Vector3(u * w, as.y * (1 - s) + dos.y * s - k * ny + (v < 0.05 ? -0.012 * (1 - v / 0.05) ** 2 : 0), as.z * (1 - s) + dos.z * s - k * nz); };
    const G = (e) => { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = pt((i / nu) * 2 - 1, j / nv, e); P.push(q.x, q.y, q.z); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1, d = c + 1; if (e) I.push(a, c, b, b, c, d); else I.push(a, b, c, b, d, c); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); return net(g, 1.4); };
    o.add(G(0), coque); o.add(G(1), coque);
    const B = []; for (let i = 0; i <= nu; i++) B.push(pt((i / nu) * 2 - 1, 0, 0.5)); for (let j = 1; j <= nv; j++) B.push(pt(1, j / nv, 0.5)); for (let i = nu - 1; i >= 0; i--) B.push(pt((i / nu) * 2 - 1, 1, 0.5)); for (let j = nv - 1; j > 0; j--) B.push(pt(-1, j / nv, 0.5));
    o.add(net(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(B, true), 140, 0.0062, 8, true), 1.4), coque);
    for (const [x, z, tx, tz] of [[-0.21, 0.2, -0.15, 0.12], [0.21, 0.2, 0.15, 0.12], [-0.2, -0.22, -0.14, -0.12], [0.2, -0.22, 0.14, -0.12]]) { o.add(tube([[x, 0.004, z], [(x + tx) / 2, 0.21, (z + tz) / 2], [tx, 0.398, tz]], 0.0095, 6, 12), MAT.alu); o.add(cyl(0.013, 0.012, 0.012, 14), MAT.sombre, x, 0.006, z); }
    for (const z of [0.12, -0.12]) o.add(tube([[-0.15, 0.396, z], [0, 0.392, z], [0.15, 0.396, z]], 0.008, 8, 10), MAT.alu);
    const m = o.mesh('chair'); m.geometry.scale(1, ASSISE / 0.42, 1); m.geometry.computeVertexNormals?.(); return m; // à la hauteur de ses jambes : ses cuisses se posent dessus, ses pieds touchent le sol
  },
};
