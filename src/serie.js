// « Nox t'explique » : la série cousine de Tobi et Nox (astuces et actus).
// Même chambre, mêmes personnages, mais une signature qui se reconnaît dès la première image :
// la pastille en haut à gauche pendant toute la vidéo, les fiches claires de Nox et, pour une astuce,
// la carte de fin qui montre le vrai guide promis. Les couleurs reprennent les carrousels de l'auteur.
export const SERIE = {
  nom: "Nox t'explique",
  fond: ['#e3f3fb', '#fdf6e3', '#ffe9a8'], // bleu ciel, crème, jaune chaud
  encre: '#1d2230', doux: '#5d6474', jaune: '#ffc93c', nuit: '#1f2430', bleu: '#2ba8d8',
  police: '"Quicksand", "Inter", "Segoe UI", sans-serif', texte: '"Inter", "Segoe UI", sans-serif',
};
const K = SERIE;

// Les deux types de la série. Un guide n'est promis que pour une astuce.
export const TYPES = { astuce: 'Astuce', actu: 'Actu' };

function pastille(ctx, x, y, s, texte) { // pilule sombre, point jaune : la même que sur les carrousels
  ctx.font = `700 ${s}px ${K.police}`; ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
  const w = ctx.measureText(texte).width, h = s * 2.05, px = s * 0.9, dot = s * 0.32;
  ctx.fillStyle = 'rgba(31,36,48,.92)'; ctx.beginPath(); ctx.roundRect(x, y - h / 2, w + px * 2 + dot * 3, h, h / 2); ctx.fill();
  ctx.fillStyle = K.jaune; ctx.beginPath(); ctx.arc(x + px + dot, y, dot, 0, 7); ctx.fill();
  ctx.fillText(texte, x + px + dot * 3, y + s * 0.04);
  return w + px * 2 + dot * 3;
}

// Pastille visible pendant toute la vidéo : « Nox t'explique · Astuce ».
export function dessinePastille(ctx, w, h, type) {
  if (!type) return;
  const s = Math.round(h * (h > w ? 0.0165 : 0.03));
  pastille(ctx, w * 0.055, h * (h > w ? 0.085 : 0.08), s, `${K.nom} · ${TYPES[type] || type}`);
}

const mots = (ctx, t, max) => { const out = []; let l = ''; for (const m of t.split(/\s+/)) { if (l && ctx.measureText(`${l} ${m}`).width > max) { out.push(l); l = m; } else l = l ? `${l} ${m}` : m; } if (l) out.push(l); return out; };

// Carte de fin d'une astuce : la couverture du vrai guide, le mot à commenter, où le trouver.
// f : 0 à 1 (apparition). g : { titre, points: [..], mot, lien }.
export function dessineFin(ctx, w, h, g, f = 1) {
  if (!g) return;
  const e = 1 - (1 - Math.min(1, f)) ** 3, W = w * 0.84, s = W / 20, X = (w - W) / 2;
  ctx.font = `700 ${s * 1.55}px ${K.police}`; const nl = Math.min(3, mots(ctx, g.titre, W - s * 2.4).length), np = Math.min(4, (g.points || []).length);
  const H = s * (4.6 + nl * 1.75 + np * 1.3 + 4.4), Y = Math.min(h * 0.5, h * 0.9 - H) + (1 - e) * h * 0.04; // en bas de l'image : Nox reste visible au-dessus
  ctx.save(); ctx.globalAlpha = e;
  ctx.fillStyle = 'rgba(10,12,18,.28)'; ctx.fillRect(0, 0, w, h);
  const gr = ctx.createLinearGradient(X, Y, X + W, Y + H); gr.addColorStop(0, K.fond[0]); gr.addColorStop(0.55, K.fond[1]); gr.addColorStop(1, K.fond[2]);
  ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = s; ctx.fillStyle = gr; ctx.beginPath(); ctx.roundRect(X, Y, W, H, s * 1.1); ctx.fill(); ctx.shadowBlur = 0;
  pastille(ctx, X + s * 1.2, Y + s * 1.9, s * 0.62, 'Le guide de Nox · gratuit');
  ctx.fillStyle = K.encre; ctx.font = `700 ${s * 1.55}px ${K.police}`; ctx.textBaseline = 'alphabetic';
  let y = Y + s * 4.6; for (const l of mots(ctx, g.titre, W - s * 2.4).slice(0, 3)) { ctx.fillText(l, X + s * 1.2, y); y += s * 1.75; }
  ctx.font = `500 ${s * 0.78}px ${K.texte}`; y += s * 0.2;
  for (const p of (g.points || []).slice(0, 4)) {
    ctx.fillStyle = K.jaune; ctx.beginPath(); ctx.roundRect(X + s * 1.2, y - s * 0.62, s * 0.8, s * 0.8, s * 0.2); ctx.fill();
    ctx.strokeStyle = K.encre; ctx.lineWidth = s * 0.12; ctx.beginPath(); ctx.moveTo(X + s * 1.38, y - s * 0.24); ctx.lineTo(X + s * 1.56, y - s * 0.05); ctx.lineTo(X + s * 1.86, y - s * 0.45); ctx.stroke();
    ctx.fillStyle = K.encre; ctx.fillText(p, X + s * 2.4, y, W - s * 3.6); y += s * 1.3;
  }
  // bas de carte : le mot à commenter en jaune, puis où est vraiment le lien
  const by = Y + H - s * 3.4; ctx.fillStyle = K.nuit; ctx.beginPath(); ctx.roundRect(X + s * 1.2, by, W - s * 2.4, s * 2.4, s * 0.7); ctx.fill();
  ctx.font = `700 ${s * 0.85}px ${K.police}`; ctx.fillStyle = '#fff'; ctx.textBaseline = 'middle';
  const a = 'Commente', mw = ctx.measureText(a).width + s * 0.55; ctx.fillText(a, X + s * 2, by + s * 0.82);
  ctx.font = `800 ${s * 0.95}px ${K.police}`; const kw = ctx.measureText(g.mot).width; ctx.fillStyle = K.jaune; ctx.beginPath(); ctx.roundRect(X + s * 2 + mw - s * 0.2, by + s * 0.25, kw + s * 0.4, s * 1.15, s * 0.25); ctx.fill();
  ctx.fillStyle = K.encre; ctx.fillText(g.mot, X + s * 2 + mw, by + s * 0.84);
  ctx.font = `500 ${s * 0.62}px ${K.texte}`; ctx.fillStyle = '#c9cede'; ctx.fillText('On t\'envoie le lien en réponse à ton commentaire', X + s * 2, by + s * 1.78, W - s * 4);
  ctx.restore();
}
