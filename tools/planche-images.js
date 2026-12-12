// Planche d'images : joue un épisode et garde une image par réplique, pour vérifier la mise en scène à l'œil
// (Tobi couché quand il a la flemme, assis au bureau quand il tape, le bon personnage à l'image…).
// Ouvrir studio.html, puis dans la console :
//   eval(await (await fetch('/tools/planche-images.js')).text()); await plancheImages('347.')
// La planche s'affiche par-dessus le Studio (cliquer dessus pour la fermer). Chaque vignette porte le numéro de ligne et la réplique.
window.plancheImages = async (nom, largeur = 200) => {
  const p = window.__perso, sel = document.getElementById('storyPick'), now = document.getElementById('storyNow');
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const step = async () => { p.step(1 / 15, true); await tick(); await tick(); };
  const o = [...sel.options].find((x) => x.textContent.startsWith(nom));
  if (!o) return `épisode introuvable : ${nom}`;
  sel.value = o.value; sel.dispatchEvent(new Event('change'));
  p.beginOffline(225, 400);
  for (let g = 0; p.story.busy && g < 300; g++) await step();
  p.story.play(document.getElementById('storyText').value);
  for (let k = 0; k < 12; k++) await step();
  const images = []; let last = '', wait = 0;
  while (p.story.running) {
    await step();
    const l = now.dataset.line || '';
    if (l !== last) { last = l; wait = 18; }
    if (wait > 0 && --wait === 0 && / dit |message|ECRAN|PC |INSERT/.test(l)) {
      p.render();
      const src = p.renderer.domElement, c = document.createElement('canvas'), h = Math.round((largeur * src.height) / src.width);
      c.width = largeur; c.height = h; c.getContext('2d').drawImage(src, 0, 0, largeur, h);
      images.push({ c, l });
    }
  }
  const cols = 6, h = images[0]?.c.height || 300, rows = Math.ceil(images.length / cols);
  const sheet = document.createElement('canvas'); sheet.width = cols * largeur; sheet.height = rows * (h + 34);
  const g = sheet.getContext('2d'); g.fillStyle = '#111'; g.fillRect(0, 0, sheet.width, sheet.height);
  images.forEach(({ c, l }, i) => {
    const x = (i % cols) * largeur, y = Math.floor(i / cols) * (h + 34);
    g.drawImage(c, x, y); g.fillStyle = '#fff'; g.font = '11px sans-serif';
    const t = l.replace(/^Ligne (\d+) : /, '$1 · ');
    g.fillText(t.slice(0, 34), x + 4, y + h + 13); g.fillText(t.slice(34, 68), x + 4, y + h + 27);
  });
  document.getElementById('planche')?.remove();
  const box = document.createElement('div'); box.id = 'planche';
  box.style.cssText = 'position:fixed;inset:0;z-index:99999;background:#000;overflow:auto;cursor:pointer';
  sheet.style.cssText = 'display:block;max-width:100%;max-height:100%;margin:auto';
  box.appendChild(sheet); box.onclick = () => box.remove(); document.body.appendChild(box);
  return `${images.length} images`;
};
