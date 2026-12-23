// Fabrique vraiment la vidéo (petite, sans le son des voix, mais à leur rythme) et montre des images prises dedans : ce que verra le spectateur, pas l'aperçu du Studio.
// Dans la console du Studio local :
//   eval(await (await fetch('/tools/bande-video.js')).text());
//   await bandeVideo('384.', [0, 0.5, 1, 1.5, 2]);        // numéro d'épisode ou texte complet, puis les moments en secondes
//   await bandeVideo('384.', null, { pas: 1 });            // une image par seconde, toute la vidéo
// « noires » compte les images presque noires : il doit rester à 0.
window.bandeVideo = async (quoi, temps, { pas = 1, l = 270, h = 480, fps = 30, envoi = null, parLigne = 8, ...o } = {}) => {
  const p = window.__perso, liste = document.getElementById('storyPick');
  const op = [...liste.options].find((x) => x.textContent.trim().startsWith(quoi));
  if (op) { liste.value = op.value; liste.dispatchEvent(new Event('change')); }
  const texte = op ? document.getElementById('storyText').value : quoi;
  for (let i = 0; p.story.busy && i < 600; i++) { p.step(1 / 15, true); await new Promise((r) => setTimeout(r)); } // la lecture d'avant se termine
  if (!window.voixMuettes) (0, eval)(await (await fetch('/tools/voix-muettes.js')).text());
  const remet = window.voixMuettes(texte); // le rythme des vraies voix
  const out = await p.exportVideo(texte, { width: l, height: h, fps, ...o });
  remet();
  const film = document.createElement('video'); film.muted = true; film.src = URL.createObjectURL(out.blob);
  await new Promise((r) => { film.onloadeddata = r; });
  const T = temps || Array.from({ length: Math.ceil(film.duration / pas) }, (_, i) => i * pas), n = Math.min(parLigne, T.length);
  const cv = document.createElement('canvas'); cv.width = l * n; cv.height = h * Math.ceil(T.length / n);
  const g = cv.getContext('2d', { willReadFrequently: true }), lumiere = [];
  film.currentTime = film.duration / 2; await new Promise((r) => { film.onseeked = r; }); // un premier saut, sinon l'image du début n'est pas encore décodée
  for (let i = 0; i < T.length; i++) {
    const x = l * (i % n), y = h * Math.floor(i / n);
    film.currentTime = Math.min(T[i] + 0.004, film.duration - 0.02); await new Promise((r) => { film.onseeked = r; });
    g.drawImage(film, x, y, l, h);
    const d = g.getImageData(x, y, l, h).data; let s = 0; for (let k = 0; k < d.length; k += 400) s += d[k] + d[k + 1] + d[k + 2];
    lumiere.push(Math.round(s / (d.length / 400) / 3));
    g.fillStyle = '#000a'; g.fillRect(x, y, 64, 24); g.fillStyle = '#fff'; g.font = 'bold 16px sans-serif'; g.fillText(T[i].toFixed(1) + ' s', x + 6, y + 17);
  }
  document.getElementById('bandeVideo')?.remove();
  cv.id = 'bandeVideo'; cv.style.cssText = 'position:fixed;inset:0;z-index:9999;max-width:100vw;max-height:100vh;background:#111'; cv.onclick = () => cv.remove();
  if (envoi) await fetch(envoi, { method: 'POST', body: await new Promise((r) => cv.toBlob(r, 'image/jpeg', 0.85)) }); else document.body.append(cv);
  return { duree: +film.duration.toFixed(2), noires: lumiere.filter((x) => x < 20).length, lumiere: lumiere.join(' '), srt: out.srt };
};
