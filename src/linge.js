// Le linge qui s'accumule sur la chaise de Tobi : un jean, un sweat, deux t-shirts roulés en boule et une chaussette. Il est accroché au dossier et tourne avec la chaise.
//   LINGE chaise | range
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), HAUT = 0.779; // haut du dossier, repère de la chaise
const face = (y) => -0.19 - ((y / 0.869 - 0.415) / 0.83) * 0.1; // la coque du dossier penche un peu vers l'arrière
const tissu = (color) => new THREE.MeshStandardMaterial({ color, roughness: 0.95, side: THREE.DoubleSide });
function geo(nu, nv, pt) { const P = [], I = []; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const q = pt(i / nu, j / nv); P.push(q.x, q.y, q.z); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = j * (nu + 1) + i, b = a + 1, c = a + nu + 1; I.push(a, c, b, b, c, c + 1); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); return g; }
// Un vêtement posé à cheval sur le dossier : il descend devant, passe par-dessus, retombe derrière, avec des plis qui s'ouvrent vers le bas.
function drape({ x0, x1, devant, derriere, ep, plis, ph, biais = 0 }) {
  const r = 0.012 + ep, arc = Math.PI * r, tot = devant + arc + derriere;
  return geo(34, 44, (u, w) => {
    const x = x0 + (x1 - x0) * u, bas = 1 + 0.08 * Math.sin(u * 5 + ph) + 0.03 * Math.sin(u * 13 + ph) + biais * (u - 0.5), d = w * tot, pli = (k) => k * (0.012 + 0.011 * Math.sin(u * plis * 6.28 + ph + 0.9 * Math.sin(w * 7)) + 0.005 * Math.sin(u * plis * 15 + ph * 2 + 2 * w)), large = 1 + 0.05 * Math.sin(w * 9 + ph); let y, z;
    if (d < devant) { const k = (1 - d / devant); y = HAUT - k * devant * bas; z = face(y) + ep + 0.35 * pli(k); } else if (d < devant + arc) { const a = (d - devant) / r; y = HAUT + r * Math.sin(a) + 0.003 * Math.sin(u * 19 + ph); z = -0.2555 + r * Math.cos(a) + ep * 0.2; } else { const k = (d - devant - arc) / derriere; y = HAUT - k * derriere * bas; z = -0.2555 - r - 1.6 * pli(k) - 0.012 * k; }
    return V((x - (x0 + x1) / 2) * large + (x0 + x1) / 2 + 0.006 * Math.sin(w * 11 + ph), y, z);
  });
}
function manche(pts, r0, r1, plat = 0.55) { // une manche vide qui pend
  const c = new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), z = (t) => c.getPoint(t).z;
  return geo(14, 26, (u, w) => { const q = c.getPoint(w), a = u * 6.2832, r = (r0 + (r1 - r0) * w) * (1 + 0.09 * Math.sin(w * 30) * (1 - w)); return V(q.x + r * Math.cos(a), q.y + (w > 0.985 ? 0.002 : 0), z(w) + r * plat * Math.sin(a)); });
}
function boule(rx, ry, rz, ph) { // un t-shirt roulé en boule
  const g = new THREE.SphereGeometry(1, 48, 32), P = g.attributes.position; for (let i = 0; i < P.count; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i), k = 1 + 0.13 * Math.sin(x * 5 + ph) * Math.cos(z * 6 + ph) + 0.08 * Math.sin(y * 9 + x * 7 + ph) + 0.05 * Math.abs(Math.sin(x * 13 + z * 9 + ph)); P.setXYZ(i, x * rx * k, y * ry * k, z * rz * k); } g.computeVertexNormals(); return g;
}
export function createLinge(room) {
  const g = new THREE.Group(); g.name = 'linge_chaise'; g.visible = false; room.chair.add(g);
  const met = (ge, mat, x = 0, y = 0, z = 0, rz = 0) => { const m = new THREE.Mesh(ge, mat); m.position.set(x, y, z); m.rotation.z = rz; m.castShadow = m.receiveShadow = true; m.name = 'linge'; g.add(m); return m; };
  const jean = tissu('#3f5b82'), sweat = tissu('#7d9b95'), bord = tissu('#6a857f'), blanc = tissu('#ece8df'), bordeaux = tissu('#8e3344'), jaune = tissu('#e6b83a');
  met(drape({ x0: -0.185, x1: 0.02, devant: 0.1, derriere: 0.42, ep: 0.007, plis: 2.2, ph: 0.4, biais: 0.12 }), jean);
  met(drape({ x0: -0.045, x1: 0.185, devant: 0.12, derriere: 0.33, ep: 0.0125, plis: 2.6, ph: 2.1, biais: -0.1 }), sweat);
  met(manche([[0.15, 0.79, -0.262], [0.205, 0.76, -0.25], [0.232, 0.64, -0.236], [0.236, 0.5, -0.24], [0.228, 0.4, -0.246]], 0.036, 0.027), sweat); met(manche([[0.228, 0.402, -0.246], [0.226, 0.37, -0.248], [0.225, 0.352, -0.249]], 0.0285, 0.026), bord);
  met(manche([[-0.14, 0.79, -0.262], [-0.2, 0.765, -0.256], [-0.228, 0.66, -0.246], [-0.236, 0.52, -0.25], [-0.23, 0.44, -0.255]], 0.034, 0.03), blanc); // la manche du t-shirt long
  met(boule(0.135, 0.05, 0.052, 1.2), blanc, -0.05, 0.828, -0.262, 0.08); met(boule(0.1, 0.044, 0.047, 3.4), bordeaux, 0.062, 0.862, -0.258, -0.22);
  met(manche([[-0.085, 0.872, -0.25], [-0.118, 0.862, -0.226], [-0.128, 0.81, -0.212], [-0.124, 0.745, -0.212]], 0.0165, 0.02), jaune); // une chaussette
  return { met() { g.visible = true; }, range() { g.visible = false; }, get visible() { return g.visible; }, regard: (o) => room.chair.localToWorld(o.set(-0.3, 0.7, -0.5)), groupe: g };
}
