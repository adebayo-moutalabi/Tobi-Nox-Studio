// Le moustique du 396 : tout petit, mais on le voit. Un corps rayé, des ailes qui vibrent, six pattes et une trompe.
//   MOUSTIQUE reveil (il passe devant l'heure) | joue (il se pose sur la joue gauche de Tobi) | part | passe (dernier passage devant son nez) | range
import * as THREE from 'three';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), m = (color, o = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.55, ...o });
export function createMoustique(v, joue) {
  const g = new THREE.Group(); g.name = 'moustique'; g.visible = false; v.scene.add(g); const corps = new THREE.Group(); g.add(corps); corps.scale.setScalar(1.15);
  const noir = m('#231f1d'), clair = m('#b9a88f'), oeil = m('#5a1512', { roughness: 0.25 }), aile = new THREE.MeshStandardMaterial({ color: '#e9f3ff', emissive: '#a9c4dc', emissiveIntensity: 0.35, transparent: true, opacity: 0.5, side: THREE.DoubleSide, roughness: 0.3, depthWrite: false });
  const boule = (r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => { const b = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 10), mat); b.position.set(x, y, z); b.scale.set(sx, sy, sz); b.castShadow = true; corps.add(b); return b; };
  const fil = (pts, r, mat = noir) => { const b = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map((p) => V(...p))), 10, r, 5), mat); corps.add(b); return b; };
  boule(0.0037, noir, 0, 0.0105, 0, 1, 1.05, 1.25); boule(0.0024, noir, 0, 0.0094, 0.0062); for (const s of [-1, 1]) boule(0.0014, oeil, s * 0.0015, 0.0098, 0.0072);
  for (let i = 0; i < 7; i++) { const u = i / 6; boule(0.0026 - 0.0012 * u * u, i % 2 ? clair : noir, 0, 0.0098 - 0.0038 * u * u, -0.0042 - 0.0145 * u, 1, 1, 1.15); } // l'abdomen rayé
  fil([[0, 0.009, 0.0082], [0, 0.0062, 0.0125], [0, 0.0016, 0.0162]], 0.00036); for (const s of [-1, 1]) fil([[s * 0.0008, 0.0104, 0.008], [s * 0.003, 0.0128, 0.0115], [s * 0.0052, 0.0126, 0.0142]], 0.00018);
  const pattes = new THREE.Group(); corps.add(pattes);
  for (const s of [-1, 1]) for (const [z, dz] of [[0.0022, 0.011], [0, 0.001], [-0.002, -0.013]]) pattes.add(fil([[s * 0.002, 0.0098, z], [s * 0.0066, 0.0138, z + dz * 0.4], [s * 0.0098, 0.0062, z + dz * 0.75], [s * 0.0112, 0.0002, z + dz * 0.95]], 0.0003));
  const forme = new THREE.Shape(); forme.moveTo(0, 0); forme.bezierCurveTo(0.005, 0.0052, 0.017, 0.0062, 0.0215, 0.0014); forme.bezierCurveTo(0.0212, -0.0028, 0.008, -0.0042, 0, 0); const fg = new THREE.ShapeGeometry(forme, 8); fg.rotateX(-Math.PI / 2);
  const ailes = [-1, 1].map((s) => { const a = new THREE.Group(), w = new THREE.Mesh(fg, aile); w.rotation.y = s > 0 ? 0.55 : Math.PI - 0.55; if (s < 0) w.scale.z = -1; a.position.set(s * 0.0016, 0.0136, -0.0008); a.add(w); corps.add(a); a.userData.s = s; return a; });

  const S = { mode: null, t: 0, p: V(), de: V(), pose: 0 }, but = V(), avant = V(), n = V(), t = V(), X = V(), M = new THREE.Matrix4(), q = new THREE.Quaternion(), H = V(), yaw = new THREE.Quaternion();
  const tremble = (o, k) => { const w = S.t; o.x += k * Math.sin(w * 23) * Math.cos(w * 7); o.y += k * Math.sin(w * 19 + 1); o.z += k * Math.cos(w * 21 + 2) * Math.sin(w * 5); return o; };
  const tobi = v.actors.find((a) => a.id === 'tobi'), tete = (x, y, z) => { tobi.hero.bones.head.getWorldPosition(H); tobi.hero.root.getWorldQuaternion(yaw); return V(x, y, z).applyQuaternion(yaw).add(H); }; // repère de la tête : gauche, haut, avant
  const TRAJETS = { // position voulue à l'instant S.t
    reveil(o) { const u = S.t / 1.25; o.set(1.13 + 0.015 * Math.sin(S.t * 5), 1.075 + 0.03 * Math.sin(u * 7.5), -1.9 + 0.42 * u); if (u > 0.4 && u < 0.72) o.z += 0.03 * Math.sin((u - 0.4) * 19); return tremble(o, 0.004); },
    joue(o) { const u = Math.min(1, S.t / 0.95), k = 1 - (1 - u) ** 2; joue.p(o); joue.n(n); joue.t(t); if (u >= 1) return o; o.addScaledVector(n, 0.2 * (1 - k)); o.y += 0.09 * (1 - k); o.addScaledVector(t, 0.05 * (1 - k) * Math.sin(S.t * 9)); return tremble(o, 0.004 * (1 - k)); },
    part(o) { const u = S.t; joue.p(o); joue.n(n); o.addScaledVector(n, 0.02 + 0.32 * Math.min(1, u / 0.8) ** 1.5); o.y += 0.05 * u + 0.28 * Math.min(1.4, u) ** 2; return tremble(o, 0.006); },
    passe(o) { const u = S.t / 1.1; o.copy(tete(0.4 - 0.66 * u, 0.13 + 0.045 * Math.sin(u * 8), 0.26)); return tremble(o, 0.005); },
  };
  return {
    get mode() { return S.mode; }, objet: g,
    va(k) { if (!TRAJETS[k]) throw new Error(`moustique : ${k} inconnu`); S.mode = k; S.t = 0; g.visible = true; TRAJETS[k](S.p); g.position.copy(S.p); avant.copy(S.p); },
    range() { S.mode = null; g.visible = false; },
    update(dt) {
      if (!S.mode) return; S.t += dt; TRAJETS[S.mode](but); const pose = S.mode === 'joue' && S.t > 0.95;
      if (pose) { // posé : les pattes sur la peau, la tête vers l'œil
        joue.n(n); joue.t(t); g.position.copy(but).addScaledVector(n, 0.0012); X.crossVectors(n, t).normalize(); q.setFromRotationMatrix(M.makeBasis(X, n, V().crossVectors(X, n))); g.quaternion.slerp(q, 1 - Math.exp(-dt * 18)); corps.position.y = 0.0004 * Math.sin(S.t * 6);
      } else {
        X.subVectors(but, avant); g.position.copy(but); if (X.lengthSq() > 1e-8) { const y = Math.atan2(X.x, X.z); q.setFromEuler(new THREE.Euler(-0.25, y, 0.25 * Math.sin(S.t * 6), 'YXZ')); g.quaternion.slerp(q, 1 - Math.exp(-dt * 9)); }
      }
      avant.copy(but); for (const a of ailes) a.rotation.z = a.userData.s * (pose ? 0.35 : 0.15 + 0.95 * Math.sin(S.t * 173)); aile.opacity = pose ? 0.6 : 0.5; pattes.scale.set(pose ? 1 : 0.62, pose ? 1 : 0.8, 1); pattes.position.set(0, pose ? 0 : 0.002, pose ? 0 : -0.004); // en vol, les pattes traînent derrière
      if (S.mode !== 'joue' && S.t > { reveil: 1.4, part: 1.5, passe: 1.2 }[S.mode]) g.visible = false; // sorti de l'image
    },
  };
}
