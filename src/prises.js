// Tenir un téléphone comme on le tient vraiment : le dos sur les doigts, le bord dans le creux de la paume, l'auriculaire dessous, les pouces sur l'écran.
// Règles relevées par l'observation de 1 333 personnes (Hoober, UXmatters) : une main dans la moitié des cas ; à deux mains, il repose dans les doigts et les deux pouces tapent.
// Le téléphone est posé dans l'espace, devant le buste ; les mains viennent s'y accrocher. Il reste donc droit et lisible quand le corps bouge.
import * as THREE from 'three';
import { devant } from './mains.js';

const V = () => new THREE.Vector3(), CENTRE = new THREE.Vector3(-0.03, 0.05, 0); // milieu du téléphone dans son propre repère
const sinT = Math.sin(0.44), cosT = Math.cos(0.44), sinP = Math.sin(0.87), cosP = Math.cos(0.87); // inclinaison des doigts, enroulement de la paume autour du bord

export function createPrises(v) {
  const tobi = v.actors.find((a) => a.id === 'tobi'), H = tobi?.hero; if (!H?.mains) return { update() {}, range() {}, ecrire() {} };
  const S = { mode: null, x: 0, y: -0.2, z: 0.29, tau: 0.75, t: 0, ecrit: 0, prochain: 1, evs: [], pR: V(), pL: V(), selfie: false };
  const C = V(), R = V(), U = V(), N = V(), l = V(), h = V(), f = V(), M4 = new THREE.Matrix4(), B4 = new THREE.Matrix4(), q = new THREE.Quaternion(), AXE = new THREE.Vector3(0, 0, 1);
  const repere = { x: devant(H, 1, 0, 0), y: devant(H, 0, 1, 0), z: devant(H, 0, 0, 1), o: devant(H, 0, 0, 0) };
  function cadre() { // position et axes du téléphone : R à droite de Tobi, U vers le haut de l'écran, N vers son visage
    repere.o(C); repere.x(l).sub(C); repere.y(h).sub(C); repere.z(f).sub(C);
    C.addScaledVector(l, S.x).addScaledVector(h, S.y).addScaledVector(f, S.z);
    const c = Math.cos(S.tau), s = Math.sin(S.tau); R.copy(l).negate(); U.copy(h).multiplyScalar(c).addScaledVector(f, s); N.copy(f).multiplyScalar(-c).addScaledVector(h, s);
  }
  const point = (out, x, y, z) => out.copy(C).addScaledVector(R, x).addScaledVector(U, y).addScaledVector(N, z);
  const vec = (arr, x, y, z) => { for (let i = 0; i < 3; i++) arr[i] = R.getComponent(i) * x + U.getComponent(i) * y + N.getComponent(i) * z; };
  // bouts des doigts sur le dos du téléphone : à deux mains, chacune garde sa moitié ; à une main, les doigts traversent
  const DOS = { deux: [[0.003, 0.036], [-0.002, 0.012], [0.0, -0.014], [0.012, -0.083]], une: [[-0.012, 0.04], [-0.03, 0.013], [-0.036, -0.016], [-0.006, -0.084]] };
  const prise = (s) => { // s : 1 main droite, -1 main gauche (tout est en miroir)
    const c = { doigts: [0, 0, 0], pouce: [0, 0, 0], penche: 0, coude: [0.75, -1, -0.25], poucePole: [0, 0.2, 1], tant: () => S.mode && (s > 0 || S.mode === 'deux') };
    c.p = (out) => { cadre(); vec(c.doigts, -s * cosP * cosT, sinT, -sinP); vec(c.pouce, s * sinT, cosT, 0.1);
      point(out, s * 0.031, -0.014, -0.021); for (let i = 0; i < 3; i++) out.setComponent(i, out.getComponent(i) - c.doigts[i] * 0.09); return out; };
    c.bouts = (i, out) => { const [x, y] = DOS[S.mode === 'deux' ? 'deux' : 'une'][i]; point(out, s * x, y, i === 3 ? -0.003 : -0.0135); return true; };
    c.pouceBout = (out) => { const p = s > 0 ? S.pR : S.pL; point(out, p.x, p.y, 0.0085 + p.z); return true; };
    return c;
  };
  // Bras croisés, debout ou assis : les avant-bras passent devant le sweat, l'un au-dessus de l'autre ; une main au creux du coude, l'autre sous le bras.
  // Mesuré sur le corps : le devant du sweat est à 20 ou 22 cm des épaules et une manche fait 5 cm de rayon. Plus près, le bras disparaît dans le buste.
  const croise = (s, [x, y, z], d, coude, courbe) => {
    const c = { doigts: [0, 0, 0], pouce: [0, 0, 0], penche: 0, coude, courbe, poucePole: [0, 0.6, 1], tant: () => H.motion.pose === 'crossed' }, F = V(), T = V(), P = V();
    const sens = (out, arr, a, b, e) => out.set(a, b, e).normalize().applyQuaternion(H.root.quaternion).toArray(arr);
    c.p = (out) => { repere.o(C); repere.x(l).sub(C); repere.y(h).sub(C); repere.z(f).sub(C); sens(F, c.doigts, ...d); sens(T, c.pouce, 0.05 * -s, 1, 0.12);
      return P.copy(out.copy(C).addScaledVector(l, x).addScaledVector(h, y + 0.003 * Math.sin(v.simTime * 1.7)).addScaledVector(f, z)); };
    c.pouceBout = (out) => { out.copy(P).addScaledVector(F, 0.105).addScaledVector(T, 0.034).addScaledVector(f, -0.004); return true; }; // le pouce reste le long de l'index
    return c;
  };
  const XR = croise(1, [0.05, -0.085, 0.275], [0.9, -0.1, -0.45], [0.21, -0.1, 0.06], 0.45), XL = croise(-1, [-0.065, -0.205, 0.27], [-0.92, 0.05, -0.4], [0.14, -0.06, 0.09], 0.4); let croises = 0;
  const CR = prise(1), CL = prise(-1), K = new THREE.Matrix4();
  { // place du téléphone dans la main droite, déduite de la prise : une constante
    C.set(0, 0, 0); R.set(1, 0, 0); U.set(0, 1, 0); N.set(0, 0, 1); const d = [0, 0, 0], p = [0, 0, 0]; vec(d, -cosP * cosT, sinT, -sinP); vec(p, sinT, cosT, 0.1);
    const Z = new THREE.Vector3(...p).normalize(), F = new THREE.Vector3(...d); F.addScaledVector(Z, -F.dot(Z)).normalize(); const Y = F.clone().negate(), X = Y.clone().cross(Z), w = new THREE.Vector3(0.031, -0.014, -0.021).sub(new THREE.Vector3(...d).multiplyScalar(0.09));
    q.setFromRotationMatrix(M4.makeBasis(X, Y, Z)).multiply(new THREE.Quaternion().setFromAxisAngle(AXE, 0.46)); // même angle de repos que la main dans character.js
    M4.compose(w, q, new THREE.Vector3(1, 1, 1)).invert(); B4.makeTranslation(-CENTRE.x, -CENTRE.y, -CENTRE.z); K.multiplyMatrices(M4, B4);
  }
  const oeil = new THREE.Object3D(), ecran = { id: 'telephone', eyeUp: 0, baisse: 1, hero: { root: oeil, bones: { head: oeil }, talking: false } }; let silence = 0; // le téléphone, comme quelqu'un que l'on regarde
  const pL = V(), pQ = new THREE.Quaternion(), pS = V();
  return {
    get mode() { return S.mode; }, selfie(on) { S.selfie = on; }, // TOBI selfie : une main, le téléphone droit devant son visage
    ecrire(s) { S.ecrit = s; }, // secondes pendant lesquelles les deux pouces tapent
    regard(out) { cadre(); return out.copy(C); },
    range() { if (tobi.look === ecran) tobi.look = null; S.mode = null; S.selfie = false; S.ecrit = 0; S.evs.length = 0; H.mainLibre = null; },
    update(dt) {
      const it = tobi.held, pose = H.motion.pose, tel = it?.name === 'phone' && it.obj && pose !== 'call'; // même hors champ : au retour du plan, ses mains sont déjà en place
      croises = pose === 'crossed' ? croises + dt : 0; // le bras du dessous part le premier
      if (croises) { if (H.mains.prise('L') !== XL) H.mains.pose('L', XL); if (croises > 0.12 && H.mains.prise('R') !== XR) H.mains.pose('R', XR); }
      const avant = S.mode; S.mode = !tel ? null : S.selfie ? 'selfie' : pose === 'phone' || /texto/.test(pose || '') ? 'deux' : !H.gesture && !H.talking && H.seat ? 'une' : null;
      H.mainLibre = S.mode === 'une' ? 'L' : null;
      silence = v.actors.some((a) => a.hero.talking && a.hero.root.visible) ? 0 : silence + dt;
      if (S.mode === 'deux' || S.mode === 'selfie') { cadre(); oeil.position.copy(C); oeil.updateMatrixWorld(true); if (silence > 0.45 && !tobi.lens) tobi.look = ecran; } else if (tobi.look === ecran) tobi.look = null; // quand personne ne parle, ses yeux reviennent à l'écran
      if (!S.mode) return; S.t += dt; S.ecrit = Math.max(0, S.ecrit - dt);
      if (S.mode === 'une' && avant !== 'une') S.evs.length = 0;
      const [x, y, z, tau] = S.mode === 'deux' ? (H.seat ? [0, -0.19, 0.365, 0.72] : [0, -0.14, 0.36, 0.62]) : S.mode === 'selfie' ? [-0.2, 0.15, 0.43, 0.08] : [-0.1, -0.245, 0.34, 0.85], k = avant ? 1 - Math.exp(-dt * 7) : 1;
      S.x += (x - S.x) * k; S.y += (y - S.y) * k; S.z += (z - S.z) * k; S.tau += (tau - S.tau) * k;
      if (H.mains.prise('R') !== CR) H.mains.pose('R', CR); if (S.mode === 'deux' && H.mains.prise('L') !== CL) H.mains.pose('L', CL);
      // le téléphone suit la main droite, à sa place exacte dans la prise
      const socket = H.sockets.R; M4.compose(socket.position, socket.quaternion, socket.scale).invert().multiply(K).decompose(pL, pQ, pS); it.obj.position.copy(pL); it.obj.quaternion.copy(pQ);
      // les pouces : ils font défiler, puis tapent par petites rafales
      if (S.t > S.prochain) {
        if (S.ecrit > 0 || Math.random() < 0.25) { const n = S.ecrit > 0 ? 7 : 4; for (let i = 0; i < n; i++) S.evs.push({ t: S.t + 0.05 + i * (0.17 + Math.random() * 0.05), g: S.mode === 'deux' && (i + (Math.random() < 0.3 ? 1 : 0)) % 2 === 1, x: Math.random(), y: Math.random() }); S.prochain = S.t + n * 0.2 + (S.ecrit > 0 ? 0.2 : 1.2); } else { S.evs.push({ t: S.t + 0.05, glisse: true }); S.prochain = S.t + 1.1 + Math.random() * 1.3; }
      }
      while (S.evs.length && S.t > S.evs[0].t + (S.evs[0].glisse ? 0.55 : 0.2)) S.evs.shift();
      for (const [p, s, gauche] of [[S.pR, 1, false], [S.pL, -1, true]]) {
        let tx = s * 0.021, ty = -0.03, tz = 0.009; if (S.mode === 'selfie') { tx = 0.012; ty = -0.058; } /* le pouce prêt à déclencher, sans cacher son visage */ const e = S.mode !== 'selfie' && S.evs.find((o) => (o.glisse ? !gauche : o.g === gauche) && S.t > o.t - 0.12);
        if (e?.glisse) { const u = (S.t - e.t) / 0.4; tx = 0.012; ty = -0.036 + 0.045 * Math.min(1, Math.max(0, u)) ** 0.7; tz = u < 0 || u > 1 ? 0.012 : 0; } else if (e) { tx = s * (0.006 + 0.022 * e.x); ty = -0.034 - 0.028 * e.y; tz = S.t < e.t ? 0.01 : S.t < e.t + 0.06 ? 0 : 0.01; }
        const kk = 1 - Math.exp(-dt * 30); p.x += (tx - p.x) * kk; p.y += (ty - p.y) * kk; p.z += (tz - p.z) * (1 - Math.exp(-dt * 45));
      }
    },
  };
}

// Caresser le haut de l'écran, comme la tête d'un chat : la main vient du côté, coude plié, et suit la direction de l'avant-bras.
// La paume glisse le long du bord, se soulève un peu, puis revient. Il se penche vers l'écran au lieu de tendre le bras.
export function caresseEcran(v) {
  const pc = v.room.laptop, t0 = v.simTime, lisse = (u) => u * u * (3 - 2 * u), f = new THREE.Vector3(0.74, -0.2, -0.64).normalize();
  const c = { doigts: f.toArray(), pouce: [-0.64, 0, -0.76], courbe: 0.3, coude: [0.95, -0.7, -0.35], aise: 0.8, penche: 1.35 };
  c.p = (out) => {
    const u = ((v.simTime - t0) % 2.7) / 2.7, va = u < 0.62, k = lisse(va ? u / 0.62 : 1 - (u - 0.62) / 0.38), leve = va ? 0 : Math.sin(((u - 0.62) / 0.38) * Math.PI);
    c.courbe = 0.34 - 0.2 * leve;
    pc.haut(out, -0.02 + 0.115 * k); out.y += 0.026 + 0.022 * leve; return out.addScaledVector(f, -0.075); // le milieu de la paume est sur le bord
  };
  return c;
}
