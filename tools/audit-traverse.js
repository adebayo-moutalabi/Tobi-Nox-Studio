// Cherche les personnages qui traversent un objet ou un autre personnage (Nox dans l'imprimante, Claude dans l'ordinateur…).
// Ouvrir studio.html, coller ce fichier dans la console, puis lancer : await auditTraverse(['384.', '388.'])
// Résultat par épisode : « personnage > obstacle », profondeur en cm, nombre d'images, première et pire ligne du script.
// On teste de vrais points de la surface de chaque personnage contre des boîtes orientées (userData.boites, sinon la boîte de l'objet).
window.auditTraverse = async (names, { seuil = 0.012, points = 260, pas = 1 / 12 } = {}) => {
  const p = window.__perso, T = p.THREE, sel = document.getElementById('storyPick'), now = document.getElementById('storyNow');
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const vu = (o) => { for (let q = o; q; q = q.parent) if (!q.visible) return false; return true; };
  const v = new T.Vector3(), q = new T.Vector3(), inv = new T.Matrix4(), relatif = new T.Matrix4();
  const echantillons = new Map(); // quelques centaines de points par personnage, toujours les mêmes
  const surface = (a) => {
    if (echantillons.has(a)) return echantillons.get(a);
    const L = []; let total = 0; a.hero.root.traverse((o) => { if (o.isMesh && o.geometry?.attributes.position && !/^objet_/.test(o.parent?.name || '')) { L.push(o); total += o.geometry.attributes.position.count; } });
    const P = []; for (const o of L) { const n = o.geometry.attributes.position.count, k = Math.max(1, Math.floor(total / points)); for (let i = 0; i < n; i += k) P.push([o, i]); }
    echantillons.set(a, P); return P;
  };
  const nuage = (a) => surface(a).filter(([o]) => vu(o)).map(([o, i]) => o.getVertexPosition(i, new T.Vector3()).applyMatrix4(o.matrixWorld));
  const obstacles = () => {
    const L = []; p.scene.traverse((o) => {
      if (!o.isMesh || !/^(mobilier_objets|base|capot|cadre)$/.test(o.name) || !vu(o)) return;
      const nom = o.userData.nom || (o.name === 'cadre' ? 'tableau' : /base|capot/.test(o.name) ? 'ordinateur' : 'objet');
      if (!o.geometry.boundingBox) o.geometry.computeBoundingBox();
      for (const b of o.userData.boites || [o.geometry.boundingBox]) L.push({ nom, b: b.isBox3 ? b : new T.Box3(new T.Vector3(...b[0]), new T.Vector3(...b[1])), inv: o.matrixWorld.clone().invert() });
    }); return L;
  };
  const prof = (b, x) => Math.min(x.x - b.min.x, b.max.x - x.x, x.y - b.min.y, b.max.y - x.y, x.z - b.min.z, b.max.z - x.z);
  const scan = (bad, line) => {
    p.scene.updateMatrixWorld(true);
    const A = p.actors.filter((a) => a.hero.root.visible), N = A.map(nuage), O = obstacles();
    const note = (k, d) => { const e = (bad[k] ||= { cm: 0, images: 0, debut: line, pire: line }); e.images += 1; if (d * 100 > e.cm) { e.cm = Math.round(d * 1000) / 10; e.pire = line; } };
    A.forEach((a, i) => {
      const pire = {};
      for (const o of O) { if (a.id === 'tobi' && o.nom === 'ordinateur') continue; for (const x of N[i]) { const d = prof(o.b, q.copy(x).applyMatrix4(o.inv)); if (d > (pire[o.nom] ?? seuil)) pire[o.nom] = d; } }
      A.forEach((b, j) => { // l'autre personnage : la boîte de son corps, un peu rétrécie car il n'est pas carré
        if (j === i || b.id === 'tobi') return; inv.copy(b.hero.root.matrixWorld).invert(); const B = new T.Box3(); for (const x of N[j]) B.expandByPoint(v.copy(x).applyMatrix4(inv)); B.expandByVector(B.getSize(new T.Vector3()).multiplyScalar(-0.14));
        for (const x of N[i]) { const d = prof(B, q.copy(x).applyMatrix4(inv)); if (d > (pire[b.id] ?? seuil)) pire[b.id] = d; }
      });
      for (const [k, d] of Object.entries(pire)) note(`${a.id} > ${k}`, d);
    });
  };
  void relatif; p.beginOffline(90, 160); const report = {}, rendu = p.render; p.render = () => {}; // seul le mouvement compte : on n'affiche rien
  try {
    for (const o of [...sel.options].filter((x) => !names || names.some((n) => x.textContent.startsWith(n)))) {
      sel.value = o.value; sel.dispatchEvent(new Event('change'));
      for (let g = 0; p.story.busy && g < 300; g++) { p.step(pas, true); await tick(); await tick(); }
      p.story.play(document.getElementById('storyText').value);
      for (let k = 0; k < 8; k++) { p.step(pas, true); await tick(); await tick(); }
      const bad = {};
      while (p.story.running) { p.step(pas, true); await tick(); await tick(); if (!p.story.ffing && !p.story.noir) scan(bad, (/Ligne (\d+)/.exec(now.dataset.line || '') || [])[1] || '?'); }
      if (Object.keys(bad).length) report[o.textContent.slice(0, 40)] = bad;
    }
  } finally { p.render = rendu; }
  return report;
};
