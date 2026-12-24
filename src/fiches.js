// Fiches que Nox projette, écrites en très gros pour un téléphone. Une ligne = « texte ; style ».
//   NOX projette bilan | Vrais achats : 0 | = 214 € ; rouge          styles : rouge, vert, jaune, petit, titre
//   NOX projette fleche | Micro ; non | Wi-Fi commun + GPS ; oui | une précision ; petit
//   NOX projette jauge | Mémoire du chat | 98 | saturée               rouge à partir de 80, verte en dessous de 40
//   NOX projette cadenas | Clé API visible | Base de données ouverte  un cadenas qui s'ouvre
//   NOX projette vitrine                                              le site d'une IA, puis le même site corrigé
const POLICE = 'Inter, "Segoe UI", Arial, sans-serif';
const ENCRE = { rouge: '#ff8a78', vert: '#7dffb0', jaune: '#ffd24a', petit: '#a8e6f5', titre: '#a8e6f5' };
export const FICHES = /^(bilan|fleche|jauge|cadenas|vitrine)$/;
export const alerte = (mode, items) => mode === 'cadenas' || (mode === 'jauge' && Number(items[1]?.[0]) >= 80) || (mode === 'bilan' && items.some(([, s]) => s === 'rouge')); // la lumière de Nox vire au rouge

export function dessineFiche(x, w, h, { mode, items, t }) {
  const arrive = (d, l = 0.3) => 1 - (1 - Math.max(0, Math.min(1, (t - d) / l))) ** 3;
  const police = (k, g) => { x.font = `${g} ${k}px ${POLICE}`; };
  // Coupe le texte en une à trois lignes et garde la plus grande taille qui tient dans la case.
  const compose = (s, L, H, kMax, g) => {
    for (let k = kMax; k >= 40; k -= 4) {
      police(k, g); const out = []; let l = '';
      for (const m of s.split(' ')) { if (l && x.measureText(`${l} ${m}`).width > L) { out.push(l); l = m; } else l = l ? `${l} ${m}` : m; } out.push(l);
      if (out.length * k * 1.14 <= H && out.every((q) => x.measureText(q).width <= L)) return { k, out };
    }
    police(40, g); return { k: 40, out: [s] };
  };
  const ecrit = (s, cx, cy, L, H, kMax, g, c, a = 'center') => { const { k, out } = compose(s, L, H, kMax, g); police(k, g); x.fillStyle = c; x.textAlign = a; out.forEach((q, i) => x.fillText(q, cx, cy + (i - (out.length - 1) / 2) * k * 1.14 + k * 0.03)); x.textAlign = 'center'; return k; };
  const boite = (X, Y, L, H, fond, bord, e = 6, r = 26) => { x.beginPath(); x.roundRect(X, Y, L, H, r); if (fond) { x.fillStyle = fond; x.fill(); } if (bord) { x.strokeStyle = bord; x.lineWidth = e; x.stroke(); } };
  const croix = (X, Y, k, c = '#ff4a3d') => { x.strokeStyle = c; x.lineWidth = k * 0.44; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); x.lineCap = 'butt'; };
  const coche = (X, Y, k, c = '#3ddc6f') => { x.strokeStyle = c; x.lineWidth = k * 0.44; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X - k, Y + k * 0.05); x.lineTo(X - k * 0.25, Y + k * 0.8); x.lineTo(X + k * 1.1, Y - k * 0.8); x.stroke(); x.lineCap = 'butt'; };

  if (mode === 'bilan') { // chaque ligne a sa case ; la ligne rouge est la plus grosse
    const poids = items.map(([s, c]) => (c === 'petit' ? 0.62 : c === 'titre' ? 0.7 : c === 'rouge' || c === 'vert' ? 1.5 : 1)), tot = poids.reduce((a, b) => a + b, 0), H = h - 70; let y = 35;
    items.forEach(([s, c = ''], i) => {
      const hh = (H * poids[i]) / tot, a = arrive(i * 0.22), fort = c === 'rouge' || c === 'vert'; x.globalAlpha = a;
      if (c !== 'petit' && c !== 'titre') boite(46, y + 8, w - 92, hh - 16, c === 'rouge' ? '#5a0f0b' : c === 'vert' ? '#0d4a2a' : 'rgba(143,234,255,.09)', fort ? ENCRE[c] : 'rgba(143,234,255,.45)', fort ? 9 : 4);
      ecrit(s, w / 2, y + hh / 2, w - 150, hh - 34, fort ? 190 : c === 'petit' ? 58 : 118, fort ? 800 : 700, fort ? '#ffffff' : ENCRE[c] || '#ffffff'); y += hh;
    });
    x.globalAlpha = 1; return;
  }
  if (mode === 'fleche') { // d'où l'on part, puis ce qui compte ; la flèche descend entre les deux
    const bas = items.find(([, c]) => c === 'petit'), gros = items.filter((q) => q !== bas), n = gros.length, H = h - 70 - (bas ? 92 : 0), fl = 74, hh = (H - (n - 1) * fl) / n;
    gros.forEach(([s, c = ''], i) => {
      const y = 35 + i * (hh + fl), dernier = i === n - 1, a = arrive(i * 0.42), non = c === 'non' || c === 'rouge', oui = c === 'oui' || c === 'vert', signe = c === 'non' || c === 'oui' ? 120 : 0;
      x.globalAlpha = a; boite(46, y, w - 92, hh, non ? '#4b100c' : oui ? '#0d4a2a' : dernier ? '#4a3a08' : 'rgba(143,234,255,.1)', non ? '#ff8a78' : oui ? '#7dffb0' : dernier ? '#ffd24a' : 'rgba(143,234,255,.6)', dernier ? 9 : 6);
      ecrit(s, 46 + signe * 0.55 + (w - 92) / 2, y + hh / 2, w - 160 - signe * 1.1, hh - 30, 124, 800, '#ffffff'); if (c === 'non') croix(134, y + hh / 2, 34); if (c === 'oui') coche(130, y + hh / 2, 36);
      if (i) { const k = arrive(i * 0.42 - 0.14, 0.24), Y = y - fl + 8; x.globalAlpha = k; x.fillStyle = '#ffd24a'; x.beginPath(); x.moveTo(w / 2 - 20, Y); x.lineTo(w / 2 + 20, Y); x.lineTo(w / 2 + 20, Y + 26 * k); x.lineTo(w / 2 + 52, Y + 26 * k); x.lineTo(w / 2, Y + 58 * k); x.lineTo(w / 2 - 52, Y + 26 * k); x.lineTo(w / 2 - 20, Y + 26 * k); x.closePath(); x.fill(); }
    });
    if (bas) { x.globalAlpha = arrive(n * 0.42); ecrit(bas[0], w / 2, h - 78, w - 120, 84, 60, 600, ENCRE.petit); } x.globalAlpha = 1; return;
  }
  if (mode === 'jauge') { // la barre se remplit, le chiffre monte avec elle
    const [[nom = ''], [v = '0'], [etat = ''] = []] = items, n = Number(v), k = 1 - (1 - Math.min(1, t / 0.9)) ** 3, c = n >= 80 ? '#ff4a3d' : n < 40 ? '#3ddc6f' : '#ffb02e', bat = n >= 80 && t > 0.9 ? 0.75 + 0.25 * Math.sin(t * 9) : 1;
    ecrit(nom, w / 2, 118, w - 120, 130, 96, 700, '#dff8ff'); police(250, 800); x.fillStyle = '#ffffff'; x.fillText(`${Math.round(n * k)} %`, w / 2, 318);
    boite(70, 462, w - 140, 122, 'rgba(143,234,255,.12)', '#8feaff', 7, 40); x.save(); x.beginPath(); x.roundRect(82, 474, w - 164, 98, 30); x.clip(); x.globalAlpha = bat; x.fillStyle = c; x.fillRect(82, 474, (w - 164) * Math.max(0.02, (n / 100) * k), 98); x.restore(); x.globalAlpha = arrive(0.5);
    if (etat) ecrit(etat, w / 2, 668, w - 120, 110, 92, 800, n >= 80 ? '#ff8a78' : n < 40 ? '#7dffb0' : '#ffd24a'); x.globalAlpha = 1; return;
  }
  if (mode === 'cadenas') { // l'anse se soulève et bascule : ouvert
    const k = arrive(0.35, 0.35), X = w / 2, Y = 236, s = 0.03 * Math.sin(t * 20) * Math.max(0, 1 - t / 1.2); x.save(); x.translate(X, Y); x.rotate(s);
    x.save(); x.translate(78, 0); x.rotate(0.62 * k); x.translate(-78, -26 * k); x.strokeStyle = '#ffb3a8'; x.lineWidth = 34; x.lineCap = 'round'; x.beginPath(); x.moveTo(-78, 6); x.lineTo(-78, -62); x.arc(0, -62, 78, Math.PI, 0); x.lineTo(78, 20); x.stroke(); x.restore();
    x.fillStyle = '#ff4a3d'; x.beginPath(); x.roundRect(-132, 0, 264, 184, 30); x.fill(); x.fillStyle = '#4b100c'; x.beginPath(); x.arc(0, 76, 27, 0, 7); x.fill(); x.fillRect(-11, 80, 22, 58); x.restore(); x.lineCap = 'butt';
    items.forEach(([l], i) => { const y = 478 + i * 128; x.globalAlpha = arrive(0.5 + i * 0.25); boite(46, y, w - 92, 112, '#4b100c', '#ff8a78', 6); ecrit(l, w / 2, y + 56, w - 150, 92, 78, 800, '#ffffff'); }); x.globalAlpha = 1; return;
  }
  // vitrine : à gauche le site que tout le monde reconnaît, à droite le même, sobre
  const G = 34, L = (w - 3 * G) / 2, H = h - 190, Y = 40, mini = (X, ia, a) => {
    x.save(); x.globalAlpha = a; x.beginPath(); x.roundRect(X, Y, L, H, 22); x.clip();
    if (ia) { const g = x.createLinearGradient(X, Y, X + L, Y + H); g.addColorStop(0, '#6a2cf0'); g.addColorStop(1, '#d63bd0'); x.fillStyle = g; x.fillRect(X, Y, L, H); ecrit('Propulsez votre futur', X + L / 2, Y + 150, L - 50, 170, 64, 800, '#ffffff'); for (let i = 0; i < 3; i++) { const q = X + 26 + i * ((L - 52 + 16) / 3), l = (L - 52 - 32) / 3; boite(q, Y + 300, l, 210, 'rgba(255,255,255,.24)', 'rgba(255,255,255,.6)', 3, 18); x.fillStyle = '#ffffff'; x.beginPath(); x.arc(q + l / 2, Y + 360, 26, 0, 7); x.fill(); for (let j = 0; j < 3; j++) x.fillRect(q + 18, Y + 412 + j * 28, l - 36, 11); } } else {
      x.fillStyle = '#fbfaf6'; x.fillRect(X, Y, L, H); x.fillStyle = '#1b2430'; x.fillRect(X + 34, Y + 40, 120, 16); ecrit('Sites pour petits commerces', X + 34, Y + 176, L - 60, 190, 62, 800, '#1b2430', 'left'); x.fillStyle = '#8b919c'; for (let j = 0; j < 2; j++) x.fillRect(X + 34, Y + 300 + j * 34, (L - 68) * (j ? 0.6 : 0.9), 13); boite(X + 34, Y + 400, 330, 86, '#0e7a5f', null, 6, 14); ecrit('Devis en 24 h', X + 199, Y + 443, 310, 70, 44, 800, '#ffffff'); }
    x.restore();
  };
  mini(G, true, arrive(0)); mini(2 * G + L, false, arrive(0.45)); x.globalAlpha = arrive(0.2); croix(G + L / 2, h - 78, 34); x.globalAlpha = arrive(0.7); coche(2 * G + L * 1.5, h - 78, 38); x.globalAlpha = 1;
}
