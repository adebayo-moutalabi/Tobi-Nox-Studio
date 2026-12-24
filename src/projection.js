// Projection de Nox : un faisceau part de son antenne et une image flotte au-dessus de lui, dans la chambre.
// Rien ne s'affiche en plein écran : on voit Nox, sa lumière et le texte dans le même plan, et il le lit à voix haute.
import * as THREE from 'three';
import { FICHES, alerte, dessineFiche } from './fiches.js';
const W = 0.56, H = 0.42;
export function createProjection(scene) {
  const g = new THREE.Group(); g.name = 'projection'; g.visible = false; scene.add(g);
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 768; const x = cv.getContext('2d');
  const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const light = (o) => { o.userData.lumiere = true; o.renderOrder = 5; g.add(o); return o; };
  const panel = light(new THREE.Mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial({ map: tex, transparent: true, depthWrite: false, toneMapped: false }) /* une seule face : vue de dos, l'image se lisait à l'envers */));
  const beamGeo = new THREE.BufferGeometry();
  beamGeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(9), 3));
  beamGeo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([0.55, 0.95, 1, 0.05, 0.16, 0.2, 0.05, 0.16, 0.2]), 3));
  const beam = light(new THREE.Mesh(beamGeo, new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false, side: THREE.DoubleSide })));
  beam.frustumCulled = false;
  const glow = new THREE.PointLight('#6fe3ff', 0, 1.6, 1.6); g.add(glow);
  const S = { on: false, t: 0, titre: '', gros: '', bas: '', num: null, who: null, vu: '', courbe: false, mur: false, mode: '', items: [], vise: 0, carte: -1, descend: -1 };
  const CYAN = [0.55, 0.95, 1, 0.05, 0.16, 0.2, 0.05, 0.16, 0.2], teinte = (c, l) => { beamGeo.attributes.color.array.set(c); beamGeo.attributes.color.needsUpdate = true; glow.color.set(l); };
  const fit = (txt, size, weight, max) => { let k = size; do { x.font = `${weight} ${k}px Inter, "Segoe UI", Arial, sans-serif`; k -= 4; } while (k > 34 && x.measureText(txt).width > max); };
  function draw(gros) {
    const w = cv.width, h = cv.height, bad = /^[-−]/.test(S.gros);
    x.clearRect(0, 0, w, h);
    x.fillStyle = S.mode ? '#051622' : 'rgba(5, 22, 34, 0.92)'; x.fillRect(0, 0, w, h);
    x.fillStyle = 'rgba(143, 234, 255, 0.05)'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 3); // lignes de balayage
    x.strokeStyle = '#8feaff'; x.lineWidth = 7; const c = 70;
    for (const [px, py, sx, sy] of [[12, 12, 1, 1], [w - 12, 12, -1, 1], [12, h - 12, 1, -1], [w - 12, h - 12, -1, -1]]) { x.beginPath(); x.moveTo(px + sx * c, py); x.lineTo(px, py); x.lineTo(px, py + sy * c); x.stroke(); }
    x.textAlign = 'center'; x.textBaseline = 'middle';
    if (S.courbe) { // NOX projette courbe | 14,20 € | légende : le solde qui plonge
      const k = Math.min(1, S.t / 1.1), pts = [[70, 130], [210, 170], [330, 150], [440, 260], [560, 300], [650, 470], [740, 520], [930, 655]];
      x.strokeStyle = 'rgba(143,234,255,.35)'; x.lineWidth = 5; x.beginPath(); x.moveTo(60, 70); x.lineTo(60, 690); x.lineTo(970, 690); x.stroke();
      x.strokeStyle = '#ff4a3d'; x.lineWidth = 22; x.lineJoin = x.lineCap = 'round'; x.beginPath();
      const n = k * (pts.length - 1); let fin = pts[0]; x.moveTo(...pts[0]);
      for (let i = 1; i < pts.length; i++) { const f = Math.min(1, n - i + 1); if (f <= 0) break; const [p, q] = [pts[i - 1], pts[i]]; fin = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]; x.lineTo(...fin); }
      x.stroke(); x.fillStyle = '#ff4a3d'; x.beginPath(); x.arc(fin[0], fin[1], 26, 0, 7); x.fill(); x.lineCap = 'butt';
      x.textAlign = 'right'; x.fillStyle = '#ffffff'; fit(S.gros, 190, 800, 600); x.fillText(S.gros, 975, 170);
      x.textAlign = 'left'; x.fillStyle = '#a8e6f5'; fit(S.bas, 62, 600, 560); x.fillText(S.bas, 90, 620); tex.needsUpdate = true; return;
    }
    const e = (d) => 1 - (1 - Math.max(0, Math.min(1, (S.t - d) / 0.3))) ** 3, net = (i) => (!S.vise || S.vise === i + 1 ? 1 : 0.28);
    if (FICHES.test(S.mode)) { dessineFiche(x, w, h, S); tex.needsUpdate = true; return; } // bilan, fleche, jauge, cadenas, vitrine : src/fiches.js
    if (S.mode === 'panier') { // NOX projette panier | Lampe galaxie ; 25 € | … : une ligne par article, dessin, nom, prix
      const n = S.items.length, hh = (h - 70) / n;
      S.items.forEach(([nom = '', prix = ''], i) => { const y = 35 + i * hh, a = e(i * 0.16) * net(i), vu = S.vise === i + 1; x.globalAlpha = a; x.fillStyle = vu ? 'rgba(255,210,74,.2)' : 'rgba(143,234,255,.08)'; x.strokeStyle = vu ? '#ffd24a' : 'rgba(143,234,255,.5)'; x.lineWidth = vu ? 9 : 4; x.beginPath(); x.roundRect(46, y + 10, w - 92, hh - 20, 24); x.fill(); x.stroke();
        icone(nom, 160, y + hh / 2, hh * 0.3); x.textAlign = 'left'; x.fillStyle = '#ffffff'; fit(nom, 74, 700, 400); x.fillText(nom, 262, y + hh / 2); x.textAlign = 'right'; x.fillStyle = '#ffd24a'; fit(prix, 104, 800, 230); x.fillText(prix, w - 76, y + hh / 2 + 4); });
      x.globalAlpha = 1; x.textAlign = 'center'; tex.needsUpdate = true; return;
    }
    if (S.mode === 'radar') { // NOX projette radar, puis NOX projette radar descend : un écran vert, un balayage, un point rouge qui bouge
      const menace = S.items[0]?.[0], cx = w / 2, cy = menace ? 300 : h / 2, R = menace ? 270 : 340, a = S.t * 2.6; x.fillStyle = '#02120a'; x.fillRect(0, 0, w, h);
      x.save(); x.beginPath(); x.arc(cx, cy, R, 0, 7); x.clip(); x.fillStyle = '#052a17'; x.fillRect(0, 0, w, h);
      const g = x.createConicGradient(a - 1.25, cx, cy); g.addColorStop(0, 'rgba(70,255,140,0)'); g.addColorStop(0.198, 'rgba(70,255,140,.55)'); g.addColorStop(0.2, 'rgba(70,255,140,0)'); x.fillStyle = g; x.fillRect(0, 0, w, h); x.restore();
      x.strokeStyle = 'rgba(80,255,150,.75)'; x.lineWidth = 6; for (const r of [R, R * 0.66, R * 0.33]) { x.beginPath(); x.arc(cx, cy, r, 0, 7); x.stroke(); } x.lineWidth = 3; x.beginPath(); x.moveTo(cx - R, cy); x.lineTo(cx + R, cy); x.moveTo(cx, cy - R); x.lineTo(cx, cy + R); x.stroke();
      x.strokeStyle = '#7dffb0'; x.lineWidth = 7; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + R * Math.cos(a), cy + R * Math.sin(a)); x.stroke();
      const d = S.descend < 0 ? 0 : Math.min(1, (S.t - S.descend) / 1.5), k = d * d * (3 - 2 * d), pres = menace ? 1 - (1 - Math.min(1, S.t / 1.3)) ** 3 : 0, px = menace ? cx + 215 * (1 - pres) + 34 * pres : cx + (1 - k) * (120 * Math.sin(S.t * 1.7) + 40 * Math.sin(S.t * 4.3)) - 70 * k, py = menace ? cy - 150 * (1 - pres) + 30 * pres : cy - 235 + (1 - k) * 34 * Math.sin(S.t * 3.1) + 355 * k, p = (S.t * 1.6) % 1; // avec une étiquette : la menace arrive tout près du centre, et y reste
      x.strokeStyle = `rgba(255,70,60,${0.9 * (1 - p)})`; x.lineWidth = 9; x.beginPath(); x.arc(px, py, 26 + 62 * p, 0, 7); x.stroke(); x.fillStyle = '#ff3b30'; x.beginPath(); x.arc(px, py, 27, 0, 7); x.fill(); x.fillStyle = '#ffd0cc'; x.beginPath(); x.arc(px - 7, py - 8, 8, 0, 7); x.fill();
      if (menace) { x.fillStyle = '#3a0705'; x.beginPath(); x.roundRect(60, 604, w - 120, 136, 26); x.fill(); x.strokeStyle = '#ff5a4d'; x.lineWidth = 7; x.stroke(); x.fillStyle = '#ffffff'; fit(menace, 100, 800, w - 190); x.fillText(menace, cx, 676); } tex.needsUpdate = true; return;
    }
    if (S.mode === 'wrapped') { // NOX projette wrapped | 14 projets | 0 € : une carte de couleur par statistique, un mot fort par ligne
      const PAL = [['#5a2be2', '#f2b92e', '#ff5d8f', '#ffffff'], ['#f2b92e', '#e4572e', '#ffffff', '#1b1430'], ['#0b7a5e', '#f2b92e', '#7ff0c4', '#ffffff'], ['#e23b76', '#5a2be2', '#ffd1df', '#ffffff']], [fond, c1, c2, encre] = PAL[S.carte % 4], avant = S.carte ? PAL[(S.carte - 1) % 4][0] : '#160b33', b = 1 - (1 - Math.min(1, S.t / 0.42)) ** 3, t = S.t;
      x.fillStyle = avant; x.fillRect(0, 0, w, h); x.save(); x.beginPath(); x.arc(w * 0.12, h * 0.95, 20 + 1320 * b, 0, 7); x.clip(); x.fillStyle = fond; x.fillRect(0, 0, w, h);
      x.lineWidth = 46; for (let i = 0; i < 3; i++) { x.strokeStyle = i % 2 ? c2 : c1; x.globalAlpha = 0.95; x.beginPath(); for (let q = 0; q <= 40; q++) { const X = w * 0.46 + q * 16 + i * 74, Y = -30 + q * 7.4 + 46 * Math.sin(q * 0.26 + t * 1.5 + i * 0.7) - i * 58; q ? x.lineTo(X, Y) : x.moveTo(X, Y); } x.stroke(); }
      x.globalAlpha = 1; x.fillStyle = c1; x.beginPath(); for (let q = 0; q <= 72; q++) { const an = (q / 72) * 6.2832, r = 150 + 22 * Math.sin(an * 7 + t * 2); q ? x.lineTo(70 + r * Math.cos(an), h - 36 + r * Math.sin(an)) : x.moveTo(70 + r, h - 36); } x.fill(); x.fillStyle = c2; x.beginPath(); x.arc(70, h - 36, 66 + 5 * Math.sin(t * 3), 0, 7); x.fill();
      const L = S.items.map(([l]) => l), n = L.length, tailles = L.map((l) => { fit(l, n > 2 ? 218 : 270, 900, w - 150); return Math.min(n > 2 ? 218 : 270, parseFloat(/(\d+)px/.exec(x.font)[1])); }), tot = tailles.reduce((s, q) => s + q * 1.04, 0); let y = (h - tot) / 2; x.textAlign = 'left'; x.fillStyle = encre;
      L.forEach((l, i) => { const k = e(0.12 + i * 0.13), m = /^(\d+)(.*)$/.exec(l), txt = m && Number(m[1]) > 9 && !/^20\d\d$/.test(m[1]) ? `${Math.round(Number(m[1]) * (1 - (1 - Math.min(1, Math.max(0, S.t - 0.12 - i * 0.13) / 0.8)) ** 3))}${m[2]}` : l; y += tailles[i] * 1.04; x.globalAlpha = k; x.font = `900 ${tailles[i]}px Inter, "Segoe UI", Arial, sans-serif`; x.fillText(txt, 78 - 90 * (1 - k), y - tailles[i] * 0.5); });
      x.restore(); x.globalAlpha = 1; x.textAlign = 'center'; tex.needsUpdate = true; return;
    }
    if (S.mode === 'dressing') { // NOX projette dressing | 1 ; sweat jaune | 0 ; plan B : une tringle, un vrai sweat, un cintre vide
      x.fillStyle = '#ffffff'; fit(S.items[0][0], 84, 800, w - 120); x.fillText(S.items[0][0], w / 2, 92);
      x.strokeStyle = '#8feaff'; x.lineWidth = 12; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(90, 176); x.lineTo(90 + (w - 180) * e(0.05), 176); x.stroke();
      const cintre = (X, plein, k) => { x.save(); x.translate(X, 176); x.rotate(0.05 * Math.sin(S.t * 2.2 + X) * (plein ? 1 : 1.6)); x.globalAlpha = k; x.strokeStyle = plein ? '#cfe9f2' : '#8feaff'; x.lineWidth = 9; if (!plein) x.setLineDash([22, 18]); x.beginPath(); x.arc(0, 8, 20, Math.PI, 0.6); x.lineTo(0, 62); x.moveTo(0, 62); x.lineTo(-128, 138); x.lineTo(128, 138); x.closePath(); x.stroke(); x.setLineDash([]);
        if (plein) { x.fillStyle = '#e09a2c'; x.beginPath(); x.moveTo(-52, 78); x.quadraticCurveTo(0, 112, 52, 78); x.lineTo(118, 112); x.lineTo(178, 296); x.lineTo(124, 318); x.lineTo(98, 232); x.lineTo(98, 378); x.lineTo(-98, 378); x.lineTo(-98, 232); x.lineTo(-124, 318); x.lineTo(-178, 296); x.lineTo(-118, 112); x.closePath(); x.fill(); x.fillStyle = '#bd7a20'; x.beginPath(); x.ellipse(0, 92, 62, 30, 0, 0, 7); x.fill(); x.fillStyle = '#8c5814'; x.beginPath(); x.ellipse(0, 98, 40, 17, 0, 0, 7); x.fill(); x.fillStyle = '#c58022'; x.beginPath(); x.roundRect(-62, 262, 124, 78, 16); x.fill(); x.strokeStyle = '#f4e7c8'; x.lineWidth = 6; x.beginPath(); x.moveTo(-18, 116); x.lineTo(-20, 196); x.moveTo(18, 116); x.lineTo(20, 188); x.stroke(); } x.restore(); };
      cintre(280, true, e(0.25)); cintre(748, false, e(0.6));
      S.items.slice(1).forEach(([nb = '', nom = ''], i) => { const X = i ? 748 : 280, k = e(0.35 + i * 0.35); x.globalAlpha = k; x.fillStyle = i ? '#ff8a78' : '#ffd24a'; x.textAlign = 'center'; x.font = '800 76px Inter, "Segoe UI", Arial, sans-serif'; if (x.measureText(`${nb} ${nom}`).width > 480) fit(`${nb} ${nom}`, 74, 800, 480); x.fillText(`${nb} ${nom}`, X - (i ? 0 : 6), 668); }); x.globalAlpha = 1; x.lineCap = 'butt'; tex.needsUpdate = true; return;
    }
    if (S.mode === 'futurs') { // NOX projette futurs | 9999 | 1 : dix mille futurs simulés à toute vitesse ; NOX projette futurs zero : le dernier bon futur disparaît
      const n = Number(S.items[0][0].replace(/\s/g, '')), bon = Number(S.items[1]?.[0] || 0), u = Math.min(1, S.t / 1.7), d = S.descend < 0 ? 0 : Math.min(1, (S.t - S.descend) / 0.28), rate = Math.round(n * (1 - (1 - u) ** 2.2)) + (d >= 0.5 ? bon : 0), reste = d >= 0.5 ? 0 : bon, C = 40, L = 11, pas = (w - 100) / C;
      for (let i = 0; i < C * L; i++) { const vu = i / (C * L) < u, vert = i === 271; x.fillStyle = !vu ? 'rgba(143,234,255,.13)' : vert && (reste || !bon) && bon ? '#3ddc6f' : '#c5352b'; const q = vert && reste && vu ? 8 + 5 * Math.sin(S.t * 6) : 0; x.beginPath(); x.roundRect(50 + (i % C) * pas - q / 2, 400 + Math.floor(i / C) * 29 - q / 2, pas - 6 + q, 23 + q, 5); x.fill(); }
      const txt = rate >= 1000 ? `${Math.floor(rate / 1000)}\u202f${String(rate % 1000).padStart(3, '0')}` : String(rate), croix = (X, Y, k) => { x.strokeStyle = '#ff4a3d'; x.lineWidth = 24; x.lineCap = 'round'; x.beginPath(); x.moveTo(X - k, Y - k); x.lineTo(X + k, Y + k); x.moveTo(X + k, Y - k); x.lineTo(X - k, Y + k); x.stroke(); x.lineCap = 'butt'; }, coche = (X, Y, k, c) => { x.fillStyle = c; x.beginPath(); x.roundRect(X - k * 1.35, Y - k * 1.35, k * 2.7, k * 2.7, 20); x.fill(); x.strokeStyle = '#ffffff'; x.lineWidth = 20; x.lineCap = x.lineJoin = 'round'; x.beginPath(); x.moveTo(X - k * 0.7, Y + k * 0.05); x.lineTo(X - k * 0.15, Y + k * 0.6); x.lineTo(X + k * 0.8, Y - k * 0.6); x.stroke(); x.lineCap = 'butt'; };
      x.textAlign = 'right'; x.fillStyle = '#ffffff'; x.font = '800 176px Inter, "Segoe UI", Arial, sans-serif'; if (x.measureText(txt).width > 470) x.font = '800 150px Inter, "Segoe UI", Arial, sans-serif'; x.fillText(txt, 520, 206); croix(604, 200, 44);
      const saut = d > 0 && d < 1 ? 1 + 0.35 * Math.sin(d * Math.PI) : 1; x.save(); x.translate(790, 206); x.scale(saut, saut); x.textAlign = 'center'; x.fillStyle = reste ? '#7dffb0' : d ? '#ff8a78' : '#7dffb0'; x.globalAlpha = u >= 1 ? 1 : 0.25; x.font = '800 200px Inter, "Segoe UI", Arial, sans-serif'; x.fillText(String(u >= 1 ? reste : 0), 0, 0); x.restore(); x.globalAlpha = u >= 1 ? 1 : 0.35; coche(918, 200, 38, reste || !d ? '#2fae5b' : '#5b6b70'); x.globalAlpha = 1; x.textAlign = 'center'; tex.needsUpdate = true; return;
    }
    if (S.mode === 'nuit') { // NOX projette nuit | 02:14 | « Lâche ma frite » : un bloc sombre, l'heure, l'onde de sa voix, ce qu'il a dit
      const [[heure], [mots = '']] = [S.items[0], S.items[1] || ['']], k = e(0.05); x.fillStyle = '#0a0f24'; x.fillRect(0, 0, w, h); for (let i = 0; i < 26; i++) { x.fillStyle = `rgba(200,215,255,${0.16 + 0.14 * Math.sin(S.t * 2 + i * 1.9)})`; x.beginPath(); x.arc((i * 397) % w, (i * 211) % 330, 2.5 + (i % 3), 0, 7); x.fill(); }
      x.fillStyle = '#ffe6a3'; x.beginPath(); x.arc(150, 150, 62, 0, 7); x.fill(); x.fillStyle = '#0a0f24'; x.beginPath(); x.arc(182, 128, 56, 0, 7); x.fill();
      x.textAlign = 'right'; x.fillStyle = '#ffd24a'; x.globalAlpha = k; x.font = '800 190px Inter, "Segoe UI", Arial, sans-serif'; x.fillText(heure, w - 70, 158); x.globalAlpha = 1;
      for (let i = 0; i < 46; i++) { const a = Math.abs(Math.sin(i * 1.31) * Math.sin(i * 0.47 + 0.6)) * (0.55 + 0.45 * Math.sin(S.t * 7 + i * 0.9)), H1 = 12 + 104 * a * k; x.fillStyle = i / 46 < S.t / 1.2 ? '#7f9bff' : 'rgba(127,155,255,.25)'; x.beginPath(); x.roundRect(64 + i * 19.6, 352 - H1 / 2, 11, H1, 5); x.fill(); }
      x.textAlign = 'center'; x.fillStyle = '#ffffff'; x.globalAlpha = e(0.2); fit(mots, 150, 800, w - 110); x.fillText(mots, w / 2, 578); x.globalAlpha = 1; x.strokeStyle = '#5f77d6'; x.lineWidth = 7; x.strokeRect(10, 10, w - 20, h - 20); tex.needsUpdate = true; return;
    }
    if (S.mode === 'affiche') { // NOX projette affiche | GRÈVE GÉNÉRALE : une pancarte rouge, un mot par ligne, énorme
      const mots = S.items[0][0].split(/\s+/), n = mots.length, k = e(0.05), c = 1 + 0.03 * Math.sin(S.t * 5) * Math.max(0, 1 - S.t / 1.4); x.fillStyle = '#b3120f'; x.fillRect(0, 0, w, h); x.fillStyle = '#e2231c'; x.fillRect(26, 26, w - 52, h - 52);
      x.save(); x.beginPath(); x.rect(26, 26, w - 52, h - 52); x.clip(); x.fillStyle = 'rgba(120,6,4,.30)'; for (let i = -2; i < 14; i++) { x.beginPath(); x.moveTo(i * 120, h); x.lineTo(i * 120 + 60, h); x.lineTo(i * 120 + 60 + h, 0); x.lineTo(i * 120 + h, 0); x.fill(); } x.restore();
      x.strokeStyle = '#ffffff'; x.lineWidth = 13; x.strokeRect(50, 50, w - 100, h - 100); x.fillStyle = '#ffffff'; mots.forEach((m, i) => { fit(m, 300, 900, w - 170); x.save(); x.translate(w / 2, h / 2 + (i - (n - 1) / 2) * 250); x.scale(k * c, k * c); x.fillText(m, 0, 8); x.restore(); });
      x.fillStyle = 'rgba(0,0,0,.05)'; for (let y = 0; y < h; y += 8) x.fillRect(0, y, w, 3); tex.needsUpdate = true; return;
    }
    if (S.mode === 'planning') { // NOX projette planning | 06:00 ; 22:00 ; TRAVAIL : la journée entière, et un seul bloc rouge
      const min = (s) => { const m = /(\d+)\s*[:h]\s*(\d*)/.exec(s); return Number(m[1]) + Number(m[2] || 0) / 60; }, X = 190, L = w - X - 46, Y0 = 44, H1 = h - 88, yy = (u) => Y0 + (u / 24) * H1;
      x.textAlign = 'right'; for (const u of [0, 6, 12, 18, 24]) { x.strokeStyle = 'rgba(143,234,255,.4)'; x.lineWidth = 3; x.beginPath(); x.moveTo(X, yy(u)); x.lineTo(X + L, yy(u)); x.stroke(); x.fillStyle = '#a8e6f5'; x.font = '700 46px Inter, "Segoe UI", Arial, sans-serif'; x.fillText(`${u} h`, X - 22, Math.max(Y0 + 14, Math.min(Y0 + H1 - 14, yy(u)))); }
      x.textAlign = 'center'; S.items.forEach(([a, b, t], i) => { const k = e(0.15 + i * 0.3), y = yy(min(a)), H2 = (yy(min(b)) - y) * k; x.fillStyle = '#e5362c'; x.beginPath(); x.roundRect(X + 10, y, L - 20, H2, 26); x.fill(); x.save(); x.beginPath(); x.rect(X + 10, y, L - 20, H2); x.clip(); x.fillStyle = '#ffffff';
        const m = (yy(min(a)) + yy(min(b))) / 2; fit(`${a}–${b}`, 128, 800, L - 80); x.fillText(`${a}–${b}`, X + L / 2, m - 92); fit(t, 190, 900, L - 80); x.fillText(t, X + L / 2, m + 66); x.restore(); });
      tex.needsUpdate = true; return;
    }
    if (S.mode === 'etapes') { // NOX projette etapes | Améliorer des puces ; barre | 15 000 messages | … : une suite numérotée, lisible, une ligne barrée si besoin
      const n = S.items.length, hh = (h - 70) / n;
      S.items.forEach(([t = '', f = ''], i) => { const y = 35 + i * hh, a = e(i * 0.35) * net(i), vu = S.vise === i + 1, r = Math.min(hh * 0.3, 70); x.globalAlpha = a;
        x.fillStyle = vu ? 'rgba(255,210,74,.2)' : 'rgba(143,234,255,.08)'; x.strokeStyle = vu ? '#ffd24a' : 'rgba(143,234,255,.5)'; x.lineWidth = vu ? 9 : 4; x.beginPath(); x.roundRect(46, y + 10, w - 92, hh - 20, 24); x.fill(); x.stroke();
        x.fillStyle = '#ffd24a'; x.beginPath(); x.arc(150, y + hh / 2, r, 0, 7); x.fill(); x.fillStyle = '#051622'; fit(String(i + 1), r * 1.3, 800, r * 1.6); x.fillText(String(i + 1), 150, y + hh / 2 + 4);
        x.textAlign = 'left'; x.fillStyle = '#ffffff'; fit(t, Math.min(84, hh * 0.42), 700, w - 330); x.fillText(t, 250, y + hh / 2 + 2);
        if (/barre/i.test(f)) { const tw = x.measureText(t).width; x.strokeStyle = '#ff6b5e'; x.lineWidth = 10; x.beginPath(); x.moveTo(240, y + hh / 2); x.lineTo(240 + (tw + 20) * Math.min(1, Math.max(0, (S.t - i * 0.35 - 0.5) / 0.4)), y + hh / 2); x.stroke(); }
        x.textAlign = 'center'; });
      x.globalAlpha = 1; tex.needsUpdate = true; return;
    }
    if (S.mode === 'liste') { // le titre net, la liste floue dessous
      const [[titre], ...reste] = S.items, m = /^(\d+)\s*(.*)$/.exec(titre); x.fillStyle = '#ffd24a'; if (m) { fit(m[1], 250, 800, 420); x.fillText(m[1], w / 2, 160); } x.fillStyle = '#ffffff'; const t2 = m ? m[2] : titre; fit(t2, 104, 800, w - 110); x.fillText(t2, w / 2, m ? 330 : 200);
      x.save(); x.filter = 'blur(7px)'; x.fillStyle = '#a8e6f5'; reste.slice(0, 5).forEach(([r], i) => { x.globalAlpha = 0.75 * e(0.2 + i * 0.1); fit(r, 56, 600, w - 200); x.fillText(r, w / 2, 430 + i * 66); }); x.restore(); x.globalAlpha = 1; tex.needsUpdate = true; return;
    }
    if (S.mode === 'camembert') { // NOX projette camembert | rouge ; 4h10 | orange ; 2h30 | vert ; 12 min : les parts suivent les durées
      const min = (s) => { const a = /(\d+)\s*h\s*(\d*)/.exec(s), b = /(\d+)\s*min/.exec(s); return a ? Number(a[1]) * 60 + Number(a[2] || 0) : b ? Number(b[1]) : 1; }, C = { rouge: '#ff4a3d', orange: '#ff9d2e', vert: '#3ddc6f' }, tot = S.items.reduce((s, [, d]) => s + min(d), 0), k = e(0.1) * Math.min(1, S.t / 0.8);
      let a0 = -Math.PI / 2; S.items.forEach(([c, d], i) => { const a1 = a0 + (min(d) / tot) * Math.PI * 2 * k, m = (a0 + a1) / 2, dec = S.vise === i + 1 ? 22 : 0; x.globalAlpha = net(i); x.fillStyle = C[c] || '#8feaff'; x.beginPath(); x.moveTo(330 + Math.cos(m) * dec, h / 2 + Math.sin(m) * dec); x.arc(330 + Math.cos(m) * dec, h / 2 + Math.sin(m) * dec, 262, a0, a1); x.closePath(); x.fill(); a0 = a1;
        const y = h / 2 + (i - (S.items.length - 1) / 2) * 190; x.beginPath(); x.roundRect(650, y - 34, 68, 68, 14); x.fill(); x.fillStyle = '#ffffff'; x.textAlign = 'left'; fit(d, 96, 800, 250); x.fillText(d, 738, y + 4); }); x.globalAlpha = 1; x.textAlign = 'center'; tex.needsUpdate = true; return;
    }
    x.fillStyle = '#dff8ff'; fit(S.titre, 92, 700, w - 110); x.fillText(S.titre, w / 2, 150);
    x.fillStyle = bad ? '#ff8a78' : '#ffd24a'; fit(S.gros, 300, 800, w - 130); x.fillText(gros, w / 2, h / 2 + 20);
    x.fillStyle = '#a8e6f5'; fit(S.bas, 70, 600, w - 110); x.fillText(S.bas, w / 2, h - 120);
    tex.needsUpdate = true;
  }
  function icone(nom, X, Y, k) { // trois dessins simples, reconnus au premier regard
    x.save(); x.translate(X, Y); x.lineWidth = k * 0.13; x.lineCap = x.lineJoin = 'round'; x.strokeStyle = '#8feaff'; x.fillStyle = '#8feaff'; x.beginPath();
    if (/lampe/i.test(nom)) { x.arc(0, -k * 0.15, k * 0.62, 0, 7); x.moveTo(-k * 0.5, k * 0.85); x.lineTo(k * 0.5, k * 0.85); x.moveTo(0, k * 0.5); x.lineTo(0, k * 0.85); x.stroke(); x.fillStyle = '#ffd24a'; for (const [a, b, r] of [[-0.2, -0.35, 0.1], [0.22, -0.1, 0.13], [-0.12, 0.12, 0.07]]) { x.beginPath(); x.arc(a * k, b * k, r * k, 0, 7); x.fill(); } }
    else if (/matcha/i.test(nom)) { x.moveTo(-k * 0.8, -k * 0.3); x.lineTo(k * 0.8, -k * 0.3); x.quadraticCurveTo(k * 0.7, k * 0.75, 0, k * 0.75); x.quadraticCurveTo(-k * 0.7, k * 0.75, -k * 0.8, -k * 0.3); x.stroke(); x.fillStyle = '#7ed957'; x.beginPath(); x.ellipse(0, -k * 0.28, k * 0.68, k * 0.17, 0, 0, 7); x.fill(); x.beginPath(); for (const d of [-0.25, 0.2]) { x.moveTo(d * k, -k * 0.6); x.quadraticCurveTo(d * k + k * 0.16, -k * 0.8, d * k, -k); } x.stroke(); }
    else { x.moveTo(-k, -k * 0.35); x.lineTo(k, -k * 0.35); x.moveTo(-k * 0.65, -k * 0.3); x.lineTo(-k * 0.65, k * 0.9); x.moveTo(k * 0.65, -k * 0.3); x.lineTo(k * 0.65, k * 0.9); x.moveTo(0, k * 0.75); x.lineTo(0, 0); x.moveTo(-k * 0.2, k * 0.22); x.lineTo(0, 0); x.lineTo(k * 0.2, k * 0.22); x.stroke(); }
    x.restore();
  }
  const head = new THREE.Vector3(), dir = new THREE.Vector3(), a = new THREE.Vector3();
  function pose() { // devant lui et au-dessus, tournée comme lui
    S.who.hero.bones.head.getWorldPosition(head);
    dir.set(0, 0, 1).applyQuaternion(S.who.hero.root.getWorldQuaternion(new THREE.Quaternion())).setY(0).normalize();
    if (S.mur) dir.set(S.mur, 0, 0); // posé sur le bureau : l'image se plaque au mur, derrière lui
    panel.position.copy(head).addScaledVector(dir, S.mur ? -0.2 : 0.24); panel.position.y = head.y + (S.mur ? 0.5 : 0.56);
    if (S.mur < 0 && panel.position.z > -0.62) { panel.position.z = Math.min(-0.45, head.z); panel.position.x = head.x - 0.12; panel.position.y -= 0.04; } // au bout du bureau : l'armoire et l'étagère mangeaient la moitié de l'image
    panel.rotation.set(0, Math.atan2(dir.x, dir.z), 0);
    glow.position.copy(head).addScaledVector(dir, 0.3); glow.position.y += 0.25;
  }
  return {
    get on() { return S.on; },
    vise(n) { S.vise = n; S.vu = null; S.t = Math.max(S.t, 1); }, // NOX projette vise 2 : un seul article reste net
    show(who, [titre = '', gros = '', bas = '', ...suite]) {
      const mode = /^(panier|liste|camembert|etapes|affiche|planning|wrapped|radar|dressing|futurs|nuit|bilan|fleche|jauge|cadenas|vitrine)$/i.exec(titre)?.[1].toLowerCase() || '';
      S.mode = mode; S.vise = 0; S.descend = -1; S.carte = mode === 'wrapped' ? S.carte + 1 : -1;
      if (mode === 'nuit') teinte([0.6, 0.7, 1, 0.05, 0.07, 0.2, 0.05, 0.07, 0.2], '#8aa0ff'); else if (mode === 'radar') teinte([0.3, 1, 0.55, 0.03, 0.2, 0.09, 0.03, 0.2, 0.09], '#3dff8a'); else if (mode === 'wrapped') teinte([1, 0.92, 0.75, 0.2, 0.15, 0.14, 0.2, 0.15, 0.14], ['#8a5cff', '#ffc84a', '#3fd9a6', '#ff6a9c'][S.carte % 4]); else teinte(CYAN, '#6fe3ff'); S.items = mode ? [gros, bas, ...suite].filter(Boolean).map((r) => r.split(';').map((q) => q.trim())) : []; if (mode) gros = bas = ''; if (FICHES.test(mode) && alerte(mode, S.items)) teinte([1, 0.42, 0.34, 0.2, 0.05, 0.04, 0.2, 0.05, 0.04], '#ff5a48');
      const m = /^([^\d]*)([\d\s]+)(.*)$/.exec(gros);
      Object.assign(S, { on: true, t: 0, who, titre, gros, bas, vu: null, courbe: /^courbe$/i.test(titre), mur: who.hero.root.position.y > 0.5 ? (who.hero.root.position.x > 0.8 ? -1 : who.hero.root.position.x < -0.5 ? 1 : 0) : 0, num: m ? { a: m[1], n: Number(m[2].replace(/\s/g, '')), b: m[3] } : null });
      g.visible = true; pose(); this.update(0);
    },
    descend() { S.descend = S.t; }, // le point rouge du radar plonge
    stop() { S.on = false; S.carte = -1; g.visible = false; glow.intensity = 0; },
    cadre(pres = false) { // Nox en bas, son image au-dessus ; de près : l'image seule, avec la tête de Nox au bord
      if (!S.who) return null;
      pose(); const c = panel.position.clone(); c.y = (panel.position.y + H / 2 + head.y - 0.22) / 2;
      const side = new THREE.Vector3(dir.z, 0, -dir.x);
      if (pres) c.y = panel.position.y - 0.05;
      const pos = c.clone().addScaledVector(dir, 1.18).addScaledVector(side, 0.12); pos.y += 0.03;
      return { pos, cible: c, who: S.who };
    },
    update(dt) {
      if (!S.on) return;
      S.t += dt; pose();
      const e = 1 - (1 - Math.min(1, S.t / 0.35)) ** 3, k = S.num ? Math.round(S.num.n * (1 - (1 - Math.min(1, S.t / 0.9)) ** 3)) : 0;
      const gros = S.num ? `${S.num.a}${k >= 1000 ? `${Math.floor(k / 1000)} ${String(k % 1000).padStart(3, '0')}` : k}${S.num.b}` : S.gros;
      if (gros !== S.vu || /^(radar|wrapped|dressing|futurs|nuit|jauge)$/.test(S.mode) || ((S.courbe || S.mode) && S.t < (/^(etapes|bilan|fleche)$/.test(S.mode) ? 2.8 : 1.5))) { S.vu = gros; draw(gros); }
      const f = 0.94 + 0.05 * Math.sin(S.t * 31) * Math.sin(S.t * 7.3); // la lumière tremble un peu
      panel.scale.set(1, Math.max(0.02, e), 1); panel.material.opacity = (/^(affiche|planning|wrapped|nuit|dressing|futurs|bilan|fleche|jauge|cadenas|vitrine)$/.test(S.mode) ? 1 : f) * Math.min(1, e * 1.3); beam.material.opacity = 0.5 * f * e; glow.intensity = 0.7 * f * e;
      const p = beamGeo.attributes.position, half = W / 2, r = new THREE.Vector3(dir.z, 0, -dir.x);
      a.copy(head).addScaledVector(dir, 0.02); a.y += 0.235; // la boule de l'antenne sert de projecteur : son visage reste net
      p.setXYZ(0, a.x, a.y, a.z);
      for (const [i, s] of [[1, -1], [2, 1]]) { a.copy(panel.position).addScaledVector(r, s * half); a.y -= (H / 2) * e; p.setXYZ(i, a.x, a.y, a.z); }
      p.needsUpdate = true;
    },
  };
}
