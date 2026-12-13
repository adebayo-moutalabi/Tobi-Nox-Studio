// Banc d'essai de mise en scène : joue quelques lignes de script, puis photographie la scène sous plusieurs angles.
// Sert à régler un plan, une pose ou un objet avant de l'utiliser dans un épisode.
// Ouvrir studio.html, puis dans la console :
//   eval(await (await fetch('/tools/planche-images.js')).text()); eval(await (await fetch('/tools/essai-scene.js')).text());
//   await essaiScene('FONDU direct\nDIRECT TOBI travaille', 4); vues([[[0.75, 2.3, -1.04], [0.75, 0.7, -1.05], 70]]); mains()
(() => {
  const p = window.__perso, T = p.THREE;
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const step = async () => { p.step(1 / 15, true); await tick(); };
  // Joue le script (qui se termine par une longue attente), puis s'arrête au bout de `secondes`.
  window.essaiScene = async (texte, secondes = 4) => {
    const t = document.getElementById('storyTrial'); if (t?.checked) { t.checked = false; t.dispatchEvent(new Event('change')); }
    p.beginOffline(225, 400);
    if (p.story.busy) p.story.stop(); // l'essai précédent s'arrête avant le nouveau
    for (let g = 0; p.story.busy && g < 300; g++) await step();
    p.story.play(`${texte}\nATTENDRE 60`);
    for (let k = 0; k < secondes * 15; k++) await step();
    return document.getElementById('storyNow')?.dataset.line || '';
  };
  window.avance = async (secondes = 1) => { for (let k = 0; k < secondes * 15; k++) await step(); };
  // Une vignette par angle : [[position caméra], [point visé], focale].
  window.vues = (angles, largeur = 260) => {
    window.__planche = angles.map(([c, cible, f]) => {
      p.controls.target.set(...cible); p.camera.position.set(...c); p.camera.fov = f || 50; p.camera.updateProjectionMatrix(); p.controls.update(); p.render();
      const src = p.renderer.domElement, cv = document.createElement('canvas');
      cv.width = largeur; cv.height = Math.round((largeur * src.height) / src.width); cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
      return { c: cv, l: `caméra ${c.map((x) => x.toFixed(2))}` };
    });
    return window.montrePlanche(0, 99, Math.min(3, angles.length));
  };
  // L'image telle que le Studio la cadre en ce moment.
  window.cadreActuel = (largeur = 260) => {
    p.render(); const src = p.renderer.domElement, cv = document.createElement('canvas');
    cv.width = largeur; cv.height = Math.round((largeur * src.height) / src.width); cv.getContext('2d').drawImage(src, 0, 0, cv.width, cv.height);
    (window.__planche ||= []).push({ c: cv, l: document.getElementById('storyNow')?.dataset.line || '' });
    return window.__planche.length;
  };
  // Position des épaules et des mains de Tobi (ou de Nox), en mètres dans la chambre.
  window.mains = (qui = 0) => {
    const o = {}; p.actors[qui].hero.root.traverse((b) => {
      if (/^(hand|arm)_[LR]$/.test(b.name)) { const w = new T.Vector3(); b.getWorldPosition(w); o[b.name] = w.toArray().map((x) => +x.toFixed(2)); }
    });
    return o;
  };
})();
