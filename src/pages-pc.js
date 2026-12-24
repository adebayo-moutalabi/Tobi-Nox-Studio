// Pages du navigateur faites pour une histoire précise. Elles se dessinent sous la barre d'adresse de src/sites.js.
//   PC Safari : propulse-ton-futur.fr             le site violet que toutes les IA font
//   PC Safari : studio-tobi.fr                    le même, corrigé : sobre, une seule couleur, un fait concret
//   PC Safari : agent-perso.app | demande         les droits demandés ; « accorde » : tout est vert ; « envoye | … » : ce qu'il a déjà fait
//   PC Safari : echecs.fr | prise                 le pion de Nox prend la dame de Tobi ; « avant » : juste avant
//   PC Safari : ma-boutique.fr | Gérant : Tobi | Stock : 38 tasses
//   PC Safari : video-conference.fr | Titre | 0:04:12 | 2:18:40
export const REGLES_PAGES = [['violet', /^propulse/], ['sobre', /^studio-tobi/], ['agent', /^agent-perso/], ['echecs', /^echecs/], ['gerant', /^ma-boutique/], ['video', /^video-/]];
const doux = (u) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;

export const PAGES = {
  violet(ctx, W, H, Y, o, rows, t) {
    const g = ctx.createLinearGradient(0, Y, W, H); g.addColorStop(0, '#5b2be0'); g.addColorStop(0.55, '#8f3bf0'); g.addColorStop(1, '#e04bc8'); ctx.fillStyle = g; ctx.fillRect(0, Y, W, H - Y);
    o.mot('✨ NovaFlow', 40, Y + 40, 28, '#fff', 800); o.bouton('Commencer 🚀', W - 230, Y + 18, 196, 46, 'rgba(255,255,255,.25)');
    o.mot('Propulsez votre futur 🚀', W / 2, Y + 142, 76, '#fff', 900, { a: 'center', m: W - 90 }); o.mot('Des solutions innovantes pour un monde qui bouge', W / 2, Y + 210, 30, 'rgba(255,255,255,.9)', 500, { a: 'center', m: W - 90 });
    ['🚀', '✨', '💡'].forEach((e, i) => { const X = 46 + i * 318, k = doux((t - 0.1 - i * 0.1) / 0.3); ctx.globalAlpha = k; o.boite(X, Y + 262, 296, 262, 24, 'rgba(255,255,255,.2)', 'rgba(255,255,255,.65)'); o.mot(e, X + 148, Y + 320, 56, '#fff', 400, { a: 'center' }); o.mot('Innovation', X + 148, Y + 392, 36, '#fff', 800, { a: 'center' }); o.barres(X + 38, Y + 432, 220, 3, 'rgba(255,255,255,.7)'); ctx.globalAlpha = 1; });
  },
  sobre(ctx, W, H, Y, o, rows, t) {
    const V = '#0e7a5f', k = (d) => doux((t - d) / 0.35); o.fond('#fbfaf6', 0, Y, W, H - Y); o.mot('Studio Tobi', 60, Y + 48, 32, '#1b2430', 800); o.mot('Tarifs     Exemples     Contact', W - 60, Y + 48, 26, '#555b66', 500, { a: 'right' }); o.fond('#e6e3da', 60, Y + 84, W - 120, 2);
    ctx.globalAlpha = k(0.05); o.mot('Un site clair pour', 60, Y + 170, 66, '#1b2430', 800); o.mot('ton commerce.', 60, Y + 246, 66, '#1b2430', 800);
    ctx.globalAlpha = k(0.25); o.mot('5 pages. Livré en 7 jours. Devis en 24 h.', 60, Y + 326, 34, '#555b66', 500, { m: 560 }); o.boite(60, Y + 376, 300, 78, 14, V); o.mot('Demander un devis', 210, Y + 416, 30, '#fff', 700, { a: 'center' });
    ctx.globalAlpha = k(0.4); o.boite(660, Y + 126, 304, 344, 14, '#ffffff', '#e0dccf'); o.boite(684, Y + 150, 256, 170, 8, '#dfe9e4'); ctx.fillStyle = V; ctx.fillRect(712, Y + 212, 200, 108); ctx.fillStyle = '#fbfaf6'; ctx.fillRect(738, Y + 250, 60, 70); ctx.fillRect(824, Y + 244, 66, 46); o.boite(700, Y + 188, 224, 34, 6, '#c9d8d0'); o.mot('Boulangerie du Pont', 684, Y + 360, 26, '#1b2430', 700); o.barres(684, Y + 394, 240, 2); ctx.globalAlpha = 1;
  },
  agent(ctx, W, H, Y, o, [etat = 'demande', ...lignes], t) {
    o.fond('#eef1f6', 0, Y, W, H - Y); const X = 90, L = W - 180, ok = /^accord/.test(etat), fait = /^envoy/.test(etat); o.boite(X, Y + 22, L, H - Y - 44, 26, '#ffffff', '#d5dae4');
    o.rond(X + 74, Y + 88, 40, fait ? '#c0302a' : ok ? '#1b8f55' : '#5a48e8'); o.rond(X + 60, Y + 82, 6, '#fff'); o.rond(X + 88, Y + 82, 6, '#fff'); ctx.strokeStyle = '#fff'; ctx.lineWidth = 5; ctx.beginPath(); ctx.arc(X + 74, Y + 92, 16, 0.3, Math.PI - 0.3); ctx.stroke();
    o.mot(fait ? 'Action effectuée' : ok ? 'Accès accordé' : 'Agent Perso demande l\'accès', X + 136, Y + 72, 42, '#17191f', 800, { m: L - 170 }); o.mot(fait ? 'il y a 30 secondes' : 'Mails, agenda et Drive', X + 136, Y + 116, 28, '#6b707b', 500);
    if (fait) { lignes.forEach((r, i) => { const y = Y + 168 + i * 118; o.boite(X + 36, y, L - 72, 102, 16, i ? '#f4f6fa' : '#fdeceb', i ? '#d5dae4' : '#e9a29c'); o.mot(r, X + 66, y + 52, 42, i ? '#17191f' : '#a5231c', i ? 600 : 800, { m: L - 140 }); }); return; }
    ['Lire mes mails', 'Modifier mes fichiers', 'Envoyer en mon nom'].forEach((r, i) => { const y = Y + 162 + i * 84, k = ok ? 1 : doux((t - 0.2 - i * 0.16) / 0.2), rouge = i === 2; o.boite(X + 36, y, L - 72, 72, 14, rouge ? '#fdeceb' : '#f4f6fa'); o.mot(r, X + 64, y + 37, 38, rouge ? '#a5231c' : '#17191f', 700); o.boite(X + L - 160, y + 14, 88, 44, 22, k > 0.5 ? (rouge ? '#e5483d' : '#1b8f55') : '#c3c8d2'); o.rond(X + L - 138 + 44 * k, y + 36, 17, '#fff'); });
    if (ok) o.mot('Sans te demander avant.', W / 2, H - 78, 36, '#a5231c', 800, { a: 'center' }); else { const p = 1 + 0.015 * Math.sin(t * 7); o.bouton('Tout autoriser', W / 2 - 210 * p, H - 112, 420 * p, 76, '#5a48e8'); }
  },
  echecs(ctx, W, H, Y, o, [etat = 'prise'], t) { // 1. e4 e6 2. Df3 Cc6 3. Df5 exf5 : la dame posée devant un pion
    const c = 68, X = 34, y0 = Y + 9, k = etat === 'prise' ? doux((t - 0.35) / 0.4) : 0, noir = 'tcfdrfct', nom = { p: '♟', t: '♜', c: '♞', f: '♝', d: '♛', r: '♚' }; o.fond('#2b2a28', 0, Y, W, H - Y);
    for (let r = 0; r < 8; r++) for (let f = 0; f < 8; f++) { ctx.fillStyle = r === 3 && f === 5 ? (k > 0.6 ? '#e8836a' : '#f0d264') : (r + f) % 2 ? '#b98a5e' : '#f0dcb8'; ctx.fillRect(X + f * c, y0 + r * c, c, c); }
    const pion = (p, f, r, blanc, a = 1) => { ctx.globalAlpha = a; ctx.font = `${c * 0.86}px "Segoe UI Symbol", "Apple Symbols", "Noto Sans Symbols2", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; const cx = X + (f + 0.5) * c, cy = y0 + (r + 0.54) * c; ctx.lineWidth = 5; ctx.strokeStyle = blanc ? '#1d1b19' : '#f6efe2'; ctx.strokeText(nom[p], cx, cy); ctx.fillStyle = blanc ? '#ffffff' : '#1d1b19'; ctx.fillText(nom[p], cx, cy); ctx.globalAlpha = 1; };
    for (let f = 0; f < 8; f++) { if (f !== 1) pion(noir[f], f, 0, false); if (f !== 4) pion('p', f, 1, false); if (f !== 3) pion(noir[f], f, 7, true); if (f !== 4) pion('p', f, 6, true); }
    pion('c', 2, 2, false); pion('p', 4, 4, true); pion('d', 5, 3, true, 1 - doux((k - 0.55) / 0.45)); pion('p', 4 + k, 2 + k, false);
    const P = X + 8 * c + 34, L = W - P - 28; o.boite(P, Y + 26, L, 150, 16, '#3a3936'); o.mot('Nox', P + 28, Y + 72, 40, '#fff', 800); o.mot('Noirs', P + 28, Y + 124, 30, '#b8b4ad', 500); o.boite(P, H - 178, L, 150, 16, '#3a3936'); o.mot('Tobi', P + 28, H - 132, 40, '#f2b92e', 800); o.mot(k > 0.6 ? 'Dame perdue' : 'Blancs', P + 28, H - 80, 34, k > 0.6 ? '#ff8a78' : '#b8b4ad', 700, { m: L - 50 }); o.mot('Coup 3', P + L / 2, (Y + H) / 2 + 4, 52, '#ffffff', 800, { a: 'center' }); ctx.textAlign = 'left';
  },
  gerant(ctx, W, H, Y, o, rows, t) {
    o.fond('#f6f4ef', 0, Y, W, H - Y); o.fond('#24332c', 0, Y, W, 92); o.mot('Ma boutique', 40, Y + 48, 42, '#fff', 800); o.mot('Tasses · Affiches · Stickers', W - 40, Y + 48, 26, '#b9c9c0', 500, { a: 'right' });
    const h = (H - Y - 122) / Math.max(rows.length, 1); rows.forEach((r, i) => { const [a, b] = o.deux(r), y = Y + 108 + i * h, k = doux((t - 0.15 - i * 0.22) / 0.28), mal = /\b0 €|cube/i.test(b); ctx.globalAlpha = k; o.boite(36, y, W - 72, h - 14, 16, mal ? '#fdeceb' : '#fff', mal ? '#e9a29c' : '#e2ded3'); o.mot(a, 66, y + (h - 14) / 2, 40, '#17191f', 600, { m: 380 }); o.mot(b, W - 66, y + (h - 14) / 2, 52, mal ? '#b3261e' : '#17191f', 800, { a: 'right', m: 500 }); ctx.globalAlpha = 1; });
  },
  video(ctx, W, H, Y, o, [titre = 'Conférence', vu = '0:04:12', duree = '2:18:40'], t) { // une salle, un pupitre, une barre à peine entamée
    const V = H - Y - 96, X = 0; o.fond('#0e0f13', 0, Y, W, H - Y); const g = ctx.createLinearGradient(0, Y, 0, Y + V); g.addColorStop(0, '#1f2b45'); g.addColorStop(1, '#0f1626'); ctx.fillStyle = g; ctx.fillRect(X, Y, W, V);
    o.boite(90, Y + 34, 560, 292, 8, '#e9edf5'); o.mot('Partie 1 sur 14', 370, Y + 104, 52, '#24304a', 800, { a: 'center' }); o.barres(150, Y + 160, 440, 5, '#b9c2d6', 30);
    o.rond(786, Y + 176, 42, '#c98f68'); o.boite(728, Y + 222, 116, 170, 34, '#3a4560'); o.boite(706, Y + 306, 160, 160, 10, '#6d4a33'); ctx.fillStyle = '#080b13'; for (let i = 0; i < 9; i++) { ctx.beginPath(); ctx.arc(60 + i * 116, Y + V + 6, 48, Math.PI, 0); ctx.fill(); }
    const by = H - 78; o.fond('#5b606d', 30, by, W - 60, 10); o.fond('#ff3b30', 30, by, 30 + 6 * Math.min(1, t), 10); o.rond(60 + 6 * Math.min(1, t), by + 5, 12, '#ff3b30'); o.mot('❚❚', 34, H - 36, 28, '#fff', 700); o.mot(`${vu} / ${duree}`, 100, H - 35, 40, '#fff', 800); o.mot(titre, W - 34, H - 35, 28, '#c5cad6', 500, { a: 'right', m: 470 });
  },
};
