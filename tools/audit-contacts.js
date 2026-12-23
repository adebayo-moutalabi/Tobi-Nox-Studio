// Tobi traverse-t-il la chaise, le bureau, le clavier, l'écran ou le lit ? On suit la vraie surface de son corps, image par image.
// Ouvrir studio.html, coller ce fichier dans la console, puis lancer : await auditContacts(['391.', '393.'])
// Un petit script d'essai marche aussi : await auditContacts(null, { textes: { essai: 'TOBI travaille\nTOBI leve' } })
// Résultat par épisode : meuble, profondeur en cm, nombre d'images, première et pire ligne du script. Un ou deux centimètres sous les cuisses, c'est le poids du corps.
window.auditContacts = async (names, { seuil = 0.02, points = 900, pas = 1 / 12, textes = null } = {}) => {
  const p = window.__perso, T = p.THREE, sel = document.getElementById('storyPick'), now = document.getElementById('storyNow');
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const tobi = p.actors.find((a) => a.id === 'tobi'), H = tobi.hero, chair = p.room.chair, G = p.room.laptop.group;
  const lid = p.room.laptop.ecran.parent, x = new T.Vector3(), l = new T.Vector3(), ident = new T.Matrix4();
  const B = (a, b) => new T.Box3(new T.Vector3(...a), new T.Vector3(...b));
  const corps = H.meshes.body, n = corps.geometry.attributes.position.count, k = Math.max(1, Math.floor(n / points)), idx = []; for (let i = 0; i < n; i += k) idx.push(i);
  const LIEUX = [
    ['chaise (siège)', () => chair.matrixWorld, [B([-0.17, 0.3, -0.16], [0.17, 0.352, 0.195])]],
    ['chaise (dossier)', () => chair.matrixWorld, [B([-0.15, 0.42, -0.27], [0.15, 0.6, -0.212]), B([-0.13, 0.6, -0.28], [0.13, 0.75, -0.228])]],
    ['bureau', () => ident, [B([0.785, 0.7, -1.87], [1.4, 0.742, -0.13])]],
    ['clavier', () => G.matrixWorld, [B([-0.168, 0.0, -0.11], [0.168, 0.0165, 0.118])]],
    ['écran', () => lid.matrixWorld, [B([-0.168, 0.002, -0.009], [0.168, 0.228, 0.004])]],
    ['lit', () => ident, [B([-1.38, 0.25, -1.05], [-0.56, 0.5, 0.92])]],
  ];
  const prof = (b, q) => Math.min(q.x - b.min.x, b.max.x - q.x, q.y - b.min.y, b.max.y - q.y, q.z - b.min.z, b.max.z - q.z);
  const scan = (bad, line) => {
    if (!H.root.visible || H.seat === 'lie' || !chair.visible && !G.visible) return; p.scene.updateMatrixWorld(true);
    const P = idx.map((i) => corps.getVertexPosition(i, new T.Vector3()).applyMatrix4(corps.matrixWorld));
    for (const [nom, m, boites] of LIEUX) {
      if (/^chaise/.test(nom) && !chair.visible) continue; // rangée pour ce plan : on ne la voit pas
      const inv = m().clone().invert(); let pire = 0, corpsPire = 0; P.forEach((q, i) => { l.copy(q).applyMatrix4(inv); for (const b of boites) if (b.containsPoint(l)) { const d = prof(b, l); if (d > pire) { pire = d; corpsPire = i; } } });
      if (pire < (nom === 'clavier' || nom === 'écran' ? 0.004 : seuil)) continue; const e = (bad[nom] ||= { cm: 0, images: 0, debut: line, pire: line, quand: H.seat ? 'assis' : tobi.goal ? 'en marche' : 'debout' }); e.images += 1; if (pire * 100 > e.cm) { e.cm = Math.round(pire * 1000) / 10; e.pire = line; e.quand = `${H.seat || (tobi.goal ? 'en marche' : 'debout')} ${H.motion.pose || H.gesture || H.motion.full || ''}`.trim(); e.ou = P[corpsPire].toArray().map((n) => Math.round(n * 100) / 100); }
    }
  };
  void x; p.beginOffline(90, 160); const report = {}, rendu = p.render; p.render = () => {};
  try {
    const liste = textes ? Object.entries(textes).map(([nom, texte]) => ({ nom, texte })) : [...sel.options].filter((q) => !names || names.some((w) => q.textContent.startsWith(w))).map((o) => ({ nom: o.textContent.slice(0, 40), o }));
    for (const { nom: titre, texte, o } of liste) {
      if (o) { sel.value = o.value; sel.dispatchEvent(new Event('change')); }
      for (let g = 0; p.story.busy && g < 300; g++) { p.step(pas, true); await tick(); await tick(); }
      p.story.play(texte || document.getElementById('storyText').value); for (let j = 0; j < 8; j++) { p.step(pas, true); await tick(); await tick(); }
      const bad = {}; while (p.story.running) { p.step(pas, true); await tick(); await tick(); if (!p.story.ffing && !p.story.noir) scan(bad, (/Ligne (\d+)/.exec(now.dataset.line || '') || [])[1] || '?'); }
      if (Object.keys(bad).length) report[titre] = bad;
    }
  } finally { p.render = rendu; }
  return report;
};
