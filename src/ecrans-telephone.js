// Écrans du téléphone de Tobi, dessinés pour être lus en gros plan.
//   TELEPHONE ecran appel | Inès | 02:14 | ecouteur        en appel, son dans l'écouteur ; « hautparleur » : Bluetooth déconnecté ; « termine » : raccroché
//   TELEPHONE ecran banque | 37,20 € | Café ; -4,00 € | …  le compte et ses petites lignes
//   TELEPHONE ecran sms | IMPOTS | texte | lien            un SMS avec son lien ; « capture » à la fin : l'éclair de la capture
//   TELEPHONE ecran dictee | texte                         la dictée : l'onde de la voix, les mots qui s'écrivent
//   TELEPHONE ecran photo                                  l'appareil photo au-dessus de la feuille ; « photo | prise » : la photo est prise
//   TELEPHONE ecran groupe | Resto samedi | 187 | …        un groupe et ses messages non lus
//   TELEPHONE ecran rappel | Anniversaire de Léo | dans 20 minutes | 18:40
//   TELEPHONE ecran capture | Inès                         la conversation, où part une capture de cette même conversation
//   TELEPHONE ecran verrou | 22:45 | Mardi                 l'écran verrouillé : l'heure et le jour
//   TELEPHONE ecran aime | Resto samedi | texte | 4        le message envoyé au groupe, et les cœurs qui tombent un par un
//   TELEPHONE ecran pub | Grille-pain | 29,90 €            une publicité dans un fil de vidéos
import { dessineFacture } from './feuille.js';
const F = '"Inter", "Segoe UI", sans-serif', doux = (u) => 1 - (1 - Math.max(0, Math.min(1, u))) ** 3;

export function dessineEcranTel(x, W, H, genre, L, t) {
  const mot = (s, X, Y, k, c = '#17191f', g = 600, a = 'left', max = 0) => { let z = k; x.textAlign = a; x.textBaseline = 'middle'; do { x.font = `${g} ${z}px ${F}`; z -= 2; } while (max && z > k * 0.55 && x.measureText(s).width > max); x.fillStyle = c; x.fillText(s, X, Y); };
  const boite = (X, Y, l, h, r, c, b, e = 3) => { x.beginPath(); x.roundRect(X, Y, l, h, r); if (c) { x.fillStyle = c; x.fill(); } if (b) { x.strokeStyle = b; x.lineWidth = e; x.stroke(); } };
  const rond = (X, Y, r, c) => { x.fillStyle = c; x.beginPath(); x.arc(X, Y, r, 0, 7); x.fill(); };
  const plie = (s, k, g, max) => { x.font = `${g} ${k}px ${F}`; const out = []; let l = ''; for (const m of s.split(' ')) { if (l && x.measureText(`${l} ${m}`).width > max) { out.push(l); l = m; } else l = l ? `${l} ${m}` : m; } out.push(l); return out; };
  const degrade = (a, b) => { const d = x.createLinearGradient(0, 0, W * 0.4, H); d.addColorStop(0, a); d.addColorStop(1, b); x.fillStyle = d; x.fillRect(0, 0, W, H); };
  const eclair = (d = 0) => { const k = 1 - doux((t - d) / 0.35); if (t >= d && k > 0.01) { x.fillStyle = `rgba(255,255,255,${k})`; x.fillRect(0, 0, W, H); } };
  x.globalAlpha = 1;
  if (genre === 'appel') {
    const [nom = '', duree = '00:00', etat = 'ecouteur'] = L, hp = etat === 'hautparleur', fin = etat === 'termine'; degrade(fin ? '#3a2226' : '#2c4a63', fin ? '#140c0e' : '#121c28');
    mot(nom, W / 2, 236, 104, '#fff', 800, 'center', W - 60); mot(fin ? 'Appel terminé' : duree, W / 2, 330, 50, fin ? '#ff9a90' : '#c9d6e4', 600, 'center');
    if (fin) { rond(W / 2, 640, 96, '#e5383b'); x.save(); x.translate(W / 2, 640); x.rotate(2.35); boite(-48, -11, 96, 30, 14, '#fff'); x.fillStyle = '#fff'; x.fillRect(-48, -4, 28, 40); x.fillRect(20, -4, 28, 40); x.restore(); return; }
    if (hp) { const k = doux(t / 0.3), y = 40 - 150 * (1 - k); boite(20, y, W - 40, 116, 32, '#fff'); rond(84, y + 58, 38, '#2f6fed'); mot('ᛒ', 84, y + 60, 50, '#fff', 800, 'center'); x.strokeStyle = '#fff'; mot('Bluetooth', 142, y + 38, 42, '#17191f', 800); mot('déconnecté', 142, y + 82, 40, '#c0302a', 700); }
    const bat = hp ? 1 + 0.05 * Math.sin(t * 8) : 1; boite(40, 470, W - 80, 230, 44, hp ? '#ffffff' : 'rgba(255,255,255,.12)');
    x.save(); x.translate(136, 585); x.scale(bat, bat); const c = hp ? '#17191f' : '#c9d6e4'; x.fillStyle = c; x.beginPath(); x.moveTo(-44, -20); x.lineTo(-18, -20); x.lineTo(14, -48); x.lineTo(14, 48); x.lineTo(-18, 20); x.lineTo(-44, 20); x.closePath(); x.fill(); x.strokeStyle = c; x.lineWidth = 9; x.lineCap = 'round'; for (const r of hp ? [24, 44] : [24]) { x.beginPath(); x.arc(18, 0, r, -0.8, 0.8); x.stroke(); } x.restore();
    if (hp) { mot('Haut-', 224, 556, 58, '#17191f', 800); mot('parleur', 224, 618, 58, '#17191f', 800); } else { mot('Son dans', 224, 560, 46, '#e5edf5', 700); mot("l'écouteur", 224, 616, 46, '#e5edf5', 700); }
    rond(W / 2, 866, 76, '#e5383b'); x.save(); x.translate(W / 2, 866); x.rotate(2.35); boite(-38, -9, 76, 24, 11, '#fff'); x.fillStyle = '#fff'; x.fillRect(-38, -4, 22, 32); x.fillRect(16, -4, 22, 32); x.restore(); return;
  }
  if (genre === 'banque') {
    const [solde = '', ...ops] = L; x.fillStyle = '#f3f5f9'; x.fillRect(0, 0, W, H); x.fillStyle = '#12355b'; x.fillRect(0, 0, W, 330); mot('Compte courant', 40, 90, 40, '#bcd0e6', 600); mot(solde, 40, 200, 118, '#fff', 800, 'left', W - 70); mot('ce mois-ci', 40, 286, 34, '#bcd0e6', 500);
    ops.forEach((r, i) => { const [a, b = ''] = r.split(';').map((q) => q.trim()), y = 356 + i * 132, k = doux((t - i * 0.12) / 0.25); x.globalAlpha = k; boite(20, y, W - 40, 118, 24, '#fff'); mot(a, 48, y + 60, 46, '#17191f', 700, 'left', 250); mot(b, W - 44, y + 60, 50, '#c0302a', 800, 'right', 200); x.globalAlpha = 1; }); return;
  }
  if (genre === 'sms') {
    const cap = L[L.length - 1] === 'capture', [qui = '', texte = '', lien = ''] = L; x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.fillStyle = '#f2f3f6'; x.fillRect(0, 0, W, 176); rond(W / 2, 66, 42, '#24407e'); mot('€', W / 2, 68, 50, '#fff', 800, 'center'); mot(qui, W / 2, 142, 40, '#17191f', 700, 'center');
    const k = 50, l = plie(texte, k, 600, W - 110), h = l.length * k * 1.24 + 190; boite(20, 214, W - 40, h, 36, '#e9eaee'); l.forEach((q, i) => mot(q, 50, 262 + i * k * 1.24, k, '#17191f', 600)); const y = 262 + l.length * k * 1.24 + 34, p = plie(lien.replace(/([-.])/g, '$1 '), 42, 700, W - 110).map((q) => q.replace(/([-.]) /g, '$1'));
    p.forEach((q, i) => { mot(q, 50, y + i * 50, 42, '#1d5fd6', 700); x.fillStyle = '#1d5fd6'; x.font = `700 42px ${F}`; x.fillRect(50, y + 24 + i * 50, x.measureText(q).width, 4); }); mot("Aujourd'hui 14:12", W / 2, 214 + h + 44, 30, '#9a9ea9', 500, 'center'); if (cap) eclair(0.05); return;
  }
  if (genre === 'dictee') {
    const [texte = ''] = L; x.fillStyle = '#fffdf6'; x.fillRect(0, 0, W, H); x.fillStyle = '#f4c33c'; x.fillRect(0, 0, W, 120); mot('Notes', 40, 62, 54, '#3a2c06', 800);
    const mots = texte.split(' '), vu = mots.slice(0, Math.ceil(mots.length * Math.min(1, t / 3.2))).join(' '), l = plie(vu, 54, 600, W - 80); l.slice(-8).forEach((q, i) => mot(q, 40, 186 + i * 68, 54, '#17191f', 600));
    x.fillStyle = '#1c1e25'; x.fillRect(0, H - 300, W, 300); for (let i = 0; i < 23; i++) { const a = 14 + 104 * Math.abs(Math.sin(i * 1.7 + t * 6) * Math.sin(i * 0.6 + t * 2.1)); boite(32 + i * 19.8, H - 212 - a / 2, 11, a, 5, '#8fd6ff'); } rond(W / 2, H - 76, 50, '#e5383b'); boite(W / 2 - 13, H - 108, 26, 42, 13, '#fff'); x.strokeStyle = '#fff'; x.lineWidth = 6; x.beginPath(); x.arc(W / 2, H - 82, 23, 0, Math.PI); x.moveTo(W / 2, H - 59); x.lineTo(W / 2, H - 48); x.stroke(); return;
  }
  if (genre === 'photo') {
    const prise = L[0] === 'prise'; x.fillStyle = '#6b4a31'; x.fillRect(0, 0, W, H); x.save(); x.translate(W / 2, 442); x.rotate(prise ? 0 : 0.035 * Math.sin(t * 1.6)); const s = prise ? 1 : 1 + 0.02 * Math.sin(t * 1.1); x.scale(s, s); dessineFacture(x, -206, -292, 412, 584); x.restore();
    x.strokeStyle = prise ? '#3ddc6f' : '#ffd24a'; x.lineWidth = 9; for (const [X, Y, a, b] of [[34, 130, 1, 1], [W - 34, 130, -1, 1], [34, 754, 1, -1], [W - 34, 754, -1, -1]]) { x.beginPath(); x.moveTo(X + a * 70, Y); x.lineTo(X, Y); x.lineTo(X, Y + b * 70); x.stroke(); }
    x.fillStyle = 'rgba(8,9,12,.9)'; x.fillRect(0, 0, W, 92); x.fillRect(0, H - 236, W, 236); mot(prise ? 'Photo prise' : 'Photo', W / 2, H - 196, 38, prise ? '#7dffb0' : '#ffd24a', 700, 'center'); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(W / 2, H - 96, 62, 0, 7); x.stroke(); rond(W / 2, H - 96, prise && t < 0.2 ? 38 : 47, '#fff'); if (prise) eclair(0.04); return;
  }
  if (genre === 'groupe') {
    const [nom = '', nb = '', ...ms] = L; x.fillStyle = '#efe7dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1d7a68'; x.fillRect(0, 0, W, 176); mot(nom, 36, 64, 52, '#fff', 800, 'left', W - 60); mot('Léo, Sam, Inès, Malik, Tobi', 36, 126, 32, '#c6e6dd', 500, 'left', W - 60);
    boite(W / 2 - 220, 200, 440, 84, 42, '#ffffff'); mot(`${nb} non lus`, W / 2, 243, 48, '#1d7a68', 800, 'center'); ms.forEach((m, i) => { const [a, b = ''] = m.split(':').map((q) => q.trim()), y = 312 + i * 152, k = doux((t - i * 0.14) / 0.25); x.globalAlpha = k; boite(20, y, W - 90, 134, 26, '#fff'); mot(a, 48, y + 38, 34, ['#c2552d', '#7a4fc0', '#1f7fb0', '#b0851f'][i % 4], 800); mot(b, 48, y + 92, 46, '#17191f', 600, 'left', W - 150); x.globalAlpha = 1; }); return;
  }
  if (genre === 'rappel') {
    const [quoi = '', quand = '', heure = '18:40'] = L, k = doux(t / 0.3); degrade('#2b3a67', '#7a4a78'); mot(heure, W / 2, 220, 150, '#fff', 700, 'center'); const y = 400 - 40 * (1 - k); x.globalAlpha = k; boite(22, y, W - 44, 330, 38, 'rgba(255,255,255,.96)'); boite(50, y + 34, 96, 96, 22, '#fff', '#d9dce3', 4); x.fillStyle = '#e5383b'; x.fillRect(52, y + 36, 92, 30); mot('25', 98, y + 98, 48, '#17191f', 800, 'center'); mot('Rappel', 172, y + 82, 44, '#6b707b', 700);
    plie(quoi, 54, 800, W - 110).forEach((q, i) => mot(q, 50, y + 176 + i * 58, 54, '#17191f', 800)); mot(quand, 50, y + 290, 46, '#c0302a', 800); x.globalAlpha = 1; return;
  }
  if (genre === 'verrou') { const [heure = '', jour = ''] = L; degrade('#24305a', '#0e1226'); mot(jour, W / 2, 210, 86, '#ffffff', 800, 'center', W - 60); mot(heure, W / 2, 360, 168, '#fff', 700, 'center', W - 40); boite(W / 2 - 90, H - 44, 180, 12, 6, 'rgba(255,255,255,.7)'); return; }
  if (genre === 'capture' || genre === 'aime') { // deux conversations : la capture partie chez la mauvaise personne ; le message que tout le groupe aime
    const [nom = '', texte = '', nb = '4'] = L, k = doux(t / 0.35); x.fillStyle = '#efe7dc'; x.fillRect(0, 0, W, H); x.fillStyle = '#1d7a68'; x.fillRect(0, 0, W, 150); rond(80, 82, 40, '#d9a27e'); mot(nom, 144, 80, 56, '#fff', 800, 'left', W - 170);
    if (genre === 'capture') {
      boite(20, 186, 330, 92, 26, '#fff'); mot('On se voit samedi ?', 46, 232, 46, '#17191f', 700, 'left', 280);
      const w = 310, X = W - w - 20 + (1 - k) * 60, y = 312; x.globalAlpha = k; boite(X, y, w, 560, 26, '#d8f5c8'); boite(X + 16, y + 16, w - 32, 458, 14, '#efe7dc', '#9fb8a0', 4); x.fillStyle = '#1d7a68'; x.fillRect(X + 18, y + 18, w - 36, 62); mot(nom, X + 44, y + 50, 36, '#fff', 800);
      boite(X + 32, y + 104, 200, 58, 16, '#fff'); mot('On se voit samedi ?', X + 44, y + 133, 26, '#17191f', 700, 'left', 176); boite(X + 32, y + 178, 130, 52, 16, '#fff'); boite(X + 110, y + 252, 152, 52, 16, '#d8f5c8'); boite(X + 32, y + 326, 180, 52, 16, '#fff');
      mot("Capture d'écran", X + 24, y + 512, 34, '#17191f', 700); x.globalAlpha = 1; if (t > 0.5) mot('Vu', W - 30, y + 596, 42, '#1f7fb0', 800, 'right'); return;
    }
    const l = plie(texte, 56, 700, W - 110), h = l.length * 70 + 44; boite(50, 210, W - 70, h, 28, '#d8f5c8'); l.forEach((q, i) => mot(q, 80, 210 + 58 + i * 70, 56, '#17191f', 700));
    const n = Number(nb) || 4, y = 210 + h + 70; ['Léo', 'Sam', 'Malik', 'Inès'].slice(0, n).forEach((q, i) => { const u = doux((t - 0.15 - i * 0.22) / 0.25); if (u <= 0) return; x.globalAlpha = u; const Y = y + i * 118; boite(50, Y - 48, W - 70, 100, 50, '#ffffff'); mot(q, 90, Y + 2, 50, '#17191f', 700); x.save(); x.translate(W - 88, Y + 2); x.scale(0.6 + 0.4 * u, 0.6 + 0.4 * u); x.fillStyle = '#e5383b'; x.beginPath(); x.moveTo(0, 26); x.bezierCurveTo(-46, -4, -26, -36, 0, -14); x.bezierCurveTo(26, -36, 46, -4, 0, 26); x.fill(); x.restore(); x.globalAlpha = 1; }); return;
  }
  if (genre === 'pub') { // un grille-pain, un prix, un gros bouton
    const [quoi = '', prix = ''] = L; degrade('#ffcf6b', '#f0703a'); mot('Sponsorisé', 34, 62, 36, '#6b2a08', 700); const s = 1 + 0.02 * Math.sin(t * 5); x.save(); x.translate(W / 2, 400); x.scale(s, s); for (const d of [-70, 40]) { boite(d - 34, -186 - 14 * Math.abs(Math.sin(t * 3 + d)), 100, 150, 26, '#d89a55', '#8a5222', 8); } boite(-190, -80, 380, 230, 60, '#e9ecf1', '#8c929d', 6); boite(-130, -60, 260, 22, 11, '#3a3d45'); boite(196, -20, 28, 70, 10, '#3a3d45'); rond(120, 90, 24, '#e5383b'); boite(-150, 150, 60, 20, 8, '#3a3d45'); boite(90, 150, 60, 20, 8, '#3a3d45'); x.restore();
    mot(quoi, W / 2, 690, 84, '#3a1403', 900, 'center', W - 50); mot(prix, W / 2, 782, 78, '#ffffff', 900, 'center'); boite(56, 868, W - 112, 116, 58, '#17191f'); mot('Acheter', W / 2, 928, 56, '#fff', 800, 'center'); return;
  }
  throw new Error(`écran de téléphone inconnu : ${genre}`);
}
