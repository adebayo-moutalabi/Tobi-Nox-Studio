// La feuille de papier que Tobi recopie : la même facture sur le bureau et dans l'appareil photo.
//   FEUILLE pose | range
import * as THREE from 'three';

const LIGNES = [['Encre noire', '12,90'], ['Papier A4', '6,40'], ['Classeurs', '14,40'], ['Stylos x10', '8,50'], ['Enveloppes', '4,20'], ['Étiquettes', '7,60'], ['Agrafes', '3,10'], ['Ruban', '5,30'], ['Pochettes', '9,80']];
export function dessineFacture(x, X, Y, w, h) { // imprimée, avec des chiffres ajoutés à la main
  const k = w / 412; x.save(); x.translate(X, Y); x.scale(k, h / 584); x.fillStyle = '#fbfaf5'; x.fillRect(0, 0, 412, 584); x.textBaseline = 'middle'; x.fillStyle = '#1b2430'; x.textAlign = 'left'; x.font = '800 34px Inter, "Segoe UI", sans-serif'; x.fillText('FACTURE', 26, 42); x.fillStyle = '#8b919c'; x.fillRect(26, 70, 150, 8); x.fillRect(26, 86, 110, 8); x.fillStyle = '#1b2430'; x.fillRect(26, 112, 360, 3);
  LIGNES.forEach(([a, b], i) => { const y = 138 + i * 40; x.fillStyle = i % 2 ? '#f1efe7' : '#fbfaf5'; x.fillRect(26, y - 19, 360, 38); x.fillStyle = '#2a323e'; x.textAlign = 'left'; x.font = '500 23px Inter, "Segoe UI", sans-serif'; x.fillText(a, 36, y); x.textAlign = 'right'; x.fillStyle = '#1b3fae'; x.font = '700 32px Caveat, "Segoe Print", "Comic Sans MS", cursive'; x.fillText(b, 376, y + 1); });
  x.fillStyle = '#1b2430'; x.fillRect(26, 508, 360, 3); x.textAlign = 'left'; x.font = '800 27px Inter, "Segoe UI", sans-serif'; x.fillText('TOTAL', 36, 544); x.textAlign = 'right'; x.font = '800 27px Inter, "Segoe UI", sans-serif'; x.fillText('72,20 €', 376, 544); x.restore();
}
export function createFeuille(scene) { // posée à plat à côté du PC, un peu de travers, un coin relevé
  const g = new THREE.PlaneGeometry(0.21, 0.297, 10, 14); g.rotateX(-Math.PI / 2); const P = g.attributes.position;
  for (let i = 0; i < P.count; i++) { const u = Math.max(0, (P.getX(i) + 0.03) / 0.135), v = Math.max(0, (P.getZ(i) - 0.05) / 0.0985); P.setY(i, 0.0012 + 0.011 * (u * v) ** 2); } g.computeVertexNormals();
  const cv = document.createElement('canvas'); cv.width = 824; cv.height = 1168; dessineFacture(cv.getContext('2d'), 0, 0, 824, 1168); const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const m = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, side: THREE.DoubleSide })); m.name = 'feuille'; m.receiveShadow = true; m.castShadow = true; m.visible = false; m.position.set(0.935, 0.7455, -0.69); m.rotation.y = -Math.PI / 2 + 0.13; scene.add(m);
  return { mesh: m, regard: (o) => m.getWorldPosition(o), pose() { m.visible = true; }, range() { m.visible = false; } };
}
