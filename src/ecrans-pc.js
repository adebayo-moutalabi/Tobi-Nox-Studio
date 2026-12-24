// Deux écrans du PC qui vivent : le test « Je ne suis pas un robot » et Tobi-GPT, le clone de Tobi.
//   PC Captcha feux | erreur     PC Captcha escaliers     PC Captcha | valide      (TOBI souris clic et NOX souris clic cochent les cases)
//   PC Tobi-GPT    PC Tobi-GPT | allume                                          (CLONE dit : sa bouche suit la voix)
const F = 'Inter, "Segoe UI", Arial, sans-serif', borne = (v) => Math.max(0, Math.min(1, v)), doux = (v) => 1 - (1 - borne(v)) ** 3;
const N = 4; // quatre cases sur quatre, taillées dans une seule photo : c'est là que « le petit bout de poteau » dépasse

// ---- Les deux photos, dessinées dans un carré de N x N ------------------------
function feux(x) {
  let g = x.createLinearGradient(0, 0, 0, 4); g.addColorStop(0, '#9fc6e4'); g.addColorStop(0.62, '#dfeaf0'); x.fillStyle = g; x.fillRect(0, 0, 4, 4);
  for (const [a, b, l, c] of [[0, 1.5, 0.95, '#b9a792'], [0.95, 1.05, 0.8, '#a18a78'], [2.3, 1.25, 0.85, '#c2b19b'], [3.15, 0.7, 0.85, '#94867c']]) { // les immeubles, une fenêtre sur deux éclairée
    x.fillStyle = c; x.fillRect(a, b, l, 3 - b); for (let i = 0; i < 4; i++) for (let j = 0; j < 7; j++) { const yy = b + 0.14 + j * 0.27; if (yy > 2.7) break; x.fillStyle = (i + j) % 3 ? '#6f7f8c' : '#f3dfa4'; x.fillRect(a + 0.09 + i * (l - 0.1) / 4, yy, (l - 0.1) / 4 - 0.09, 0.16); }
  }
  x.fillStyle = '#5d6167'; x.beginPath(); x.moveTo(0, 3); x.lineTo(4, 2.9); x.lineTo(4, 4); x.lineTo(0, 4); x.fill(); x.fillStyle = '#a9a69f'; x.fillRect(0, 2.93, 4, 0.13);
  x.fillStyle = '#e9e7e1'; for (let i = 0; i < 5; i++) { x.beginPath(); x.moveTo(2.35 + i * 0.36, 3.3); x.lineTo(2.55 + i * 0.36, 3.3); x.lineTo(2.62 + i * 0.44, 3.9); x.lineTo(2.34 + i * 0.44, 3.9); x.fill(); }
  g = x.createLinearGradient(1.88, 0, 2.09, 0); g.addColorStop(0, '#3a3e44'); g.addColorStop(0.45, '#7a8088'); g.addColorStop(1, '#2d3035'); x.fillStyle = g; x.fillRect(1.88, 0.3, 0.21, 3.5); // le poteau : il mord de quelques pixels sur la colonne d'à côté
  x.fillStyle = '#2d3035'; x.fillRect(1.6, 0.62, 0.35, 0.09); x.fillRect(1.6, 1.78, 0.35, 0.09);
  x.fillStyle = '#1d2024'; x.beginPath(); x.roundRect(1.06, 0.24, 0.72, 1.98, 0.13); x.fill();
  for (const [i, c, h] of [[0, '#ff3b2f', '#ffb0a8'], [1, '#6b4d12', '#8d6a20'], [2, '#17502c', '#23703f']]) { const y = 0.6 + i * 0.63, r = x.createRadialGradient(1.36, y - 0.07, 0.02, 1.42, y, 0.25); r.addColorStop(0, h); r.addColorStop(0.55, c); r.addColorStop(1, c); x.fillStyle = r; x.beginPath(); x.arc(1.42, y, 0.235, 0, 7); x.fill(); }
}
function banc(x) { // un banc public, et rien d'autre : ses lattes font penser à des marches
  let g = x.createLinearGradient(0, 0, 0, 4); g.addColorStop(0, '#b9d7e6'); g.addColorStop(0.45, '#d9e6d6'); x.fillStyle = g; x.fillRect(0, 0, 4, 4);
  for (const [a, b, r, c] of [[0.35, 0.75, 0.75, '#5f8f4b'], [1.4, 0.45, 0.7, '#74a35a'], [2.6, 0.6, 0.85, '#568545'], [3.7, 0.8, 0.7, '#6c9c54']]) { x.fillStyle = c; x.beginPath(); x.arc(a, b, r, 0, 7); x.fill(); }
  x.fillStyle = '#7fae5c'; x.fillRect(0, 1.45, 4, 1.4); x.fillStyle = '#cdbd9c'; x.beginPath(); x.moveTo(0, 2.75); x.lineTo(4, 2.6); x.lineTo(4, 4); x.lineTo(0, 4); x.fill();
  x.fillStyle = 'rgba(60,45,25,.28)'; x.beginPath(); x.ellipse(2, 3.52, 1.75, 0.17, 0, 0, 7); x.fill();
  x.fillStyle = '#24272b'; for (const a of [0.5, 3.32]) { x.fillRect(a, 1.05, 0.14, 1.5); x.fillRect(a - 0.12, 2.42, 0.14, 1.1); x.fillRect(a + 0.2, 2.42, 0.14, 1.05); x.beginPath(); x.roundRect(a - 0.2, 2.02, 0.62, 0.12, 0.05); x.fill(); }
  const latte = (y, h, l, c) => { const b = x.createLinearGradient(0, y, 0, y + h); b.addColorStop(0, c); b.addColorStop(1, '#7a4a24'); x.fillStyle = b; x.beginPath(); x.roundRect(2 - l, y, 2 * l, h, 0.05); x.fill(); };
  latte(1.12, 0.24, 1.62, '#c88a52'); latte(1.45, 0.24, 1.62, '#c08048'); latte(1.78, 0.24, 1.62, '#b87842'); latte(2.34, 0.13, 1.7, '#d69a60'); latte(2.52, 0.13, 1.76, '#cb8d53'); latte(2.7, 0.15, 1.82, '#bd7e46');
}
const PHOTOS = {}; // une photo n'est dessinée qu'une fois
function photo(nom, cote) {
  const cle = `${nom}${cote}`; if (PHOTOS[cle]) return PHOTOS[cle];
  const c = document.createElement('canvas'); c.width = c.height = cote; const x = c.getContext('2d'); x.scale(cote / N, cote / N); (nom === 'feux' ? feux : banc)(x); return (PHOTOS[cle] = c);
}
// Ordre des clics ; « doute » : les cases entre lesquelles le curseur hésite avant le premier clic.
const TESTS = {
  feux: { titre: ['Cliquez sur', 'tous les'], mot: 'feux rouges', doute: [[1.55, 2.6], [2.13, 2.62], [2.1, 1.5]], suite: [[1, 0], [1, 1], [2, 2], [1, 2], [2, 3]] },
  escaliers: { titre: ['Sélectionnez', 'les'], mot: 'escaliers', doute: [[1.5, 1.5], [2.4, 2.6], [1.2, 2.5]], suite: [[1, 1], [2, 2], [0, 2], [3, 1]] },
};

export function createCaptcha() {
  const S = { nom: '', n: 0, x: 2, y: 3, t: 0 };
  return {
    pose(nom) { if (nom && nom !== S.nom) Object.assign(S, { nom, n: 0, x: 2.4, y: 3.2, t: 0 }); },
    clic() { S.n = Math.min(S.n + 1, TESTS[S.nom]?.suite.length || 0); S.c = 1; },
    recommence() { S.n = 0; },
    dessine(x, W, H, rows, t, dt) {
      const etat = rows[0] || '', T = TESTS[S.nom] || TESTS.feux; S.t += dt; S.c = Math.max(0, (S.c || 0) - dt * 5);
      x.textAlign = 'center'; x.textBaseline = 'middle';
      if (/^erreur/i.test(etat) || /^valid/i.test(etat)) {
        const ok = /^valid/i.test(etat), k = doux(t / 0.22), R = 168 * (0.7 + 0.3 * k) * (1 + 0.05 * Math.sin(Math.min(t, 0.6) * 16) * (1 - borne(t / 0.6)));
        x.fillStyle = ok ? '#12a150' : '#d3201b'; x.fillRect(0, 0, W, H); const cx = W / 2 + (ok ? 0 : 22 * Math.sin(t * 46) * (1 - borne(t / 0.45))), cy = H * 0.4;
        x.fillStyle = '#ffffff'; x.beginPath(); x.arc(cx, cy, R, 0, 7); x.fill(); x.strokeStyle = ok ? '#12a150' : '#d3201b'; x.lineWidth = 42; x.lineCap = x.lineJoin = 'round'; x.beginPath();
        const u = borne((t - 0.05) / 0.22); // le signe se trace d'un trait
        if (ok) { x.moveTo(cx - 82, cy + 6); const a = Math.min(1, u * 2.4), b = borne(u * 1.7 - 0.7); x.lineTo(cx - 82 + 60 * a, cy + 6 + 62 * a); if (b > 0) x.lineTo(cx - 22 + 112 * b, cy + 68 - 138 * b); } else { x.moveTo(cx - 66, cy - 66); x.lineTo(cx - 66 + 132 * Math.min(1, u * 2), cy - 66 + 132 * Math.min(1, u * 2)); if (u > 0.5) { const b = u * 2 - 1; x.moveTo(cx + 66, cy - 66); x.lineTo(cx + 66 - 132 * b, cy - 66 + 132 * b); } }
        x.stroke(); x.lineCap = 'butt'; x.fillStyle = '#ffffff'; x.font = `800 ${ok ? 132 : 112}px ${F}`; x.fillText(ok ? 'Vérifié' : 'Réessayez', W / 2, H * 0.83, W - 80); x.textAlign = 'left'; return;
      }
      const G = H - 36, gx = W - G - 18, gy = 18, c = G / N, im = photo(S.nom || 'feux', 640);
      x.fillStyle = '#f3f4f6'; x.fillRect(0, 0, W, H); x.fillStyle = '#1a5fd0'; x.fillRect(0, 0, gx - 18, H);
      x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = `600 50px ${F}`; T.titre.forEach((l, i) => x.fillText(l, 30, 84 + i * 60, gx - 70)); x.font = `800 66px ${F}`; x.fillText(T.mot, 30, 96 + T.titre.length * 62, gx - 66);
      x.strokeStyle = 'rgba(255,255,255,.55)'; x.lineWidth = 5; x.beginPath(); x.roundRect(30, H - 130, 84, 84, 14); x.stroke(); x.font = `600 34px ${F}`; x.fillText('Je ne suis', 134, H - 106, gx - 170); x.fillText('pas un robot', 134, H - 66, gx - 170);
      const pris = T.suite.slice(0, S.n);
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const on = pris.some(([a, b]) => a === i && b === j), dernier = on && pris.at(-1)[0] === i && pris.at(-1)[1] === j, r = on ? c * (0.11 + 0.05 * (dernier ? S.c : 0)) : 2;
        x.fillStyle = '#ffffff'; x.fillRect(gx + i * c, gy + j * c, c, c); x.drawImage(im, i * 160, j * 160, 160, 160, gx + i * c + r, gy + j * c + r, c - 2 * r, c - 2 * r);
        if (on) { x.fillStyle = '#1a73e8'; x.beginPath(); x.arc(gx + i * c + 28, gy + j * c + 28, 25, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 7; x.lineCap = 'round'; x.beginPath(); x.moveTo(gx + i * c + 17, gy + j * c + 29); x.lineTo(gx + i * c + 25, gy + j * c + 37); x.lineTo(gx + i * c + 40, gy + j * c + 20); x.stroke(); x.lineCap = 'butt'; }
      }
      // Le curseur hésite d'une case à l'autre, ou file vers la case cliquée.
      const d = T.doute[Math.floor(S.t / 0.62) % T.doute.length], v = S.n && S.c > 0 ? [T.suite[S.n - 1][0] + 0.5, T.suite[S.n - 1][1] + 0.55] : d, k = 1 - Math.exp(-dt * (S.c > 0 ? 40 : 7)); S.x += (v[0] - S.x) * k; S.y += (v[1] - S.y) * k;
      const hi = Math.floor(S.x), hj = Math.floor(S.y); if (!pris.some(([a, b]) => a === hi && b === hj)) { x.strokeStyle = '#ffb400'; x.lineWidth = 9; x.strokeRect(gx + hi * c + 5, gy + hj * c + 5, c - 10, c - 10); }
      const px = gx + S.x * c, py = gy + S.y * c, z = 3.1 - 0.5 * S.c; x.save(); x.translate(px, py); x.scale(z, z); x.beginPath(); for (const [i, [a, b]] of [[0, 0], [0, 24], [5.6, 18.6], [9.3, 27], [13.4, 25.2], [9.8, 17], [17.4, 17]].entries()) x[i ? 'lineTo' : 'moveTo'](a, b);
      x.closePath(); x.fillStyle = '#111318'; x.fill(); x.lineWidth = 1.9; x.strokeStyle = '#ffffff'; x.stroke(); x.restore();
    },
  };
}

// ---- Tobi-GPT -----------------------------------------------------------------
// Le petit visage de Tobi, à plat : mèches courtes, lunettes rondes, barbe, sweat orange. bouche : 0 fermée, 1 grande ouverte.
function visage(x, cx, cy, r, { bouche = 0, rond = 0.5, oeil = 1, bas = 0, sourcil = 0 }) {
  x.save(); x.translate(cx, cy); x.scale(r / 100, r / 100); x.lineCap = x.lineJoin = 'round';
  x.fillStyle = '#e8961f'; x.beginPath(); x.moveTo(-104, 122); x.quadraticCurveTo(-96, 62, -40, 56); x.lineTo(40, 56); x.quadraticCurveTo(96, 62, 104, 122); x.closePath(); x.fill(); // sweat
  x.fillStyle = '#6d4c3a'; x.beginPath(); x.roundRect(-20, 34, 40, 44, 16); x.fill(); x.strokeStyle = '#c17c1d'; x.lineWidth = 9; x.beginPath(); x.arc(0, 50, 34, 0.25, Math.PI - 0.25); x.stroke();
  x.fillStyle = '#8f6750'; for (const s of [-1, 1]) { x.beginPath(); x.ellipse(s * 57, 0, 11, 15, 0, 0, 7); x.fill(); }
  x.fillStyle = '#a4775c'; x.beginPath(); x.moveTo(-55, -20); x.bezierCurveTo(-58, 34, -34, 62, 0, 62); x.bezierCurveTo(34, 62, 58, 34, 55, -20); x.bezierCurveTo(48, -66, -48, -66, -55, -20); x.fill();
  x.fillStyle = '#3a2a22'; x.beginPath(); x.moveTo(-56, 6); x.bezierCurveTo(-56, 44, -34, 68, 0, 68); x.bezierCurveTo(34, 68, 56, 44, 56, 6); x.bezierCurveTo(50, 26, 36, 22, 24, 20); x.quadraticCurveTo(0, 12, -24, 20); x.bezierCurveTo(-36, 22, -50, 26, -56, 6); x.fill(); // barbe
  x.fillStyle = '#4a342a'; for (const [a, b, c] of [[-58, -26, -0.5], [-50, -50, -0.75], [-32, -68, -0.45], [-11, -76, -0.12], [11, -76, 0.12], [32, -68, 0.45], [50, -50, 0.75], [58, -26, 0.5]]) { x.save(); x.translate(a, b); x.rotate(c); x.beginPath(); x.roundRect(-12, -17, 24, 38, 11); x.fill(); x.strokeStyle = '#2f201a'; x.lineWidth = 3; x.beginPath(); x.moveTo(-9, -4); x.lineTo(9, -6); x.moveTo(-9, 7); x.lineTo(9, 5); x.stroke(); x.restore(); }
  x.fillStyle = '#4a342a'; x.beginPath(); x.moveTo(-54, -24); x.bezierCurveTo(-46, -74, 46, -74, 54, -24); x.bezierCurveTo(30, -44, -30, -44, -54, -24); x.fill();
  for (const s of [-1, 1]) { // yeux et lunettes
    x.fillStyle = '#f6f1ea'; x.beginPath(); x.ellipse(s * 23, -8, 13, Math.max(1.4, 13 * oeil), 0, 0, 7); x.fill(); if (oeil > 0.2) { x.fillStyle = '#191210'; x.beginPath(); x.arc(s * 23, -8 + bas * 3, Math.min(8.2, 13 * oeil), 0, 7); x.fill(); x.fillStyle = '#fff'; x.beginPath(); x.arc(s * 23 + 3, -11.5, 2.5, 0, 7); x.fill(); }
    x.strokeStyle = '#2b221d'; x.lineWidth = 4.6; x.beginPath(); x.arc(s * 23, -8, 18.5, 0, 7); x.stroke(); x.strokeStyle = '#33241d'; x.lineWidth = 6.5; x.beginPath(); x.moveTo(s * 11, -33 - sourcil * 5 * (s > 0 ? 1 : 0.3)); x.quadraticCurveTo(s * 24, -39 - sourcil * 8 * (s > 0 ? 1 : 0.3), s * 37, -31 - sourcil * 4); x.stroke();
  }
  x.strokeStyle = '#2b221d'; x.lineWidth = 4.6; x.beginPath(); x.moveTo(-5, -10); x.quadraticCurveTo(0, -14, 5, -10); x.stroke();
  x.strokeStyle = '#7d5642'; x.lineWidth = 5; x.beginPath(); x.moveTo(-7, 13); x.quadraticCurveTo(0, 18, 7, 13); x.stroke();
  const b = 3 + 17 * bouche, l = 21 - 7 * rond * bouche; x.fillStyle = '#3c1613'; x.strokeStyle = '#8f5647'; x.lineWidth = 4.5; x.beginPath(); // bouche
  if (bouche < 0.06) { x.moveTo(-18, 34); x.quadraticCurveTo(2, 43, 20, 31); x.stroke(); } else { x.ellipse(0, 36 + b * 0.25, l, b, 0, 0, 7); x.fill(); x.stroke(); x.save(); x.clip(); x.fillStyle = '#efe7dc'; x.fillRect(-l, 36 + b * 0.25 - b, 2 * l, Math.min(6, b * 0.5)); x.fillStyle = '#c4584e'; x.beginPath(); x.ellipse(0, 36 + b * 1.15, l * 0.7, b * 0.55, 0, 0, 7); x.fill(); x.restore(); }
  x.restore();
}

// PC Photos | Paysages flous ; 4 | Animaux ; 1 : l'application Photos et ses albums. Les selfies de Tobi y sont rangés avec beaucoup de logique.
export function createPhotos() {
  const selfie = (x, X, Y, L, H2, i, flou) => { // un selfie raté : trop près, penché, bougé
    x.save(); x.beginPath(); x.roundRect(X, Y, L, H2, 14); x.clip(); const g = x.createLinearGradient(X, Y, X + L, Y + H2), F2 = [['#7fa8c9', '#d9c7a2'], ['#6f8a5a', '#c9d3a0'], ['#b98a6a', '#46507a'], ['#8f7fae', '#e2b58c'], ['#5f8a57', '#a9c98a']][i % 5]; g.addColorStop(0, F2[0]); g.addColorStop(1, F2[1]); x.fillStyle = g; x.fillRect(X, Y, L, H2);
    if (flou) x.filter = `blur(${flou}px)`; const r = L * [0.3, 0.42, 0.34, 0.27, 0.34][i % 5], cx = X + L * [0.36, 0.62, 0.45, 0.6, 0.5][i % 5], cy = Y + H2 * [0.56, 0.62, 0.7, 0.5, 0.56][i % 5]; x.translate(cx, cy); x.rotate([-0.3, 0.22, 0.42, -0.12, -0.1][i % 5]);
    x.fillStyle = '#e8932a'; x.beginPath(); x.ellipse(0, r * 1.75, r * 1.5, r * 0.95, 0, 0, 7); x.fill(); visage(x, 0, 0, r, { bouche: i === 4 ? 0.55 : 0.1, rond: 0.6, oeil: [0.08, 0.6, 0.3, 0.7, 0.75][i % 5], bas: 0, sourcil: i === 4 ? 1 : 0 }); x.restore();
  };
  return {
    dessine(x, W, H, rows, t) {
      const BORD = 0.17; // tout tient au milieu : le film est vertical, les bords de l'écran sortent du cadre
      x.fillStyle = '#16181d'; x.fillRect(0, 0, W, H); x.textBaseline = 'middle'; x.textAlign = 'left'; x.fillStyle = '#ffffff'; x.font = `800 ${H * 0.085}px ${F}`; x.fillText('Photos', W * BORD, H * 0.085); x.fillStyle = '#9aa0ab'; x.font = `600 ${H * 0.05}px ${F}`; x.fillText('Albums', W * BORD + H * 0.36, H * 0.092);
      const n = rows.length, M2 = W * 0.03, l = (W * (1 - 2 * BORD) - M2 * (n - 1)) / n, y = H * 0.17, h = H * 0.6;
      rows.forEach((r, i) => { const [nom, nb = '1'] = r.split(';').map((q) => q.trim()), k = doux((t - 0.05 - i * 0.18) / 0.35), X = W * BORD + i * (l + M2); x.save(); x.globalAlpha = k; x.translate(0, 26 * (1 - k)); const q = Number(nb);
        if (q > 1) for (let j = 0; j < 4; j++) selfie(x, X + (j % 2) * (l / 2 + 4), y + Math.floor(j / 2) * (h / 2 + 4), l / 2 - 4, h / 2 - 4, j, W * 0.009); else selfie(x, X, y, l, h, 4, W * 0.0022);
        x.fillStyle = '#ffffff'; let c = H * 0.088; do { x.font = `800 ${c}px ${F}`; c -= 2; } while (x.measureText(nom).width > l && c > 20); x.fillText(nom, X, y + h + H * 0.075); x.fillStyle = '#9aa0ab'; x.font = `600 ${H * 0.055}px ${F}`; x.fillText(`${nb} photo${q > 1 ? 's' : ''}`, X, y + h + H * 0.155); x.restore(); });
    },
  };
}

export function createClone() {
  const S = { t: 0, voix: null, b: 0, allume: 0, cligne: 2.4 };
  return {
    parle(dur, env) { S.voix = { t: 0, dur, env }; },
    dessine(x, W, H, rows, t, dt) {
      S.t += dt; S.cligne -= dt; if (S.cligne < -0.13) S.cligne = 1.9 + 1.7 * Math.abs(Math.sin(S.t * 3.7));
      const on = /^allum/i.test(rows[0] || ''); S.allume += ((on ? 1 : 0) - S.allume) * (1 - Math.exp(-dt * 6));
      let niveau = 0; if (S.voix) { const v = S.voix; v.t += dt; if (v.t >= v.dur) S.voix = null; else niveau = v.env ? v.env.level[Math.min(v.env.level.length - 1, Math.floor(v.t * v.env.rate))] || 0 : 0.5 + 0.5 * Math.sin(v.t * 21) * Math.sin(v.t * 7.3); }
      S.b += (borne(niveau) - S.b) * (1 - Math.exp(-dt * 24));
      const cx = W / 2, cy = H * 0.415, A = S.allume, cote = 398 * (1 + 0.018 * Math.sin(S.t * 1.8) * A + 0.022 * S.b), g = x.createRadialGradient(cx, cy, 40, cx, cy, W * 0.62);
      g.addColorStop(0, `rgb(${40 + 66 * A}, ${36 + 32 * A}, ${36 - 4 * A})`); g.addColorStop(1, '#0e0f13'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 3; i++) { const p = (S.t * 0.55 + i / 3) % 1, k = S.voix ? 0.65 : 0.16; x.strokeStyle = `rgba(242,185,46,${(1 - p) * k * A})`; x.lineWidth = 7; const r = cote / 2 + 18 + p * 96; x.beginPath(); x.roundRect(cx - r, cy - r, 2 * r, 2 * r, r * 0.46); x.stroke(); }
      const f = x.createLinearGradient(0, cy - cote / 2, 0, cy + cote / 2); f.addColorStop(0, '#c9eef7'); f.addColorStop(1, '#62bcd8'); x.save(); x.beginPath(); x.roundRect(cx - cote / 2, cy - cote / 2, cote, cote, cote * 0.23); x.clip(); x.fillStyle = f; x.fillRect(cx - cote, cy - cote, 2 * cote, 2 * cote);
      const veille = 1 - A, o = S.cligne < 0 ? 0.05 : 0.7 - 0.42 * veille; visage(x, cx + 4 * Math.sin(S.t * 1.3) * A, cy + cote * 0.075 + 5 * Math.sin(S.t * 2.1) * A - 5 * S.b, cote * 0.41, { bouche: S.b, rond: 0.5 + 0.5 * Math.sin(S.t * 9), oeil: o, bas: veille, sourcil: S.voix ? 0.6 + 0.4 * Math.sin(S.t * 2.6) : 0 });
      if (veille > 0.02) { x.fillStyle = `rgba(14,15,19,${0.42 * veille})`; x.fillRect(cx - cote, cy - cote, 2 * cote, 2 * cote); } x.restore();
      x.strokeStyle = `rgba(255,255,255,${0.25 + 0.5 * A})`; x.lineWidth = 6; x.beginPath(); x.roundRect(cx - cote / 2, cy - cote / 2, cote, cote, cote * 0.23); x.stroke();
      x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillStyle = '#ffffff'; x.font = `800 112px ${F}`; x.fillText('Tobi-GPT', cx, H * 0.885, W - 80); x.textAlign = 'left';
    },
  };
}
