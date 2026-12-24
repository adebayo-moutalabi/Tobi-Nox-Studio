// Contrôle des épisodes : tons connus, personnages, durée estimée, mots interdits, PLAN avant chaque nouveau personnage.
import { TONS } from '../src/tones.js';
import { genreDuSite } from '../src/sites.js';
import { readFileSync, readdirSync, existsSync } from 'fs';
import { GUIDES, CONTENU_GUIDE } from '../src/guides.js';
import { mesurePlans, ecarts } from './plans.mjs';
const plain = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const from = Number(process.argv[2] || 101), to = Number(process.argv[3] || 140);
let bad = 0;
for (const f of readdirSync('shorts').filter((f) => { const n = parseInt(f); return n >= from && n <= to; }).sort((a, b) => parseInt(a) - parseInt(b))) {
  const lines = readFileSync('shorts/' + f, 'utf8').split(/\r?\n/), pb = [];
  let words = 0, pcs = 0, last = null, prev = '';
  // Places connues du Studio (LIEUX et PERCHOIRS de src/story.js) : une faute ne passe plus en silence.
  const LIEUX = ['gauche', 'milieu', 'droite', 'centre', 'tapis', 'fenetre', 'lit', 'bureau', 'pc', 'armoire', 'frigo', 'miroir', 'couloir', 'porte', 'tableau', 'chevet'];
  const PERCH = ['lit1', 'lit2', 'lit3', 'flotte', 'bureau', 'chaise', 'lit', 'rebord', 'bout', 'ecran', 'voisin', 'fond'];
  let suit = false;
  for (const l of lines) {
    const p = /^(?:DIRECT )?(\w+) (apparait|marche|court|entre) (\S+)/.exec(l);
    if (p && !LIEUX.includes(plain(p[3])) && !(p[2] === 'apparait' && PERCH.includes(plain(p[3])))) pb.push(`place inconnue : ${p[2]} ${p[3]}`);
    if (/^NOX suit /.test(l)) suit = true;
    if (/^NOX seul/.test(l) || /^DECOR /.test(l)) suit = false;
  }
  if (suit) pb.push("NOX suit Tobi jusqu'à la fin (ajouter NOX seul)");
  // Écrans crédibles (21 décembre 2026) : chaque site a sa mise en page, et Tobi tape toujours dans une application qui va avec la situation.
  const dit = plain(lines.filter((l) => / dit \(/.test(l)).join(' ')), sites = lines.map((l) => /^PC Safari\s*:\s*(.*)$/.exec(l)).filter(Boolean).map((m) => m[1].split('|').map((x) => x.trim())), genres = sites.map((r) => genreDuSite(r[0], r.slice(1)));
  sites.forEach((r, i) => { if (genres[i] === 'site') pb.push(`écran trop générique : ${r[0]} (choisir une adresse qui dit la situation, voir src/sites.js)`); });
  if (/vinted/.test(dit) && genres.some((g) => g !== 'camera') && !genres.includes('ventes') && !lines.some((l) => /^ECRAN vinted/.test(l))) pb.push('on parle de Vinted, mais aucun écran de petites annonces');
  // Promesse tenue (21 décembre 2026) : « Commente MOT » seulement si le guide MOT existe déjà, avec sa page publiée.
  const serie = lines.map((l) => /^SERIE (\S+)/.exec(l)?.[1]).find(Boolean);
  for (const l of lines) {
    const m = / dit \([^)]+\) .*\bCommente(?:z)? ([A-ZÉ]{3,})\b/.exec(l); if (!m) continue;
    const g = GUIDES[m[1]];
    if (!g) pb.push(`promesse sans guide : « Commente ${m[1]} » (créer le guide dans src/guides.js et guides/)`);
    else if (!existsSync(g.page)) pb.push(`guide ${m[1]} promis mais sa page ${g.page} n'existe pas`);
    else {
      const page = plain(readFileSync(g.page, 'utf8'));
      if (!/verifie le \d/.test(page) || !/sources?\s*:/.test(page)) pb.push(`guide ${m[1]} : il manque la date de vérification ou les sources`);
    }
    if (!lines.some((x) => new RegExp(`^GUIDE ${m[1]}\\b`).test(x.trim()))) pb.push(`« Commente ${m[1]} » sans la carte de fin (ajouter : GUIDE ${m[1]})`);
    if (serie !== 'astuce') pb.push('une promesse de guide va dans une vidéo SERIE astuce');
  }
  if (serie && !['astuce', 'actu'].includes(serie)) pb.push(`SERIE ${serie} inconnue (astuce ou actu)`);
  void CONTENU_GUIDE;
  let appli = null;
  for (const l of lines) {
    const e = /^ECRAN (.+)$/.exec(l); if (e && !e[1].includes('|')) appli = e[1].trim() === 'efface' ? null : e[1].trim();
    if (/^(DIRECT )?TOBI tape /.test(l) && !appli) pb.push('TOBI tape sans application (mettre avant : ECRAN Word : idées.docx, ECRAN Chat, ECRAN Recherche, ECRAN Mail : …)');
  }
  for (const l of lines) {
    const m = /^(\w+) dit \(([^)]+)\) (.*)$/.exec(l);
    if (m) {
      if (!['TOBI', 'CLONE', 'NOX', 'CLAUDE', 'CODEX', 'GEMINI', 'CENTI'].includes(m[1])) pb.push('personnage ' + m[1]);
      if (!TONS[plain(m[2])]) pb.push('ton ' + m[2]);
      if (m[1] !== last && !prev.startsWith('PLAN')) pb.push('PLAN manquant avant ' + m[3].slice(0, 30));
      last = m[1]; words += m[3].split(/\s+/).length;
      if (/m[ée]moire\b/i.test(m[3]) && !/ma m[ée]moire/i.test(m[3])) pb.push('mémoire');
      if (/Puis-je|je vais être honnête/i.test(m[3])) pb.push('formule interdite');
    } else if (/^(PC |TEMPS|TOBI message|PLAN pc)/.test(l)) last = null;
    if (/^PLAN pc/.test(l)) pcs++;
    if (l.trim() && !/^EFFET /.test(l)) prev = l;
  }
  const vit = Number((/^VITESSE\s+([\d.,]+)/m.exec(lines.join('\n'))?.[1] || '1').replace(',', '.')) || 1; // VITESSE 1.1 : voix plus rapides
  const s = Math.round(words / 3 / vit + pcs * 1.8);
  if (!lines.some((l) => l.startsWith('ACCROCHE'))) pb.push('pas d\'ACCROCHE');
  // Règles de l'audit du 22 novembre 2026 : 26 à 38 s, 50 au plus, 12 à 16 répliques, un seul saut dans le temps.
  const repliques = lines.filter((l) => / dit \(/.test(l)).length, temps = lines.filter((l) => /^TEMPS /.test(l)).length;
  if (s > 50) pb.push(`trop long (${s} s, viser 26 à 38, 50 au plus)`);
  if (repliques > 16) pb.push(`${repliques} répliques (16 au plus)`);
  if (temps > 1) pb.push(`${temps} sauts dans le temps (1 au plus)`);
  if (parseInt(f) >= 389 || lines.some((l) => /^PLAN (duo|ots|reaction) /.test(l))) pb.push(...ecarts(mesurePlans(lines.join('\n')))); // règle des plans du 23 décembre 2026
  if (pb.length) bad++;
  console.log(`${f.padEnd(50)} ${String(words).padStart(3)} mots ~${s} s ${pb.length ? '⚠ ' + [...new Set(pb)].join(', ') : 'ok'}`);
}
console.log(bad ? `${bad} fichier(s) à revoir` : 'Tout est bon.');
