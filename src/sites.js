// Pages web crédibles pour l'écran du PC : une mise en page par situation (commande, petites annonces, encyclopédie…).
// Aucun logo réel : on reconnaît le type de site à sa mise en page. Le modèle est choisi tout seul d'après l'adresse et les lignes.
import { PAGES, REGLES_PAGES } from './pages-pc.js';

const plat = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const PANNE = /erreur \d{3}|aucune connexion|impossible d.ouvrir|indisponible/;
const REGLES = [ // l'adresse d'abord, puis le contenu ; la première qui correspond gagne
  ...REGLES_PAGES, ['camera', /^camera/], ['prive', /navigation privee/], ['panier', /^mon panier|mon-panier/], ['cagnotte', /cagnotte/], ['photo', /photo de profil/], ['encyclo', /wikipedia|encyclopedie/], ['pro', /linkedin|reseau-pro/],
  ['visio', /^visio|visio-|visio\./], ['mail', /^mail\.|webmail/], ['compte', /resilier|mon compte|abonnement/], ['ia', /gpt|detecteur|analyse/], ['quiz', /question \d|test de|calculateur/],
  ['ventes', /petites-ventes|vinted|annonces|seconde-main|mes-ventes/], ['emploi', /stages?\.|offre de stage|emploi|recrut|candidat/], ['facture', /facture|cloud/], ['trajet', /taxi|trajet|covoit|train/],
  ['commande', /kebab|livraison|drive|pizza|commande|restaurant|courses/], ['logement', /location|loyer|colocation|appartement/], ['reservation', /reserv/], ['aide', /crous|caf\b|aides?\.|impots|demarche/],
  ['avis', /avis|★/], ['boutique', /shop|boutique|panier|fiches|achat|payer/], ['commerce', /boulangerie|coiffeur|artisan/], ['carnet', /notebook/], ['info', /^actu|actu-|journal|presse|news|^infos?[.-]/], ['recherche', /recherche|resultats/],
];
export function genreDuSite(nom, lignes = []) {
  const n = plat(nom), tout = plat([nom, ...lignes].join(' '));
  if (/gpt/.test(n)) return 'ia';
  if (PANNE.test(tout)) return 'erreur';
  return (REGLES.find(([, r]) => r.test(n)) || REGLES.find(([, r]) => r.test(tout)))?.[0] || 'site';
}

function outils(ctx, show) {
  const F = '"Inter", "Segoe UI", sans-serif';
  const boite = (x, y, w, h, r, c, bord) => { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); if (c) { ctx.fillStyle = c; ctx.fill(); } if (bord) { ctx.strokeStyle = bord; ctx.lineWidth = 3; ctx.stroke(); } };
  // o.a : alignement, o.m : largeur maximale, o.f : police
  const mot = (s, x, y, k, c = '#17191f', w = 600, o = {}) => {
    ctx.textAlign = o.a || 'left'; ctx.textBaseline = 'middle'; let z = k;
    do { ctx.font = `${w} ${z}px ${o.f || F}`; z -= 2; } while (o.m && z > k * 0.62 && ctx.measureText(s).width > o.m);
    ctx.fillStyle = c; ctx.fillText(s, x, y, o.m); ctx.textAlign = 'left';
  };
  const rond = (x, y, r, c) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); };
  const fond = (c, x, y, w, h) => { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); };
  const points = (y) => ['#ff5f57', '#febc2e', '#28c840'].forEach((c, i) => rond(26 + i * 26, y, 8, c));
  const barres = (x, y, w, n, c = '#e3e5ea', pas = 26) => { for (let i = 0; i < n; i++) boite(x, y + i * pas, w * (i === n - 1 ? 0.6 : 1 - (i % 3) * 0.06), 12, 6, c); };
  const chaque = (l, fn) => l.forEach((r, i) => { const p = show ? show(i) : 1; if (p) { ctx.globalAlpha = p; fn(r, i); ctx.globalAlpha = 1; } });
  const deux = (r) => { const m = /^(.*?)\s*:\s+(.*)$/.exec(r); return m ? [m[1], m[2]] : [r, '']; };
  const bouton = (s, x, y, w, h, c, tx = '#fff') => { boite(x, y, w, h, h / 2.6, c); mot(s, x + w / 2, y + h / 2 + 1, h * 0.46, tx, 800, { a: 'center', m: w - 40 }); };
  const silhouette = (x, y, k, peau = '#8a5a3c', pull = '#e8932a') => {
    boite(x - k, y - k, k * 2, k * 2, k * 0.18, '#dfe5ee'); ctx.save(); ctx.beginPath(); ctx.rect(x - k, y - k, k * 2, k * 2); ctx.clip();
    rond(x, y + k * 1.05, k * 0.75, pull); rond(x, y - k * 0.12, k * 0.44, peau); ctx.fillStyle = '#2a1d18'; ctx.beginPath(); ctx.arc(x, y - k * 0.2, k * 0.46, Math.PI, 0); ctx.fill(); ctx.restore();
  };
  return { F, boite, mot, rond, fond, points, barres, chaque, deux, bouton, silhouette };
}

function kebab(ctx, { boite }, x, y, k) { // un kebab-frites vu de face
  boite(x - k, y - k * 0.75, k * 2, k * 1.5, 18, '#fde7cd'); ctx.fillStyle = '#e9b949';
  for (let i = 0; i < 9; i++) { ctx.save(); ctx.translate(x + k * 0.42 + (i % 5 - 2) * k * 0.1, y + k * 0.05); ctx.rotate((i % 5 - 2) * 0.14); ctx.fillRect(-k * 0.04, -k * 0.5 + (i % 3) * 8, k * 0.08, k * 0.7); ctx.restore(); }
  boite(x + k * 0.1, y + k * 0.05, k * 0.65, k * 0.5, 6, '#c0302a');
  ctx.save(); ctx.translate(x - k * 0.4, y); ctx.rotate(-0.25); boite(-k * 0.3, -k * 0.5, k * 0.6, k, k * 0.24, '#d9a566'); boite(-k * 0.22, -k * 0.52, k * 0.44, k * 0.3, 8, '#7a4326'); boite(-k * 0.24, -k * 0.34, k * 0.48, k * 0.1, 5, '#6fae4a'); boite(-k * 0.3, k * 0.02, k * 0.6, k * 0.5, 10, '#f4f4f5'); ctx.restore();
}
function paquet(ctx, { boite, mot }, x, y, k) { // le drive : un paquet de chips
  boite(x - k, y - k * 0.75, k * 2, k * 1.5, 18, '#e9f2e4'); boite(x - k * 0.42, y - k * 0.62, k * 0.84, k * 1.24, 14, '#d63a34'); boite(x - k * 0.42, y - k * 0.62, k * 0.84, k * 0.14, 6, '#b52c27'); boite(x - k * 0.42, y + k * 0.48, k * 0.84, k * 0.14, 6, '#b52c27');
  mot('CHIPS', x, y - k * 0.2, k * 0.24, '#fff', 900, { a: 'center' }); ctx.fillStyle = '#f2c14e'; for (const [dx, dy, a] of [[-0.14, 0.18, 0.3], [0.12, 0.12, -0.4], [0, 0.32, 0]]) { ctx.beginPath(); ctx.ellipse(x + dx * k, y + dy * k, k * 0.17, k * 0.11, a, 0, 7); ctx.fill(); }
}
function objet(ctx, { boite }, x, y, w, h, i) { // photo d'annonce : sweat, chaise, baskets
  boite(x, y, w, h, 12, ['#eef0f3', '#f3ece2', '#e8eef0'][i % 3]); const cx = x + w / 2, cy = y + h / 2, k = Math.min(w, h) * 0.3;
  if (i % 3 === 0) {
    ctx.strokeStyle = '#e8932a'; ctx.lineWidth = k * 0.42; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(cx - k * 0.6, cy - k * 0.5); ctx.lineTo(cx - k * 1.15, cy + k * 0.6); ctx.moveTo(cx + k * 0.6, cy - k * 0.5); ctx.lineTo(cx + k * 1.15, cy + k * 0.6); ctx.stroke(); ctx.lineCap = 'butt';
    boite(cx - k * 0.7, cy - k * 0.8, k * 1.4, k * 1.8, 12, '#e8932a'); boite(cx - k * 0.4, cy + k * 0.2, k * 0.8, k * 0.42, 6, '#c97a1c');
  } else if (i % 3 === 1) {
    boite(cx - k * 0.7, cy - k, k * 1.4, k * 0.95, 10, '#8d6b4a'); boite(cx - k * 0.8, cy + k * 0.05, k * 1.6, k * 0.26, 6, '#6f5238'); boite(cx - k * 0.7, cy + k * 0.3, k * 0.14, k * 0.8, 2, '#4c4c52'); boite(cx + k * 0.56, cy + k * 0.3, k * 0.14, k * 0.8, 2, '#4c4c52');
  } else for (const d of [-0.55, 0.45]) { boite(cx + k * d - k * 0.4, cy - k * 0.2, k, k * 0.5, 14, '#ffffff'); boite(cx + k * d - k * 0.4, cy + k * 0.2, k, k * 0.16, 6, '#2f6fed'); }
}

const ONGLETS = { carnet: 'Carnet', info: 'Actualité', commande: 'Commande', ventes: 'Mes annonces', encyclo: 'Encyclopédie', pro: 'Réseau pro', emploi: 'Offre de stage', aide: 'Mes démarches', avis: 'Avis clients', quiz: 'Questionnaire', compte: 'Mon compte', erreur: 'Page introuvable', facture: 'Facturation', trajet: 'Mes courses', logement: 'Annonce', reservation: 'Réservation' };

export function dessineSite(ctx, W, H, nom, rows, show, t) {
  const genre = genreDuSite(nom, rows); if (genre === 'camera') return false;
  const o = outils(ctx, show), { boite, mot, rond, fond, points, barres, chaque, deux, bouton, silhouette } = o, SERIF = 'Georgia, "Times New Roman", serif';
  const url = /\./.test(nom) && !/\s/.test(nom), adresse = url ? nom : `www.${plat(nom).replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.fr`;
  const marque = () => { if (!url) return nom; return adresse.split(/[./]/)[0].split('-').map((m) => (/^(ia|bu)$/.test(m) ? m.toUpperCase() : /^(de|du|en)$/.test(m) ? m : m.charAt(0).toUpperCase() + m.slice(1))).join(' ').replace('Detecteur', 'Détecteur').replace('Reserve', 'Réserve'); };
  const estBtn = (r) => /^\[.*\]$/.test(r) || /^PAYER\b/.test(r), nu = (r) => r.replace(/^[[(]|[\])]$/g, '');
  // Le navigateur : onglet, flèches, adresse avec cadenas
  fond('#fff', 0, 0, W, H); fond('#d9dbe1', 0, 0, W, 44); points(22);
  boite(120, 8, 330, 40, [12, 12, 0, 0], '#f7f7f9'); mot(ONGLETS[genre] || marque(), 142, 28, 21, '#3a3d45', 600, { m: 260 }); mot('×', 424, 27, 24, '#7a7d86');
  fond('#f7f7f9', 0, 44, W, 50); mot('‹   ›   ↻', 24, 69, 28, '#6d717b'); boite(150, 50, W - 190, 38, 19, '#e7e8ec');
  ctx.strokeStyle = '#5b5e67'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(174, 66, 6, Math.PI, 0); ctx.stroke(); boite(166, 66, 16, 12, 3, '#5b5e67'); mot(adresse, 194, 70, 23, '#3a3d45', 500, { m: W - 260 });
  const Y = 94, B = H - Y; // la page commence ici
  const entete = (c, titre, liens, tx = '#fff') => { fond(c, 0, Y, W, 66); mot(titre, 32, Y + 34, 32, tx, 800, { m: 460 }); mot(liens, W - 32, Y + 34, 22, tx, 500, { a: 'right', m: 460 }); };
  const paie = rows.findIndex(estBtn), corps = rows.filter((_, i) => i !== paie);

  if (PAGES[genre]) PAGES[genre](ctx, W, H, Y, o, rows, t); else if (genre === 'erreur') {
    const sans = /connexion|ouvrir/.test(plat([nom, ...rows].join(' '))); fond('#f7f8fa', 0, Y, W, B);
    if (sans) {
      ctx.strokeStyle = '#8c919c'; ctx.lineWidth = 12; ctx.lineCap = 'round'; for (const r of [28, 58, 88]) { ctx.beginPath(); ctx.arc(W / 2, 270, r, -2.35, -0.79); ctx.stroke(); }
      rond(W / 2, 266, 9, '#8c919c'); ctx.strokeStyle = '#c0302a'; ctx.beginPath(); ctx.moveTo(W / 2 - 70, 178); ctx.lineTo(W / 2 + 70, 290); ctx.stroke(); ctx.lineCap = 'butt';
    } else mot((/\d{3}/.exec(rows.join(' ')) || ['500'])[0], W / 2, 220, 170, '#d5d9e1', 900, { a: 'center' });
    chaque(sans ? [nom, ...rows] : rows, (r, i) => mot(r, W / 2, 366 + i * 72, i ? 42 : 58, i ? '#5b606b' : '#17191f', i ? 500 : 800, { a: 'center', m: W - 100 }));
    bouton('Réessayer', W / 2 - 120, H - 76, 240, 56, '#2f6fed');
  } else if (genre === 'commande') { // le plat, la quantité, le total, le bouton
    const non = (r) => /refus|retir|annul/i.test(r), refuse = rows.some(non), drive = /drive|courses/.test(plat(nom)), bilan = /ce mois/i.test(rows.join(' ')); entete('#e4572e', marque(), 'Carte   Suivi   Panier (1)'); (drive ? paquet : kebab)(ctx, o, 196, Y + 236, 150);
    mot('★ 4,3', 60, Y + 390, 28, '#c98a12', 800); mot('Prêt en 20 min', 170, Y + 390, 26, '#5b606b', 500); mot(bilan ? 'Historique' : 'Ta commande', 400, Y + 108, 28, '#8a8f9a', 700);
    chaque(corps, (r, i) => { const [a, b] = deux(r), y = Y + 172 + i * 78, c = non(r) ? '#c0302a' : '#17191f'; boite(384, y - 34, W - 416, 68, 12, non(r) ? '#fdecea' : '#f6f7f9'); mot(a, 404, y, 38, c, 700, { m: b ? 330 : 550 }); if (b) mot(b, W - 50, y, 38, c, 800, { a: 'right', m: 270 }); });
    if (corps.length < 3 && !bilan) { boite(384, Y + 340, 172, 52, 26, null, '#d5d9e1'); mot('–     1     +', 470, Y + 366, 30, '#17191f', 700, { a: 'center' }); mot('Quantité', 580, Y + 366, 26, '#8a8f9a', 500); }
    if (paie < 0 || show(paie)) bouton(paie >= 0 ? nu(rows[paie]) : refuse ? (drive ? 'Panier modifié' : 'Commande bloquée') : bilan ? 'Commander à nouveau' : 'Commander', 384, H - 118, W - 416, 84, refuse ? '#a7abb5' : '#1f9d55');
  } else if (genre === 'ventes') { // petites annonces : photos, prix, cœurs
    const C = '#0f8a87'; entete('#ffffff', marque(), '', C); boite(330, Y + 12, W - 560, 42, 10, '#f0f2f4'); mot('Rechercher un article', 352, Y + 34, 22, '#8a8f9a', 500); bouton('Vends', W - 200, Y + 10, 168, 46, C); fond('#e8eaee', 0, Y + 66, W, 2);
    [['Sweat orange', '12 €'], ['Chaise', '4 €'], ['Baskets', '9 €']].forEach(([n, prix], i) => { const x = 32 + i * 200; objet(ctx, o, x, Y + 88, 184, 220, i); mot(prix, x + 4, Y + 336, 30, '#17191f', 800); mot(n, x + 4, Y + 368, 22, '#6d717b', 500); mot('♡', x + 164, Y + 336, 28, C, 700, { a: 'center' }); });
    boite(646, Y + 88, W - 678, 296, 16, '#f0f8f8'); silhouette(708, Y + 146, 40); mot('Tobi', 764, Y + 146, 32, C, 800); mot('★★★★★', 676, Y + 222, 38, '#f2b92e', 800); mot('Article envoyé', 676, Y + 278, 28, '#17191f'); mot('Suivi du colis ›', 676, Y + 326, 26, C);
    chaque(rows, (r, i) => mot(r, 34, Y + 420 + i * 56, 42, i ? '#17191f' : C, 800, { m: W - 70 }));
  } else if (genre === 'boutique') {
    entete('#17191f', marque(), 'Accueil   Boutique   Panier (1)'); boite(32, Y + 92, 380, B - 124, 18, '#f1ede6');
    if (/fiche/.test(plat(nom))) { for (let i = 0; i < 3; i++) boite(92 + i * 22, Y + 126 + i * 20, 220, 300, 8, '#fff', '#d5d0c5'); barres(162, Y + 206, 150, 7, '#c9ccd4', 32); } else objet(ctx, o, 52, Y + 112, 340, B - 164, 0);
    const vus = corps.length ? corps : ['Pièce unique', 'Livraison offerte']; chaque(vus, (r, i) => mot(r, 450, Y + 140 + i * 76, i ? 40 : 52, i ? '#c0302a' : '#17191f', 800, { m: W - 490 }));
    barres(450, Y + 160 + vus.length * 76, 440, 3); if (paie < 0 || show(paie)) bouton(paie < 0 ? 'Ajouter au panier' : nu(rows[paie]), 450, H - 150, W - 490, 104, '#1f9d55');
  } else if (genre === 'encyclo') {
    const alerte = /suppression|banni/i.test(rows.join(' ')); fond('#f6f6f6', 0, Y, 150, B); rond(75, Y + 62, 40, '#dfe1e5'); mot('E', 75, Y + 64, 44, '#3a3d45', 700, { a: 'center', f: SERIF }); ['Accueil', 'Au hasard', 'Aide', 'Outils'].forEach((s, i) => mot(s, 22, Y + 140 + i * 40, 22, '#2a5db0', 500));
    mot(adresse.split('/').pop().replace(/^\w/, (c) => c.toUpperCase()), 180, Y + 46, 58, '#17191f', 400, { f: SERIF }); mot('Article   Discussion   Modifier', W - 30, Y + 50, 22, '#2a5db0', 500, { a: 'right' }); fond('#a2a9b1', 180, Y + 84, W - 210, 2);
    boite(W - 270, Y + 104, 240, 330, 4, '#f8f9fa', '#c8ccd1'); silhouette(W - 150, Y + 206, 86); barres(W - 250, Y + 318, 200, 4, '#d5d9e1');
    chaque(rows, (r, i) => { const y = Y + 150 + i * 98; if (alerte) boite(176, y - 42, W - 470, 84, 4, '#fff4e5', '#f0a030'); mot(r, 194, y, 38, '#17191f', i ? 500 : 700, { f: SERIF, m: W - 506 }); }); barres(184, Y + 150 + rows.length * 98, W - 490, Math.max(2, 9 - rows.length * 3), '#e3e5ea', 28);
  } else if (genre === 'carnet') { // carnet de révision (NotebookLM) : sources, réponse citée, outils Studio
    fond('#f8f9fc', 0, Y, W, B); const [source = 'Cours.pdf', question = '', ...rep] = rows, cw = Math.round(W * 0.26);
    fond('#fff', 0, Y, cw, B); mot('Sources', 24, Y + 40, 28, '#17191f', 700); boite(16, Y + 72, cw - 32, 64, 12, '#eef3fe', '#c9d7f7'); boite(30, Y + 86, 34, 38, 4, '#e8453c'); mot('PDF', 47, Y + 106, 13, '#fff', 800, { a: 'center' }); mot(source, 76, Y + 104, 22, '#17191f', 600, { m: cw - 100 }); barres(24, Y + 170, cw - 60, 4, '#eceef3', 30);
    fond('#fff', W - cw, Y, cw, B); mot('Studio', W - cw + 24, Y + 40, 28, '#17191f', 700);
    [['Résumé audio', '#e9e3ff'], ['Fiches', '#e2f4ea'], ['Quiz', '#fff1d6']].forEach(([t, c], i) => { boite(W - cw + 16, Y + 72 + i * 96, cw - 32, 80, 14, c); mot(t, W - cw + 36, Y + 112 + i * 96, 24, '#17191f', 700, { m: cw - 70 }); });
    const cx = cw + 30, cwid = W - cw * 2 - 60; if (question) { boite(cx + cwid * 0.25, Y + 40, cwid * 0.75, 70, 20, '#e8f0fe'); mot(question, cx + cwid * 0.25 + 22, Y + 75, 26, '#17191f', 600, { m: cwid * 0.75 - 40 }); }
    chaque(rep, (r, i) => { const y = Y + 160 + i * 74, t = r.replace(/\s*\[(\d+)\]\s*$/, ''), n = /\[(\d+)\]\s*$/.exec(r)?.[1]; mot(t, cx, y, 26, '#17191f', 500, { m: cwid - 50 }); if (n) { ctx.font = '500 26px "Inter", sans-serif'; const x2 = cx + Math.min(ctx.measureText(t).width, cwid - 50) + 10; boite(x2, y - 16, 30, 30, 15, '#dfe7fb'); mot(n, x2 + 15, y, 17, '#2a5db0', 800, { a: 'center' }); } });
    boite(cx, Y + B - 96, cwid, 64, 32, '#fff', '#d7dce6'); mot('Pose une question sur tes sources…', cx + 28, Y + B - 64, 22, '#8a8f9a', 500, { m: cwid - 50 });
  } else if (genre === 'info') { // article d'actualité : rubrique, gros titre, photo, chapô
    fond('#fff', 0, Y, W, B); fond('#b3261e', 0, Y, W, 64); mot('ACTU · TECH', 30, Y + 33, 28, '#fff', 800); mot('Il y a 2 h', W - 30, Y + 33, 24, '#ffd9d4', 600, { a: 'right' });
    const [titre = '', ...suite] = rows; mot(titre, 30, Y + 130, 56, '#111', 800, { f: SERIF, m: W - 60 });
    boite(30, Y + 190, W - 60, 300, 10, '#e9edf3'); for (const [cx, c] of [[W / 2 - 110, '#f2b92e'], [W / 2 + 110, '#8fb3ff']]) { boite(cx - 62, Y + 270, 124, 104, 26, c); boite(cx - 42, Y + 296, 84, 46, 12, '#1b2030'); rond(cx - 16, Y + 318, 8, '#8feaff'); rond(cx + 16, Y + 318, 8, '#8feaff'); boite(cx - 34, Y + 380, 68, 80, 16, c); }
    ctx.strokeStyle = '#d9a514'; ctx.lineWidth = 10; ctx.beginPath(); ctx.arc(W / 2, Y + 252, 30, 0, 7); ctx.stroke(); rond(W / 2, Y + 220, 11, '#9fe8ff');
    chaque(suite, (r, i) => mot(r, 30, Y + 540 + i * 62, 36, '#333', i ? 500 : 700, { m: W - 60 })); barres(30, Y + 540 + suite.length * 62, W - 60, 3, '#eceef2', 26);
  } else if (genre === 'pro') {
    fond('#f3f2ee', 0, Y, W, B); boite(32, Y + 20, W - 64, 236, 14, '#fff', '#dedcd5'); boite(32, Y + 20, W - 64, 92, [14, 14, 0, 0], '#2a66a8'); silhouette(130, Y + 116, 62); mot('Tobi', 220, Y + 154, 46, '#17191f', 800); mot('CEO visionnaire · 3 relations', 220, Y + 204, 30, '#5b606b', 500); bouton('Se connecter', W - 280, Y + 138, 220, 56, '#2a66a8');
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 280 + i * 126; boite(32, y, W - 64, 112, 14, '#fff', '#dedcd5'); silhouette(86, y + 56, 34, '#d9a27e', '#7a5ea8'); mot(b ? a : 'Maman', 142, y + 32, 26, '#5b606b', 700); mot(b || r, 142, y + 74, 40, '#17191f', 700, { m: W - 210 }); });
  } else if (genre === 'visio') { // deux vignettes et la barre d'appel
    fond('#1c1e24', 0, Y, W, B); const w = (W - 96) / 2;
    [[/recruteuse/i.test(rows.join(' ')) ? 'Recruteuse' : 'Recruteur', '#d9a27e', '#34507a'], ['Tobi', '#8a5a3c', '#e8932a']].forEach(([n, p, v], i) => { const x = 32 + i * (w + 32); boite(x, Y + 24, w, 250, 14, '#2c2f38'); silhouette(x + w / 2, Y + 142, 92, p, v); boite(x + 14, Y + 226, 150, 36, 8, 'rgba(0,0,0,.6)'); mot(n, x + 26, Y + 245, 24, '#fff'); });
    chaque(rows, (r, i) => mot(r, W / 2, Y + 322 + i * 62, i ? 40 : 48, i ? '#ffb4ab' : '#fff', 700, { a: 'center', m: W - 80 })); ['#3a3e49', '#3a3e49', '#d93a30'].forEach((c, i) => rond(W / 2 - 80 + i * 80, H - 46, 30, c)); boite(W / 2 + 64, H - 52, 32, 12, 6, '#fff');
  } else if (genre === 'mail') boiteMail(o, ctx, W, H, Y, nom, rows, true);
  else if (genre === 'prive') { // fenêtre privée : tout est sombre, deux lunettes et un chapeau
    fond('#23252b', 0, Y - 50, W, B + 50); boite(150, 50, W - 190, 38, 19, '#383b44'); mot('Rechercher ou saisir une adresse', 194, 70, 23, '#a9adb8', 500); mot('‹   ›   ↻', 24, 69, 28, '#a9adb8'); ctx.strokeStyle = '#e8eaed'; ctx.lineWidth = 11; ctx.beginPath(); ctx.arc(W / 2 - 62, Y + 196, 42, 0, 7); ctx.moveTo(W / 2 + 104, Y + 196); ctx.arc(W / 2 + 62, Y + 196, 42, 0, 7); ctx.moveTo(W / 2 - 20, Y + 190); ctx.quadraticCurveTo(W / 2, Y + 176, W / 2 + 20, Y + 190); ctx.stroke();
    boite(W / 2 - 150, Y + 118, 300, 16, 8, '#e8eaed'); boite(W / 2 - 84, Y + 50, 168, 72, [34, 34, 4, 4], '#e8eaed'); mot(nom, W / 2, Y + 310, 60, '#fff', 800, { a: 'center' }); chaque(rows, (r, i) => mot(r, W / 2, Y + 390 + i * 60, 40, '#c4c8d2', 500, { a: 'center', m: W - 100 }));
  } else if (genre === 'panier') { // le panier : une ligne par article, le total, le bouton
    fond('#f6f6f9', 0, Y, W, B); entete('#6a3df0', 'Ma boutique', 'Continuer mes achats'); const h = (B - 170) / Math.max(corps.length, 1);
    chaque(corps, (r, i) => { const [a, b] = deux(r), y = Y + 78 + i * h, tot = /^total/i.test(a); boite(32, y, W - 64, h - 10, 12, tot ? '#ece6ff' : '#fff', '#e2e0ee'); if (!tot) { boite(48, y + 8, h - 26, h - 26, 10, ['#241b52', '#e4f2d8', '#efe3d3'][i % 3]); const cx = 48 + (h - 26) / 2, cy = y + 8 + (h - 26) / 2, k = h * 0.2; if (i % 3 === 0) { rond(cx, cy, k, '#8d7bff'); rond(cx - k * 0.3, cy - k * 0.2, k * 0.2, '#fff'); rond(cx + k * 0.35, cy + k * 0.3, k * 0.14, '#ffd24a'); } else if (i % 3 === 1) { boite(cx - k, cy - k * 0.4, k * 2, k * 1.3, [4, 4, k, k], '#5a8f3c'); } else { boite(cx - k * 1.1, cy - k * 0.6, k * 2.2, k * 0.3, 3, '#8d6b4a'); boite(cx - k * 0.8, cy - k * 0.4, k * 0.22, k * 1.3, 2, '#4c4c52'); boite(cx + k * 0.6, cy - k * 0.4, k * 0.22, k * 1.3, 2, '#4c4c52'); } }
      mot(a, tot ? 60 : 48 + h, y + (h - 10) / 2, 42, '#17191f', tot ? 800 : 700, { m: 560 }); mot(b, W - 60, y + (h - 10) / 2, 46, '#6a3df0', 900, { a: 'right' }); });
    if (paie >= 0 && show(paie)) bouton(nu(rows[paie]), W - 452, H - 84, 420, 70, '#1f9d55');
  } else if (genre === 'cagnotte') { // la tirelire commune : un total, une barre, les participants
    fond('#fff8ec', 0, Y, W, B); entete('#e0567a', marque(), 'Partager   Inviter'); boite(32, Y + 86, W - 64, 118, 18, '#fff', '#f3dfc8'); mot('Objectif : 100 €', 60, Y + 122, 32, '#6d717b'); boite(60, Y + 152, W - 120, 26, 13, '#f1e6d6'); boite(60, Y + 152, 40, 26, 13, '#e0567a');
    const h = Math.min(120, (B - 230) / Math.max(rows.length, 1)); chaque(rows, (r, i) => { const total = /^total/i.test(r), y = Y + 220 + i * h; boite(32, y, W - 64, h - 12, 14, total ? '#ffe9a8' : '#fff', '#f3dfc8'); if (!total) silhouette(82, y + (h - 12) / 2, 28, ['#8a5a3c', '#d9a27e'][i % 2], ['#e8932a', '#7a5ea8', '#2a8a6a'][i % 3]); mot(r, total ? 60 : 128, y + (h - 12) / 2, 42, '#17191f', 800, { m: W - (total ? 130 : 200) }); });
  } else if (genre === 'photo') { // avant, après
    fond('#eef1f6', 0, Y, W, B); entete('#2a66a8', 'Modifier ma photo', 'Annuler   Enregistrer'); silhouette(270, Y + 226, 128); silhouette(W - 270, Y + 226, 128, '#8a5a3c', '#1f2633'); ctx.fillStyle = '#c9ccd4'; for (const d of [-1, 1]) { ctx.beginPath(); ctx.arc(W - 270 + d * 52, Y + 206, 11, 0, 7); ctx.fill(); } boite(W - 282, Y + 312, 24, 42, 4, '#c0302a'); mot('→', W / 2, Y + 226, 80, '#2a66a8', 900, { a: 'center' });
    chaque(rows, (r, i) => { const [a, b] = deux(r), x = i ? W - 270 : 270; mot(a, x, Y + 396, 40, '#17191f', 800, { a: 'center' }); mot(b, x, Y + 452, 30, '#5b606b', 600, { a: 'center', m: 460 }); });
  } else if (genre === 'compte') { // l'écran qui retient : le gros bouton vert, le petit lien gris
    const h = (B - 150) / Math.max(rows.length, 1); fond('#f7f5fd', 0, Y, W, B); entete('#5a31c9', 'Mon abonnement', 'Profil   Paiement   Aide'); boite(110, Y + 92, W - 220, B - 118, 22, '#fff', '#e2dcf5');
    chaque(rows, (r, i) => { const y = Y + 108 + i * h; if (estBtn(r)) bouton(nu(r), 150, y + h * 0.14, W - 300, Math.min(104, h * 0.72), '#1f9d55'); else if (/^\(/.test(r)) mot(nu(r), W / 2, y + h / 2, 28, '#a2a6b0', 500, { a: 'center' }); else mot(r, W / 2, y + h / 2, 48, '#17191f', 800, { a: 'center', m: W - 290 }); });
  } else if (genre === 'quiz') {
    fond('#eef3fb', 0, Y, W, B); boite(60, Y + 24, W - 120, B - 48, 20, '#fff'); mot(marque(), W / 2, Y + 70, 40, '#2f6fed', 800, { a: 'center', m: W - 200 });
    const est = (r) => /question \d/i.test(r), m = /(\d+)\s*\/\s*(\d+)/.exec(rows.find(est) || ''), k = m ? Number(m[1]) / Number(m[2]) : 0.1; boite(110, Y + 106, W - 220, 16, 8, '#dfe6f3'); boite(110, Y + 106, Math.max(16, (W - 220) * k), 16, 8, '#2f6fed');
    chaque(rows, (r, i) => mot(r, 110, Y + 168 + i * 62, est(r) ? 36 : 46, est(r) ? '#6d717b' : '#17191f', est(r) ? 600 : 800, { m: W - 220 })); const y0 = Y + 190 + rows.length * 62;
    ["Tout à fait d'accord", 'Pas du tout', 'Je ne sais pas'].slice(0, Math.floor((H - 50 - y0) / 66)).forEach((s, i) => { boite(110, y0 + i * 68, W - 220, 56, 12, '#f6f8fc', '#d5ddeb'); ctx.strokeStyle = '#8fa3c8'; ctx.beginPath(); ctx.arc(144, y0 + 28 + i * 68, 11, 0, 7); ctx.stroke(); mot(s, 176, y0 + 28 + i * 68, 28, '#3a3d45', 500); });
  } else if (genre === 'emploi') {
    entete('#0b4a6f', 'Stages étudiants', 'Offres   Mes candidatures'); boite(32, Y + 90, 100, 100, 16, '#e6eef4'); mot('SL', 82, Y + 141, 42, '#0b4a6f', 900, { a: 'center' }); mot('Stage · 6 mois · Rennes', 156, Y + 116, 42, '#17191f', 800); mot('Publiée il y a 2 jours', 156, Y + 166, 28, '#6d717b', 500);
    chaque(rows, (r, i) => { const y = Y + 216 + i * 84, mal = /0 €|non r|ans/i.test(r); boite(32, y, W - 64, 72, 12, mal ? '#fdecea' : '#f3f6f9'); mot(r, 58, y + 37, 40, mal ? '#c0302a' : '#17191f', 700, { m: W - 120 }); }); bouton('Postuler', W - 292, H - 84, 260, 62, '#1f9d55');
  } else if (genre === 'facture') {
    fond('#1f2633', 0, Y, 190, B); mot('Console', 24, Y + 40, 32, '#fff', 800); ['Tableau', 'Serveurs', 'Facture'].forEach((s, i) => { if (i === 2) boite(10, Y + 176, 170, 48, 8, '#3a4660'); mot(s, 26, Y + 104 + i * 48, 26, i === 2 ? '#fff' : '#9aa5bb'); });
    mot('Facturation', 224, Y + 44, 44, '#17191f', 800); [40, 62, 88, 130, 196].forEach((h, i) => boite(230 + i * 66, Y + 290 - h, 46, h, 6, i === 4 ? '#e5383b' : '#b9c6e4')); mot('5 derniers mois', 600, Y + 230, 26, '#8a8f9a', 500);
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 330 + i * 92; boite(224, y, W - 256, 78, 12, i ? '#fdecea' : '#f3f5f9'); mot(a, 250, y + 40, 40, '#17191f', 600, { m: 400 }); mot(b, W - 56, y + 40, i ? 56 : 40, i ? '#c0302a' : '#17191f', 800, { a: 'right', m: 330 }); });
  } else if (genre === 'trajet') { // une carte, des voitures qui avancent
    fond('#e9efe6', 0, Y, W, B); ctx.strokeStyle = '#fff'; ctx.lineWidth = 30; for (const [a, b, c, d] of [[0, 220, W, 300], [0, 470, W, 400], [260, Y, 340, H], [680, Y, 600, H]]) { ctx.beginPath(); ctx.moveTo(a, b); ctx.lineTo(c, d); ctx.stroke(); } boite(380, 330, 180, 70, 8, '#cfe3c8'); boite(720, 130, 200, 80, 8, '#c7dcee');
    const n = Math.min(5, Number((/^(\d+)/.exec(rows[0] || '') || [0, 2])[1])); for (let i = 0; i < n; i++) { const x = 90 + i * 190 + Math.sin(t + i) * 12, y = i % 2 ? 442 : 246; boite(x, y, 74, 34, 10, '#17191f'); boite(x + 18, y - 12, 38, 18, 6, '#17191f'); boite(x + 28, y - 20, 18, 9, 3, '#f2b92e'); rond(x + 16, y + 34, 8, '#444'); rond(x + 58, y + 34, 8, '#444'); }
    boite(32, H - 150, W - 64, 128, 18, '#fff', '#dfe3e8'); chaque(rows, (r, i) => mot(r, 64, H - 114 + i * 56, i ? 46 : 42, i ? '#c0302a' : '#17191f', 800, { m: W - 130 }));
  } else if (genre === 'logement') {
    entete('#285c4d', marque(), 'Annonces   Déposer'); fond('#cdd8df', 32, Y + 88, 380, 300); boite(60, Y + 118, 130, 110, 4, '#9cc4e4'); boite(220, Y + 236, 170, 70, 10, '#7a5ea8'); boite(220, Y + 214, 60, 30, 8, '#fff'); fond('#a98a68', 32, Y + 320, 380, 68); boite(66, Y + 246, 70, 110, 6, '#f1f2f4'); mot('1 / 8 photos', 48, Y + 414, 24, '#6d717b', 500);
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 122 + i * 98; mot(b ? a : r, 446, y, b ? 30 : 46, b ? '#6d717b' : '#17191f', b ? 600 : 800, { m: W - 480 }); if (b) mot(b, 446, y + 42, 40, '#285c4d', 800, { m: W - 480 }); }); bouton('Contacter', 446, H - 92, W - 480, 64, '#285c4d');
  } else if (genre === 'reservation') {
    entete('#6b3fa0', marque(), 'Mes réservations'); const m = /:\s*(\d+)$/.exec(rows[0] || ''), plein = m && Number(m[1]) >= 20;
    for (let i = 0; i < 40; i++) boite(32 + (i % 10) * 47, Y + 96 + Math.floor(i / 10) * 56, 38, 44, 8, plein || i % 7 === 3 ? '#e5383b' : '#cfe8d6'); mot(plein ? '● Pris' : '● Libre', 40, Y + 352, 30, plein ? '#e5383b' : '#1f9d55', 700);
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 90 + i * 120; boite(530, y, W - 562, 106, 14, '#f5f1fb'); mot(b ? a : r, 552, y + (b ? 32 : 54), b ? 28 : 40, b ? '#5b606b' : '#17191f', b ? 600 : 800, { m: W - 610 }); if (b) mot(b, 552, y + 74, 48, '#6b3fa0', 900, { m: W - 610 }); }); bouton(plein ? 'Complet' : 'Confirmer', 32, H - 96, 460, 66, plein ? '#a7abb5' : '#6b3fa0');
  } else if (genre === 'aide') {
    fond('#1f4aa8', 0, Y, W / 3, 8); fond('#d63a34', W * 2 / 3, Y, W / 3, 8); mot('Mes aides étudiantes', 34, Y + 52, 40, '#1f3a78', 800); mot('Dossier de Tobi', W - 34, Y + 52, 26, '#6d717b', 500, { a: 'right' }); fond('#dfe3ec', 0, Y + 90, W, 2);
    ['Demande', 'Étude', 'Décision'].forEach((s, i) => { rond(70 + i * 300, Y + 134, 20, '#1f9d55'); mot('✓', 70 + i * 300, Y + 135, 24, '#fff', 800, { a: 'center' }); mot(s, 102 + i * 300, Y + 135, 28, '#3a3d45'); });
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 182 + i * 100, d = i === rows.length - 1; boite(34, y, W - 68, 86, 6, d ? '#e4f5ea' : '#f4f6fa', d ? '#1f9d55' : '#d5ddeb'); mot(a, 60, y + 44, 42, '#17191f', 700, { m: b ? 560 : W - 130 }); if (b) mot(b, W - 60, y + 44, 48, '#1b7f4b', 900, { a: 'right', m: 330 }); });
  } else if (genre === 'avis') {
    const et = (r) => /^★/.test(r), texte = rows.filter((r) => !et(r)); mot('Avis des clients', 40, Y + 50, 46, '#17191f', 800); mot('5,0', 40, Y + 150, 110, '#17191f', 900); mot('★★★★★', 230, Y + 130, 56, '#f2b92e', 800); mot('1 avis', 232, Y + 184, 28, '#6d717b', 500);
    for (let i = 0; i < 5; i++) { mot(String(5 - i), 600, Y + 60 + i * 34, 24, '#6d717b'); boite(630, Y + 52 + i * 34, 340, 16, 8, i ? '#eceef2' : '#f2b92e'); }
    boite(32, Y + 240, W - 64, B - 268, 18, '#f7f8fa', '#e3e5ea'); silhouette(96, Y + 304, 38, '#d9a27e', '#7a5ea8'); mot('Client vérifié', 152, Y + 290, 28, '#17191f', 700); mot('★★★★★', 152, Y + 326, 28, '#f2b92e', 700); chaque(texte, (r, i) => mot(r, 58, Y + 400 + i * 60, 42, '#17191f', 700, { m: W - 116 }));
  } else if (genre === 'ia') {
    fond('#f7f7f8', 0, Y, W, B); mot(marque(), W / 2, Y + 50, 44, '#17191f', 800, { a: 'center' }); const pc = /detecteur|analyse/.test(plat(nom)) && /(\d+)\s*%/.exec(rows.join(' '));
    if (pc) {
      const k = Number(pc[1]) / 100 * Math.min(1, t / 0.9); ctx.lineWidth = 34; ctx.strokeStyle = '#e3e5ea'; ctx.beginPath(); ctx.arc(W / 2, Y + 270, 140, Math.PI, 0); ctx.stroke(); ctx.strokeStyle = '#e5383b'; ctx.beginPath(); ctx.arc(W / 2, Y + 270, 140, Math.PI, Math.PI * (1 + k)); ctx.stroke(); mot(`${Math.round(k * 100)} %`, W / 2, Y + 236, 76, '#e5383b', 900, { a: 'center' });
      chaque(rows, (r, i) => mot(r, W / 2, Y + 350 + i * 74, 48, i ? '#5b606b' : '#17191f', 800, { a: 'center', m: W - 80 }));
    } else {
      chaque(rows, (r, i) => { const y = Y + 104 + i * 118; if (i % 2 === 0) { boite(W - 720, y, 680, 90, 26, '#e3e8f5'); mot(r, W - 690, y + 46, 42, '#17191f', 600, { m: 620 }); } else { rond(70, y + 46, 30, '#d9a566'); mot(r, 124, y + 46, 44, /erreur/i.test(r) ? '#c0302a' : '#17191f', 700, { m: W - 180 }); } });
      boite(40, H - 84, W - 80, 58, 29, '#fff', '#d5d9e1'); mot('Pose ta question…', 72, H - 54, 28, '#9a9ea9', 500);
    }
  } else if (genre === 'commerce') {
    fond('#fbf3e4', 0, Y, W, B); entete('#7a4a1e', marque(), 'Nos pains   Horaires   Contact');
    for (let i = 0; i < 3; i++) { ctx.save(); ctx.translate(210, Y + 200 + i * 84); ctx.rotate(-0.2); boite(-160, -30, 320, 60, 30, ['#d9953f', '#c98330', '#dba04f'][i]); ctx.strokeStyle = '#f3d8a5'; ctx.lineWidth = 6; for (let k = -2; k <= 2; k++) { ctx.beginPath(); ctx.moveTo(k * 56 - 14, 14); ctx.lineTo(k * 56 + 14, -14); ctx.stroke(); } ctx.restore(); }
    chaque(rows, (r, i) => { const [a, b] = deux(r), y = Y + 120 + i * 130; boite(440, y, W - 472, 112, 16, '#fff'); mot(b ? a : r, 466, y + (b ? 34 : 56), b ? 30 : 44, '#7a4a1e', 700, { m: W - 520 }); if (b) mot(b, 466, y + 78, 46, '#17191f', 800, { m: W - 520 }); });
  } else { // page de résultats ou site ordinaire
    const rech = genre === 'recherche', pas = Math.min(130, (B - 130) / Math.max(rows.length, 1)); if (rech) { boite(40, Y + 24, W - 80, 62, 31, '#fff', '#cfd3db'); mot(nom, 78, Y + 56, 32, '#17191f', 600, { m: W - 200 }); } else entete('#2b3a55', marque(), 'Accueil   Services   Contact');
    chaque(rows, (r, i) => { const y = Y + 110 + i * pas; mot(r, 44, y + 26, 46, rech ? '#1a4fc0' : '#17191f', 800, { m: W - 90 }); barres(44, y + 62, W - 220, 2, '#e3e5ea', 22); });
  }
  return true;
}

// Une vraie boîte mail : dossiers à gauche, expéditeur, objet, puis le texte.
export function dessineMail(ctx, W, H, titre, rows, show) {
  const o = outils(ctx, show); o.fond('#fff', 0, 0, W, H); o.fond('#e7e9ee', 0, 0, W, 52); o.points(26); o.mot('Boîte mail', W / 2, 27, 24, '#3a3d45', 700, { a: 'center' });
  boiteMail(o, ctx, W, H, 52, titre, rows, false);
}
function boiteMail({ boite, mot, rond, fond, chaque }, ctx, W, H, Y, titre, rows, web) {
  const lignes = [...rows], sort = (r) => { const k = lignes.findIndex((l) => r.test(l)); return k < 0 ? null : lignes.splice(k, 1)[0].replace(r, ''); };
  const vers = sort(/^À\s*:\s*/), brouillon = !!vers || /^mail (a|au|aux|pour|envoye)\b/.test(plat(titre)); let objet = sort(/^objet\s*:\s*/i); if (!objet && !brouillon && lignes.length > 1) objet = lignes.shift();
  const nom = titre.replace(/^mail\s*/i, '').replace(/^(d['’]une?\s|d['’]|du\s|des\s|de la\s|de l['’]|de\s|aux?\s|à la\s|à\s|pour\s|envoyé\s*)/i, ''), qui = web ? 'Nouveau message' : nom.charAt(0).toUpperCase() + nom.slice(1) || 'Réception';
  const G = 176, X = G + 28, w = W - X - 28; fond('#f3f5f9', 0, Y, G, H - Y); boite(12, Y + 16, G - 24, 48, 24, '#2f6fed'); mot('+ Écrire', G / 2, Y + 41, 25, '#fff', 700, { a: 'center' });
  ['Réception', 'Envoyés', 'Brouillons', 'Spam'].forEach((s, i) => { const la = i === (brouillon ? 2 : 0); if (la) boite(8, Y + 82 + i * 48, G - 16, 42, 10, '#dbe6fb'); mot(s, 24, Y + 104 + i * 48, 24, la ? '#1f4fc0' : '#5b606b', la ? 700 : 500, { m: G - 36 }); });
  const tete = brouillon ? `À : ${vers || qui}` : qui; rond(X + 34, Y + 54, 32, ['#7a5ea8', '#d9772f', '#2a8a6a', '#b8405e'][qui.length % 4]); mot((vers || qui).charAt(0).toUpperCase(), X + 34, Y + 55, 34, '#fff', 800, { a: 'center' });
  mot(tete, X + 84, Y + 40, 36, '#17191f', 800, { m: w - 100 }); mot(brouillon ? 'De : Tobi' : 'à moi', X + 84, Y + 78, 24, '#7a7f8a', 500);
  let y = Y + 118; if (objet) { boite(X, y, w, 80, 10, '#eef2fb'); mot(objet, X + 22, y + 41, 46, '#17191f', 800, { m: w - 44 }); y += 96; }
  const h = Math.min(92, (H - 82 - y) / Math.max(lignes.length, 1)); chaque(lignes, (r, i) => mot(r, X + 8, y + h * (i + 0.5), Math.min(46, h * 0.62), '#23262d', i === lignes.length - 1 ? 700 : 500, { m: w - 16 }));
  boite(X, H - 70, 190, 50, 25, brouillon ? '#2f6fed' : '#fff', brouillon ? null : '#c6cbd6'); mot(brouillon ? 'Envoyer' : 'Répondre', X + 95, H - 44, 26, brouillon ? '#fff' : '#3a3d45', 700, { a: 'center' });
}

// Ce que Tobi tape s'écrit dans la bonne application, choisie par ECRAN : « Word : idées.docx », « Chat : … », « Recherche », « Mail : … », ou un nom de fichier.
export function appDeFrappe(titre = '') {
  const m = /^(word|chat|recherche|mail|code|powerpoint|commande)\s*(?::\s*(.*))?$/i.exec(titre); if (m) return [m[1].toLowerCase(), m[2] || ''];
  const t = plat(titre); if (/^mail/.test(t)) return ['mail', titre.replace(/^mail_?/i, '').replace(/\.\w+$/, '')];
  if (/\.(js|html|css|py)$|^erreur/.test(t)) return ['code', titre]; if (/\.pptx$/.test(t)) return ['powerpoint', titre];
  return ['word', (titre || 'Document').replace(/\.txt$/, '.docx')];
}
export function dessineFrappe(ctx, W, H, titre, texte, curseur) {
  const o = outils(ctx), { boite, mot, rond, fond, points } = o, [app, nom] = appDeFrappe(titre), centre = { a: 'center' };
  const ecrit = (x, y, w, k, c, n, poids = 600, police = o.F) => { // texte tapé, avec retour à la ligne et curseur
    ctx.font = `${poids} ${k}px ${police}`; ctx.textBaseline = 'middle'; const L = [], pas = k * 1.28;
    for (const para of texte.split('\n')) { let cur = ''; for (const m of para.split(' ')) { if (cur && ctx.measureText(`${cur} ${m}`).width > w) { L.push(cur); cur = m; } else cur = cur ? `${cur} ${m}` : m; } L.push(cur); }
    const vu = L.slice(-n); ctx.fillStyle = c; vu.forEach((l, i) => ctx.fillText(l, x, y + i * pas)); if (curseur) ctx.fillRect(x + ctx.measureText(vu[vu.length - 1]).width + 5, y + (vu.length - 1) * pas - k * 0.52, 5, k * 1.04);
  };
  if (app === 'code') {
    fond('#1f2228', 0, 0, W, H); fond('#2b2f37', 0, 0, W, 54); points(27); mot(nom, W / 2, 28, 25, '#d7dae0', 600, centre); fond('#262a32', 0, 54, 70, H);
    for (let i = 0; i < 7; i++) mot(String(i + 1), 26, 104 + i * 74, 28, '#6b7280', 500); ecrit(94, 104, W - 130, 54, '#9ecbff', 7, 600, '"Cascadia Code", Consolas, monospace'); return;
  }
  if (app === 'chat') {
    const M = 190 + (W - 190) / 2; fond('#fff', 0, 0, W, H); fond('#f1f2f5', 0, 0, 190, H); points(28); mot('+ Nouveau', 26, 88, 26, '#17191f', 700); ['Partiels', 'Kebab', 'Loyer'].forEach((s, i) => mot(s, 26, 144 + i * 44, 24, '#8a8f9a', 500));
    mot(nom || 'Mes IA', M, 40, 34, '#17191f', 800, centre); fond('#e8eaee', 190, 74, W - 190, 2); ['#d97757', '#6f7bf7', '#4f8df5'].forEach((c, i) => rond(M - 72 + i * 72, 166, 28, c)); mot('Une consigne pour tout le monde ?', M, 246, 38, '#5b606b', 600, centre);
    boite(222, 316, W - 254, 270, 30, '#fff', '#2f6fed'); ecrit(256, 384, W - 330, 68, '#17191f', 2, 700); rond(W - 78, 540, 28, texte ? '#2f6fed' : '#c6cbd6'); mot('↑', W - 78, 541, 36, '#fff', 800, centre); return;
  }
  if (app === 'recherche' || app === 'commande') {
    const c = app === 'commande' ? '#e4572e' : '#2f6fed'; fond('#fff', 0, 0, W, H); fond('#dfe1e7', 0, 0, W, 52); points(26); mot(nom || (app === 'commande' ? 'Commander à manger' : 'Recherche'), W / 2, 200, 66, c, 900, { a: 'center', m: W - 100 });
    boite(80, 280, W - 160, 110, 55, '#fff', '#c6cbd6'); ctx.strokeStyle = '#7a7f8a'; ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(134, 330, 16, 0, 7); ctx.moveTo(146, 342); ctx.lineTo(160, 356); ctx.stroke(); ecrit(186, 336, W - 330, 48, '#17191f', 1); boite(W / 2 - 130, 430, 260, 66, 14, c); mot('Rechercher', W / 2, 464, 30, '#fff', 700, centre); return;
  }
  if (app === 'mail') {
    fond('#fff', 0, 0, W, H); fond('#e7e9ee', 0, 0, W, 52); points(26); mot('Nouveau message', W / 2, 27, 25, '#3a3d45', 700, centre); mot(`À : ${nom.charAt(0).toUpperCase()}${nom.slice(1)}`, 36, 88, 34, '#17191f', 700); mot('De : Tobi', 36, 150, 30, '#7a7f8a', 500); fond('#e3e5ea', 30, 118, W - 60, 2); fond('#e3e5ea', 30, 180, W - 60, 2);
    ecrit(38, 234, W - 90, 54, '#17191f', 5, 500); boite(36, H - 72, 190, 52, 26, '#2f6fed'); mot('Envoyer', 131, H - 45, 27, '#fff', 700, centre); return;
  }
  const ppt = app === 'powerpoint', C = ppt ? '#c43e1c' : '#2b579a'; fond('#e4e6ea', 0, 0, W, H); fond(C, 0, 0, W, 100); points(28); mot(nom, W / 2, 29, 27, '#fff', 700, { a: 'center', m: W - 260 }); mot(ppt ? 'Accueil    Insertion    Création    Diaporama' : 'Accueil    Insertion    Mise en page    Révision', 28, 76, 24, '#fff', 500);
  fond('#f7f7f8', 0, 100, W, 50); boite(28, 109, 170, 32, 6, '#fff', '#d5d8de'); mot('Calibri', 42, 126, 22, '#3a3d45', 500); boite(212, 109, 60, 32, 6, '#fff', '#d5d8de'); mot('12', 228, 126, 22, '#3a3d45', 500); mot('G', 300, 126, 26, '#17191f', 900); mot('I', 340, 126, 26, '#17191f', 600, { f: 'Georgia, serif' }); mot('S', 372, 126, 26, '#17191f', 700); fond('#17191f', 371, 139, 17, 3);
  for (let i = 0; i < 3; i++) for (let k = 0; k < 4; k++) fond('#7a7f8a', 424 + i * 50, 114 + k * 7, k % 2 && i !== 2 ? 22 : 32, 3);
  if (ppt) { for (let i = 0; i < 3; i++) boite(20, 172 + i * 116, 130, 94, 4, '#fff', i ? '#d5d8de' : C); fond('#fff', 180, 176, W - 216, H - 212); ecrit(220, 280, W - 300, 66, '#17191f', 4, 800); return; }
  fond('#d3d6dc', 70, 170, W - 140, H); fond('#fff', 74, 174, W - 148, H); ecrit(122, 240, W - 250, 58, '#17191f', 5);
}
