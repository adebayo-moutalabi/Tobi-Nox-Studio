// Mesure les plans à l'image (règle du 23 décembre 2026) : qui voit-on vraiment, combien de temps, quand tombent les coupes.
// Dans la console du Studio local :
//   eval(await (await fetch('/tools/audit-plans.js')).text()); await auditPlans(['384.', '388.'])
// Les durées suivent des voix de remplacement (3 mots par seconde). « alertes » vide : la règle est respectée.
window.auditPlans = async (names) => {
  if (!window.voixMuettes) (0, eval)(await (await fetch('/tools/voix-muettes.js')).text());
  const p = window.__perso, T = p.THREE, ray = new T.Raycaster(), sel = document.getElementById('storyPick'), now = document.getElementById('storyNow'), DT = 1 / 15;
  const canal = new MessageChannel(), file = []; canal.port1.onmessage = () => file.shift()?.();
  const tick = () => new Promise((r) => { file.push(r); canal.port2.postMessage(0); });
  const yeux = (a) => { const h = a.hero.bones.head.getWorldPosition(new T.Vector3()); h.y += a.eyeUp; return h; };
  const montre = (o) => { if (o.userData?.faded) return false; for (; o; o = o.parent) if (!o.visible) return false; return true; };
  const vu = (a) => { // 'face', 'dos', ou null s'il n'est pas à l'image
    if (!a.hero.root.visible) return null;
    const h = yeux(a), n = h.clone().project(p.camera), c = p.camera.position, big = a.id === 'tobi';
    if (n.z > 1 || Math.abs(n.x) > 0.97 || Math.abs(n.y) > 0.97) return null;
    const ligne = new T.Line3(c, h), o = new T.Vector3();
    for (const b of p.actors) { if (b === a || !b.hero.root.visible) continue; const e = yeux(b); for (const y of b.id === 'tobi' ? [0.05, -0.35, -0.6] : [0]) { const q = e.clone(); q.y += y; ligne.closestPointToPoint(q, true, o); if (o.distanceTo(q) < (b.id === 'tobi' ? 0.17 : 0.11)) return null; } }
    const d = h.clone().sub(c), L = d.length(); ray.set(c, d.normalize()); ray.far = L - (big ? 0.2 : 0.14);
    if (ray.intersectObject(p.room.group, true).some((i) => montre(i.object) && i.object.name !== 'miroir')) return null;
    if (a.extra) return 'face';
    const q = a.hero.bones.head.getWorldQuaternion(new T.Quaternion()), f = new T.Vector3(0, 0, 1).applyQuaternion(q);
    return f.dot(c.clone().sub(h).normalize()) > 0.25 ? 'face' : 'dos';
  };
  p.beginOffline(225, 400); const rapport = {};
  for (const o of [...sel.options].filter((x) => !names || names.some((n) => x.textContent.trim().startsWith(n)))) {
    sel.value = o.value; sel.dispatchEvent(new Event('change'));
    for (let g = 0; p.story.busy && g < 600; g++) { p.step(DT, true); await tick(); }
    const texte = document.getElementById('storyText').value, T0 = texte.split(/\r?\n/).map((x) => x.trim()), remet = window.voixMuettes(texte);
    p.story.play(texte); await tick();
    let dedans = 0, ouDedans = '', t = 0, seul = 0, deux = 0, vide = 0, ensemble = null, coupe = null, debut = 0, fixe = [0, ''], pos = null, dir = null, plan = '', nom = '', lu = false, ligne = '', L = null; const lignes = [], D = new T.Vector3();
    const range = () => { if (L && L.n > 6) { L.part = L.face / L.n; lignes.push(L); } };
    while (p.story.running) {
      if (p.story.ffing) { await tick(); continue; }
      p.step(DT, true); await tick(); await tick();
      if (p.story.noir) continue;
      t += DT;
      const l = now.dataset.line || ''; if (l !== ligne) { const k = /Ligne (\d+) :/.exec(l); if (k) plan = T0.slice(0, +k[1]).reverse().find((x) => x.startsWith('PLAN ')) || ''; } // le PLAN passe trop vite pour être lu à l'écran
      const c = p.camera.position; p.camera.getWorldDirection(D);
      if (pos && (pos.distanceTo(c) > 0.2 || dir.angleTo(D) > 0.2)) { if (coupe === null && t > 0.2) coupe = t; if (!lu && t - debut > fixe[0]) fixe = [t - debut, nom]; debut = t; nom = plan; lu = false; }
      pos = c.clone(); dir = D.clone();
      for (const a of p.actors) if (a.hero.root.visible && yeux(a).distanceTo(c) < (a.id === 'tobi' ? 0.24 : 0.12)) { dedans += DT; ouDedans ||= `${a.id.toUpperCase()}, ${plan}`; } // la caméra entre dans la tête : image sombre ou bouchée
      const ecran = !!p.scene.getObjectByName('insert')?.visible || /^PLAN (pc|tableau|projection|insert|hublot|agent|file)/.test(plan);
      const etats = p.actors.map((a) => [a.id, vu(a)]), nb = etats.filter((e) => e[1]).length;
      if (ecran) lu = true; // un écran se lit : il peut durer
      if (!nom) nom = plan;
      if (!ecran) { if (nb >= 2) { deux += DT; ensemble ??= t; } else if (nb === 1) seul += DT; else vide += DT; }
      if (l !== ligne) { ligne = l; range(); const m = /Ligne (\d+) : (\w+) dit/.exec(l); L = m ? { l: +m[1], who: m[2].toLowerCase(), n: 0, face: 0, reaction: /^PLAN reaction/.test(plan) } : null; }
      if (L && !ecran) { L.n++; if (etats.find((e) => e[0] === L.who)?.[1] === 'face') L.face++; }
    }
    range(); remet();
    if (!lu && t - debut > fixe[0]) fixe = [t - debut, nom];
    const alertes = [], pc = (x) => Math.round((100 * x) / t);
    if (coupe === null || coupe > 2) alertes.push(`première coupe à ${(coupe ?? t).toFixed(1)} s (viser moins de 2 s)`);
    if (ensemble === null || ensemble > 5) alertes.push(`les deux ensemble ${ensemble === null ? 'jamais' : 'à ' + ensemble.toFixed(1) + ' s'}`);
    if (pc(seul) > 55) alertes.push(`${pc(seul)} % du temps avec un seul personnage`);
    if (dedans > 0.05) alertes.push(`caméra dans la tête de ${ouDedans} pendant ${dedans.toFixed(1)} s`);
    if (vide > 0.8) alertes.push(`${vide.toFixed(1)} s sans aucun personnage visible`);
    if (fixe[0] > 5.5) alertes.push(`un plan de ${fixe[0].toFixed(1)} s (${fixe[1]})`);
    for (const x of lignes) if (!x.reaction && x.part < 0.35) alertes.push(`ligne ${x.l} : on voit ${x.who.toUpperCase()} de face ${Math.round(x.part * 100)} % de sa réplique`);
    rapport[o.textContent.trim()] = { duree: +t.toFixed(1), seul: pc(seul) + ' %', deux: pc(deux) + ' %', ensemble: ensemble && +ensemble.toFixed(1), coupe: coupe && +coupe.toFixed(1), alertes };
  }
  return rapport;
};
