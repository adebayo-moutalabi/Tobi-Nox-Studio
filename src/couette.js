// La couette du lit : elle épouse le corps de celui qui dort, remonte sur sa tête ou s'envole au pied du lit.
import * as THREE from 'three';
const NX = 34, NZ = 52, X0 = -1.4, X1 = -0.44, PIED = -1.12, LIT = 0.55;
export function createCouette(scene) {
  const geo = new THREE.PlaneGeometry(1, 1, NX, NZ), P = geo.attributes.position, col = new Float32Array(P.count * 3), c = new THREE.Color();
  const pli = (u, v) => 0.006 * Math.sin(v * 17 + 2 * Math.sin(u * 6) + u * 5) + 0.004 * Math.sin(v * 31 - u * 13) + 0.005 * Math.max(0, Math.sin(v * 9 + u * 15)) ** 3; // plis doux du tissu
  for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) { c.set(j >= NZ - 3 ? '#e6ebf4' : '#5673a8'); c.toArray(col, (j * (NX + 1) + i) * 3); }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mesh = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, side: THREE.DoubleSide }));
  mesh.name = 'couette'; mesh.castShadow = mesh.receiveShadow = true; mesh.frustumCulled = false; mesh.visible = false; scene.add(mesh);
  const S = { who: null, etat: '', haut: 0, vol: 0, t: 0 }, w = new THREE.Vector3();
  const OS = [['head', 'chest', 0.23], ['chest', 'hips', 0.21], ['hips', 'leg_L', 0.18], ['hips', 'leg_R', 0.18], ['leg_L', 'foot_L', 0.15], ['leg_R', 'foot_R', 0.15], ['arm_L', 'hand_L', 0.15], ['arm_R', 'hand_R', 0.15]];
  const tete = () => S.who.hero.bones.head.getWorldPosition(w).z;
  const but = () => (S.etat === 'tete' ? tete() + 0.36 : S.etat === 'buste' ? tete() - 0.08 : PIED + 0.36);
  function pose() {
    const pts = S.etat === 'vole' ? [] : OS.flatMap(([a, b, r]) => { const A = S.who.hero.bones[a].getWorldPosition(new THREE.Vector3()), B = S.who.hero.bones[b].getWorldPosition(new THREE.Vector3()); return [0, 0.25, 0.5, 0.75, 1].map((k) => { const v = A.clone().lerp(B, k); return [v.x, v.y, v.z, r]; }); });
    const arc = Math.sin(Math.PI * S.vol) * 0.45;
    for (let j = 0; j <= NZ; j++) for (let i = 0; i <= NX; i++) {
      const u = i / NX, v = j / NZ, z = PIED + v * (S.haut - PIED) + pli(v * 1.7, u) * 0.6;
      let x = X0 + u * (X1 - X0), y = LIT + 0.03 + pli(u, v);
      for (const [px, py, pz, r] of pts) { const d = Math.hypot(x - px, (z - pz) * 0.8) / (r * 2.1); if (d < 1) y = Math.max(y, LIT + 0.03 + (py + r - LIT) * (1 - d * d) ** 0.55); }
      if (S.etat === 'vole') y += (0.13 + 0.05 * Math.sin(u * 9 + v * 14)) * Math.sin(Math.PI * Math.min(1, v * 1.05 + 0.05)) + arc * v; // en boule au pied du lit
      if (u > 0.92) { y = Math.min(y, LIT) - 0.2; x = X1 + 0.03; } else if (j === NZ) y -= 0.02;
      P.setXYZ(j * (NX + 1) + i, x, y, z);
    }
    P.needsUpdate = true; geo.computeVertexNormals();
  }
  return {
    get on() { return mesh.visible; },
    met(who, etat) { const neuf = !mesh.visible; S.who = who; S.etat = etat; if (etat === 'vole') S.vol = 0.001; if (neuf) S.haut = but(); mesh.visible = true; pose(); },
    bras() { // les bras le long du corps : sinon les mains passent à travers la couette
      if (!mesh.visible || S.who.hero.bones.head.getWorldPosition(w).y > 1) return;
      for (const [n, s] of [['L', 1], ['R', -1]]) { S.who.hero.bones[`arm_${n}`].rotation.set(0, 0, -s * 0.12); S.who.hero.bones[`forearm_${n}`].rotation.set(-0.05, 0, 0); S.who.hero.bones[`hand_${n}`].rotation.set(0, 0, 0); }
    },
    range() { mesh.visible = false; S.etat = ''; S.vol = 0; },
    update(dt) {
      if (!mesh.visible) return;
      S.haut += (but() - S.haut) * (1 - Math.exp(-dt * (S.etat === 'vole' ? 9 : 5)));
      if (S.vol) S.vol = Math.min(1, S.vol + dt / 0.45);
      pose();
    },
  };
}
