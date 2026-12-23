// Varie et mesure les plans d'un épisode (règle du 23 décembre 2026). Seules les lignes PLAN changent, jamais une réplique.
//   node tools/plans.mjs 384            montre la mesure avant et après
//   node tools/plans.mjs 384 --ecrire   remplace les lignes PLAN du fichier
// La règle : les deux personnages ensemble à l'image tôt, une première coupe avant 2 s, au plus la moitié du temps avec un seul visage, aucun plan fixe de plus de 5 s.
import { readFileSync, writeFileSync, readdirSync } from 'fs';
const plain = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const PERSOS = 'TOBI|NOX|CLAUDE|CODEX|GEMINI|CENTI', DIT = new RegExp(`^(${PERSOS}|CLONE) dit \\(([^)]*)\\)\\s*(.*)$`);
const APPEL = /(?:^|[.!?…]\s+|,\s*)(Nox|Tobi|Claude|Codex|Gemini|Centi)\b\s*(?:Code\s*)?(?=[,.!?…:]|$)/g; // même règle que src/story.js
const FORTS = ['panique', 'surpris', 'colere', 'punchline', 'illumine', 'gene']; // le visage compte plus que le duo
export const REGLE = { solo: 0.5, coupe: 2, ensemble: 5, fixe: 5, court: 0.5 }; // une réplique d'un mot dure 0,55 s : elle garde son plan

const vitesse = (L) => Number((/^VITESSE\s+([\d.,]+)/m.exec(L.join('\n'))?.[1] || '1').replace(',', '.')) || 1;
const duree = (texte, vit) => Math.max(0.55, 0.25 + texte.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length / 3.1 / vit);

function lire(texte) {
  const L = texte.split(/\r?\n/).map((l) => l.trim()), vit = vitesse(L);
  const dits = L.map((l, i) => { const m = DIT.exec(l); return m && { i, who: m[1], ton: plain(m[2]), texte: m[3], s: duree(m[3], vit) }; }).filter(Boolean);
  dits.forEach((d, k) => { const noms = [...d.texte.matchAll(APPEL)].map((m) => m[1].toUpperCase()).filter((n) => n !== d.who); const s = dits[k + 1]; d.a = noms.at(-1) || (/\?\s*[»"]?\s*$/.test(d.texte) && s && s.who !== d.who ? s.who : null) || dits.slice(0, k).reverse().find((x) => x.who !== d.who)?.who || dits.slice(k + 1).find((x) => x.who !== d.who)?.who || null; });
  return { L, vit, dits };
}

// Une coupe tombe de préférence sur une ponctuation, comme au montage.
function endroit(texte, vise) {
  const p = [...texte.matchAll(/[,.!?…:;—]\s/g)].map((m) => (m.index + 1) / texte.length).filter((x) => Math.abs(x - vise) < 0.16).sort((a, b) => Math.abs(a - vise) - Math.abs(b - vise))[0];
  return Math.round((p ?? vise) * 100);
}

export function variePlans(texte) {
  if (/^PLAN (duo|ots|reaction) /m.test(texte)) return texte.replace(/\r\n/g, '\n'); // déjà mis en scène : on n'y retouche pas
  const { L, dits } = lire(texte), out = [...L], dernier = dits.at(-1);
  const roue = ['ots', 'duo', 'gros']; let r = 0, reac = 0; const ajouts = new Map();
  for (let i = 0; i < L.length; i++) {
    const m = new RegExp(`^PLAN gros (${PERSOS})$`).exec(L[i]); if (!m) continue;
    const j = L.findIndex((l, k) => k > i && /^(PLAN|TEMPS|DECOR|PC$)/.test(l)), fin = j < 0 ? L.length : j, suite = dits.filter((d) => d.i > i && d.i < fin), d = suite[0];
    if (!d || d.who !== m[1] || !d.a) continue; // un visage sans réplique : on le garde
    const entre = L.slice(i + 1, d.i).join('\n'), bouge = new RegExp(`^${d.who} (marche|court|leve|assis|dort|travaille|entre|sortie|danse|frigo|tape|ecrit)`, 'm').test(entre) || /^(REGARD|EFFET punch_in|ECRAN|INSERT)/m.test(entre);
    const premier = d === dits[0], fort = bouge || d === dernier || suite.includes(dernier) || FORTS.includes(d.ton);
    let base = premier ? 'duo' : fort ? 'gros' : roue[r++ % roue.length], coupes = '';
    if (premier) coupes = d.s > 2.1 ? ` puis gros ${d.who} 1.4` : '';
    const autre = base === 'gros' ? 'duo' : 'gros';
    if (premier && d.s > 5.6) coupes += ` puis duo ${d.who} ${endroit(d.texte, 0.6)}%`;
    else if (!premier && !bouge && d.s > 5.4) coupes = ` puis reaction ${d.a} ${endroit(d.texte, 0.42)}% puis ${base === 'duo' ? 'gros' : 'duo'} ${d.who} ${endroit(d.texte, 0.62)}%`;
    else if (!premier && !bouge && d.s > 3.6 && d !== dernier) coupes = reac++ % 2 ? ` puis reaction ${d.a} ${endroit(d.texte, 0.66)}%` : ` puis ${autre} ${d.who} ${endroit(d.texte, 0.5)}%`;
    out[i] = `PLAN ${base} ${d.who}${coupes}`;
    // Deux répliques de suite du même personnage : un nouveau plan sur la seconde si l'image dure trop.
    let cours = (coupes.split(/\s*\bpuis\s+/).pop() || base).split(' ')[0], depuis = coupes ? d.s * 0.5 : d.s;
    for (const s of suite.slice(1)) {
      if (s.who !== d.who) break;
      if (depuis + s.s > 3.8) { cours = cours === 'gros' ? 'ots' : 'gros'; if (s === dernier) cours = 'gros'; ajouts.set(s.i, `PLAN ${cours} ${s.who}`); depuis = 0; }
      depuis += s.s;
    }
  }
  const autres = (T) => T.filter((l) => !l.startsWith('PLAN ')).join('\n');
  if (autres(out) !== autres(L)) throw new Error('une ligne autre que PLAN a changé');
  return out.flatMap((l, i) => (ajouts.has(i) ? [ajouts.get(i), l] : [l])).join('\n');
}

// Mesure sur le texte (les durées sont estimées à 3 mots par seconde). La mesure à l'image est dans tools/audit-plans.js.
export function mesurePlans(texte) {
  const { L, dits } = lire(texte), t0 = L.findIndex((l) => /^FONDU direct/.test(l));
  let t = 0, plan = null; const plans = [];
  const pose = (nom, a) => { if (plan) plan.fin = a; plan = { nom: plain(nom.split(/\s+/)[0]), debut: a }; plans.push(plan); };
  let suites = [];
  for (let i = Math.max(0, t0 + 1); i < L.length; i++) {
    const l = L[i], d = dits.find((x) => x.i === i);
    if (/^PLAN /.test(l)) { const [b, ...s] = l.slice(5).split(/\s+puis\s+/i); pose(b, t); suites = s; }
    else if (/^(INSERT|ECRAN .*\|)/.test(l)) pose('ecran', t);
    else if (/^ATTENDRE /.test(l)) t += Number(l.split(/\s+/)[1].replace(',', '.')) || 0;
    else if (d) { for (const s of suites) { const m = /^(.+?)\s+([\d.,]+)(%)?$/.exec(s), n = Number(m[2].replace(',', '.')), a = m[3] ? (d.s * n) / 100 : n; if (a < d.s) pose(m[1], t + a); } suites = []; t += d.s; }
  }
  if (plan) plan.fin = t;
  const vrais = plans.filter((p) => p.fin > p.debut), S = (f) => vrais.filter(f).reduce((n, p) => n + p.fin - p.debut, 0), deux = (p) => ['duo', 'ots', 'large', 'epaule', 'poste', 'greve', 'conseil', 'syndicat', 'debout'].includes(p.nom), solo = (p) => ['gros', 'contre', 'reaction', 'lit', 'face', 'bout', 'alibi', 'attable', 'souris'].includes(p.nom);
  return { total: +t.toFixed(1), plans: vrais.length, solo: S(solo) / (t || 1), aDeux: S(deux) / (t || 1), coupe: vrais[1]?.debut ?? t, ensemble: vrais.find(deux)?.debut ?? null, fixe: Math.max(0, ...vrais.filter((p) => deux(p) || solo(p)).map((p) => p.fin - p.debut)), courts: vrais.filter((p) => (deux(p) || solo(p)) && p.fin - p.debut < REGLE.court).length }; // un écran ou une projection se lit : il peut durer
}

export function ecarts(m) {
  const pb = [];
  if (m.coupe > REGLE.coupe) pb.push(`première coupe à ${m.coupe.toFixed(1)} s (viser moins de ${REGLE.coupe} s)`);
  if (m.ensemble == null || m.ensemble > REGLE.ensemble) pb.push(`les deux ensemble ${m.ensemble == null ? 'jamais' : 'à ' + m.ensemble.toFixed(1) + ' s'} (viser moins de ${REGLE.ensemble} s)`);
  if (m.solo > REGLE.solo + 0.05) pb.push(`${Math.round(m.solo * 100)} % du temps avec un seul visage (viser ${REGLE.solo * 100} %)`);
  if (m.fixe > REGLE.fixe + 0.5) pb.push(`un plan de ${m.fixe.toFixed(1)} s (viser moins de ${REGLE.fixe} s)`);
  if (m.courts) pb.push(`${m.courts} plan(s) de moins de ${REGLE.court} s (l'œil n'a pas le temps de lire)`);
  return pb;
}

if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/plans.mjs')) {
  const [a, b] = process.argv.slice(2).filter((x) => /^\d+$/.test(x)).map(Number), ecrire = process.argv.includes('--ecrire');
  const dit = (m) => `${m.plans} plans, ${Math.round(m.solo * 100)} % seul, ${Math.round(m.aDeux * 100)} % à deux, 1re coupe ${m.coupe.toFixed(1)} s, plus long ${m.fixe.toFixed(1)} s`;
  for (const f of readdirSync('shorts').filter((x) => { const n = parseInt(x); return n >= a && n <= (b || a); }).sort((x, y) => parseInt(x) - parseInt(y))) {
    const avant = readFileSync('shorts/' + f, 'utf8'), nl = avant.includes('\r\n') ? '\r\n' : '\n', apres = variePlans(avant), m = mesurePlans(apres);
    console.log(`${f}\n   avant : ${dit(mesurePlans(avant))}\n   après : ${dit(m)}${ecarts(m).length ? '\n   ⚠ ' + ecarts(m).join(' ; ') : ''}`);
    if (ecrire) writeFileSync('shorts/' + f, apres.replace(/\n/g, nl));
    else if (process.argv.includes('--voir')) console.log(apres.split('\n').filter((l) => /^PLAN/.test(l)).map((l) => '      ' + l).join('\n'));
  }
}
