// Le corps de Nox : une coque moulée lisse, un cadre de caoutchouc autour de l'écran, des articulations, une plaque qui suit le ventre.
// Mêmes cotes et mêmes os que l'ancien corps à facettes : aucun geste ni aucun cadrage n'en dépend.
import * as THREE from 'three';
import { V, clamp, lerp, smooth, ringOn, blendSkin } from './lowpoly.js';

const TAU = Math.PI * 2;

// ---- Surfaces lisses ---------------------------------------------------------
// Une surface est une suite d'anneaux de n points. Les normales sont calculées sur la grille : aucune facette ne se voit.
export class Moule {
  constructor(pal) { this.pal = pal; this.lots = new Map(); }
  // rangs : anneaux ; o = { matiere, couleur | couleurs(i), skin: nom ou fonction, ombre(p) }
  peau(rangs, o) {
    const n = rangs[0].length, pos = [], idx = [];
    for (const r of rangs) for (const q of r) pos.push(q.x, q.y, q.z);
    for (let i = 0; i < rangs.length - 1; i++) for (let j = 0; j < n; j++) {
      const k = (j + 1) % n, a = i * n + j, b = i * n + k, c = (i + 1) * n + k, d = (i + 1) * n + j;
      idx.push(a, b, c, a, c, d);
    }
    // sens de la surface : vers l'extérieur, d'après le volume enfermé
    let vol = 0; const P = (i) => V(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]);
    const cen = rangs.flat().reduce((s, q) => s.add(q), V(0, 0, 0)).multiplyScalar(1 / (pos.length / 3));
    for (let i = 0; i < idx.length; i += 3) { const a = P(idx[i]).sub(cen), b = P(idx[i + 1]).sub(cen), c = P(idx[i + 2]).sub(cen); vol += a.dot(b.cross(c)); }
    if (vol < 0) for (let i = 0; i < idx.length; i += 3) [idx[i + 1], idx[i + 2]] = [idx[i + 2], idx[i + 1]];
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
    const N = g.attributes.normal;
    rangs.forEach((r, i) => { // pôle : tous les points au même endroit, une seule normale
      if (r[0].distanceTo(r[n >> 1]) > 1e-6 || r[0].distanceTo(r[n >> 2]) > 1e-6) return;
      const s = V(0, 0, 0); for (let j = 0; j < n; j++) s.add(V(N.getX(i * n + j), N.getY(i * n + j), N.getZ(i * n + j))); s.normalize();
      for (let j = 0; j < n; j++) N.setXYZ(i * n + j, s.x, s.y, s.z);
    });
    const L = this.lot(o.matiere), base = L.p.length / 3, co = new THREE.Color();
    rangs.forEach((r, i) => r.forEach((q, j) => {
      const v = i * n + j; co.set(this.pal[o.couleurs ? o.couleurs(i) : o.couleur] ?? o.couleur);
      const e = (o.ombre ? o.ombre(q) : 1); L.p.push(q.x, q.y, q.z); L.n.push(N.getX(v), N.getY(v), N.getZ(v)); L.c.push(co.r * e, co.g * e, co.b * e);
      L.s.push(typeof o.skin === 'function' ? o.skin(q) : [[o.skin, 1]]);
    }));
    for (const i of idx) L.i.push(base + i);
  }
  lot(m) { if (!this.lots.has(m)) this.lots.set(m, { p: [], n: [], c: [], s: [], i: [] }); return this.lots.get(m); }
  // une seule géométrie, un groupe par matière
  geometrie(ordre, index) {
    const p = [], n = [], c = [], si = [], sw = [], idx = [], g = new THREE.BufferGeometry();
    ordre.forEach((m, k) => {
      const L = this.lot(m), base = p.length / 3, debut = idx.length;
      for (const x of L.p) p.push(x); for (const x of L.n) n.push(x); for (const x of L.c) c.push(x); for (const i of L.i) idx.push(base + i);
      for (const w of L.s) for (let q = 0; q < 4; q++) { si.push(w[q] ? index[w[q][0]] : 0); sw.push(w[q] ? w[q][1] : 0); }
      g.addGroup(debut, L.i.length, k);
    });
    g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(si, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(sw, 4)); g.setIndex(idx); return g;
  }
}

// Courbe qui passe par toutes les cotes (Catmull-Rom), « pas » points entre deux cotes
export function courbe(cles, pas = 5) {
  const out = [], K = (i) => cles[clamp(i, 0, cles.length - 1)];
  for (let i = 0; i < cles.length - 1; i++) for (let s = 0; s < pas; s++) {
    const t = s / pas, [a, b, c, d] = [K(i - 1), K(i), K(i + 1), K(i + 2)];
    out.push(b.map((_, m) => 0.5 * (2 * b[m] + (c[m] - a[m]) * t + (2 * a[m] - 5 * b[m] + 4 * c[m] - d[m]) * t * t + (3 * b[m] - a[m] - 3 * c[m] + d[m]) * t * t * t)));
  }
  out.push(cles.at(-1)); return out;
}
// Rectangle aux coins ronds dans le plan XY, points répartis par angle ; pow comme dans l'ancien modèle (1 = ellipse, 0,46 = écran)
export function cadreZ(z, w, h, cy, pow, n = 60) {
  const out = [], m = 2 / pow;
  for (let j = 0; j < n; j++) {
    const a = ((j + 0.5) / n) * TAU, c = Math.cos(a), s = Math.sin(a), r = w < 1e-6 ? 0 : (Math.abs(c / w) ** m + Math.abs(s / h) ** m) ** (-1 / m);
    out.push(V(c * r, cy + s * r, z));
  }
  return out;
}
const rondY = (y, rx, rz, x0 = 0, z0 = 0, pow = 1, n = 36) => { // anneau à plat
  const out = [], m = 2 / pow;
  for (let j = 0; j < n; j++) { const a = (j / n) * TAU, c = Math.cos(a), s = Math.sin(a), r = rx < 1e-6 ? 0 : (Math.abs(c / rx) ** m + Math.abs(s / rz) ** m) ** (-1 / m); out.push(V(x0 + c * r, y, z0 + s * r)); }
  return out;
};
const rondX = (x, r, cy, n = 36) => Array.from({ length: n }, (_, j) => { const a = (j / n) * TAU; return V(x, cy + Math.sin(a) * r, Math.cos(a) * r); });

// ---- Ventre : la plaque et le voyant se posent dessus --------------------------
const VENTRE = courbe([ // y, rx, rz
  [0.0885, 0.0001, 0.0001], [0.09, 0.046, 0.037], [0.0985, 0.094, 0.074], [0.118, 0.131, 0.101], [0.165, 0.167, 0.127], [0.235, 0.17, 0.13],
  [0.305, 0.152, 0.118], [0.365, 0.118, 0.094], [0.395, 0.083, 0.069], [0.404, 0.05, 0.045], [0.406, 0.0001, 0.0001],
], 4);
export const devantVentre = (x, y) => {
  let i = 0; while (i < VENTRE.length - 2 && y > VENTRE[i + 1][0]) i++;
  const [y0, a0, b0] = VENTRE[i], [y1, a1, b1] = VENTRE[i + 1], t = clamp((y - y0) / (y1 - y0 || 1)), rx = lerp(a0, a1, t), rz = lerp(b0, b1, t);
  return rz * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
};
export const PLAQUE = { cy: 0.291, w: 0.07, h: 0.039, relief: 0.0095 };

export function mouleNox(m, { HEAD_Y, SCREEN_Y, ARM_LEN, SHOULDER, ARM_DIR, WRIST }) {
  // --- Tête : dos en superellipse, ligne de moule qui passe sous les oreillettes, puis le casque qui se referme autour de l'écran
  const dos = []; for (let i = 0; i <= 14; i++) { const a = (i / 14) * Math.PI / 2, c = Math.cos(a) ** 0.75, s = Math.max(1e-6, Math.sin(a) ** 0.75); dos.push([-0.006 - 0.199 * c, 0.2215 * s, 0.1965 * s, HEAD_Y, 0.67, 0]); }
  const ligne = [[-0.0035, 0.2185, 0.1935, HEAD_Y, 0.67, 1], [0, 0.2175, 0.1925, HEAD_Y, 0.67, 1], [0.0035, 0.2185, 0.1935, HEAD_Y, 0.67, 1]];
  const devant = courbe([
    [0.006, 0.2218, 0.1968, HEAD_Y, 0.66, 0], [0.05, 0.2215, 0.1962, HEAD_Y, 0.64, 0], [0.1, 0.212, 0.1885, 0.5895, 0.61, 0], [0.138, 0.2045, 0.175, 0.587, 0.565, 0],
    [0.157, 0.2005, 0.1605, 0.5835, 0.53, 0], [0.1665, 0.1955, 0.145, 0.5795, 0.495, 0], [0.168, 0.1905, 0.1335, 0.577, 0.47, 0], [0.163, 0.187, 0.1265, SCREEN_Y, 0.46, 0], [0.156, 0.186, 0.1245, SCREEN_Y, 0.46, 0],
  ], 4);
  const tete = [...dos, ...ligne, ...devant];
  m.peau(tete.map(([z, w, h, cy, pow]) => cadreZ(z, w, h, cy, pow)), {
    matiere: 'coque', couleurs: (i) => (tete[i][5] ? 'bezel' : 'body'), skin: 'head', ombre: (q) => 1 - 0.16 * smooth(0.46, 0.4, q.y), // un peu d'ombre sous le menton
  });
  // Joint noir entre la coque et la vitre
  m.peau(courbe([[0.1575, 0.1885, 0.127], [0.161, 0.1865, 0.125], [0.1595, 0.183, 0.1215], [0.153, 0.1805, 0.119], [0.147, 0.18, 0.1185]], 4).map(([z, w, h]) => cadreZ(z, w, h, SCREEN_Y, 0.46)), { matiere: 'gomme', couleur: 'joint', skin: 'head' });

  // --- Oreillettes : une bague claire, une gorge sombre, une pastille
  const oreille = (cles, s, o) => m.peau(courbe(cles, 3).map(([x, r]) => rondX(s * x, r, SCREEN_Y)), { skin: 'head', ...o });
  for (const s of [1, -1]) {
    oreille([[0.2, 0.0775], [0.212, 0.0785], [0.232, 0.078], [0.2425, 0.0745], [0.2465, 0.068], [0.2445, 0.0615], [0.238, 0.06]], s, { matiere: 'metal', couleur: 'metal' });
    oreille([[0.238, 0.062], [0.2395, 0.059], [0.2395, 0.05], [0.239, 0.045]], s, { matiere: 'gomme', couleur: 'joint' });
    oreille([[0.236, 0.0535], [0.243, 0.0525], [0.2485, 0.047], [0.2525, 0.034], [0.2545, 0.017], [0.255, 0.00001]], s, { matiere: 'metal', couleur: 'metal' });
  }

  // --- Antenne : socle, passe-fil, tige
  const pied = courbe([[0.772, 0.063], [0.788, 0.0635], [0.797, 0.061], [0.8015, 0.054], [0.8035, 0.04], [0.804, 0.015]], 4);
  m.peau(pied.map(([y, r]) => rondY(y, r, r)), { matiere: 'metal', couleur: 'metal', skin: 'head' });
  m.peau(courbe([[0.8, 0.0225], [0.808, 0.0215], [0.8145, 0.018], [0.819, 0.0125], [0.82, 0.009]], 3).map(([y, r]) => rondY(y, r, r, 0, 0, 1, 24)), { matiere: 'gomme', couleur: 'dark', skin: 'antenna' });
  m.peau([0.806, 0.83, 0.86, 0.9].map((y) => rondY(y, 0.0105, 0.0105, 0, 0, 1, 20)), { matiere: 'metal', couleur: 'metal', skin: 'antenna' });
  m.peau(courbe([[0.876, 0.0105], [0.8795, 0.0165], [0.886, 0.0215], [0.8935, 0.022], [0.897, 0.016]], 3).map(([y, r]) => rondY(y, r, r, 0, 0, 1, 24)), { matiere: 'gomme', couleur: 'dark', skin: 'antenna' });

  // --- Cou et ventre
  m.peau([0.375, 0.386, 0.392, 0.399, 0.406, 0.413, 0.42, 0.43].map((y, i) => rondY(y, i % 2 ? 0.062 : 0.055, i % 2 ? 0.056 : 0.05)), { matiere: 'gomme', couleur: 'dark', skin: (q) => { const k = smooth(0.392, 0.42, q.y); return [['chest', 1 - k], ['head', k]]; } });
  const peauVentre = (q) => blendSkin(['hips', 'chest'], [0.235], q.y, 0.06);
  const GORGE = 0.153; // ligne de moule du bas de la coque
  const ventre = VENTRE.flatMap((r, i) => { const s = VENTRE[i + 1]; if (!s || r[0] > GORGE || s[0] <= GORGE) return [[...r, 0]]; const t = (GORGE - r[0]) / (s[0] - r[0]), rx = lerp(r[1], s[1], t), rz = lerp(r[2], s[2], t); return [[...r, 0], [GORGE - 0.0045, rx, rz, 0], [GORGE - 0.0025, rx - 0.003, rz - 0.003, 1], [GORGE, rx - 0.0038, rz - 0.0038, 1], [GORGE + 0.0025, rx - 0.002, rz - 0.002, 1], [GORGE + 0.0045, rx + 0.001, rz + 0.001, 0]]; }).sort((a, b) => a[0] - b[0]);
  m.peau(ventre.map(([y, rx, rz]) => rondY(y, rx, rz, 0, 0, 1, 48)), {
    matiere: 'coque', couleurs: (i) => (ventre[i][3] ? 'bezel' : 'body'), skin: peauVentre, ombre: (q) => 1 - 0.2 * smooth(0.35, 0.4, q.y) - 0.14 * smooth(0.14, 0.09, q.y),
  });

  // --- Plaque de poitrine : elle épouse le ventre, bords arrondis
  const { cy, w: pw, h: ph, relief } = PLAQUE;
  const patch = (k, off, dx = 0, dy = 0, w = pw, h = ph, pow = 0.42, n = 44) => cadreZ(0, w * k, h * k, cy + dy, pow, n).map((q) => { const x = q.x + dx; return V(x, q.y, devantVentre(x, q.y) + off); });
  m.peau([patch(1.03, -0.004), patch(1.03, 0.002), patch(1.025, 0.0055), patch(1.005, 0.008), patch(0.97, relief), patch(0.9, relief), patch(0.7, relief), patch(0.45, relief), patch(0.2, relief), patch(0.00001, relief)], { matiere: 'metal', couleur: 'panel', skin: 'chest' });
  for (const dy of [0.0035, -0.0085, -0.0205]) m.peau([patch(1, relief - 0.001, -0.0315, dy, 0.0185, 0.0027, 0.8, 20), patch(0.94, relief + 0.0007, -0.0315, dy, 0.0185, 0.0027, 0.8, 20), patch(0.00001, relief + 0.0007, -0.0315, dy, 0.0185, 0.0027, 0.8, 20)], { matiere: 'gomme', couleur: 'joint', skin: 'chest' }); // trois ouïes de haut-parleur
  m.peau([patch(1, relief - 0.001, 0.032, 0.0215, 0.0215, 0.0085, 0.5, 28), patch(0.96, relief + 0.0007, 0.032, 0.0215, 0.0215, 0.0085, 0.5, 28), patch(0.00001, relief + 0.0007, 0.032, 0.0215, 0.0215, 0.0085, 0.5, 28)], { matiere: 'gomme', couleur: 'joint', skin: 'chest' }); // logement du voyant

  // --- Bras, mains, jambes, pieds
  for (const [n, s] of [['L', 1], ['R', -1]]) {
    const d = ARM_DIR(s), S = SHOULDER(s), W = WRIST(s), au = (t) => S.clone().addScaledVector(d, t);
    const peauBras = (q) => blendSkin([`arm_${n}`, `forearm_${n}`], [ARM_LEN * 0.5], q.clone().sub(S).dot(d), 0.035);
    const tube = (cles, pas, o, k = 22, dir = d, de = au) => m.peau(courbe(cles, pas).map(([t, a, b]) => ringOn(de(t), dir, a, b, k)), o);
    { const c = V(s * 0.137, 0.345, 0), R = 0.0335; m.peau(Array.from({ length: 13 }, (_, i) => { const a = (i / 12) * Math.PI, r = Math.max(1e-6, Math.sin(a) * R); return rondY(c.y - Math.cos(a) * R, r, r, c.x, c.z, 1, 24); }), { matiere: 'gomme', couleur: 'dark', skin: 'chest' }); } // rotule de l'épaule
    tube([[-0.032, 0.00001, 0.00001], [-0.03, 0.012, 0.0155], [-0.018, 0.0265, 0.0325], [0.018, 0.0355, 0.0415], [0.085, 0.0425, 0.0455], [0.135, 0.041, 0.0435], [0.163, 0.0375, 0.04], [0.1685, 0.0345, 0.037], [0.168, 0.03, 0.032]], 4, { matiere: 'coque', couleur: 'body', skin: peauBras });
    tube([[0.16, 0.0305, 0.0325], [0.1695, 0.032, 0.0345], [0.176, 0.0325, 0.035], [0.1825, 0.031, 0.0335], [0.187, 0.026, 0.0285], [0.188, 0.018, 0.02]], 3, { matiere: 'metal', couleur: 'metal', skin: `forearm_${n}` }); // bague du poignet
    const main = { matiere: 'gomme', couleur: 'dark', skin: `hand_${n}` }, deW = (t) => W.clone().addScaledVector(d, t);
    tube([[-0.006, 0.0185, 0.0205], [0.006, 0.0235, 0.0265], [0.022, 0.027, 0.031], [0.04, 0.0265, 0.031], [0.052, 0.0205, 0.0265], [0.0575, 0.01, 0.0145], [0.0585, 0.00001, 0.00001]], 3, main, 20, d, deW);
    const doigt = (a, dir, l, r) => { // capsule : le bout reste où il était, les gestes touchent toujours au même endroit
      const f = r * 0.8, rg = [[-0.006, r], [l * 0.35, r * 1.02], [l - f, f]]; for (let i = 1; i <= 5; i++) { const g = (i / 5) * Math.PI / 2; rg.push([l - f + Math.sin(g) * f, Math.max(1e-6, Math.cos(g) * f)]); }
      m.peau(rg.map(([t, q]) => ringOn(a.clone().addScaledVector(dir, t), dir, q, q, 12)), main);
    };
    for (const [z, l, r] of [[0.0195, 0.022, 0.0118], [-0.0025, 0.026, 0.0124], [-0.0235, 0.021, 0.0112]]) doigt(W.clone().addScaledVector(d, 0.045).add(V(0, 0, z)), d, l, r);
    const t0 = W.clone().addScaledVector(d, 0.018).add(V(0, 0, 0.022)), t1 = W.clone().addScaledVector(d, 0.052).add(V(0, 0, 0.049)); doigt(t0, t1.clone().sub(t0).normalize(), t0.distanceTo(t1), 0.0112);

    const jx = (y) => s * lerp(0.082, 0.09, clamp((y - 0.056) / 0.094));
    m.peau(courbe([[0.155, 0.045, 0.052], [0.12, 0.0455, 0.0515], [0.09, 0.044, 0.049], [0.0765, 0.0425, 0.0465], [0.0725, 0.039, 0.043], [0.0725, 0.034, 0.038]], 3).map(([y, a, b]) => rondY(y, a, b, jx(y), 0, 1, 32)), { matiere: 'coque', couleur: 'body', skin: `leg_${n}`, ombre: (q) => 1 - 0.2 * smooth(0.1, 0.13, q.y) });
    m.peau(courbe([[0.08, 0.035, 0.039], [0.072, 0.0375, 0.0415], [0.066, 0.038, 0.042], [0.06, 0.036, 0.04], [0.056, 0.03, 0.034]], 3).map(([y, a, b]) => rondY(y, a, b, jx(y), 0, 1, 32)), { matiere: 'metal', couleur: 'metal', skin: `leg_${n}` }); // bague de la cheville
    const fx = s * 0.082, bas = (y, z, l, w, p = 0.72) => rondY(y, w, l, fx, z, p, 32);
    m.peau(courbe([[0.011, 0.014, 0.061, 0.0375], [0.022, 0.0135, 0.0615, 0.039], [0.036, 0.0095, 0.057, 0.0388], [0.049, 0.002, 0.048, 0.0372], [0.0585, -0.0015, 0.0415, 0.035], [0.063, -0.002, 0.036, 0.031], [0.0645, -0.002, 0.00001, 0.00001]], 3).map((r) => bas(...r, 0.8)), { matiere: 'gomme', couleur: 'dark', skin: `foot_${n}` });
    m.peau(courbe([[0, 0.014, 0.00001, 0.00001], [0.0002, 0.014, 0.058, 0.035], [0.002, 0.014, 0.0625, 0.0385], [0.007, 0.014, 0.064, 0.04], [0.0115, 0.014, 0.063, 0.0392], [0.0135, 0.014, 0.06, 0.036]], 3).map((r) => bas(...r, 0.8)), { matiere: 'metal', couleur: 'metal', skin: `foot_${n}` }); // semelle claire, comme les baskets de Tobi
  }
}

// ---- Écran et vitre -----------------------------------------------------------
// Dalle : un noir bleuté, un peu plus clair au centre. Elle ne reçoit pas la lumière de la pièce : le visage se lit toujours.
export function dalle(z, cy, w, h, centre, bord) {
  const K = [0, 0.25, 0.5, 0.75, 1], n = 72, pos = [], col = [], idx = [], a = new THREE.Color(centre), b = new THREE.Color(bord), c = new THREE.Color();
  K.forEach((k) => cadreZ(z, w * Math.max(k, 1e-5), h * Math.max(k, 1e-5), cy, 0.46, n).forEach((q) => { pos.push(q.x, q.y, q.z); c.copy(a).lerp(b, smooth(0.1, 1, k)); col.push(c.r, c.g, c.b); }));
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, p = i * n + j, q = i * n + k; idx.push(p, p + n, q, q, p + n, q + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; // les ombres de contact ont besoin des normales
}
// Vitre bombée : elle n'ajoute que des reflets, par-dessus le visage
export function vitre(z, cy, w, h, bombe) {
  const n = 72, R = 14, pos = [], idx = [];
  for (let i = 0; i <= R; i++) { const k = Math.max(i / R, 1e-5); for (const q of cadreZ(0, w * k, h * k, cy, lerp(0.8, 0.46, k), n)) pos.push(q.x, q.y, z + bombe * (1 - k * k)); }
  for (let i = 0; i < R; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, p = i * n + j, q = i * n + k; idx.push(p, p + n, q, q, p + n, q + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals(); return g;
}
// Voyant : une pastille qui suit la plaque (repère de l'os du buste)
export function voyant(w, h, off, oy, doux = false) {
  const n = 28, K = doux ? [0, 0.45, 0.72, 1] : [0, 1], F = doux ? [1, 0.6, 0.2, 0] : [1, 1], pos = [], col = [], idx = [];
  K.forEach((k, i) => cadreZ(0, w * Math.max(k, 1e-5), h * Math.max(k, 1e-5), PLAQUE.cy + 0.0215, 0.5, n).forEach((q) => { const x = q.x + 0.032; pos.push(x, q.y - oy, devantVentre(x, q.y) + PLAQUE.relief + off); col.push(F[i], F[i], F[i]); }));
  for (let i = 0; i < K.length - 1; i++) for (let j = 0; j < n; j++) { const k = (j + 1) % n, p = i * n + j, q = i * n + k; idx.push(p, p + n, q, q, p + n, q + n); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.setIndex(idx); g.computeVertexNormals(); return g; // les ombres de contact ont besoin des normales
}
