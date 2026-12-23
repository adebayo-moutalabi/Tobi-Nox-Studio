// Mesure la fluidité : à-coups de vitesse des bras, des mains et du corps, image par image, avec et sans la couche « souple ».
// Ouvrir studio.html, coller ce fichier dans la console, puis lancer : await mesureFluidite(['384.'])
// Un à-coup = changement brutal de vitesse de rotation (degrés par seconde) entre deux images. Plus c'est bas, plus c'est fluide.
window.mesureFluidite = async (names, { ips = 30, avec = [false, true] } = {}) => {
  const p = window.__perso, T = p.THREE, N = p.NATURAL, sel = document.getElementById('storyPick');
  const channel = new MessageChannel(), queue = []; channel.port1.onmessage = () => queue.shift()?.();
  const tick = () => new Promise((r) => { queue.push(r); channel.port2.postMessage(0); });
  const os = ['chest', 'arm_L', 'arm_R', 'forearm_L', 'forearm_R', 'hand_L', 'hand_R'], rendu = p.render, avant = N.souple, out = {};
  p.beginOffline(90, 160); p.render = () => {};
  try {
    for (const souple of avec) {
      N.souple = souple; const S = {}, note = (k, v) => (S[k] ||= []).push(v);
      for (const o of [...sel.options].filter((x) => names.some((n) => x.textContent.startsWith(n)))) {
        sel.value = o.value; sel.dispatchEvent(new Event('change'));
        for (let g = 0; p.story.busy && g < 300; g++) { p.step(1 / 15, true); await tick(); await tick(); }
        p.story.play(document.getElementById('storyText').value); const M = new Map();
        while (p.story.running) {
          p.step(1 / ips, true); await tick(); await tick(); if (p.story.ffing || p.story.noir) { M.clear(); continue; }
          for (const a of p.actors) {
            if (!a.hero.root.visible) { M.delete(a); continue; }
            const m = M.get(a) || { q: {}, w: {} }, r = a.hero.root, qui = a.id === 'tobi' ? 'tobi' : a.id === 'nox' ? 'nox' : 'autres';
            const suit = (k, q) => { const l = m.q[k]; if (l) { const d = l.clone().invert().multiply(q); if (d.w < 0) d.set(-d.x, -d.y, -d.z, -d.w); const w = new T.Vector3(d.x, d.y, d.z).multiplyScalar(2 * ips * 57.3); if (m.w[k] && w.length() < 1500) note(`${qui} ${k.replace(/_[LR]/, '')}`, w.distanceTo(m.w[k])); m.w[k] = w; } m.q[k] = q.clone(); };
            for (const b of os) if (a.hero.bones[b]) suit(b, a.hero.bones[b].quaternion);
            suit('corps', r.quaternion);
            if (m.p) { const v = r.position.clone().sub(m.p).multiplyScalar(ips * 100); if (m.v && v.length() < 600) note(`${qui} marche (cm/s)`, v.distanceTo(m.v)); m.v = v; } m.p = r.position.clone(); M.set(a, m);
          }
        }
      }
      const R = (out[souple ? 'souple' : 'avant'] = {});
      for (const [k, L] of Object.entries(S)) { L.sort((a, b) => a - b); const q = (x) => Math.round(L[Math.floor((L.length - 1) * x)] * 10) / 10; R[k] = { p95: q(0.95), p99: q(0.99), max: q(1) }; }
    }
  } finally { N.souple = avant; p.render = rendu; }
  return out;
};
