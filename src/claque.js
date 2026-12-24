// La main droite de Tobi sur son visage. TOBI cache yeux | stop : il se cache les yeux.
// La claque : Tobi lève la main droite, se frappe la joue gauche, se frotte. Une vraie trace de main rouge reste sur la peau.
//   TOBI claque leve | frappe | frotte | baisse
import * as THREE from 'three';
import { createBras } from './bras.js';

const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
// Un point de la joue gauche, trouvé sur le vrai visage. Tout est donné dans le repère de l'os de la tête : il suit ses mouvements.
export function joueGauche(hero) {
  const M = hero.meshes.head, inv = hero.skeleton.boneInverses[hero.skeleton.bones.indexOf(hero.bones.head)], but = V(0, 1.463, 0.03), dir = V(0.8, -0.06, 0.6).normalize();
  const nu = new THREE.Mesh(M.geometry, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide })), ray = new THREE.Raycaster(but.clone().addScaledVector(dir, 0.4), dir.clone().negate());
  const hit = ray.intersectObject(nu, false)[0], p = hit ? hit.point.clone() : but.clone().addScaledVector(dir, 0.15);
  return { bind: p.clone(), normaleBind: dir, p: p.applyMatrix4(inv), n: dir.clone().transformDirection(inv), t: V(0.5, 0.52, -0.7).addScaledVector(dir, -V(0.5, 0.52, -0.7).dot(dir)).normalize().transformDirection(inv) }; // t : vers l'oreille, un peu vers le haut
}

function empreinte() { // la trace : paume, quatre doigts, pouce ; bords flous
  const c = document.createElement('canvas'); c.width = 512; c.height = 512; const x = c.getContext('2d'); x.filter = 'blur(6px)'; x.fillStyle = x.strokeStyle = '#d3261c'; x.lineCap = 'round';
  x.beginPath(); x.ellipse(178, 268, 82, 88, 0, 0, 7); x.fill();
  for (const [y, l, w, dy] of [[196, 424, 40, -26], [244, 452, 43, -6], [294, 440, 41, 12], [340, 396, 35, 28]]) { x.lineWidth = w; x.beginPath(); x.moveTo(214, y); x.lineTo(l, y + dy); x.stroke(); }
  x.lineWidth = 42; x.beginPath(); x.moveTo(150, 220); x.quadraticCurveTo(170, 130, 236, 92); x.stroke();
  x.filter = 'none'; x.globalCompositeOperation = 'destination-out'; x.filter = 'blur(9px)'; x.fillStyle = 'rgba(0,0,0,.45)'; x.beginPath(); x.ellipse(176, 270, 34, 40, 0, 0, 7); x.fill(); // la paume marque moins au milieu
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

export function createClaque(v, { sfx = () => {} } = {}) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi.hero, J = joueGauche(H), bras = createBras(H, 'R'), tete = H.bones.head;
  // La trace : les triangles de peau de la joue, copiés avec leurs déformations. Elle suit donc sa bouche quand il parle.
  const src = H.meshes.head.geometry, P = src.attributes.position, C = src.attributes.color, garde = [], u0 = V(0.5, 0.52, -0.7).addScaledVector(J.normaleBind, -V(0.5, 0.52, -0.7).dot(J.normaleBind)).normalize(), v0 = V().crossVectors(J.normaleBind, u0), A = V(), B = V(), D = V(), N = V(), G = V();
  if (src.index) throw new Error('la tête doit être sans index');
  for (let i = 0; i < P.count; i += 3) {
    A.fromBufferAttribute(P, i); B.fromBufferAttribute(P, i + 1); D.fromBufferAttribute(P, i + 2); G.copy(A).add(B).add(D).divideScalar(3); N.crossVectors(B.clone().sub(A), D.clone().sub(A)).normalize();
    const rb = C.getX(i) / Math.max(1e-4, C.getZ(i)); if (rb < 2.2 || rb > 4.6 || G.distanceTo(J.bind) > 0.125 || Math.abs(N.dot(J.normaleBind)) < 0.12 || G.clone().sub(J.bind).dot(J.normaleBind) < -0.075) continue;
    garde.push(i, i + 1, i + 2);
  }
  const prend = (at) => { const k = at.itemSize, T = new at.array.constructor(garde.length * k); garde.forEach((i, j) => { for (let m = 0; m < k; m++) T[j * k + m] = at.array[i * k + m]; }); return new THREE.BufferAttribute(T, k, at.normalized); };
  const geo = new THREE.BufferGeometry(); for (const k of ['position', 'normal', 'skinIndex', 'skinWeight']) geo.setAttribute(k, prend(src.attributes[k]));
  geo.morphTargetsRelative = src.morphTargetsRelative; for (const [k, l] of Object.entries(src.morphAttributes)) geo.morphAttributes[k] = l.map(prend);
  const uv = new Float32Array(garde.length * 2), T = 0.165; garde.forEach((i, j) => { A.fromBufferAttribute(P, i).sub(J.bind); uv[j * 2] = 0.44 + A.dot(u0) / T; uv[j * 2 + 1] = 0.48 + A.dot(v0) / T; }); geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  const mat = new THREE.MeshStandardMaterial({ map: empreinte(), transparent: true, opacity: 0, roughness: 0.74, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); mat.name = 'trace';
  const trace = new THREE.SkinnedMesh(geo, mat); trace.name = 'trace_rouge'; trace.frustumCulled = false; trace.visible = false; trace.renderOrder = 2; H.root.add(trace); trace.bind(H.skeleton, H.meshes.head.bindMatrix); trace.updateMorphTargets(); trace.morphTargetInfluences = H.meshes.head.morphTargetInfluences;

  const S = { rouge: 0, frotte: 0, t: 0 }, buste = H.bones.chest, REL = new THREE.Matrix4(), TM = new THREE.Matrix4();
  // Le regard tourne la tête et le buste après le calcul du bras. La main vise donc la tête telle qu'elle est vraiment à l'image, vue depuis le buste.
  const retient = () => { buste.updateWorldMatrix(true, true); REL.copy(buste.matrixWorld).invert().multiply(tete.matrixWorld); }, vraie = () => { buste.updateWorldMatrix(true, false); return TM.multiplyMatrices(buste.matrixWorld, REL); };
  retient();
  const jp = (o) => tete.localToWorld(o.copy(J.p)), jn = (o) => o.copy(J.n).transformDirection(tete.matrixWorld), jt = (o) => o.copy(J.t).transformDirection(tete.matrixWorld);
  const vn = (o) => o.copy(J.n).transformDirection(vraie()), vt = (o) => o.copy(J.t).transformDirection(vraie());
  const joue = bras.monde((o) => { const n = vn(V()), t = vt(V()), h = V().crossVectors(n, t), f = S.frotte; return o.copy(J.p).applyMatrix4(vraie()).addScaledVector(n, 0.021).addScaledVector(t, -0.076 + 0.012 * f * Math.sin(S.t * 11)).addScaledVector(h, 0.013 * f * Math.cos(S.t * 11)); }, vt, (o) => vn(o).negate()); // la paume à plat, les doigts vers l'oreille
  const YEUX = V(0.05, 1.566, 0.243).applyMatrix4(H.skeleton.boneInverses[H.skeleton.bones.indexOf(tete)]), dirT = (o, x, y, z) => o.set(x, y, z).transformDirection(vraie());
  const yeux = bras.monde((o) => { const t = dirT(V(), 0.87, 0.49, 0); return o.copy(YEUX).applyMatrix4(vraie()).addScaledVector(t, -0.085); }, (o) => dirT(o, 0.87, 0.49, 0), (o) => dirT(o, 0, 0, -1)); // la paume devant les lunettes, sans les toucher
  const haut = bras.buste([-0.33, 0.2, 0.17], [0.08, 1, 0.1], [0.85, 0, 0.5]), arme = bras.buste([-0.42, 0.24, 0.1], [-0.25, 1, 0], [0.8, 0, 0.6]);
  const coude = [0.75, -1, 0.15];
  return {
    joue: { p: jp, n: jn, t: jt },
    async fait(k) {
      if (k === 'leve') { S.frotte = 0; return v.wait(bras.va(haut, 1.5, { courbe: 0.06, coude })); } // lentement, sans quitter le vide des yeux
      bras.c.penche = k === 'yeux' ? 0.8 : 0;
      if (k === 'yeux') return v.wait(bras.va(yeux, 0.42, { allure: 'arrive', via: [-0.2, 0.05, 0.45], courbe: 0.1, coude: [0.7, -1, 0.3] }));
      if (k === 'frappe') {
        if (!bras.actif) { bras.va(haut, 0.3, { courbe: 0.06, coude }); await v.wait(0.3); }
        bras.va(arme, 0.17, { courbe: 0.04, coude }); await v.wait(0.2);
        bras.va(joue, 0.12, { allure: 'frappe', via: [-0.02, 0.23, 0.42], courbe: 0.12, coude: [0.6, -1, 0.5] }); await v.wait(0.115);
        sfx('claque'); H.play('choc'); H.setExpression('crispe'); trace.visible = true; S.rouge = 1; return v.wait(0.3);
      }
      if (k === 'frotte') { S.frotte = 1; return v.wait(0.3); }
      if (k === 'baisse') { bras.lache(); return v.wait(0.4); }
      throw new Error(`claque : ${k} inconnu`);
    },
    range() { bras.range(); S.rouge = S.frotte = 0; mat.opacity = 0; trace.visible = false; },
    update(dt) { S.t += dt; retient(); bras.update(dt); if (trace.visible) mat.opacity += (S.rouge * 0.7 - mat.opacity) * (1 - Math.exp(-dt * 4)); },
  };
}
