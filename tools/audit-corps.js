// Les bras de Tobi entrent-ils dans son buste ? Sa main ou son téléphone sautent-ils d'un endroit à l'autre ? L'image du téléphone tremble-t-elle ?
// Ouvrir studio.html, coller ce fichier dans la console, puis lancer : await auditCorps(['385.', '406.'])
// Résultat par épisode, seulement s'il y a quelque chose à regarder :
//   buste    : ligne, profondeur en cm, part du bras enfoncée, nombre de mesures. Sous 10 %, c'est une manche qui touche le sweat. Au-delà, regarder l'image.
//   saute    : ligne et distance en cm parcourue en une seule image, sans changement de plan (30 images par seconde). Un geste vif fait 15 à 20 cm.
//   tremble  : ligne et secousse moyenne de l'écran du téléphone, en points sur une vidéo de 1080 x 1920. Au-delà de 5, on ne peut plus lire.
window.auditCorps = async (names, { part = 10, main = 0.25, tel = 0.1, secousse = 5 } = {}) => {
  const p = window.__perso, T = p.THREE, sel = document.getElementById('storyPick'), now = document.getElementById('storyNow'), V = (x = 0, y = 0, z = 0) => new T.Vector3(x, y, z);
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const tobi = p.actors.find((a) => a.id === 'tobi'), H = tobi.hero, B = H.bones, m = H.meshes.body, g = m.geometry, P = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight, idx = g.index;
  // quel os porte chaque point du corps : le buste d'un côté, les avant-bras et les mains de l'autre
  const os = Array.from({ length: P.count }, (_, i) => { let b = 0, w = -1; for (let k = 0; k < 4; k++) if (sw.getComponent(i, k) > w) { w = sw.getComponent(i, k); b = si.getComponent(i, k); } return m.skeleton.bones[b].name; });
  const torse = /^(hips|pelvis|spine|chest|neck|root)$/, bras = /^(forearm|hand|f\d[abc]|th_[ab])_([LR])$/, tris = [], pts = { L: [], R: [] }, vus = new Set();
  for (let t = 0, n = idx ? idx.count : P.count; t < n; t += 3) { const q = [0, 1, 2].map((k) => (idx ? idx.getX(t + k) : t + k)); if (q.every((i) => torse.test(os[i]))) tris.push(q); }
  os.forEach((nom, i) => { const r = bras.exec(nom), k = r && r[2] + [P.getX(i), P.getY(i), P.getZ(i)].map((x) => x.toFixed(4)).join(); if (r && !vus.has(k)) { vus.add(k); pts[r[2]].push(i); } });
  // pour chaque point du bras : distance jusqu'à la surface du buste devant lui
  const enfoui = () => {
    const a = B.arm_L.getWorldPosition(V()), b = B.arm_R.getWorldPosition(V()), l = a.clone().sub(b).normalize(), f = l.clone().cross(V(0, 1, 0).applyQuaternion(B.chest.getWorldQuaternion(new T.Quaternion()))).normalize(), h = f.clone().cross(l), o = a.add(b).multiplyScalar(0.5), co = new Map();
    const at = (i) => { let v = co.get(i); if (!v) { const w = m.getVertexPosition(i, V()).applyMatrix4(m.matrixWorld).sub(o); co.set(i, v = [w.dot(l), w.dot(h), w.dot(f)]); } return v; }, S = tris.map((q) => q.map(at)), out = {};
    const devant = (x, y) => { let z = -9; for (const [a1, b1, c1] of S) { const d = (b1[1] - c1[1]) * (a1[0] - c1[0]) + (c1[0] - b1[0]) * (a1[1] - c1[1]); if (Math.abs(d) < 1e-9) continue; const u = ((b1[1] - c1[1]) * (x - c1[0]) + (c1[0] - b1[0]) * (y - c1[1])) / d, w = ((c1[1] - a1[1]) * (x - c1[0]) + (a1[0] - c1[0]) * (y - c1[1])) / d; if (u >= 0 && w >= 0 && u + w <= 1) z = Math.max(z, u * a1[2] + w * b1[2] + (1 - u - w) * c1[2]); } return z; };
    for (const n of ['L', 'R']) { let max = 0, nb = 0; for (const i of pts[n]) { const [x, y, z] = at(i), s = devant(x, y); if (s > -1 && s - z > 0.004) { nb++; max = Math.max(max, s - z); } } out[n] = { cm: Math.round(max * 100), part: Math.round((100 * nb) / pts[n].length) }; }
    return out;
  };
  const pose = p.scene.getObjectByName('telephone_bureau'), W = (o) => o.getWorldPosition(V()), ecran = (v) => { const e = v.clone().project(p.camera); return { x: e.x * 540, y: e.y * 960, vu: Math.abs(e.x) < 1.05 && Math.abs(e.y) < 1.05 && e.z < 1 }; };
  const prend = () => { const it = tobi.held?.name === 'phone' && tobi.held.obj, o = pose?.visible ? pose : it && it.visible ? it : null, c = { cam: p.camera.position.clone(), L: W(B.hand_L), R: W(B.hand_R) }; if (o) { c.p = o === pose ? W(o) : o.localToWorld(V(-0.03, 0.05, 0)); c.a = ecran(c.p); c.b = ecran(o === pose ? o.localToWorld(V(0.07, 0, 0)) : o.localToWorld(V(-0.03, 0.12, 0))); } return c; };
  const report = {}, suite = (a, b) => a && b && a.cam.distanceTo(b.cam) < 0.06;
  p.beginOffline(270, 480);
  for (const o of [...sel.options].filter((q) => !names || names.some((w) => q.textContent.startsWith(w)))) {
    sel.value = o.value; sel.dispatchEvent(new Event('change'));
    for (let i = 0; p.story.busy && i < 300; i++) { p.step(1 / 12, true); await tick(); await tick(); }
    p.story.play(document.getElementById('storyText').value); const R = { buste: {}, saute: {}, tremble: {} }; let a = null, b = null, k = 0;
    while (p.story.running && k++ < 5000) {
      await tick(); p.step(1 / 30, true); if (p.story.ffing || p.story.noir) { a = b = null; continue; } // lire tout de suite après step : l'histoire change de plan juste après
      const l = (/Ligne (\d+)/.exec(now.dataset.line || '') || [])[1] || '?'; p.scene.updateMatrixWorld(true); p.camera.updateMatrixWorld(true); const c = prend();
      if (suite(b, c)) {
        if (H.root.visible) for (const n of ['L', 'R']) { const d = c[n].distanceTo(b[n]); if (d > main && ecran(c[n]).vu) R.saute[`${l} main`] = Math.max(R.saute[`${l} main`] || 0, Math.round(d * 100)); }
        if (b.p && c.p && c.a.vu && b.a.vu) { const d = c.p.distanceTo(b.p); if (d > tel) R.saute[`${l} telephone`] = Math.max(R.saute[`${l} telephone`] || 0, Math.round(d * 100)); if (a?.p && a.l === l && suite(a, b)) { const t = R.tremble[l] ||= [0, 0], j = (q) => a.b[q] - a.a[q] - 2 * (b.b[q] - b.a[q]) + c.b[q] - c.a[q]; t[0]++; t[1] += Math.hypot(j('x'), j('y')); } }
      }
      if (k % 5 === 0 && H.root.visible && H.seat !== 'lie') { const e = enfoui(); for (const n of ['L', 'R']) if (e[n].cm >= 5 && e[n].part >= part) { const q = R.buste[l] ||= { cm: 0, part: 0, fois: 0 }; q.fois++; if (e[n].part > q.part) Object.assign(q, e[n], { bras: n === 'L' ? 'gauche' : 'droit', geste: H.motion.pose || H.motion.gesture || (H.talking ? 'parle' : 'repos') }); } }
      c.l = l; a = b; b = c;
    }
    R.tremble = Object.fromEntries(Object.entries(R.tremble).filter(([, t]) => t[0] > 5 && t[1] / t[0] > secousse).map(([l, t]) => [l, Math.round(t[1] / t[0])])); R.buste = Object.fromEntries(Object.entries(R.buste).filter(([, q]) => q.fois > 2));
    const bad = Object.fromEntries(Object.entries(R).filter(([, x]) => Object.keys(x).length)); if (Object.keys(bad).length) report[o.textContent.slice(0, 40)] = bad;
  }
  return report;
};
