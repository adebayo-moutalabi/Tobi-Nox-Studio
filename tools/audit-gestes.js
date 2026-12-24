// Cherche les bras qui se croisent, les mains dans le visage et les têtes tordues, image par image, sur Tobi.
// Ouvrir studio.html, coller ce fichier dans la console, puis lancer : await auditGestes(['44.', '45.'])
// Le résultat donne, par épisode : défaut, valeur la pire, nombre d'images (15 par seconde), ligne du script et geste en cours.
// Seules les images filmées comptent : ce qui se passe hors champ (DIRECT) est ignoré.
window.auditGestes = async (names, suivi) => {
  const p = window.__perso, T = p.THREE, sel = document.getElementById('storyPick'), now = document.getElementById('storyNow');
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const VOULU = /^(clap|mx_bravo|crossed|cross_arms|mx_colere|mx_decu|count|hold_box|carry)/; // gestes où les mains se rejoignent exprès
  const v = () => new T.Vector3(), q = new T.Quaternion(), line = new T.Line3(), a1 = v(), a2 = v();
  // distance entre deux avant-bras (échantillonnée : largement assez précise pour un audit)
  const ecart = (A, B, C, D) => { let m = 9; line.set(C, D); for (let i = 0; i <= 8; i++) { a1.lerpVectors(A, B, i / 8); line.closestPointToPoint(a1, true, a2); m = Math.min(m, a1.distanceTo(a2)); } return m; };
  const frustum = new T.Frustum(), mat = new T.Matrix4();
  let avant = null;
  const scan = (bad, l) => {
    const t = p.actors.find((x) => x.id === 'tobi'), h = t?.hero; if (!h?.root.visible) { avant = null; return; }
    const b = h.bones, w = (n) => b[n].getWorldPosition(v()), geste = h.motion.gesture || h.motion.pose || h.motion.loco || '';
    p.camera.updateMatrixWorld(); frustum.setFromProjectionMatrix(mat.multiplyMatrices(p.camera.projectionMatrix, p.camera.matrixWorldInverse));
    const HR = w('hand_R'), HL = w('hand_L'), tete = w('head');
    const vue = [HR, HL, tete].some((x) => frustum.containsPoint(x));
    const hit = (k, x) => { if (!vue) return; const e = (bad[k] ||= { pire: 0, images: 0, ligne: l, geste }); e.images++; if (x > e.pire) { e.pire = Math.round(x * 100) / 100; e.ligne = l; e.geste = geste; } };
    const SR = w('arm_R'), SL = w('arm_L'), dr = SL.clone().sub(SR).normalize();
    const croise = HR.clone().sub(HL).dot(dr); // au-dessus de 0 : la main droite est passée à gauche de l'autre
    const face = HR.clone().sub(SR).lerp(HL.clone().sub(SL), 0.5).cross(dr); void face;
    const d = ecart(w('forearm_R'), HR, w('forearm_L'), HL);
    if (!VOULU.test(geste)) { if (croise > 0.02 && HR.distanceTo(HL) < 0.4) hit('bras croises (m)', croise); if (d < 0.05) hit('avant-bras qui se touchent (m)', 0.05 - d + 0.01); }
    const centre = tete.clone().add(new T.Vector3(0, 0.13, 0).applyQuaternion(b.head.getWorldQuaternion(q)));
    for (const M of [HR, HL]) { const x = 0.13 - M.distanceTo(centre); if (x > 0) hit('main dans la tete (m)', x); }
    const fT = new T.Vector3(0, 0, 1).applyQuaternion(b.head.getWorldQuaternion(q)), fC = new T.Vector3(0, 0, 1).applyQuaternion(b.chest.getWorldQuaternion(q));
    const torsion = fT.angleTo(fC) * 57.3; if (torsion > 75 && h.seat !== 'lie') hit('tete tordue (degres)', torsion);
    const rel = fT.clone().applyQuaternion(b.chest.getWorldQuaternion(q).invert()); // par rapport au buste : se tourner en entier n'est pas un défaut
    if (avant && avant.l === l && avant.c.distanceTo(p.camera.position) < 0.35) { // entre deux plans, la tête a le droit d'être déjà ailleurs
      const vit = avant.f.angleTo(rel) * 57.3 * 15; if (vit > 420) hit('tete qui saute (degres/s)', vit); }
    avant = { f: rel, l, c: p.camera.position.clone() };
  };
  p.beginOffline(225, 400); const report = {};
  for (const o of [...sel.options].filter((x) => !names || names.some((n) => x.textContent.startsWith(n)))) {
    sel.value = o.value; sel.dispatchEvent(new Event('change'));
    for (let g = 0; p.story.busy && g < 300; g++) { p.step(1 / 15, true); await tick(); }
    p.story.voices = []; p.story.play(document.getElementById('storyText').value, { offline: true });
    const bad = {}; avant = null;
    for (let k = 0; k < 9000; k++) {
      if (!p.story.ffing) { // on mesure l'image telle qu'elle est dessinée, avant que l'histoire passe au plan suivant
        p.step(1 / 15, true); if (k > 12) scan(bad, (/Ligne (\d+)/.exec(now.dataset.line || '') || [])[1] || '?');
      } else avant = null;
      await tick();
      if (k > 20 && !p.story.running) break;
    }
    for (const k in bad) if (bad[k].images < 2) delete bad[k]; // une seule image : simple passage
    if (Object.keys(bad).length) report[o.textContent] = bad;
    suivi?.(o.textContent, report);
  }
  return report;
};
