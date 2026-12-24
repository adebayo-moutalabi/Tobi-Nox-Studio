// La capuche du sweat de Tobi, remontée sur sa tête. TOBI capuche mise | enlevee
// Même tissu et même couleur que le sweat. Le haut suit la tête, le bas reste sur les épaules.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Part, V, jit, smooth } from './lowpoly.js';
import { PALETTE } from './character.js';

const CY = 1.575, N = 22;
// z, demi-largeur, hauteur au-dessus du centre, hauteur au-dessous : de l'ouverture vers l'arrière du crâne
const COUPES = [
  [0.062, 0.176, 0.226, 0.225], [0.098, 0.181, 0.234, 0.23], [0.112, 0.19, 0.246, 0.238], [0.098, 0.199, 0.256, 0.246],
  [0.04, 0.206, 0.264, 0.262], [-0.03, 0.21, 0.27, 0.282], [-0.1, 0.206, 0.262, 0.3], [-0.16, 0.186, 0.232, 0.31], [-0.205, 0.146, 0.176, 0.305], [-0.232, 0.09, 0.1, 0.29], [-0.24, 0.035, 0.035, 0.27],
];
export function createCapuche(hero) {
  const part = new Part(PALETTE), S = hero.skeleton, index = Object.fromEntries(S.bones.map((b, i) => [b.name, i]));
  const coupe = ([z, rx, haut, bas], i) => Array.from({ length: N }, (_, j) => {
    const a = (j / N) * Math.PI * 2, s = Math.sin(a), c = Math.cos(a), y = c > 0 ? haut * Math.abs(c) ** 0.92 : -bas * Math.abs(c) ** 0.86;
    const avance = i < 5 ? 0.035 * Math.max(0, c) - 0.02 * Math.max(0, -c) * (i / 4) : 0, large = c < 0 ? 1 + 0.1 * Math.abs(c) : 1; // le bord avance un peu sur le front ; le bas s'élargit sur les épaules
    return jit(V(rx * large * Math.sign(s) * Math.abs(s) ** 0.9, CY + y, z + avance), i < 4 ? 0.002 : 0.005);
  });
  const peau = (p) => { const t = smooth(1.35, 1.5, p.y); return t > 0.99 ? [['head', 1]] : [['head', t], ['neck', (1 - t) * 0.5], ['chest', (1 - t) * 0.5]]; };
  part.loft(COUPES.map(coupe), { color: 'hoodie', skin: peau, vary: 0.06, capEnd: true, colorAt: (i) => (i < 3 ? 'rib' : 'hoodie'), ref: () => V(0, CY, 0) });
  const n = part.p.length / 3, g = new THREE.BufferGeometry(), si = new Uint16Array(n * 4), sw = new Float32Array(n * 4);
  g.setAttribute('position', new THREE.Float32BufferAttribute(part.p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(part.c, 3));
  part.si.forEach((w, i) => w.forEach(([b, k], q) => { si[i * 4 + q] = index[b]; sw[i * 4 + q] = k; }));
  g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.computeVertexNormals();
  const m = new THREE.SkinnedMesh(toCreasedNormals(g, 0.85), hero.meshes.body.material); m.name = 'capuche'; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; m.visible = false;
  hero.root.add(m); m.bind(S, hero.meshes.body.bindMatrix);
  return { mesh: m, met(oui) { m.visible = !!oui; }, get mise() { return m.visible; } };
}
