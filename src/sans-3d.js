// Sans WebGL, la scène ne peut pas se dessiner et la page resterait noire. On le dit clairement.
(() => {
  const c = document.createElement('canvas');
  try { if (c.getContext('webgl2') || c.getContext('webgl')) return; } catch { /* pas de 3D */ }
  const show = () => {
    const d = document.createElement('div');
    d.setAttribute('role', 'alert');
    d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:grid;place-items:center;padding:24px;background:rgba(11,12,16,.94);color:#f4f1ec;font:15px/1.55 system-ui,sans-serif';
    d.innerHTML = '<div style="max-width:440px">'
      + '<h2 style="margin:0 0 10px;font-size:22px;color:#f2b92e">La 3D est désactivée dans ce navigateur</h2>'
      + '<p style="margin:0 0 12px">Tobi et Nox ont besoin de la 3D (WebGL) pour s\'afficher. Le site n\'est pas en panne.</p>'
      + '<ol style="margin:0;padding-left:20px"><li>Ferme complètement le navigateur, puis rouvre-le.</li>'
      + '<li>Si ça ne suffit pas, ouvre les réglages du navigateur et active « Utiliser l\'accélération graphique si disponible », puis relance-le.</li></ol></div>';
    document.body.append(d);
  };
  if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
})();
