// Importe un lot d'épisodes écrit au format de skills/tobi-nox-episodes/SKILL.md :
// crée les fichiers shorts/, enregistre titre, titre de recherche, accroche et question dans src/publications.js,
// et ajoute les épisodes au Studio (src/studio-app.js). Ensuite : node build.mjs, puis les contrôles.
//
// Usage :
//   node tools/importer-lot.mjs lot.txt            importe le lot
//   node tools/importer-lot.mjs lot.txt --essai    montre ce qui serait fait, sans rien écrire
//   node tools/importer-lot.mjs lot.txt --remplacer   réécrit les épisodes dont le numéro est donné et existe déjà
//   node tools/importer-lot.mjs --titres           liste les titres existants (à donner à l'agent qui écrit)
import { readFileSync, writeFileSync, readdirSync, existsSync, unlinkSync } from 'node:fs';
import { variePlans } from './plans.mjs';

const PUB = 'src/publications.js', APP = 'src/studio-app.js';
const PERSOS = ['TOBI', 'NOX', 'CLAUDE', 'CODEX', 'GEMINI'];
const PLACE = { CLAUDE: 'bureau', CODEX: 'milieu', GEMINI: 'droite' };
const args = process.argv.slice(2), essai = args.includes('--essai'), remplacer = args.includes('--remplacer');
const plain = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
const q = (t) => t.replace(/\\/g, '\\\\').replace(/"/g, '\\"');
const fichiers = () => readdirSync('shorts').filter((f) => /^\d+_.*\.txt$/.test(f));
const titreDe = (f) => (/^#\s*(.+)$/m.exec(readFileSync('shorts/' + f, 'utf8')) || [])[1] || f;

if (args.includes('--titres')) {
  for (const f of fichiers().sort((a, b) => parseInt(a) - parseInt(b))) console.log(`${parseInt(f)}. ${titreDe(f)}`);
  process.exit(0);
}

const source = args.find((a) => !a.startsWith('--'));
if (!source) { console.log('Usage : node tools/importer-lot.mjs lot.txt [--essai]   ou   --titres'); process.exit(1); }

// Découpe le lot : chaque épisode commence par « === ÉPISODE » (numéro facultatif), puis des champs « clé : valeur », puis « --- » et le script.
const blocs = readFileSync(source, 'utf8').replace(/\r/g, '').split(/^=== *[ÉE]PISODE/m).slice(1);
if (!blocs.length) { console.log('Aucun « === ÉPISODE » trouvé dans le lot.'); process.exit(1); }

const pris = new Set(fichiers().map((f) => parseInt(f)));
let suivant = Math.max(...pris) + 1;
const VIDES = new Set('les des une pour avec dans sans mais mon mes ton tes son ses mon notre votre leur sur par plus tout tous toute fait faire quand qui que quoi est suis ete avait avoir elle ils lui moi toi nous vous cette ces aux pas trop tres bien encore deja juste comme apres avant claude codex gemini tobi nox mon ia mes ia j ai'.split(' '));
const mots = (t) => new Set(plain(t).replace(/[^a-z0-9 ]/g, ' ').split(/\s+/).filter((m) => m.length > 1 && !VIDES.has(m)));
const existants = fichiers().map((f) => ({ n: parseInt(f), titre: titreDe(f), mots: mots(titreDe(f) + ' ' + f.replace(/_/g, ' ')) }));
const episodes = [], erreurs = [];

for (const bloc of blocs) {
  const [tete, ...corps] = bloc.split(/^---\s*$/m);
  const lignes = tete.split('\n');
  const num = parseInt(lignes[0]) || 0;
  const champ = {};
  // Le découpage (plan par plan : où est chacun, ce qui bouge entre deux plans) s'écrit en lignes « - » sous « decoupage: ».
  let cle = '';
  for (const l of lignes.slice(1)) {
    const t = l.trim(), m = /^([a-zé]+)\s*:\s*(.*)$/i.exec(t);
    if (m) { cle = plain(m[1]); champ[cle] = m[2].trim(); if (cle === 'decoupage') champ.plans = []; }
    else if (cle === 'decoupage' && /^(-|\d+[.)])\s*/.test(t)) champ.plans.push(t.replace(/^(-|\d+[.)])\s*/, ''));
  }
  const script = corps.join('---').trim();
  const nom = champ.titre || '(sans titre)';
  if (!(champ.plans || []).length) champ.decoupage = '';
  for (const k of ['titre', 'slug', 'pitch', 'accroche', 'question', 'ambiance', 'depart']) if (!champ[k]) erreurs.push(`${nom} : champ « ${k} » manquant`);
  if (!script) erreurs.push(`${nom} : script vide après « --- »`);
  const n = num || suivant++;
  if (pris.has(n) && !num) erreurs.push(`${nom} : le numéro ${n} existe déjà`);
  const remplace = !!num && pris.has(num) && remplacer;
  if (num && pris.has(num) && !remplacer) erreurs.push(`${nom} : le numéro ${num} existe déjà (laisser vide pour le prochain libre, ou --remplacer)`);
  pris.add(n);
  const slug = plain(champ.slug || '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
  // Les sujets les plus proches déjà faits, pour repérer un doublon avant d'importer.
  const m = mots(nom + ' ' + (champ.slug || '').replace(/_/g, ' '));
  const proches = existants.map((e) => ({ ...e, s: [...m].filter((x) => e.mots.has(x)).length })).filter((e) => e.s >= 2).sort((a, b) => b.s - a.s).slice(0, 3);
  episodes.push({ n, slug, champ, script, nom, proches, remplace });
}

// Position de départ choisie pour la situation : « TOBI dort, NOX travaille pivote ». « pivote » le tourne vers la chambre.
const departs = (txt) => txt.split(',').map((x) => x.trim()).filter(Boolean).flatMap((x) => {
  const [qui, ...reste] = x.split(/\s+/), Q = qui.toUpperCase(), pv = reste[reste.length - 1] === 'pivote' && reste.length > 1;
  return pv ? [`DIRECT ${Q} ${reste.slice(0, -1).join(' ')}`, `DIRECT ${Q} pivote`] : [`DIRECT ${Q} ${reste.join(' ')}`];
});

// Construit le fichier de l'épisode : en-tête, placements, tableau, accroche, puis le script avec un gros plan à chaque changement de personnage.
function fichier(e) {
  const c = e.champ, [amb, heure] = c.ambiance.split(/\s+/);
  // « ia: CLAUDE rebord, CODEX » : chaque Aîné à sa place par défaut, ou là où on le pose (rebord, lit, chaise, bureau, milieu, droite…).
  const ia = (c.ia || '').split(',').map((x) => x.trim().split(/\s+/)).filter(([x]) => PLACE[(x || '').toUpperCase()]).map(([x, ou]) => [x.toUpperCase(), ou || PLACE[x.toUpperCase()]]);
  const tete = [`# ${c.titre.replace(/\s*\p{Extended_Pictographic}.*$/u, '').toUpperCase()}`, `# Pitch : ${c.pitch}`];
  if (c.direction) tete.push(`# Direction : ${c.direction}`);
  if (c.recherche) tete.push(`# Recherche : ${c.recherche}`);
  (c.plans || []).forEach((x, i) => tete.push(`# Plan ${i + 1} : ${x}`));
  const debut = [`AMBIANCE ${amb}`];
  if (c.decor) debut.push(`DECOR ${c.decor}`);
  if (c.date) debut.push(`DATE ${c.date}`);
  if (heure) debut.push(`HEURE ${heure}`);
  debut.push(...departs(c.depart), ...ia.map(([x, ou]) => `DIRECT ${x} apparait ${ou}`));
  if (c.tableau && !c.decor) debut.push(`TABLEAU ${c.tableau}`);
  debut.push('FONDU direct', `ACCROCHE ${c.accroche}`);
  const out = []; let dernier = null;
  for (const l of e.script.split('\n')) {
    if (l.trim() === 'PC') { out.push('PLAN pc', 'ATTENDRE 1.8'); dernier = null; continue; }
    const p = new RegExp(`^(${PERSOS.join('|')}) dit `).exec(l);
    if (p) {
      const prec = out[out.length - 1] || '';
      if (p[1] !== dernier && !prec.startsWith('PLAN ')) out.push('PLAN gros ' + p[1]);
      dernier = p[1];
    } else if (!/^(AMBIANCE|DATE|HEURE|DIRECT|DECOR)/.test(l)) dernier = null;
    out.push(l);
  }
  out.push('ATTENDRE 0.4');
  return variePlans(`${tete.join('\n')}\n\n${debut.join('\n')}\n${out.join('\n')}\n`); // plans à deux, réactions, première coupe avant 2 s
}

for (const e of episodes) {
  const r = e.script.split('\n').filter((l) => / dit \(/.test(l));
  const autres = r.filter((l) => !new RegExp(`^(${PERSOS.join('|')}) dit`).test(l));
  if (autres.length) erreurs.push(`${e.nom} : seuls ${PERSOS.join(', ')} parlent (les autres passent par TOBI message, ECRAN ou PC) : ${autres[0].slice(0, 40)}`);
  // La position de départ doit aller avec la situation : on ne parle pas de flemme de se lever debout au milieu de la chambre.
  const dep = plain(e.champ.depart || ''), debutTexte = plain(r.slice(0, 4).join(' ') + ' ' + (e.champ.pitch || ''));
  const tobi = (/tobi\s+(\w+)/.exec(dep) || [])[1] || '';
  if (!/\b(tobi|nox)\b/.test(dep)) erreurs.push(`${e.nom} : « depart » doit placer TOBI et NOX (ex. TOBI dort, NOX travaille)`);
  if (/(se lever|me lever|au lit|dans (son|mon) lit|couche|reveil|il dort|je dors|allonge)/.test(debutTexte) && !['dort', 'assis'].includes(tobi)) erreurs.push(`${e.nom} : la situation parle du lit, mais Tobi commence « ${tobi || '?'} » (mettre TOBI dort ou TOBI assis)`);
  if (/(^|\n)(TOBI tape|PC )/.test(e.script.split('\n').slice(0, 5).join('\n')) && tobi !== 'travaille') console.log(`  ! ${e.n} : Tobi utilise le PC au début : TOBI travaille pivote serait plus juste.`);
  for (const l of r) { const t = l.replace(/^\w+ dit \([^)]*\)\s*/, ''); if (t.split(/\s+/).filter((w) => /[\p{L}\d]/u.test(w)).length > 12) console.log(`  ! ${e.n} : réplique de plus de 12 mots : ${t.slice(0, 50)}…`); }
  // Cadre, découpage, puis texte : au moins trois plans écrits, et quelqu'un qui change de place pendant l'épisode.
  if ((e.champ.plans || []).length < 3) erreurs.push(`${e.nom} : écrire le découpage (« decoupage: » puis au moins 3 lignes « - ») avant le texte`);
  const bouge = e.script.split('\n').filter((l) => /^(TOBI|NOX) (marche|court|leve|assis|dort|travaille|pivote|frigo|remet|fenetre|miroir|entre|sortie|danse|sort)\b/.test(l)).length;
  if (bouge < 2) erreurs.push(`${e.nom} : personne ne change de place (${bouge} déplacement) : faire bouger Tobi ou Nox entre les plans`);
  const fin = r[r.length - 1] || '';
  if (!/^NOX dit/.test(fin)) console.log(`  ! ${e.n} : la dernière réplique n'est pas de Nox (à garder seulement si c'est voulu).`);
  console.log(`${e.n} | ${e.nom} | ${r.length} répliques`);
  for (const p of e.proches) console.log(`    proche de ${p.n}. ${p.titre}`);
}
if (erreurs.length) { console.log('\nÀ corriger avant import :\n- ' + erreurs.join('\n- ')); process.exit(1); }
if (essai) { console.log('\nEssai : rien n\'a été écrit.'); process.exit(0); }

let pub = readFileSync(PUB, 'utf8'), app = readFileSync(APP, 'utf8');
const ajoute = (nomMap, n, val) => {
  const i = pub.indexOf(`const ${nomMap} = {`); if (i < 0) throw new Error(`${nomMap} introuvable dans ${PUB}`);
  const j = pub.indexOf('\n};', i), bloc = pub.slice(i, j);
  const nouveau = new RegExp(`\\n  ${n}: "`).test(bloc)
    ? bloc.replace(new RegExp(`\\n  ${n}: "(?:\\\\.|[^"\\\\])*",`), `\n  ${n}: "${q(val)}",`)
    : bloc.replace(`const ${nomMap} = {`, `const ${nomMap} = {\n  ${n}: "${q(val)}",`);
  pub = pub.slice(0, i) + nouveau + pub.slice(j);
};
for (const e of episodes) {
  const c = e.champ, f = `shorts/${e.n}_${e.slug}.txt`;
  const ancien = fichiers().find((x) => parseInt(x) === e.n);
  if (e.remplace && ancien) { const avant = `shorts/${ancien}`; unlinkSync(avant); app = app.split(`'../${avant}'`).join(`'../${f}'`); }
  else if (existsSync(f)) throw new Error(`${f} existe déjà`);
  writeFileSync(f, fichier(e), 'utf8');
  // Titre publié (sur la ligne de l'épisode 100, comme les autres lots), accroche, question et titre de recherche.
  const marque = "  100: 'Mon IA a démissionné 📄',";
  if (!pub.includes(marque)) throw new Error('repère des titres introuvable dans ' + PUB);
  const deja = new RegExp(`(\\b${e.n}: )(['"])(?:\\\\.|(?!\\2).)*\\2`);
  if (e.remplace && deja.test(pub.slice(0, pub.indexOf('const ACCROCHES')))) pub = pub.replace(deja, `${e.n}: "${q(c.titre)}"`);
  else pub = pub.replace(marque, `${marque} ${e.n}: "${q(c.titre)}",`);
  ajoute('ACCROCHES', e.n, c.pitch);
  ajoute('QUESTIONS', e.n, c.question);
  if (c.recherche) ajoute('RECHERCHE', e.n, c.recherche);
  // Studio : import et clé visible dans la liste des épisodes.
  const court = c.titre.replace(/\s*\p{Extended_Pictographic}.*$/u, '').trim();
  if (e.remplace && app.includes(`import A${e.n} from`)) { app = app.replace(new RegExp(`"${e.n}\\. [^"]*": A${e.n},`), `"${e.n}. ${q(court)}": A${e.n},`); console.log(`remplacé : ${f}`); continue; }
  app = app.replace("import A100 from", `import A${e.n} from '../${f}';\nimport A100 from`);
  const dernier = Math.max(...[...app.matchAll(/"(\d+)\. [^"]*": A\d+,/g)].map((m) => Number(m[1])));
  app = app.replace(new RegExp(`(\\n\\s+)("${dernier}\\. [^"]*": A${dernier},)`), (_, sp, l) => `${sp}${l}${sp}"${e.n}. ${q(court)}": A${e.n},`);
  console.log(`créé : ${f}`);
}
writeFileSync(PUB, pub, 'utf8');
writeFileSync(APP, app, 'utf8');
const nums = episodes.map((e) => e.n);
console.log(`\nImporté. Ensuite :\n  node build.mjs\n  node tools/controle-episodes.mjs ${Math.min(...nums)} ${Math.max(...nums)}\n  node tools/audit-temps.mjs\n  puis l'audit de cadrage dans le Studio.`);
