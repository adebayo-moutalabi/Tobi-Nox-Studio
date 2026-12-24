// Lecteur de scénario : lit histoire.txt ligne par ligne et le joue dans la chambre.
// Une ligne = une instruction. Terminer par « & » pour lancer la suivante sans attendre.
import * as THREE from 'three';
import { createDecors } from './lieux.js';
import { createFoule } from './figurants.js';
import { computeBoundsTree, acceleratedRaycast } from 'three-mesh-bvh';
import { mount, putDown } from './scenes.js';
import { exportVideo, save, tick } from './exporter.js';
import { mountVoices } from './voices.js';
import { nomFichier } from './publications.js';
import { mountPublications } from './publications-ui.js';
import { prononce } from './prononciation.js';
import { voixEssai } from './voix-essai.js';
import { mountWriter } from './writer.js';
import { TONS } from './tones.js';
import { envelope, ralentir } from './talk.js';
import { createLook } from './look.js';
import { playSfx, voie } from './sound.js';
import { createProjection } from './projection.js';
import { createCouette } from './couette.js';
import { createTelephone } from './telephone.js';
import { createSouris } from './souris.js';
import { createFrappe } from './frappe.js';
import { createPrises, caresseEcran } from './prises.js';
import { createPaleur } from './paleur.js';
import { createClaque } from './claque.js';
import { createMoustique } from './moustique.js';
import { createCahier } from './cahier.js';
import { createCapuche } from './capuche.js';
import { createStylo } from './stylo.js';
import { createAccessoires } from './accessoires.js';
import { createFeuille } from './feuille.js';
import { createMainsVisage } from './mains-visage.js';
import { createPorteTelephone } from './porte-telephone.js';
import { createLueurs } from './lueurs.js';
import { createLinge } from './linge.js';
import { devant } from './mains.js';
import { GUIDES } from './guides.js';
import { dessinePastille, dessineFin } from './serie.js';
import { gestures } from './mocap.js';
import { unlockGestures, syncGestures, forgetGestures } from './gestes-prives.js';
import { mountSauvegarde } from './sauvegarde.js';

const TAU_ALARM = Math.PI * 4; // deux éclats par seconde
const readTime = (s, max) => Math.min(max, 1.2 + 0.18 * (s.match(/\S+/g) || []).length); // temps de lecture d'un écran
const GESTES = {
  saluer: 'wave', oui: 'nod', non: 'no', epaules: 'shrug', reflechir: 'think', montrer: 'point', applaudir: 'clap', pouce: 'thumb',
  viens: 'come', stop: 'stop', gratter: 'scratch', consterne: 'facepalm', regarder: 'look', etirer: 'stretch', saluerbas: 'bow', sauter: 'jump', victoire: 'cheer', compter: 'count', ecrire: 'ecrit', brandir: 'brandit',
  tete: 'tete', soupir: 'soupir', col: 'col', menton: 'menton', penche: 'penche', fige: 'fige', doigt: 'doigt', frotte: 'frotte', ciel: 'ciel', moi: 'moi', montre_poignet: 'montre', bailler: 'bailler', poing: 'poing', supplie: 'supplie', tempes: 'tempes', abattu: 'abattu', torse: 'torse', incline: 'incline', hanches: 'hips', croise: 'crossed',
};
const VARIANTES = { montrer: ['montrer', 'viens'], non: ['non', 'stop'], oui: ['oui', 'pouce'] };
const OBJETS = { papier: 'paper', livre: 'book', gourde: 'bottle', tasse: 'mug', telephone: 'phone', sac: 'bag', stylo: 'pen', baskets: 'baskets', carte: 'card' };
const LIEUX = {
  gauche: [-0.12, 0.62], milieu: [0.26, 0.42], droite: [0.62, 0.1], // une ligne dégagée, à l'écart des jambes de Tobi : personne ne se cache derrière un autre
  centre: [0.1, 0.2], tapis: [0.1, -0.3], fenetre: [0, -1.6], lit: [0.12, 0.35], bureau: [0.42, -0.46], pc: [0.35, -0.5], armoire: [0.6, 0.4],
  frigo: [0.5, 1.24], tableau: [0.12, -1.38], miroir: [-0.42, -1.5], couloir: [0, 1.9], porte: [0, 2.72], chevet: [-0.2, 0.62],
};
// Places en hauteur pour les Aînés, avec apparait : x, y, z
const PERCHOIRS = { bureau: [0.96, 0.745, -0.6], chaise: [0.42, 0.365, -1.05], lit: [-0.72, 0.63, 0.72], rebord: [-0.05, 0.9, -1.85], bout: [0.98, 0.745, -0.28], voisin: [1.0, 0.745, -0.5], fond: [1.06, 0.745, -0.65], ecran: [0.93, 0.745, -1.38], lit1: [-0.64, 0.63, -0.08], lit2: [-0.64, 0.63, 0.27], lit3: [-0.64, 0.63, 0.62], flotte: [1.08, 1.06, -1.2] }; // flotte : au-dessus du PC, pour Gemini // posés sur la vraie hauteur du meuble, à côté des objets (contrôle : tools/audit-traverse.js)
// position caméra, cible, focale
const PLANS = {
  large: [[0.05, 1.55, 2.75], [0, 0.9, -1.9], 58],
  bureau: [[-0.3, 1.55, -1.72], [0.85, 0.92, -0.75], 62],
  lit: [[0.1, 2.15, -1.7], [-0.75, 0.62, 0.25], 62],
  couche: [[-0.6, 2.0, -0.7], [-0.95, 0.7, 0.42], 40], // Tobi allongé, visage et buste vus d'au-dessus
  fenetre: [[0.1, 1.3, 0.7], [0, 0.95, -1.9], 52],
  frigo: [[-0.35, 1.95, 1.3], [0.9, 0.6, 1.2], 62],
  sortie: [[-0.1, 1.55, 0.95], [0.05, 1.1, 3], 46],
  porte: [[0, 1.5, -0.9], [0, 1.0, 3], 44],
  file: [[0.36, 1.5, 1.75], [-0.08, 1.2, 4.4], 58], // depuis l'entrée, par-dessus l'épaule de Tobi : la file du couloir (FOULE)
  miroir: [[0.72, 1.7, -0.4], [-0.7, 1.15, -1.5], 54],
  dessus: [[-4.2, 6.6, 6.6], [0, 0.6, 0.3], 26],
  clavier: [[0.66, 1.2, -1.5], [1.0, 0.8, -1.02], 42],
  pc: [[0.42, 1.0, -1.05], [1.06, 0.86, -1.05], 46],
  ecran: [[0.8, 1.02, -0.66], [1.1, 0.92, -1.05], 44],
  agent: [[0.05, 1.45, 1.45], [-0.1, 1.1, 3.4], 34], // la porte ouverte, Tobi écarté : qui attend dans le couloir (FOULE 1 extincteur)
  etagere: [[0.46, 1.4, -0.42], [1.15, 1.48, -0.74], 36], // l'étagère au-dessus du bureau, le paquet posé dessus (MUG pose)
  bouton: [[0.8, 1.1, -1.14], [0.87, 0.8, -0.62], 38], // la main au-dessus du bouton rouge (MULTIPRISE pose)
  sol: [[-0.3, 0.55, 1.62], [0.3, 0.5, -0.2], 52], // Tobi au sol sur le tapis, à sa hauteur (TOBI geste pompes)
  horloge: [[0.0, 1.9, -0.9], [0.95, 0.9, -1.35], 56], // Tobi au bureau vu de derrière, l'heure sur le second ordinateur
  hublot: [[-0.05, 0.78, 1.1], [0.77, 0.5, 1.06], 52], // laverie : le hublot de la machine du bas, arrêtée, le linge oublié dedans
  projection: [[0.6, 1.2, 0.7], [-0.7, 1.1, 0.7], 42], // Nox et ce qu'il projette, cadrés selon sa place
  bureauduo: [[0.2, 1.5, -1.74], [0.66, 1.08, -0.5], 64], // Tobi debout au bureau, penché vers l'Aîné posé dessus
  telephone: [[0.6, 1.08, -0.4], [0.822, 0.754, -0.4], 32], // le téléphone posé sur le bureau, lu d'au-dessus (TELEPHONE)
  reveil: [[0.8, 1.17, -1.6], [1.31, 1.015, -1.71], 34], // l'heure sur le second ordinateur
  souris: [[0.6, 1.16, -0.76], [0.95, 0.88, -0.36], 48], // la souris poussée devant Nox
  face: [[1.36, 1.24, -1.36], [0.5, 1.02, -1.0], 50], // Tobi à son bureau, vu de face par-dessus le PC
  poste: [[1.3, 1.46, -1.8], [0.65, 0.95, -0.7], 66], // depuis la fenêtre : Tobi au PC à droite, Nox au bout du bureau à gauche
  panneau: [[0.6, 1.4, 0.7], [-0.7, 1.4, 0.7], 42], // l'image projetée, de plus près, pour lire un détail
  conseil: [[0.1, 1.5, -0.2], [0.98, 0.98, -0.88], 58], // Tobi face aux IA réunies sur le bureau
  bout: [[0.6, 1.17, -0.75], [0.965, 0.905, -0.32], 47], // Nox au bout du bureau, de près ; assez loin de Tobi assis, sinon la caméra entre dans sa joue
  // Le face-à-face au bureau (NOX apparait voisin, TOBI pivote) : la caméra reste toujours du même côté de leur ligne de regard, celui de la chambre.
  devant: [[1.33, 1.38, -1.84], [0.73, 0.99, -0.805], 55], // par-dessus le PC : Tobi de face à son écran, Nox qui le fixe derrière
  complice: [[1.36, 1.3, -1.62], [0.62, 1.0, -0.92], 43], // le même, plus serré sur Tobi
  champ: [[1.16, 1.24, -0.18], [0.62, 1.06, -1.0], 40], // Tobi de face, la tête de Nox en amorce en bas à droite
  contrechamp: [[0.1, 1.28, -0.78], [1.0, 0.97, -0.5], 32], // Nox en pied, vu depuis Tobi
  visage: [[0.72, 1.17, -0.12], [0.49, 1.1, -1.0], 31], // Tobi en gros plan, dans l'axe de Nox
  regard: [[0.56, 1.1, -0.72], [0.99, 0.97, -0.5], 32], // Nox en gros plan, dans l'axe de Tobi
  cote: [[-0.9, 1.35, 0.5], [0.69, 0.96, -0.77], 39], // les deux de profil, le bureau entre eux
  main: [[0.58, 1.16, -0.3], [0.92, 0.8, -0.85], 31], // la main sur la souris, l'écran au-dessus
  clicnox: [[0.4, 1.2, -0.66], [0.94, 0.895, -0.5], 33], // la main de Nox sur la souris, devant lui (NOX apparait voisin)
  lecture: [[0.6, 0.99, -1.05], [1.08, 0.9, -1.05], 36], // le message affiché sur le PC, assez gros pour un téléphone
  attable: [[1.32, 1.27, -0.62], [0.55, 1.1, -0.9], 56], // Tobi assis face au bureau, redressé, qui répond aux IA
  ia: [[0.98, 1.34, -0.56], [1.02, 0.97, -1.34], 46], // Claude à gauche du PC, Gemini qui flotte au-dessus
  alibi: [[1.32, 1.36, -0.62], [0.66, 1.07, -1.03], 53], // Tobi face au bureau, téléphone en main
  debout: [[0.95, 1.5, -1.87], [0.62, 1.01, -0.4], 58], // Tobi debout devant le PC (TOBI marche pc), Nox au bout du bureau, l'écran au premier plan
  syndicat: [[0.2, 1.04, 0.0], [-0.7, 1.0, 0.32], 50], // Nox au milieu, les deux autres à ses côtés
  greve: [[0.5, 1.42, -0.62], [-0.86, 1.08, 0.3], 52], // les trois IA alignées sur le lit, la pancarte derrière elles
  selfie: [[0.655, 1.03, -0.74], [0.862, 0.754, -0.793], 38], // le téléphone à côté du PC : Tobi se voit dedans (TELEPHONE miroir)
  guerre: [[-0.3, 1.52, -1.75], [0.62, 1.22, -0.28], 60], // depuis la fenêtre : Tobi de dos, le radar au mur, Nox et Claude dessous
  confie: [[0.1, 1.4, 0.4], [0.68, 1.03, -0.62], 57], // Tobi tend son téléphone à Nox, les deux de profil (TOBI telephone tend)
  tapote: [[0.6, 1.14, -0.04], [0.87, 0.9, -0.44], 38], // la main de Nox sur l'écran tendu
  reflet: [[-0.24, 1.66, -0.72], [0.42, 1.42, -0.12], 40], // par-dessus l'épaule de Tobi : il se voit dans son téléphone (TOBI selfie) ; la place suit le téléphone
  defense: [[1.34, 1.33, -0.93], [0.6, 1.09, -1.0], 47], // Tobi assis face au bureau, vu par-dessus son PC
  penche: [[1.27, 1.13, -0.98], [0.46, 1.2, -0.48], 62], // Tobi penché sur le bureau, vu d'en bas (TOBI appuie bureau)
  reveille: [[0.76, 1.36, -0.36], [-0.42, 1.2, -0.13], 47], // Tobi assis au bord du lit, de face
  voisins: [[0.3, 1.2, -0.16], [0.98, 0.94, -0.29], 38], // Nox au bout du bureau, un Aîné posé à côté de lui (apparait fond)
  dossier: [[1.0, 1.3, -0.7], [0.95, 0.9, -1.36], 38], // Claude à gauche du PC, de près (apparait ecran)
  choque: [[1.24, 1.28, -0.7], [0.7, 1.17, -1.0], 48], // Tobi assis face au bureau, en gros plan, dans l'axe d'attable
  menace: [[1.24, 1.26, -1.86], [0.55, 1.08, -0.62], 58], // par-dessus la tête de l'Aîné posé à gauche du PC : Tobi debout qui le pointe
  garde: [[1.02, 1.45, -1.35], [0.16, 1.18, -0.32], 58], // Tobi debout sur le tapis, de face
  joue: [[0.66, 1.48, -1.28], [0.14, 1.45, -0.32], 38], // le même en gros plan, la joue gauche vers nous
  bilan: [[1.32, 1.36, -1.42], [0.22, 1.05, -0.82], 62], // par-dessus l'épaule de Tobi et le linge de sa chaise : Nox et sa projection
  star: [[0.28, 1.14, -0.4], [1.04, 0.92, -0.56], 40], // un Aîné posé au fond, de face, Nox à côté sans le cacher
  paix: [[0.32, 1.1, -1.0], [0.92, 0.92, -1.35], 38], // un Aîné près du PC
  leve: [[0.62, 1.36, -1.5], [-0.42, 0.98, -0.1], 56], // du bureau vers le lit : Tobi se lève et vient vers nous
  entree: [[-0.95, 1.32, 0.8], [0.28, 0.82, -0.72], 50], // par-dessus Nox posé sur le lit : Tobi va s'asseoir sur sa chaise
  linge: [[-0.05, 1.2, -1.86], [0.33, 0.98, -1.02], 68], // Tobi se retourne vers le linge accroché au dossier de sa chaise
  chevet: [[0.6, 0.78, 0.12], [-0.55, 0.5, 0.62], 52], // Nox au pied du lit, Tobi sous la couette derrière lui
  chaussettes: [[0.3, 0.6, 1.5], [0.1, 0.42, -0.3], 44], // Tobi debout, des pieds à la main
  ardoise: [[0.76, 1.5, -0.32], [0.29, 1.2, -1.8], 49], // Tobi qui écrit au tableau, vu par-dessus son épaule droite
  tableau: [[0.42, 1.2, -0.9], [0.42, 1.07, -1.84], 42], // tout le tableau dans la largeur du format vertical, le texte lisible
};
const plain = (s) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

// Découpe une réplique en lignes courtes, sans jamais dépasser le cadre.
function chunk(text) {
  const words = text.split(/\s+/), groups = [];
  let start = 0, size = 0;
  words.forEach((w, i) => {
    if (i > start && (size + w.length > 22 || /[.?!…]$/.test(words[i - 1]))) { groups.push([start, i]); start = i; size = 0; }
    size += w.length + 1;
  });
  groups.push([start, words.length]);
  return { words, groups, chars: text.length + 1 };
}

export function parseStory(text) {
  const out = [];
  text.split(/\r?\n/).forEach((raw, i) => {
    let line = raw.trim();
    if (!line || line.startsWith('#')) return;
    const free = line.endsWith('&');
    if (free) line = line.slice(0, -1).trim();
    const direct = /^DIRECT\s/.test(line);
    if (direct) line = line.slice(7).trim();
    const [first, ...rest] = line.split(/\s+/);
    const ecran = first === 'CLONE'; // le clone de Tobi parle depuis le PC, avec la voix de Tobi
    const who = ecran ? 'tobi' : /^(TOBI|NOX|CLAUDE|CODEX|GEMINI|CENTI)$/.test(first) ? first.toLowerCase() : null;
    const verb = plain(who ? rest.shift() || '' : first);
    let text = verb === 'projette' ? line.replace(/^\S+\s+\S+\s*/, '') : rest.join(' '), tone = null; // une projection garde ses espaces insécables : « 3 / 100 » ne se coupe pas
    const t = verb === 'dit' && text.match(/^\(([^)]+)\)\s*(.*)$/);
    if (t) { tone = plain(t[1]).replace(/[\s-]/g, ''); text = t[2]; }
    const spoken = text.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '$2'); // [affiché|prononcé]
    text = text.replace(/\[([^|\]]+)\|([^\]]+)\]/g, '$1');
    out.push({ n: i + 1, who, verb, args: rest, text, spoken, tone, free, direct, raw: line, ...(ecran ? { ecran } : {}) });
  });
  return out;
}

// À qui parle-t-il ? Un prénom appelé dans la réplique, sinon celui à qui il répond (le dernier qui a parlé), sinon celui qui parle ensuite.
// Un prénom cité au milieu d'une phrase ne compte pas.
const APPEL = /(?:^|[.!?…]\s+|,\s*)(Nox|Tobi|Claude|Codex|Gemini|Centi)\b\s*(?:Code\s*)?(?=[,.!?…:]|$)/g; // « Nox, … » ou « …, Claude ! » : pas « insulter Claude ! »
function adresse(list) {
  const lines = list.filter((c) => c.verb === 'dit' && c.who && !c.ecran), tout = list.filter((c) => c.verb === 'dit' && c.who);
  lines.forEach((c, i) => {
    const names = [...c.text.matchAll(APPEL)].map((m) => m[1].toLowerCase()).filter((n) => n !== c.who);
    const prev = lines.slice(0, i).reverse().find((x) => x.who !== c.who);
    const suivant = lines[i + 1]; // une question s'adresse à celui qui va répondre
    c.to = names[names.length - 1] || (/\?\s*[»"]?\s*$/.test(c.text) && suivant && suivant.who !== c.who ? suivant.who : null) || prev?.who || lines.slice(i + 1).find((x) => x.who !== c.who)?.who || null;
    if (c.who === 'tobi' && !names.length && tout[tout.indexOf(c) + 1]?.ecran) c.to = 'clone'; // son clone répond juste après : c'est à lui qu'il parle
  });
  // Un plan à deux réunit celui qui parle ensuite et celui à qui il parle (à trois, c'était parfois le voisin).
  list.forEach((c, i) => {
    if (c.verb !== 'plan') return;
    const k = plain(c.args[0] || ''), qui = plain(c.args[1] || ''), l = list.slice(i + 1).find((x) => x.verb === 'dit' && x.who);
    if (!['duo', 'ots', 'reaction'].includes(k) || !l || l.tel) return;
    c.avecId = !qui || qui === l.who || qui === 'puis' ? l.to : qui === l.to ? l.who : null;
  });
}

export function createPlayer(v, ui) {
  const actor = (id) => v.actors.find((a) => a.id === id);
  // Avec qui parle-t-il ? Le dernier qui a parlé, sinon le plus proche.
  let lastTalk = null;
  const ecranPC = { id: 'clone', name: 'Tobi-GPT', eyeUp: 0, hero: { root: v.room.laptop.group, bones: { head: v.room.laptop.ecran }, talking: false } }; // l'écran du PC, comme quelqu'un que l'on regarde
  const partner = (a) => {
    if (lastTalk && lastTalk !== a && lastTalk.hero.root.visible) return lastTalk;
    const near = v.actors.filter((x) => x !== a && x.hero.root.visible).sort((p, q) => v.pos(p).distanceTo(v.pos(a)) - v.pos(q).distanceTo(v.pos(a)));
    return near[0] || v.actors.find((x) => x !== a);
  };
  const room = v.room;
  const decors = createDecors(room, v.scene); // laverie, kebab, BU : voir src/lieux.js
  { const base = room.update; room.update = (dt) => { base(dt); decors.update(dt); }; }
  let talkTo = null, grosOf = null, lowShot = false, shotN = 0, hiddenForShot = [];
  let running = false, stopped = false, auto = false, track = null, trackT = 0, drift = 0, closing = false, playT0 = 0;
  const subtitles = [], clips = [], sfxList = [], musicCuts = [];
  const look = createLook(v);
  const robot = v.actors.find((a) => a.id === 'nox'); // un geste de Tobi assis s'arrête avant Nox
  for (const x of v.actors) x.hero.avoid = [{ x0: 0.78, x1: 1.4, z0: -1.88, z1: -0.12, top: 0.745 }, ...(v.room.chair ? [{ objet: v.room.chair, x0: -0.17, x1: 0.17, z0: -0.29, z1: -0.2, top: 0.77, bas: 0.36, assis: () => !!x.hero.seat }] : []), ...(x.id === 'tobi' && robot ? [{ objet: robot.hero.root, x0: -0.1, x1: 0.1, z0: -0.1, z1: 0.1, get top() { return robot.hero.root.position.y + 0.42; }, get bas() { return robot.hero.root.position.y; }, assis: () => !(x.hero.seat === 'chair' && x.hero.motion.bras) }] : [])]; // le bureau, puis le dossier de la chaise
  // Le soir est l'ambiance par défaut : ses effets sont préparés dès l'ouverture, pas pendant l'export.
  look.setMood('soir');
  look.warm();
  let discret = false; // SONS discrets : aucun bruit ajouté tout seul par les écrans, et le téléphone vibre au lieu de sonner
  const autoSfx = (type) => { if (!discret) sfx(type); else if (type === 'bip') sfx('vibre'); };
  const sfx = (type) => {
    if (ffing) return;
    if (sfxList.some((x) => x.type === type && Math.abs(x.start - (v.simTime - playT0)) < 0.35)) return; // le même bruit deux fois d'affilée (BRUIT projecteur puis NOX projette) : un seul suffit
    sfxList.push({ type, start: v.simTime - playT0 });
    if (!offline) { audioCtx ||= new AudioContext(); playSfx(audioCtx, audioCtx.destination, type, audioCtx.currentTime + 0.005); }
  };
  let voices = [], lineIdx = 0, offline = false, ffing = false, cap = null, audioCtx = null;
  const lens = () => (v.camera.aspect < 1 ? 1.3 : 1); // en vertical, on ouvre un peu le cadre
  async function fast(c) { // joue une action sans la montrer : le temps de la vidéo ne bouge pas
    ffing = true; v.hold = true;
    const t0 = v.simTime; let done = false, err = null;
    Promise.resolve().then(() => run(c)).catch((e) => { err = e; }).finally(() => { done = true; });
    for (let n = 0; !done && n < 4000; n++) { v.step(1 / 30, true); await tick(); }
    track = null; playT0 += v.simTime - t0;
    ffing = false; v.hold = false;
    if (err) throw err;
  }
  const pending = new Set();

  // --- Réalisateur : champ-contrechamp quand ils parlent, panoramique quand ils marchent
  const ray = new THREE.Raycaster();
  // Les visées de caméra testent la chambre des dizaines de fois par plan : sans cet index, chaque plan bloquait l'image plusieurs secondes.
  // Tout objet de la chambre peut cacher un personnage : tableau, portes, chaise, frigo, volet...
  let blockers = [];
  function findBlockers() { // relevé au début de chaque lecture : les objets posés au sol comptent aussi
    v.scene.updateMatrixWorld(true); // un décor qui vient d'être posé n'a pas encore ses vraies places : la caméra passait à travers ses meubles au premier plan
    unfadeAll(true); // les meubles estompés pendant la lecture précédente reviennent
    const skip = new Set(v.actors.map((x) => x.hero.root)); skip.add(v.camera);
    blockers = [];
    const walk = (o) => {
      if (skip.has(o) || o.visible === false) return;
      if (o.isMesh && !o.isInstancedMesh && !o.isSkinnedMesh && o.name !== 'dehors' && o.name !== 'miroir' && o.geometry?.attributes.position) {
        if (!o.geometry.boundsTree) { o.geometry.computeBoundsTree = computeBoundsTree; o.geometry.computeBoundsTree({ indirect: true }); }
        o.raycast = acceleratedRaycast; blockers.push(o);
      }
      o.children.forEach(walk);
    };
    walk(v.scene);
  }
  const eyes = (a) => { const h = a.hero.bones.head.getWorldPosition(new THREE.Vector3()); h.y += a.eyeUp; return h; };
  const clear = (from, to) => {
    const d = to.clone().sub(from), L = d.length();
    ray.set(from, d.normalize()); ray.far = L;
    return ray.intersectObjects(blockers, false).length === 0;
  };
  const inside = (c) => c.x > -1.34 && c.x < 1.34 && c.z > -1.84 && c.z < 2.9 && c.y > 0.25 && c.y < 2.42;
  // Caméra vivante : arrivée en douceur, léger arc, avancée lente et souffle de caméra à l'épaule.
  let shot = null, shotSide = 1;
  const fx = { zoom: 0, zoomK: 0, punch: 0, punchK: 0, shake: 0, whip: 0, whipNext: false, tilt: 0 }; // effets demandés par le script
  const shoot = (pos, target) => {
    shotSide = -shotSide; shot = { pos: pos.clone(), target: target.clone(), t: 0, side: shotSide };
    if (fx.whipNext) { fx.whipNext = false; fx.whip = 1; } // panoramique filé : le nouveau plan arrive en balayant
  };
  const camVec = new THREE.Vector3(), camUp = new THREE.Vector3(0, 1, 0);
  function moveShot(dt) {
    shot.t += dt;
    const t = shot.t, land = 1 - (1 - Math.min(1, t / 0.32)) ** 3, slow = 1 - Math.exp(-t / 2.2), arc = shot.calme ? 0.35 : 1; // à deux, un grand arc ferait sortir l'épaule du cadre
    camVec.copy(shot.pos).sub(shot.target).multiplyScalar(1 + 0.055 * (1 - land) - (shot.calme ? 0.045 : 0.07) * slow).applyAxisAngle(camUp, arc * shot.side * (0.035 * (1 - land) + 0.05 * slow));
    const n = v.simTime, sway = (a, b) => Math.sin(n * a) + 0.5 * Math.sin(n * b + 0.7);
    v.camera.position.copy(shot.target).add(camVec);
    v.camera.position.x += 0.0035 * sway(1.3, 2.9); v.camera.position.y += 0.003 * sway(1.1, 2.3); v.camera.position.z += 0.0035 * sway(0.9, 2.1);
    v.controls.target.copy(shot.target); v.controls.target.x += 0.0022 * sway(0.8, 1.9); v.controls.target.y += 0.0022 * sway(1.2, 2.7);
    fx.punchK += (fx.punch - fx.punchK) * (1 - Math.exp(-dt / 0.045)); // zoom sec de 7 %
    fx.zoomK = fx.zoom ? Math.min(0.24, fx.zoomK + dt * 0.055) : 0; // zoom lent, jusqu'au plan suivant
    if (fx.zoomK) v.camera.position.lerp(shot.target, fx.zoomK);
    if (fx.punchK > 0.001) v.camera.position.lerp(shot.target, 0.07 * fx.punchK);
    if (fx.whip > 0) { // le plan arrive en balayant : la cible part de côté et revient très vite
      const side = new THREE.Vector3().subVectors(shot.target, v.camera.position).cross(camUp).normalize();
      v.controls.target.addScaledVector(side, 0.9 * fx.whip * fx.whip * shot.side);
      fx.whip = Math.max(0, fx.whip - dt / 0.2);
    }
    if (fx.shake > 0) { // secousse : coup à la porte, cri, basses du voisin
      const s = 0.03 * fx.shake;
      v.camera.position.x += s * Math.sin(n * 71); v.camera.position.y += s * Math.sin(n * 53 + 1); v.controls.target.x += s * 0.6 * Math.sin(n * 61 + 2);
      fx.shake = Math.max(0, fx.shake - dt / 0.5);
    }
    v.controls.update();
  }
  v.afterCamera = () => { couette.bras(); if (fx.tilt && shot && running && !track) v.camera.rotateZ(fx.tilt); }; // contre-plongée dramatique, penchée de 4°
  // Comme sur un tournage : un meuble qui passe devant l'objectif est retiré le temps du plan.
  // On ne touche ni aux murs ni au sol (trop grands), ni à ce qui est près du personnage (le lit ou le bureau où il est assis).
  let propsHidden = [];
  // Un meuble devant l'objectif devient presque transparent (12 %) en douceur, puis revient dès que la vue est dégagée.
  const FADE = 0.12;
  const mats = (o) => (Array.isArray(o.material) ? o.material : [o.material]);
  function fadeProp(o) {
    if (!o.userData.fadeBase) {
      o.userData.fadeBase = o.material;
      o.material = Array.isArray(o.material) ? o.material.map((m) => m.clone()) : o.material.clone();
      for (const m of mats(o)) { m.transparent = true; m.depthWrite = false; m.userData.op0 = m.opacity; }
      o.userData.fadeK = 1;
    }
    o.userData.fadeTo = FADE; if (!o.userData.faded) o.userData.ombre = o.castShadow; o.userData.faded = true; o.castShadow = false;
    const zone = /^(?:mobilier|bois)_(.+)$/.exec(o.name)?.[1], poignees = zone && o.parent?.children.find((x) => x.name === 'quinc_' + zone); if (poignees && !poignees.userData.faded) fadeProp(poignees); // les poignées partent avec leur meuble
    if (!propsHidden.includes(o)) propsHidden.push(o);
  }
  function unfadeAll(now) {
    for (const o of propsHidden) { o.userData.fadeTo = 1; o.userData.faded = false; if (now) { o.userData.fadeK = 1; restoreProp(o); } }
    if (now) propsHidden = [];
  }
  function restoreProp(o) { if (o.userData.fadeBase) { o.material = o.userData.fadeBase; o.userData.fadeBase = null; o.castShadow = o.userData.ombre ?? true; } }
  function fadeStep(dt) {
    propsHidden = propsHidden.filter((o) => {
      const u = o.userData; if (!u.fadeBase) return false;
      u.fadeK += (u.fadeTo - u.fadeK) * (1 - Math.exp(-dt / 0.06)); // environ 0,15 s
      if (u.fadeTo === 1 && u.fadeK > 0.985) { restoreProp(o); return false; }
      for (const m of mats(o)) m.opacity = (m.userData.op0 ?? 1) * u.fadeK;
      return true;
    });
  }
  const bigMesh = (o) => { o.geometry.computeBoundingBox?.(); const b = o.geometry.boundingBox, sc = o.getWorldScale(new THREE.Vector3()); if (!b) return true; const d = b.getSize(new THREE.Vector3()).multiply(sc); return Math.max(d.x, d.y, d.z) > 2.2; };
  function clearProps(c, target, fov) {
    unfadeAll(false);
    if (!blockers.length) return;
    const f = target.clone().sub(c), L = f.length(); f.normalize();
    const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), upv = new THREE.Vector3().crossVectors(right, f);
    const th = Math.tan((fov * Math.PI) / 360), tw = th * v.camera.aspect;
    for (let i = -3; i <= 3; i++) for (let j = -3; j <= 3; j++) {
      ray.set(c, f.clone().addScaledVector(right, (j / 3.2) * tw).addScaledVector(upv, (i / 3.2) * th).normalize()); ray.far = L * 0.6;
      for (const h of ray.intersectObjects(blockers, false)) {
        const o = h.object;
        if (!o.visible || h.point.y < 0.06 || o.userData.faded || o === room.walls || bigMesh(o)) continue;
        fadeProp(o);
      }
    }
  }
  function aim(pos, target, fov) {
    room.chair.visible = !room.chairGone;
    v.camera.fov = fov * lens(); v.camera.updateProjectionMatrix();
    v.controls.minDistance = 0.1; v.controls.target.copy(target); v.camera.position.copy(pos); v.controls.update();
    clearProps(pos, target, v.camera.fov);
    for (const o of propsHidden) o.userData.fadeK = o.userData.fadeTo; fadeStep(0); // à la coupe, le meuble est déjà retiré ou déjà revenu : le fondu se voyait au début du plan
    { const t = actor('tobi'), p = v.pos(t); if (!t.hero.seat && Math.hypot(p.x - LIEUX.tableau[0], p.z - LIEUX.tableau[1]) < 0.3) room.chair.visible = false; } // il écrit au tableau : le dossier de la chaise coupait l'image
    shoot(pos, target);
  }
  // Cadrage : la tête garde toujours de l'air au-dessus d'elle. Les murs sont traversables pour reculer.
  const room2 = (c) => c.x > -1.32 && c.x < 1.32 && c.z > -1.8 && c.z < 2.85 && c.y > 0.14 && c.y < 2.4; // toujours dans la pièce : à travers un mur, on voyait l'envers du décor
  const seen = (c, p) => { const d = p.clone().sub(c), L = d.length(); ray.set(c, d.normalize()); ray.far = L - 0.12; return ray.intersectObjects(blockers, false).length === 0; };
  const blocks = (b, c, p) => { // l'autre personnage ne doit pas passer devant l'objectif
    if (!b.hero.root.visible) return false;
    const line = new THREE.Line3(c, p), o = new THREE.Vector3();
    const big = b.id === 'tobi', e = eyes(b), r = big ? 0.3 : b.extra ? 0.3 : 0.17;
    return (big ? [0, 0.35, 0.7, 1.05, 1.4].map((d) => e.clone().setY(Math.max(0.08, e.y - d))).concat(v.pos(b).clone().setY(0.1)) : [e, e.clone().setY(e.y - 0.16)]).some((x) => { line.closestPointToPoint(x, true, o); return o.distanceTo(x) < r; });
  };
  // La caméra ne se place jamais dans un autre personnage.
  const chairClear = (c) => c.y > 1.05 || Math.hypot(c.x - room.chair.position.x, c.z - room.chair.position.z) > 0.42;
  const chairAhead = (c, p) => { // le dossier ne doit pas passer devant celui qu'on filme
    const C = room.chair.position, dx = p.x - c.x, dz = p.z - c.z, t = Math.max(0, Math.min(1, ((C.x - c.x) * dx + (C.z - c.z) * dz) / (dx * dx + dz * dz || 1)));
    return Math.hypot(c.x + dx * t - C.x, c.z + dz * t - C.z) < 0.34 && Math.hypot(p.x - C.x, p.z - C.z) > 0.45;
  };
  const chairTaken = () => v.actors.some((x) => x.hero.seat && Math.hypot(v.pos(x).x - room.chair.position.x, v.pos(x).z - room.chair.position.z) < 0.45);
  const free = (c, a) => (!chairTaken() || chairClear(c)) && v.actors.every((x) => x === a || !x.hero.root.visible || (x.id === 'tobi' ? Math.hypot(c.x - v.pos(x).x, c.z - v.pos(x).z) > 0.62 : eyes(x).distanceTo(c) > 0.38)); // ses bras bougent : on garde de la marge
  const unblock = (a) => {
    const c = v.camera.position, near = v.actors.filter((x) => x !== a && x.hero.root.visible && (x.id === 'tobi' ? Math.hypot(c.x - v.pos(x).x, c.z - v.pos(x).z) <= 0.42 : eyes(x).distanceTo(c) <= (x.hero.off ? 0.7 : 0.38)));
    for (const x of near) { x.hero.root.visible = false; hiddenForShot.push(x); }
  };
  let seulAvec = null; // PLAN projection : Nox seul avec son image, même pendant qu'il parle
  const isole = () => { if (seulAvec) for (const x of v.actors) if (x !== seulAvec && x.hero.root.visible) { x.hero.root.visible = false; hiddenForShot.push(x); } };
  const showHidden = () => { for (const x of hiddenForShot) x.hero.root.visible = true; hiddenForShot = []; };
  // Un meuble ne doit pas boucher le haut et le centre de l'image. Le bas peut montrer le lit ou le bureau où le personnage est assis.
  function clearFrame(c, target, fov) {
    const f = target.clone().sub(c), L = f.length(); f.normalize();
    const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), upv = new THREE.Vector3().crossVectors(right, f);
    const th = Math.tan((fov * Math.PI) / 360), tw = th * v.camera.aspect, free = !chairTaken();
    let hits = 0;
    for (let i = -1; i <= 3; i++) for (let j = -2; j <= 2; j++) {
      const d = f.clone().addScaledVector(right, (j / 2.6) * tw).addScaledVector(upv, (i / 3.6) * th).normalize();
      ray.set(c, d); ray.far = L * 0.55;
      if (ray.intersectObjects(blockers, false).some((h) => h.point.y > 0.06 && !(free && h.object.parent === room.chair))) hits += 1;
    }
    return hits <= 2;
  }
  function frame(a, tight, front) {
    const b = talkTo || partner(a), H = eyes(a), big = a.id === 'tobi', up = new THREE.Vector3(0, 1, 0), others = v.actors.filter((x) => x !== a);
    const near = !a.carried && !b.carried && b.hero.root.visible && eyes(b).sub(H).setY(0).length() > 0.3;
    const fwd = new THREE.Vector3(0, 0, 1).applyQuaternion(a.hero.root.quaternion).setY(0);
    if (talkTo && !a.hero.seat && !a.spot && a.faceYaw != null) fwd.set(Math.sin(a.faceYaw), 0, Math.cos(a.faceYaw)); // il va se tourner : on filme déjà son visage
    if (a.extra) fwd.set(0, 0, 1); // sans partenaire, un logo se filme côté porte, là où il y a du recul
    const toB = eyes(b).sub(H).setY(0).normalize(), across = !front && near && (a.extra || (a.id === 'tobi' && a.hero.seat) || fwd.clone().normalize().dot(toB) > 0.35); // face à face, ou côte à côte ?
    // Assis, son corps ne tourne pas : si l'autre est derrière lui, on filme là où son visage peut vraiment aller (57° de cou), pas la direction de l'autre.
    let visage = null;
    if (near && !a.extra && (a.hero.seat || a.spot)) { const f = fwd.clone().normalize(); let e = Math.atan2(f.z * toB.x - f.x * toB.z, f.dot(toB)); if (Math.abs(e) > 2 && (a.cou?.y || 0) * e < 0) e = -e; /* pile derrière lui : son cou reste du côté où il est déjà (voir cou, src/viewer.js) */ if (Math.abs(e) > 1) visage = f.applyAxisAngle(up, Math.sign(e)); }
    const to = (visage ? visage.clone().add(fwd.clone().normalize()) : across ? (a.id === 'tobi' && a.hero.seat ? toB.clone().add(fwd.clone().normalize().multiplyScalar(1.4)) : toB) : fwd).normalize(); // assis, on reste du côté de son visage
    a.look = near ? b : a.extra ? a.look : null; if (near) b.look = a; // face à face, ils se regardent ; côte à côte, celui qui écoute tourne la tête
    const top = H.y + (big ? 0.24 : 0.2);
    // En vertical, le cadre est étroit : la largeur vaut 0,56 fois la hauteur. On recule pour garder le corps entier, les gestes et un peu de décor.
    const tall = v.camera.aspect < 1;
    const span = tall ? (tight ? (big ? 1.55 : a.extra ? 1.2 : 1.05) : (big ? 1.95 : a.extra ? 1.55 : 1.4)) : tight ? (big ? 0.9 : a.extra ? 0.9 : 0.72) : (big ? 1.4 : a.extra ? 1.2 : 1.02); // les logos sont plus larges que hauts : le cadre vertical doit les contenir
    // On filme du côté où il regarde : d'abord de trois quarts face, et seulement s'il n'y a aucune place, de plus loin sur le côté.
    const look3 = (visage ? visage.clone() : near && !a.extra ? toB.clone().multiplyScalar(0.7).add(fwd.clone().normalize().multiplyScalar(0.3)) : fwd.clone()).normalize();
    const standing = !a.extra && near && !a.hero.seat && !a.spot; // debout, il s'ouvre vers la caméra : on peut le filmer de plus loin
    const good = a.extra ? [] : standing ? [0.1, -0.35] : [0.5, 0.15];
    const passes = [...good.map((n) => [n, true]), ...good.map((n) => [n, false]), ...(a.extra ? [[-2, true], [-2, false]] : [[-0.1, true], [-0.1, false]])]; // visage et image dégagée d'abord ; jamais de dos ici, la suite tourne autour de lui
    for (const [need, clean] of passes) for (const [fov, k] of tall ? [[42, 1], [54, 1], [66, 1], [54, 0.88], [66, 0.88], [74, 0.8]] : [[32, 1], [42, 1], [54, 1], [42, 0.85], [54, 0.85], [54, 0.72]]) { // la pièce est étroite : on ouvre l'objectif avant de se rapprocher
      const sp = span * k, dist = sp / (2 * Math.tan((fov * Math.PI) / 360)), mid = a.extra ? Math.max(H.y + 0.02, 0.3) : Math.max(top + sp * 0.13 - sp / 2, 0.3); // un petit logo au sol : la caméra reste à sa hauteur, au-dessus du plancher
      for (const ang of across ? [0.6, -0.6, 0.8, -0.8, 1, -1, 1.25, -1.25] : [0.3, -0.3, 0.55, -0.55, 0.85, -0.85, 1.15, -1.15]) {
        const c = H.clone().addScaledVector(to.clone().applyAxisAngle(up, ang), dist); c.y = mid + (big ? 0.05 : 0.03) - (lowShot ? sp * 0.2 : 0);
        const camDir = c.clone().sub(H).setY(0).normalize();
        if ((standing ? camDir.dot(toB) : camDir.dot(look3)) < need) continue;
        if (clean && !clearFrame(c, new THREE.Vector3(H.x, mid, H.z), fov)) continue;
        const side = new THREE.Vector3(c.z - H.z, 0, H.x - c.x).normalize().multiplyScalar(sp * (tall ? 0.26 : a.extra ? 0.24 : 0.36)); // les bords du cadre restent dégagés aussi
        const low = Math.max(0.2, mid - sp * 0.3), corner = (s) => H.clone().addScaledVector(side, s).setY(low); // et le bas de l'image, où un meuble passerait devant
        if (room2(c) && free(c, a) && clear(H, c) && seen(c, H) && seen(c, H.clone().setY(H.y - (big ? 0.3 : 0.14))) && seen(c, H.clone().add(side)) && seen(c, H.clone().sub(side)) && (!tall || (seen(c, corner(1)) && seen(c, corner(-1)))) && seen(c, H.clone().setY(H.y + (big ? 0.16 : 0.1))) && !others.some((x) => blocks(x, c, H) || ((a.id === 'nox' || a.extra) && x.id === 'tobi' && (blocks(x, c, H.clone().add(side)) || blocks(x, c, H.clone().sub(side)))))) { // Nox et les logos sont petits : le corps de Tobi ne doit pas manger le plan
          aim(c, new THREE.Vector3(H.x, mid, H.z), fov / lens());
          if (!chairTaken() && (!chairClear(c) || chairAhead(c, v.pos(a)))) room.chair.visible = false; // comme sur un tournage : on retire la chaise vide qui gênerait le plan
          if (!near) a.faceYaw = Math.atan2(c.x - v.pos(a).x, c.z - v.pos(a).z);
          if (standing) { const open = toB.clone().lerp(camDir, camDir.dot(toB) < 0.2 ? 0.85 : 0.6); a.faceYaw = Math.atan2(open.x, open.z); } // comme au théâtre : de trois quarts, jamais de profil
          a.cheat = standing ? 0.55 : a.id === 'tobi' ? (near ? 0.5 : 0) : 0.65; b.cheat = 0; // Nox et les logos tournent toujours le visage vers nous // assis aussi, il ne plonge pas la tête vers Nox
          return;
        }
      }
    }
    if (a.extra && !front) { frame(a, tight, true); return; } // pas de place côté partenaire : on filme le logo de face
    // Dernier recours : celui qui parle doit être à l'image. On tourne autour de lui jusqu'à trouver une vue dégagée, avant tout plan large.
    // D'abord toutes les vues de face, quitte à sortir du plan celui qui gêne ; de dos seulement s'il n'y a vraiment rien d'autre.
    for (const dos of [false, true]) for (const [fov, k, strict] of [[54, 1, true], [66, 1, true], [66, 0.85, true], [74, 0.8, true], [66, 1, false], [74, 0.8, false]]) {
      const sp = span * k, dist = sp / (2 * Math.tan((fov * Math.PI) / 360)), mid = Math.max(a.extra ? H.y + 0.02 : top + sp * 0.13 - sp / 2, 0.3);
      for (let i = dos ? 9 : 0; i < (dos ? 16 : 9); i++) {
        const c = H.clone().addScaledVector(fwd.clone().normalize().applyAxisAngle(up, ((i % 2 ? 1 : -1) * Math.ceil(i / 2) * Math.PI) / 8), dist); c.y = mid + 0.03;
        const edge = new THREE.Vector3(c.z - H.z, 0, H.x - c.x).normalize().multiplyScalar(0.16);
        if (room2(c) && free(c, a) && clear(H, c) && seen(c, H) && seen(c, H.clone().add(edge)) && seen(c, H.clone().sub(edge)) && seen(c, H.clone().setY(H.y - 0.1)) && !(strict && others.some((x) => blocks(x, c, H)))) {
          aim(c, new THREE.Vector3(H.x, mid, H.z), fov / lens());
          if (!strict) for (const x of others) if (x.id !== 'tobi' && blocks(x, c, H)) { x.hero.root.visible = false; hiddenForShot.push(x); }
          if (!a.extra && !a.hero.seat && !a.spot && !a.goal) { a.faceYaw = Math.atan2(c.x - H.x, c.z - H.z); a.cheat = 0.65; } // debout, il se tourne vers nous plutôt que d'être filmé de dos
          return;
        }
      }
    }
    cut('large');
  }
  const closeUp = (a) => frame(a, true);
  // Plans à deux (23 décembre 2026) : large à deux et par-dessus l'épaule. On essaie des places tout autour d'eux et on garde la meilleure :
  // les deux têtes dans la zone visible des Shorts, le visage de celui qui parle vers nous, la plus petite tête la plus grande possible.
  const essai2 = new THREE.PerspectiveCamera();
  const TETE = (x) => (x.id === 'tobi' ? { r: 0.17, haut: 0.24, bas: 0.2 } : { r: 0.13, haut: 0.17, bas: 0.14 });
  const auSol = (p) => p.setY(0).normalize();
  const versAutre = (x, y) => (x.hero.seat || x.spot ? auSol(new THREE.Vector3(0, 0, 1).applyQuaternion(x.hero.root.quaternion)) : auSol(eyes(y).sub(eyes(x)))); // assis, son corps ne tourne pas : seul son vrai côté compte
  // Quand il finit de parler, sa tête avance ou recule de 10 cm : elle ne doit pas venir cacher l'autre.
  const bouge = (x, c, p) => {
    if (!x.hero.root.visible) return false;
    const big = x.id === 'tobi', av = auSol(new THREE.Vector3(0, 0, 1).applyQuaternion(x.hero.root.quaternion)), l = new THREE.Line3(c, p), o = new THREE.Vector3(), e = eyes(x);
    return [-0.12, 0, 0.12].some((d) => (big ? [0.05, -0.3, -0.55] : [0.02]).some((y) => { const q = e.clone().addScaledVector(av, big ? d : d * 0.4); q.y += y; l.closestPointToPoint(q, true, o); return o.distanceTo(q) < (big ? 0.28 : 0.17); }));
  };
  function place2(a, b, epaule) {
    const H = eyes(a), P = eyes(b), up = new THREE.Vector3(0, 1, 0), dir = auSol(H.clone().sub(P)), cote = new THREE.Vector3().crossVectors(dir, up), m = H.clone().lerp(P, 0.5);
    const fa = versAutre(a, b), fb = versAutre(b, a), tall = v.camera.aspect < 1, xMax = tall ? 0.7 : 0.92, hautMax = tall ? 0.62 : 0.8, basMin = tall ? -0.55 : -0.8;
    const places = [], bas = Math.min(H.y, P.y), haut = Math.max(H.y, P.y);
    if (epaule) for (const ray2 of [0.45, 0.6, 0.78, 0.98, 1.2, 1.45]) for (const an of [0.2, 0.38, 0.56, 0.78, 1.02, 1.28]) for (const s of [1, -1]) for (const y of [-0.06, 0.1, 0.26, 0.42]) places.push(P.clone().addScaledVector(dir, -ray2 * Math.cos(an)).addScaledVector(cote, ray2 * Math.sin(an) * s).setY(P.y + y));
    else for (let n = 0; n < 24; n++) for (const d of [1.1, 1.4, 1.7, 2, 2.3, 2.7]) for (const y of [bas, m.y, haut, haut + 0.25]) places.push(m.clone().addScaledVector(dir.clone().applyAxisAngle(up, (n * Math.PI) / 12), d).setY(y + 0.02));
    const bons = [], q = new THREE.Vector3(), droite = new THREE.Vector3(), hautCam = new THREE.Vector3(), devant = new THREE.Vector3();
    essai2.aspect = v.camera.aspect;
    for (const c of places) {
      if (!room2(c) || !free(c, null)) continue;
      const da = c.distanceTo(H), db = c.distanceTo(P), va = auSol(c.clone().sub(H)), vb = auSol(c.clone().sub(P)), ka = va.dot(fa), kb = vb.dot(fb);
      if (ka < (a.hero.seat ? 0.15 : -0.1) || (!epaule && kb < -0.15 && (b.hero.seat || b.spot)) || (epaule && (db > da * 0.85 || db < 0.58))) continue;
      for (const fov of epaule ? [42, 50, 58, 66] : [42, 50, 58, 66, 72]) {
        const th = Math.tan((fov * Math.PI) / 360), tw = th * essai2.aspect, tgt = (epaule ? H : m).clone();
        essai2.fov = fov; essai2.updateProjectionMatrix(); essai2.position.copy(c);
        let boite = null, xa = 0, xb = 0, ya = 0, yb = 0;
        for (let tour = 0; tour < 4; tour++) {
          essai2.up.copy(up); essai2.lookAt(tgt); essai2.updateMatrixWorld(true);
          essai2.matrixWorld.extractBasis(droite, hautCam, devant);
          const L = c.distanceTo(tgt), B = { x0: 9, x1: -9, y0: 9, y1: -9 };
          for (const x of [a, b]) {
            const T = TETE(x), C = x === a ? H : P, d = x === a ? da : db;
            q.copy(C).project(essai2); const X = q.x, Y = q.y, rx = T.r / (tw * d);
            if (x === a) { xa = X; ya = Y; } else { xb = X; yb = Y; }
            if (x === b && epaule) continue; // l'épaule peut sortir du cadre
            B.x0 = Math.min(B.x0, X - rx); B.x1 = Math.max(B.x1, X + rx); B.y0 = Math.min(B.y0, Y - T.bas / (th * d)); B.y1 = Math.max(B.y1, Y + T.haut / (th * d));
          }
          boite = B; if (tour === 3) break;
          const cx = (B.x0 + B.x1) / 2, but = epaule ? (xb > xa ? -0.28 : 0.2) : tall ? -0.1 : 0;
          tgt.addScaledVector(droite, (cx - but) * tw * L).addScaledVector(hautCam, (B.y1 - hautMax) * th * L);
        }
        if (boite.x0 < -0.86 || boite.x1 > xMax + 0.12 || boite.y1 > hautMax + 0.06 || boite.y0 < basMin) continue;
        const ta = TETE(a).r / (th * da), tb = TETE(b).r / (th * db), larg = (ta + tb) / essai2.aspect; // taille des têtes à l'image
        if (epaule ? Math.abs(xb - xa) < 0.85 * larg || Math.abs(xb) < 0.42 || Math.abs(xb) > 0.82 || yb < -0.78 || yb > 0.8 || tb > 0.62 : Math.max(xa, xb) > xMax || (Math.abs(xb - xa) < larg + 0.05 && Math.abs(yb - ya) < 1.5 * (ta + tb))) continue; // les deux têtes ne se touchent pas // l'épaule : au moins la moitié de sa tête à l'image
        const w = (b.id === 'tobi' ? 0.25 : 0.13) / (tw * db), dosPlace = (Math.min(1, xb + w) - Math.max(-1, xb - w)) / 2; // part de l'image prise par celui qui est de dos
        if (epaule && dosPlace > 0.75) continue;
        const note = epaule ? -0.7 * dosPlace + 2.2 * Math.min(ta, 0.3) + 0.5 * ka - 0.35 * Math.abs(Math.abs(xb) - 0.72) - Math.max(0, tb - 0.4) : 3 * Math.min(ta, tb, 0.2) + Math.min(ta, 0.24) + 0.4 * Math.min(ka, 0.6) + 0.3 * Math.min(kb, 0.3) - (kb < -0.55 ? 0.2 : 0);
        bons.push({ c, tgt, fov, note: note - 0.003 * (fov - 42) - 0.5 * Math.max(0, c.y - haut - 0.08) }); // une vue trop plongeante écrase les personnages
      }
    }
    bons.sort((x, y) => y.note - x.note);
    const autres = v.actors.filter((x) => x !== a && x !== b), gardes = [];
    for (const x of bons) {
      const c = x.c, pas = new THREE.Vector3(c.z - H.z, 0, H.x - c.x).normalize().multiplyScalar(0.09), larges = [1, -1].map((s) => c.clone().addScaledVector(pas, s));
      if (larges.some((p) => !clear(c, p) || !clear(p, c) || !clear(H, p))) continue; // la caméra bouge un peu pendant le plan : elle garde de la place de chaque côté
      const bord = (C, l) => new THREE.Vector3(c.z - C.z, 0, C.x - c.x).normalize().multiplyScalar(l), cache = (C, X) => { const e = bord(C, TETE(X).r + 0.03); return !seen(c, C) || !seen(c, C.clone().add(e)) || !seen(c, C.clone().sub(e)) || !seen(c, C.clone().setY(C.y - (X.id === 'tobi' ? 0.3 : 0.14))); };
      if (!clear(H, c) || !clear(P, c) || cache(H, a) || (!epaule && cache(P, b)) || (epaule && !clear(c, P)) || blocks(b, c, H) || bouge(b, c, H) || (!epaule && (blocks(a, c, P) || bouge(a, c, P))) || autres.some((y) => blocks(y, c, H) || blocks(y, c, P))) continue;
      x.note -= 0.05 * encombre(c, x.tgt, x.fov); gardes.push(x);
      if (gardes.length >= 24) break; // les meilleures places dégagées suffisent
    }
    return gardes.sort((x, y) => y.note - x.note)[0] || null;
  }
  // Combien de meubles passent devant l'objectif, sur toute l'image ? (0 à 35)
  function encombre(c, target, fov) {
    const f = target.clone().sub(c), L = f.length(); f.normalize();
    const right = new THREE.Vector3().crossVectors(f, new THREE.Vector3(0, 1, 0)).normalize(), upv = new THREE.Vector3().crossVectors(right, f), th = Math.tan((fov * Math.PI) / 360), tw = th * v.camera.aspect;
    let n = 0;
    for (let i = -3; i <= 3; i++) for (let j = -2; j <= 2; j++) {
      ray.set(c, f.clone().addScaledVector(right, (j / 2.1) * tw).addScaledVector(upv, (i / 3.2) * th).normalize()); ray.far = L * 0.5;
      if (ray.intersectObjects(blockers, false).some((h) => h.point.y > 0.06)) n++;
    }
    return n;
  }
  // Ils se parlent, mais restent ouverts vers la caméra, comme au théâtre.
  function ouvre(a, b) {
    const c = v.camera.position;
    for (const [x, y, k] of [[a, b, 0.5], [b, a, 0.3]]) {
      x.look = y; x.cheat = x.id === 'tobi' ? (x === a ? 0.5 : 0.25) : x === a ? 0.6 : 0.4;
      if (x.hero.seat || x.spot || x.goal) continue;
      const vers = auSol(eyes(y).sub(eyes(x))), cam = auSol(c.clone().sub(eyes(x))), o = vers.clone().lerp(cam, vers.dot(cam) < -0.3 ? 0.78 : k); // dos à nous, il se retourne presque entièrement x.faceYaw = Math.atan2(o.x, o.z);
    }
  }
  let plan2 = null; // les deux personnages du plan à deux en cours
  function aDeux(a, b, epaule) {
    if (!a || !b || a === b || !a.hero.root.visible || !b.hero.root.visible || a.carried || b.carried || a.hero.seat === 'lie' || b.hero.seat === 'lie') return false;
    const x = place2(a, b, epaule); if (!x) return false;
    aim(x.c, x.tgt, x.fov / lens()); shot.calme = true; plan2 = [a, b, epaule]; ouvre(a, b);
    if (epaule) b.cheat = 0; // de dos : il regarde vraiment l'autre
    if (!chairTaken() && (!chairClear(x.c) || chairAhead(x.c, v.pos(a)) || (!epaule && chairAhead(x.c, v.pos(b))))) room.chair.visible = false;
    return true;
  }
  const talkShot = (a) => frame(a, false);
  // Un déplacement : la caméra suit celui qui bouge (jamais de plan vide sur la porte ou sur quelqu'un d'autre).
  // Un long trajet est raccourci comme au montage : on le voit partir, puis on coupe sur son arrivée.
  async function trajet(a, dest, run, free) {
    const walk = v.walkTo(a, dest, run).then(() => { if (track === a) track = null; });
    if (free && !auto) return walk;
    follow(a);
    const sp = (a.speed || [1.1, 3])[run ? 1 : 0]; // Nox marche quatre fois moins vite que Tobi : on coupe selon la durée du trajet, pas sa longueur
    if (v.pos(a).distanceTo(dest) / sp < 1.3) return walk;
    let done = false; walk.then(() => { done = true; });
    await Promise.race([walk, v.wait(0.8)]);
    if (!done && a.goal) {
      const rest = a.pathRest || [], end = (rest.length ? rest[rest.length - 1] : a.goal).clone().setY(0);
      const prev = (rest.length >= 2 ? rest[rest.length - 2] : rest.length ? a.goal : v.pos(a)).clone().setY(0);
      const seg = end.clone().sub(prev), len = seg.length();
      if (end.distanceTo(v.pos(a)) > Math.min(0.8, sp * 1.2) && len > 0.05) {
        const dir = seg.normalize(), pre = end.clone().addScaledVector(dir, -Math.min(0.45, sp * 0.6, len));
        a.pathRest = null; a.goal = end; a.pathYaw = null;
        a.hero.root.position.set(pre.x, a.hero.root.position.y, pre.z); a.hero.root.rotation.y = Math.atan2(dir.x, dir.z);
        follow(a); // nouvel angle : c'est une coupe, pas un saut
      }
    }
    return walk;
  }
  const ANCHORS = [[0.1, 1.75, 2.7], [0.6, 1.95, -1.7], [-0.35, 1.9, -1.7], [0.2, 1.8, 1.35], [-0.35, 1.8, 0.75]].map((p) => new THREE.Vector3(...p));
  function follow(a) {
    const H = eyes(a);
    const c = ANCHORS.filter((p) => clear(H, p)).sort((p, q) => Math.abs(p.distanceTo(H) - 2.2) - Math.abs(q.distanceTo(H) - 2.2))[0] || ANCHORS[0];
    aim(c, H.clone().add(new THREE.Vector3(0, -0.3, 0)), 50);
    track = a;
  }
  // Alarme (rouge qui clignote) et lumière froide de salle d'examen
  const alarm = new THREE.PointLight('#ff2a2a', 0, 7, 1.2); alarm.position.set(0, 2.3, 0.2); alarm.visible = false; v.scene.add(alarm);
  const cold = new THREE.PointLight('#a9c8ff', 1.4, 8, 1.1); cold.position.set(0, 2.35, -0.2); cold.visible = false; v.scene.add(cold);
  const foule = createFoule(v.scene);
  // TOBI fume : il réfléchit trop fort, de petits nuages sortent de son front.
  const puffs = [], puffGeo = new THREE.IcosahedronGeometry(1, 1); let smoker = null, puffT = 0, puffN = 0;
  // Assis, la posture enregistrée debout tombait sur les genoux : les poignets sont placés devant le buste, où qu'il soit.
  function devantSoi(a, pose) {
    const M = a.hero.mains; if (!M || a.id !== 'tobi') return;
    const tant = () => a.hero.motion.pose === pose, q = a.hero.root.quaternion, sens = (...d) => new THREE.Vector3(...d).normalize().applyQuaternion(q).toArray();
    const [R, L] = pose === 'crossed'
      ? [{ p: devant(a.hero, 0.1, -0.13, 0.235), doigts: sens(1, 0.25, -0.35), pouce: sens(0, 1, 0.2), courbe: 0.35 }, { p: devant(a.hero, -0.1, -0.2, 0.175), doigts: sens(-1, 0.1, -0.3), pouce: sens(0, 1, 0.1), courbe: 0.6 }]
      : [{ p: devant(a.hero, -0.055, -0.2, 0.27), doigts: sens(0.25, 0.8, 0.55), pouce: sens(1, 0, -0.1) }, { p: devant(a.hero, 0.075, -0.225, 0.25), doigts: sens(-0.35, 0.8, 0.5), pouce: sens(-1, 0, -0.1), courbe: 0.45 }];
    M.pose('R', { ...R, tant, penche: 0 }); M.pose('L', { ...L, tant, penche: 0 });
  }
  function fumer(dt) { // des boules low-poly opaques : les images transparentes laissaient des carrés noirs dans l'ombrage
    if (smoker && !ffing) {
      puffT -= dt;
      if (puffT <= 0) {
        puffT = 0.12; puffN++;
        const m = new THREE.Mesh(puffGeo, new THREE.MeshStandardMaterial({ color: '#f3f3f5', emissive: '#8f939c', emissiveIntensity: 0.55, roughness: 1, flatShading: true })), h = eyes(smoker), side = Math.sin(puffN * 2.4);
        m.position.set(h.x + 0.08 * side, h.y + 0.12, h.z + 0.05 * Math.cos(puffN * 1.7)); m.userData = { t: 0, dx: 0.08 * side, k: 0.8 + 0.4 * Math.abs(Math.cos(puffN * 1.1)) };
        m.scale.setScalar(0.001); m.rotation.set(puffN, puffN * 2, 0); v.scene.add(m); puffs.push(m);
      }
    }
    for (let i = puffs.length - 1; i >= 0; i--) {
      const m = puffs[i], u = m.userData; u.t += dt / 1.1;
      if (u.t >= 1) { m.removeFromParent(); m.material.dispose(); puffs.splice(i, 1); continue; }
      m.position.y += 0.26 * dt; m.position.x += u.dx * dt; m.rotation.z += dt; m.scale.setScalar(0.042 * u.k * Math.min(1, u.t * 5) * Math.min(1, (1 - u.t) * 2.2) * (0.7 + 0.6 * u.t)); // il gonfle, puis se dissipe
    }
  }
  const projo = createProjection(v.scene);
  const couette = createCouette(v.scene), telephone = createTelephone(v.scene, () => v.renderer), souris = createSouris(v), frappe = createFrappe(v), prises = createPrises(v), paleur = createPaleur(actor('tobi').hero);
  const visageDeTobi = (o, f, h) => { const t = actor('tobi').hero.bones.head; t.updateWorldMatrix(true, false); t.localToWorld(o.set(0, 0.17, 0.02)); f.set(0, 0, 1).transformDirection(t.matrixWorld); h.set(0, 1, 0).transformDirection(t.matrixWorld); };
  const claque = createClaque(v, { sfx }), moustique = createMoustique(v, claque.joue), cahier = createCahier(v), linge = createLinge(room);
  const capuche = createCapuche(actor('tobi').hero), stylo = createStylo(v), mainsVisage = createMainsVisage(v), porte = createPorteTelephone(v, telephone, sfx), lueurs = createLueurs(v), accessoires = createAccessoires(v, sfx), feuille = createFeuille(v.scene);
  const point = (nom, lieu) => { const o = new THREE.Object3D(); o.name = nom; return { id: nom, name: nom, eyeUp: 0, baisse: 1, place: () => { lieu(o.position); o.updateMatrixWorld(true); }, hero: { root: o, bones: { head: o }, talking: false } }; }; // un objet que l'on regarde comme quelqu'un
  const REGARDS = { fenetre: point('fenetre', (o) => o.set(0.05, 1.5, -1.98)), mug: point('mug', (o) => o.set(1.15, 1.5, -0.725)), feuille: point('feuille', (o) => feuille.regard(o)), telephone: point('telephone', (o) => telephone.regard(o)), chaise: point('chaise', (o) => linge.regard(o)), plafond: point('plafond', (o) => o.set(0.55, 2.15, -0.5)), radar: point('radar', (o) => o.set(1.25, 1.62, -0.45)), porte: point('porte', (o) => o.set(0.02, 1.5, 2.7)), sweat: point('sweat', (o) => { const t = actor('tobi').hero; t.bones.chest.getWorldPosition(o); o.addScaledVector(new THREE.Vector3(0, 0, 1).transformDirection(t.root.matrixWorld), 0.3); o.y -= 0.12; }) };
  let baskets = null; // couleurs d'origine des chaussures, gardées pendant qu'il est en chaussettes
  function chausse(oui) {
    const g = actor('tobi').hero.meshes.body.geometry, P = g.attributes.position, C = g.attributes.color;
    if (oui) { if (baskets) { C.array.set(baskets); C.needsUpdate = true; baskets = null; } return; }
    if (baskets) return; baskets = C.array.slice();
    const c = new THREE.Color('#dcdad4');
    for (let i = 0; i < P.count; i++) if (P.getY(i) < 0.115) { const k = 0.92 + 0.08 * Math.abs(Math.sin(i * 1.7)); C.setXYZ(i, c.r * k, c.g * k, c.b * k); }
    C.needsUpdate = true;
  }
  v.onFrame = (dt) => {
    ui.tick?.(dt);
    foule.update(dt); fumer(dt); projo.update(dt); couette.update(dt); telephone.update(dt); souris.update(dt); frappe.update(dt); prises.update(dt); porte.update(dt); mainsVisage.update(dt); accessoires.update(dt); stylo.update(dt); lueurs.update(dt); paleur.update(dt); claque.update(dt); cahier.update(dt); moustique.update(dt); for (const r of Object.values(REGARDS)) r.place();
    if (reflet) vueReflet(); if (enMain) { vueMain(enMain++ < 5 ? 1 : 1 - Math.exp(-dt * 40)); }
    fadeStep(dt);
    if (alarm.visible) alarm.intensity = Math.sin(v.simTime * TAU_ALARM) > 0 ? 9 : 0.4;
    look.update(dt);
    if (cap) { // sous-titres : une ligne courte, le mot prononcé surligné
      const f = Math.min(0.999, (v.simTime - cap.t0) / cap.dur) * cap.chars;
      let i = 0, n = 0;
      while (i < cap.words.length - 1 && n + cap.words[i].length + 1 <= f) { n += cap.words[i].length + 1; i++; }
      const g = cap.groups.find((x) => i >= x[0] && i < x[1]);
      ui.caption({ words: cap.words.slice(g[0], g[1]), active: i - g[0], color: cap.color });
    }
    if (shot && running && !track) moveShot(dt);
    if (!track) return;
    const H = eyes(track).add(new THREE.Vector3(0, track.id === 'tobi' ? -0.3 : 0.05, 0));
    v.controls.target.lerp(H, 1 - Math.exp(-dt * 2.6)); v.controls.update();
    trackT += dt;
    if (trackT > 0.7) { trackT = 0; if (!clear(eyes(track), v.camera.position)) follow(track); } // obstacle : changement d'angle
  };

  // Le plan reflet suit le téléphone que Tobi tient : la caméra est derrière son épaule et regarde l'écran.
  let reflet = false, pasAvant = null, mainsNext = '';
  function vueReflet() {
    const T = actor('tobi').hero, t = telephone.regard(new THREE.Vector3()), h = T.bones.head.getWorldPosition(new THREE.Vector3()), y = T.root.rotation.y, f = new THREE.Vector3(Math.sin(y), 0, Math.cos(y)), d = new THREE.Vector3(-f.z, 0, f.x); // devant lui, à sa droite
    aim(h.addScaledVector(f, -0.34).addScaledVector(d, 0.37).setY(t.y + 0.1), t.addScaledVector(d, -0.03), 31);
  }
  // L'écran que Tobi tient, plein cadre : la caméra est à la place de ses yeux et suit le téléphone. Lui n'est pas filmé : si près, ses doigts cachaient le texte.
  let enMain = 0; const vueC = new THREE.Vector3(), vueU = new THREE.Vector3(), vueN = new THREE.Vector3();
  function vueMain(k = 1) {
    const c = new THREE.Vector3(), u = new THREE.Vector3(), n = new THREE.Vector3(); telephone.axes(c, u, n); vueC.lerp(c, k); vueU.lerp(u, k).normalize(); vueN.lerp(n, k).normalize();
    actor('tobi').hero.root.visible = false; aim(vueC.clone().addScaledVector(vueN, 0.27).addScaledVector(vueU, -0.012), vueC.clone().addScaledVector(vueU, 0.004), 24);
  }
  function cut(name) {
    const p = PLANS[name] || PLANS.large;
    room.chair.visible = !room.chairGone;
    v.camera.fov = p[2] * lens(); v.camera.updateProjectionMatrix();
    v.controls.minDistance = 0.1;
    v.controls.target.set(...p[1]); v.camera.position.set(...p[0]);
    v.controls.update();
    if (name === 'dessus') shot = null; else shoot(v.camera.position, v.controls.target);
  }
  const place = (a, [x, z]) => a.hero.root.position.set(x, 0, z);
  // Un personnage perché (bureau, lit, rebord) saute au sol avant de marcher ou de suivre quelqu'un.
  async function toGround(a) {
    const r = a.hero.root;
    if (a.carried || r.parent !== v.scene || r.position.y < 0.05) return;
    if (a.hero.seat) await v.stand(a);
    const out = new THREE.Vector3(r.position.x, 0, r.position.z).multiplyScalar(0.8); // un pas vers le milieu de la pièce
    await v.hop(a, out, r.rotation.y);
    r.position.y = 0;
  }
  async function reset() {
    for (const a of v.actors) {
      a.follow = null; a.goal = null; a.look = null; a.gel = a.sens = false; a.hero.motion.clearPose();
      if (a.id === 'nox' && a.carried) await putDown(v);
      await v.leave(a);
      if (a.hero.seat) await v.stand(a);
      v.stash(a); if (a.bag) { v.drop(a, a.bag); }
      a.hero.setExpression('neutre');
    }
    room.setShutter(false); room.lamp.intensity = 0; room.sillBag.visible = true; room.laptop.clear('Notes de cours.docx'); room.chair.visible = !room.chairGone;
    room.entryDoor.rotation.y = 0; room.fridgeDoor.rotation.y = 0;
    place(actor('tobi'), [0, 0.2]); place(actor('nox'), [0.3, 0.5]);
    actor('tobi').hero.root.visible = true; actor('nox').hero.root.visible = true;
    for (const a of v.actors) if (a.extra) { a.hero.root.visible = false; place(a, [0, 2.4]); }
    alarm.visible = false; cold.visible = false; foule.set(0); enMain = 0;
    room.group.children.forEach((o) => { if (o.name === 'mobilier_objets') o.visible = true; }); room.chairGone = false; room.chair.visible = true;
    v.tidy('pen'); v.tidy('baskets'); couette.range(); porte.range(); telephone.range(); capuche.met(false); { const tel = v.item('phone')?.obj; if (tel) tel.visible = true; } reflet = false; pasAvant = null; mainsNext = ''; stylo.range(); mainsVisage.range(); accessoires.range(); feuille.range(); lueurs.range(); souris.range(); prises.range(); if (v.room.chair && !v.actors.some((a) => a.hero.seat)) { v.room.chair.rotation.y = Math.PI / 2; v.room.chair.position.x = 0.42; } for (const a of v.actors) { a.fixe = null; a.hero.mains?.range(); a.hero.sourire?.(false); } paleur.range(); claque.range(); cahier.range(); moustique.range(); linge.range(); chausse(true); smoker = null; projo.stop(); seulAvec = null; room.board.efface(); discret = false; for (const p of puffs.splice(0)) p.removeFromParent();
    for (const a of v.actors) { a.ralenti = 0; a.cheat = a.id === 'tobi' ? 0.5 : 0; a.ecrit = false; if (a.hero.off) { a.hero.off = a.hero.peek = a.hero.veille = false; a.hero.grey = false; a.hero.setExpression('neutre'); } if (a.glitch) { a.glitch = false; a.hero.grey = false; a.hero.root.rotation.z = 0; } }
    lastTalk = null; v.navOn = true; drama = false; otsOf = null; lensNext = false; ensuite = null; pendant = []; plan2 = null; fx.punch = 0; fx.punchK = 0; fx.shake = 0; fx.whip = 0; fx.whipNext = false; fx.tilt = 0;
    for (const a of v.actors) a.lens = false;
  }
  // Horloge de l'histoire, affichée sur le second ordinateur. Règles complètes : CHARTE_SCRIPTS.md, « Heure et date ».
  // Sans indication, l'heure et la date sont stables pour un épisode et restent dans une plage neutre.
  // Dès que le script parle d'une heure ou d'un jour, il doit les imposer avec HEURE et DATE : tools/audit-temps.mjs le vérifie.
  const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const PLAGES = { soir: [20 * 60, 210], jour: [13 * 60, 300], matin: [7 * 60, 240], nuit: [2 * 60, 150] }; // début en minutes, durée
  const NOMBRES = { deux: 2, trois: 3, quatre: 4, cinq: 5, six: 6, sept: 7, huit: 8, neuf: 9, dix: 10 };
  const clockText = (t) => `${String(Math.floor(t / 60) % 24).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
  let clockSeed = 1, clockMood = 'soir', clockFixed = false, jumps = 0, today = { wd: 0, day: 1, month: 10 };
  const clock = (mood = clockMood) => { const [start, span] = PLAGES[mood], r = (clockSeed * 2654435761 + jumps * 40503) >>> 0; return clockText(start + (r % span)); };
  const dateText = () => `${JOURS[today.wd]} ${today.day} ${MOIS[today.month]}`;
  function setClock(text) { // au début de chaque lecture
    clockSeed = [...text].reduce((h, c) => (h * 31 + c.charCodeAt(0)) >>> 0, 7);
    jumps = 0; clockMood = 'soir'; clockFixed = false;
    today = { wd: clockSeed % 7, day: 1 + (clockSeed % 27), month: 10 };
    room.lock.set({ time: clock(), day: '', date: dateText(), fixed: false });
  }
  function advanceDays(n) {
    today.wd = (today.wd + n) % 7; today.day += n;
    if (today.day > 28) { today.day -= 28; today.month = (today.month + 1) % 12; }
  }
  function daysIn(title) { // combien de jours passent, d'après le titre de l'écran
    const t = plain(title), m = /(\d+|\p{L}+) jours? plus tard/u.exec(t);
    if (m) return Number(m[1]) || NOMBRES[m[1]] || 1;
    if (/semaine (plus tard|suivante)/.test(t)) return 7;
    return /lendemain|suivante|vingt-quatre|24 h/.test(t) ? 1 : 0;
  }
  function timeJump(title, big) { // les pages s'envolent, et le second écran suit l'histoire
    sfx('whoosh');
    jumps += 1; advanceDays(daysIn(title));
    const t = plain(title), exact = /^(\d{1,2}) h (\d{2})$/.exec(big), same = /vingt-quatre|24 h/.test(t);
    const time = exact ? `${exact[1].padStart(2, '0')}:${exact[2]}` : same ? undefined : clock(/matin/.test(t) ? 'matin' : /\bnuit\b/.test(t) ? 'nuit' : /\bsoir\b/.test(t) ? 'soir' : clockMood);
    clockFixed = !!exact;
    room.lock.set({ ...(time ? { time } : {}), date: dateText(), fixed: clockFixed, ...(/^jour\s/i.test(big) ? { day: big } : {}) });
    return v.wait(2.3);
  }
  const limits = []; // bulles de limite encore affichées
  const clearLimits = () => { for (const sp of limits.splice(0)) sp.removeFromParent(); for (const a of v.actors) a.hero.root.traverse((m) => { if (m.material?.userData?.base) m.material.color.copy(m.material.userData.base); }); };
  let pendant = []; // PENDANT 45% TOBI pivote bureau : un mouvement qui tombe au milieu de la prochaine réplique
  let ouverture = false, ensuite = null; // ouverture : rideau fermé au tout début ; ensuite : coupe prévue pendant la prochaine réplique
  let drama = false, otsOf = null, lensNext = false; // contre-plongée tenue, plan par-dessus l'épaule tenu, regard caméra à la prochaine réplique
  let hookText = '', speaking = null; // la réplique en cours : un regard en retard ne vise jamais la suivante
  // CLONE dit (ton) texte : la voix sort du PC. Tobi ne bouge pas les lèvres, tout le monde se tourne vers l'écran.
  async function ditEcran(c) {
    speaking = c; showHidden(); isole(); track = null;
    for (const x of v.actors) if (x.hero.root.visible && !x.carried && !x.ecrit && x.hero.seat !== 'lie') { x.look = ecranPC; if (!x.goal && !x.hero.seat && !x.spot) v.face(x, ecranPC, true); }
    const t0 = v.simTime, voice = voices[lineIdx++], dur = voice ? voice.buffer.duration : c.text.length * 0.078 + 0.1;
    if (voice) {
      voice.env ||= envelope(voice.buffer); clips.push({ buffer: voice.buffer, start: t0 - playT0, radio: true });
      if (!offline) { audioCtx ||= new AudioContext(); const src = audioCtx.createBufferSource(); src.buffer = voice.buffer; src.connect(voie(audioCtx, audioCtx.destination, 'radio')); src.start(); }
    }
    const suites = ensuite || []; ensuite = null;
    for (const e of suites) v.wait(e.d ?? e.part * dur).then(() => { if (speaking === c && running && !stopped && cap?.t0 === t0) run({ verb: 'plan', args: e.args, raw: `PLAN ${e.args.join(' ')}`, coupe: true, avec: null }); });
    cap = { ...chunk(c.text), t0, dur, color: '#ffa86b' };
    const essai = !voice && !offline && ui.trial?.() ? voixEssai.dit('tobi', prononce(c.spoken || c.text), true) : null;
    room.laptop.parle(dur, voice?.env); await v.wait(dur); if (essai) await essai;
    cap = null; ui.caption(null); fx.punch = 0; subtitles.push({ start: t0 - playT0, end: v.simTime - playT0, who: 'Tobi-GPT', text: c.text });
    return undefined;
  }
  async function run(c) {
    const a = c.who ? actor(c.who) : null;
    switch (c.verb) {
      case 'plan': {
        const k = { wide_room: 'large', desk_pc: 'pc', hallway_door: 'porte' }[plain(c.args[0] || 'large')] || plain(c.args[0] || 'large'); auto = k === 'auto'; track = null; otsOf = null; drama = false; fx.tilt = 0;
        if (enMain) { enMain = 0; actor('tobi').hero.root.visible = true; } look.hideInsert(); fx.zoom = 0; plan2 = null; reflet = false; for (const x of v.actors) x.dos = false;
        const suite = c.args.findIndex((x) => plain(x) === 'puis'); // PLAN duo TOBI puis gros TOBI 1.4 puis reaction NOX 60% : les coupes tombent pendant la réplique
        if (!c.coupe) ensuite = null;
        if (suite > 0) ensuite = c.args.slice(suite + 1).join(' ').split(/\s+puis\s+/i).map((s) => {
          const m = /^(.+?)\s+(\d+(?:[.,]\d+)?)\s*(%|s)?$/.exec(s.trim()); if (!m) throw new Error(`coupe incomplète : ${c.raw}`);
          const n = parseFloat(m[2].replace(',', '.')); return { args: m[1].split(/\s+/), d: m[3] === '%' ? null : n, part: m[3] === '%' ? n / 100 : null };
        });
        grosOf = null;
        seulAvec = null; showHidden(); // ceux qu'on avait retirés du plan précédent
        drama = false; fx.tilt = 0;
        const qui = plain(suite === 1 ? '' : c.args[1] || '');
        if (k === 'duo') { // les deux à l'image, celui qui est nommé de face
          auto = false; const a1 = actor(qui || lastTalk?.id || 'tobi'), b1 = c.avec || (c.avecId !== a1.id && actor(c.avecId)) || partner(a1);
          if (!aDeux(a1, b1, false) && !aDeux(a1, b1, true)) { grosOf = a1; closeUp(a1); }
          return undefined;
        }
        if (k === 'reaction') { auto = false; const x = actor(qui || 'nox'); talkTo = c.avec || (c.avecId !== x.id && actor(c.avecId)) || null; frame(x, true); talkTo = null; unblock(x); return undefined; } // celui qui écoute, pendant que l'autre parle
        if (k === 'gros' || k === 'closeup_tobi' || k === 'closeup_nox') { auto = false; grosOf = actor(k === 'closeup_nox' ? 'nox' : k === 'closeup_tobi' ? 'tobi' : plain(c.args[1] || 'tobi')); closeUp(grosOf); return undefined; }
        if (k === 'contre' || k === 'low_drama') { auto = false; grosOf = actor(plain(c.args[1] || 'tobi')); drama = true; lowShot = true; closeUp(grosOf); lowShot = false; fx.tilt = 0.07; return undefined; } // contre-plongée, inclinée de 4°
        if (k === 'ots' || k === 'ots_tobi_to_nox' || k === 'ots_nox_to_tobi') { auto = false; const who = actor(k === 'ots_tobi_to_nox' ? 'nox' : k === 'ots_nox_to_tobi' ? 'tobi' : plain(c.args[1] || 'nox')); otsOf = who; if (!aDeux(who, c.avec || (c.avecId !== who.id && actor(c.avecId)) || partner(who), true)) { otsOf = null; grosOf = who; closeUp(who); } return undefined; }
        if (k === 'enmain' && telephone.visible) { auto = false; enMain = 1; vueMain(); return undefined; }
        if (!auto) cut(k);
        for (const x of v.actors) if (k === 'menace' && x.extra && v.pos(x).distanceTo(v.camera.position) < 0.8) x.dos = true; // l'Aîné au premier plan regarde Tobi, pas la caméra
        if (k === 'star' && pasAvant) { const d = pasAvant.clone(); d.y = 0; aim(v.camera.position.clone().add(d), v.controls.target.clone().add(d), PLANS.star[2]); }
        if (k === 'chevet') { const n = actor('nox'), c = v.camera.position; n.faceYaw = Math.atan2(c.x - v.pos(n).x, c.z - v.pos(n).z); }
        if (k === 'pc' || k === 'ecran' || k === 'clavier' || k === 'reveil' || k === 'lecture') { // la caméra ne doit jamais se retrouver dans un personnage
          hiddenForShot = v.actors.filter((x) => x.hero.root.visible && v.pos(x).distanceTo(v.camera.position.clone().setY(v.pos(x).y)) < 0.5);
          for (const x of hiddenForShot) x.hero.root.visible = false;
        }
        if (k === 'reflet' && telephone.visible) { reflet = true; vueReflet(); return undefined; }
        if (k === 'projection' || k === 'panneau') { const p = projo.cadre(k === 'panneau'); if (p) { p.who.look = null; p.who.faceYaw = Math.atan2(p.pos.x - v.pos(p.who).x, p.pos.z - v.pos(p.who).z); /* il présente son image face à nous */ aim(p.pos, p.cible, k === 'panneau' ? 45 : 56); seulAvec = p.who; isole(); } return undefined; } // Nox seul avec son image : personne devant
        if (k === 'hublot') { // personne devant la machine : on voit le linge dans le hublot
          hiddenForShot = v.actors.filter((x) => x.hero.root.visible && v.pos(x).x > -0.1 && Math.abs(v.pos(x).z - 1.06) < 0.8);
          for (const x of hiddenForShot) x.hero.root.visible = false;
        }
        if (k === 'tableau') { // personne entre la caméra et le tableau : on lit tout le texte
          hiddenForShot = v.actors.filter((x) => x.hero.root.visible && Math.abs(v.pos(x).x - 0.42) < 0.55 && v.pos(x).z < -0.75);
          for (const x of hiddenForShot) x.hero.root.visible = false;
        }
        return undefined;
      }
      case 'decor': // DECOR laverie | kebab | bu | amphi | couloir | dehors | chambre
        for (const x of v.actors) { x.follow = null; x.goal = null; } // on change de lieu : personne ne continue à courir après quelqu'un
        decors.set(plain(c.args[0] || 'chambre')); findBlockers(); v.navOn = plain(c.args[0] || 'chambre') === 'chambre'; return undefined;
      case 'ambiance': { const k = plain(c.args[0] || 'jour'); look.setMood(k); clockMood = k === 'soir' || k === 'nuit' ? 'soir' : 'jour'; if (!clockFixed) room.lock.set({ time: clock() }); return undefined; }
      case 'pc': room.laptop.show(c.text.split('|').map((x) => x.trim())); return undefined;
      case 'appelle': { // la main part d'abord, le téléphone arrive à la taille, puis monte à l'oreille
        a.look = null; a.hero.motion.clearPose(); v.attach(a, v.item('phone')); a.hero.motion.setHold(false);
        const it = a.held; if (it?.obj) { it.obj.position.set(...PHONE_EAR.pos); it.obj.rotation.set(...PHONE_EAR.rot); }
        a.hero.motion.togglePose('call'); return v.wait(0.6);
      }
      case 'raccroche': a.hero.motion.clearPose(); await v.wait(0.45); v.stash(a); return undefined;
      case 'message': { // il sort le téléphone, puis on lit la conversation à l'écran
        const [name = '', ...rows] = c.text.split('|').map((x) => x.trim());
        const lines = rows.filter(Boolean).map((x) => { // > message envoyé, [23:47] heure discrète si elle compte
          const m = /^(>?)\s*(?:\[(\d{1,2}[:h]\d{2})\])?\s*(.*)$/.exec(x);
          return { me: !!m[1], time: m[2] || '', text: m[3] };
        });
        autoSfx('bip');
        if (a?.id === 'tobi' && !a.hero.seat) { v.attach(a, v.item('phone')); a.hero.motion.setHold(false); a.hero.motion.clearPose(); a.hero.motion.togglePose(clipFor(a, 'mx_texto_debout')); if (lines.some((l) => l.me)) prises.ecrire(6); closeUp(a); await v.wait(0.8); }
        look.chat(name, lines);
        await v.wait(readTime(lines.map((l) => l.text).join(' '), 4.2) + 0.3); // le téléphone sort, puis le temps de lire : plus d'écran figé
        look.hideInsert();
        if (a?.held?.name === 'phone') { a.hero.motion.clearPose(); await v.wait(0.25); v.stash(a); }
        return undefined;
      }
      case 'selfie': { // TOBI selfie | stop : le téléphone droit devant lui, d'une main, et son vrai visage dedans
        if (plain(c.args[0] || '') === 'stop') { telephone.range(); prises.selfie(false); if (a.held?.obj) a.held.obj.visible = true; v.stash(a); return v.wait(0.3); }
        a.look = null; a.hero.motion.clearPose(); v.attach(a, v.item('phone')); a.hero.motion.setHold(false); a.held.obj.visible = false; prises.selfie(true); telephone.tenu(a.held.obj); telephone.miroir(visageDeTobi); return undefined;
      }
      case 'capuche': capuche.met(!/^enlev/.test(plain(c.args[0] || 'mise'))); return undefined; // TOBI capuche mise | enlevee
      case 'mains': mainsNext = plain(c.args[0] || ''); return undefined; // TOBI mains content : à sa prochaine réplique, les gestes filmés d'un autre ton (la voix garde le sien)
      case 'frotte': return mainsVisage.frotte(plain(c.args[0] || 'yeux')); // TOBI frotte yeux | stop : au réveil, lunettes relevées
      case 'appuie': return mainsVisage.appuie(plain(c.args[0] || 'bureau')); // TOBI appuie bureau | stop : penché, les deux mains à plat
      case 'main': return mainsVisage.ventre(plain(c.args[1] || c.args[0] || 'ventre')); // TOBI main ventre ; TOBI main stop
      case 'stylo': { const k = plain(c.args[0] || 'pose'); if (!a) { if (k === 'range') stylo.range(); else stylo.pose(); return undefined; } return stylo.fait(k); } // STYLO pose ; TOBI stylo serre | brandit | baisse | lache
      case 'ecouteur': accessoires.ecouteur(plain(c.args[0] || 'met')); return undefined; // ECOUTEUR met | coupe | range
      case 'multiprise': case 'mug': { const k = plain(c.args[0] || 'pose'); if (a) return accessoires.main(k); accessoires.pose(c.verb, k); return undefined; } // MULTIPRISE pose ; TOBI multiprise vise | touche | lache ; MUG pose
      case 'feuille': if (plain(c.args[0] || 'pose') === 'range') feuille.range(); else feuille.pose(); return undefined; // FEUILLE pose : la facture qu'il recopie
      case 'pompes': return accessoires.pompes(plain(c.args[0] || '')); // TOBI pompes | stop (après TOBI tourne porte : en long, il ne touche pas le lit)
      case 'sieste': a.look = null; return accessoires.sieste(plain(c.args[0] || '')); // TOBI sieste | stop : le front sur ses bras croisés, au bureau
      case 'ia': { const k = plain(c.args[0] || ''); if (k !== 'figees' && k !== 'bougent') throw new Error(`IA : ${c.args[0]} inconnu`); for (const x of v.actors) if (x.extra || x.id === 'nox') x.gel = k === 'figees'; return undefined; } // IA figees | bougent : arrêt net, comme une image en pause
      case 'cligne': a.gel = false; a.hero.cligne?.(); return v.wait(0.75); // NOX cligne : lentement, une seule fois
      case 'luit': lueurs.luit(plain(c.args[0] || '') === 'stop' ? null : a); return undefined; // CODEX luit : il s'allume doucement dans le noir
      case 'compteur': hookText = ''; ui.counter(c.text); return undefined;
      case 'vitesse': return undefined; // VITESSE 1.1 : lue par src/voices.js au moment de créer les voix
      case 'serie': ui.serie?.(plain(c.args[0] || '') || null); return undefined; // SERIE astuce | actu : la pastille « Nox t'explique » reste à l'écran
      case 'guide': { // GUIDE COURS : la carte de fin montre le vrai guide promis (src/guides.js)
        const g = GUIDES[(c.args[0] || '').toUpperCase()];
        if (!g) throw new Error(`guide inconnu : ${c.args[0]} (l'ajouter dans src/guides.js)`);
        const fiche = { ...g, mot: c.args[0].toUpperCase() }; ui.fin?.(fiche);
        return v.wait(3.4).then(() => { if (ui.state2?.fin === fiche) ui.fin?.(null); }); // avec « & » : elle reste pendant la réplique de Nox, puis s'efface
      }
      case 'accroche': { // phrase forte des premières secondes : elle dit tout de suite ce qui est en jeu
        const t = c.text; hookText = t; ui.counter(t);
        v.wait(3).then(() => { if (hookText === t) { hookText = ''; ui.counter(''); } });
        return undefined;
      }
      case 'lumiere': { // LUMIERE vive | douce | normale | froide | alarme
        const k = plain(c.args[0] || 'normale');
        alarm.visible = k === 'alarme'; cold.visible = k === 'froide';
        if (k === 'alarme') autoSfx('alarme');
        look.setLight(k === 'alarme' || k === 'froide' ? 'normale' : k); return undefined;
      }
      case 'insert': {
        const [title = '', big = '', small = ''] = c.text.split('|').map((x) => x.trim());
        const kind = look.insert(title, big, small);
        if (kind === 'temps') return timeJump(title, big);
        autoSfx(/[€$]/.test(big) ? 'ding' : 'pop');
        return v.wait(readTime(`${title} ${big} ${small}`, 3.2)); // 1,2 s + 0,18 s par mot, 3,2 s au plus (audit du 22 novembre 2026)
      }
      case 'temps': { // saut dans le temps : TEMPS Trois jours plus tard | Jour 4 | Reste : 20 €
        const [title = '', big = '', small = ''] = c.text.split('|').map((x) => x.trim());
        look.insert(title, big, small, 'temps');
        return timeJump(title, big);
      }
      case 'heure': clockFixed = true; room.lock.set({ time: c.args[0] || '', fixed: true, ...(c.args[1] === 'seule' ? { date: '' } : {}) }); return undefined; // « seule » : sans la date à l'écran ; heure imposée par l'histoire : elle ne bouge plus
      case 'date': { // DATE Mardi, ou DATE Mardi 11 février
        const [wd, day, month] = c.text.split(/\s+/), w = JOURS.findIndex((x) => plain(x) === plain(wd || '')), m = MOIS.findIndex((x) => plain(x) === plain(month || ''));
        if (w < 0) throw new Error(`jour inconnu : ${wd}`);
        today.wd = w; if (Number(day)) today.day = Number(day); if (m >= 0) today.month = m;
        room.lock.set({ date: dateText() }); return undefined;
      }
      case 'bruit': sfx(plain(c.args[0] || 'pop')); return undefined;
      case 'foule': { // FOULE 5 : une file d'étudiants dans le couloir, porte ouverte (FOULE 0 la fait partir). FOULE 1 extincteur : un agent de sécurité incendie
        const n = Math.max(0, Math.min(8, parseInt(c.args[0] ?? '5', 10) || 0));
        foule.set(n, { extincteur: plain(c.args[1] || '') === 'extincteur' });
        if (n) return v.swing(room.entryDoor, -1.5, 0.6);
        return v.swing(room.entryDoor, 0, 0.6);
      }
      case 'ecran': { // ECRAN vinted | Titre | ligne | ligne…  (vinted, appel, document, tiktok, scan, banque, interphone, rencontre)
        const [kind = '', title = '', ...rows] = c.text.split('|').map((x) => x.trim());
        const k = plain(kind);
        if (!['vinted', 'appel', 'document', 'tiktok', 'scan', 'banque', 'interphone', 'rencontre'].includes(k)) { room.laptop.clear(c.text === 'efface' ? '' : c.text || undefined); return undefined; } // ECRAN efface, ou un texte : l'écran du PC
        look.screen(k, title, rows.filter(Boolean)); autoSfx(k === 'appel' ? 'sonnerie' : k === 'interphone' ? 'alarme' : k === 'scan' ? 'bip' : 'pop');
        return v.wait(readTime(`${title} ${rows.join(' ')}`.replace(/;/g, ' '), 4.4) + (k === 'tiktok' || k === 'document' ? 0.6 : 0.2));
      }
      case 'telephone': { // TELEPHONE message Maman | reçu | > envoyé ; TELEPHONE appel Maman ; TELEPHONE vibre [2] ; TELEPHONE range
        const k = plain(c.args[0] || ''), reste = c.text.replace(/^\S+\s*/, '').split('|').map((x) => x.trim());
        if (a) { telephone.tenu(null); return porte.fait(k); } // TOBI telephone pose | tend | repose : de sa main au bureau, vers Nox, puis sur le bureau
        const main = actor('tobi').held; if (/^(ecran|message|appel|notif)$/.test(k) && main?.name === 'phone' && main.obj && !porte.enMain) telephone.tenu(main.obj); // il l'a en main : l'écran s'allume dans sa main
        if (k === 'ecran') telephone.ecran(plain(reste[0].split(/\s+/)[0] || ''), reste.slice(1)); else if (k === 'message') telephone.messages(reste[0], reste.slice(1).filter(Boolean)); else if (k === 'appel') telephone.appel(reste[0]); else if (k === 'notif') telephone.notif(reste[0], reste[1], reste[2]);
        else if (k === 'miroir') { telephone.place(new THREE.Vector3(0.862, 0.754, -0.8)); telephone.miroir(visageDeTobi); } // la caméra avant, à côté du PC : il se voit dedans
        else if (k === 'vibre') { const n = Number(c.args[1]) || 1; telephone.vibre(n); sfx(n > 1 ? 'vibre' : 'vibrecourt'); return v.wait(0.42 * n); } else if (k === 'range') telephone.range(); else throw new Error(`téléphone : ${c.args[0]} inconnu`);
        return undefined;
      }
      case 'chambre': { // CHAMBRE vide | normale : Nox a tout vendu
        const empty = plain(c.args[0] || '') === 'vide';
        room.group.children.forEach((o) => { if (/^mobilier_objets$/.test(o.name)) o.visible = !empty; });
        room.chair.visible = !empty; room.chairGone = empty; room.sillBag.visible = !empty;
        return undefined;
      }
      case 'effet': { // EFFET punch_in | shake | whip_cut
        const k = plain(c.args[0] || '').replace(/[-\s]/g, '_');
        if (k === 'punch_in' || k === 'punch') fx.punch = 1; // jusqu'à la fin de la prochaine réplique
        else if (k === 'zoom_lent') fx.zoom = 1;
        else if (k === 'shake' || k === 'secousse') fx.shake = 1;
        else if (k === 'whip_cut' || k === 'whip') fx.whipNext = true; // le prochain plan arrive en balayant
        else throw new Error(`effet inconnu : ${c.args[0]}`);
        return undefined;
      }
      case 'regard': // REGARD camera : celui qui parle ensuite regarde l'objectif
        if (!/^cam/.test(plain(c.args[0] || 'camera'))) throw new Error(`regard inconnu : ${c.args[0]}`);
        lensNext = true; return undefined;
      case 'attendre': return v.wait(parseFloat(c.args[0]) || 1);
      case 'fondu': {
        const k = plain(c.args[0] || '');
        if (k === 'direct') {
          ui.curtain(false, true);
          if (ouverture) { const d = v.simTime - playT0; ouverture = false; playT0 = v.simTime; for (const s of sfxList) s.start = Math.max(0, s.start - d); } // la vidéo commence ici : le temps passé dans le noir ne compte pas
          return undefined;
        }
        ui.curtain(k === 'noir'); return v.wait(0.8);
      }
      case 'titre': ui.card(c.text); await v.wait(2.2); ui.card(''); return undefined;
      case 'volet': return room.setShutter(plain(c.args[0] || '') === 'ouvert');
      case 'lampe': { const k = plain(c.args[0] || ''), on = k === 'allumee'; if (k === 'bureau') { lueurs.bureau(plain(c.args[1] || '') !== 'eteinte'); return undefined; } /* LAMPE bureau : elle seule, la nuit */ room.lamp.intensity = on ? 2.2 : 0; room.lampe?.(on); return undefined; }
      case 'porte': return v.swing(room.entryDoor, plain(c.args[0] || '') === 'ouverte' ? -1.5 : 0, 0.8);
      case 'dit': {
        if (c.ecran) return ditEcran(c);
        speaking = c; showHidden(); isole();
        const vers = c.to === 'clone' ? ecranPC : a.fixe || null, to = c.to && actor(c.to), b = to?.hero.root.visible ? to : partner(a), tone = TONS[c.tone], before = a.look;
        track = null;
        for (const x of v.actors) { // tout le monde regarde celui qui parle, mais pas au même instant : on réagit à la voix
          if (x === a || x.ecrit || !x.hero.root.visible || x.carried || x.hero.seat === 'lie') continue;
          if (x === to || x.look === a) { x.look = a; continue; } // celui à qui l'on parle le regardait déjà
          const me = c; v.wait(0.35 + 0.1 * (x.id.length % 3)).then(() => { // la tête d'abord, le corps ensuite
            if (speaking !== me || x.ecrit || !x.hero.root.visible) return;
            x.look = a; if (!x.goal && !x.hero.seat && !x.spot) v.wait(0.25).then(() => { if (speaking === me) v.face(x, a, true); });
          });
        }
        if (b.hero.root.visible && !a.carried && !b.carried && a.hero.seat !== 'lie' && b.hero.seat !== 'lie') { if (!a.ecrit) { a.look = vers || b; if (!a.goal && !a.hero.seat && !a.spot) v.face(a, vers || b, true); } } // il parle en écrivant : il reste face au tableau
        shotN++;
        const fort = !!a.hero.seat || c.text.split(/\s+/).length <= 4 || ['panique', 'surpris', 'colere', 'punchline', 'illumine'].includes(c.tone);
        lowShot = (drama && grosOf === a) || (!fort && a.id === 'tobi' && shotN % 3 === 0);
        talkTo = b; if (grosOf === a) frame(a, drama || fort); else if (otsOf === a && plan2 && plan2[1] !== b) aDeux(a, b, true); else if (plan2 && plan2.includes(a) && plan2.includes(b)) { ouvre(a, b); if (plan2[2]) (plan2[0] === a ? b : a).cheat = 0; } talkTo = null; lowShot = false; unblock(a);
        if (lensNext) { lensNext = false; a.lens = true; } // regard caméra sec, sur une chute // gros plan pour les temps forts, plan moyen ou bas sinon
        if (a.hero.motion.pose === 'call') a.look = null; // au téléphone, il écoute la personne au bout du fil
        if (before !== a.look && a.look) await v.wait(0.26); // il se tourne vers l'autre, puis il parle
        if (a.hero.off) { a.hero.peek = !a.ralenti; a.hero.setExpression('oeil'); } // éteint : il parle d'un œil
        if (tone) { a.hero.setExpression(tone.visage); if (tone.ecoute) b.hero.setExpression(tone.ecoute); }
        if (auto) {
          if (!a.carried && !b.carried && b.hero.root.visible && a.hero.seat !== 'lie' && b.hero.seat !== 'lie' && v.pos(a).distanceTo(v.pos(b)) > 0.4) { b.look = a; if (!a.hero.seat && !a.spot) v.face(a, b, true); if (!b.hero.seat && !b.spot) v.face(b, a, true); } else if (b.hero.root.visible && !a.hero.seat && !a.spot) v.face(a, b, true);
          talkTo = b; frame(a, !!a.hero.seat); talkTo = null; unblock(a);
        }
        a.hero.energy = ENERGIE[c.tone] || 1;
        const t0 = v.simTime, voice = voices[lineIdx++], slow = a.ralenti || 0, k = slow ? 2 / (1 + slow) : 1, dur = voice ? voice.buffer.duration * k : slow ? c.text.length * 0.078 * k : undefined;
        a.ralenti = 0;
        const talkClip = clipFor(a, !a.hero.seat ? 'mx_parle' : a.held || Math.sin(a.hero.root.rotation.y) > 0.8 && a.hero.root.position.x > 0.1 ? 'mx_parle_assis' : PARLE_ASSIS[lineIdx % PARLE_ASSIS.length]); // gestuelle enregistrée, si elle est activée ; un objet en main ou le bureau juste devant : il garde ses mains basses
        const ground = /^(prone_flat|pushups_fast|pushups_petit)$/.test(a.hero.motion.loco) || /^(pushups|collapse)$/.test(a.hero.motion.gesture || ''); // au sol : les bras restent posés
        const geste = !a.ecrit && !a.hero.seat && !ground && tone?.geste && lineIdx % 3 === 0 ? VARIANTES[tone.geste]?.[lineIdx % VARIANTES[tone.geste].length] || tone.geste : null; // de temps en temps, un geste voulu
        const emotion = clipFor(a, EMOTIONS[a.id === 'tobi' && mainsNext || c.tone]), assisOk = !a.hero.seat, talkPose = a.id === 'tobi' && a.hero.seat !== 'lie' && !a.ecrit && !ground && !a.hero.motion.pose ? (emotion && assisOk && a.hero.motion.has(emotion) ? emotion : a.hero.motion.has(talkClip) ? talkClip : null) : null;
        if (a.id === 'tobi') mainsNext = '';
        if (talkPose) a.hero.motion.togglePose(talkPose);
        if (geste && !emotion && !a.hero.motion.pose) a.hero.play(GESTES[geste]); // le geste part avec la voix
        if (voice) {
          voice.env ||= envelope(voice.buffer);
          clips.push({ buffer: voice.buffer, start: t0 - playT0, ...(slow ? { rate: slow, dur } : {}), ...(a.hero.off ? { faible: true } : {}) });
          if (!offline) { audioCtx ||= new AudioContext(); const src = audioCtx.createBufferSource(); src.buffer = voice.buffer; if (slow) { src.playbackRate.setValueAtTime(1, audioCtx.currentTime); src.playbackRate.linearRampToValueAtTime(slow, audioCtx.currentTime + dur); } src.connect(voie(audioCtx, audioCtx.destination, a.hero.off)); src.start(); }
        }
        if (ensuite) { // la coupe tombe pendant la réplique, sans couper la voix
          const suites = ensuite, me = c; ensuite = null;
          for (const e of suites) v.wait(e.d ?? e.part * (dur ?? c.text.length * 0.078)).then(() => { if (speaking === me && running && !stopped && cap && cap.t0 === t0) run({ verb: 'plan', args: e.args, raw: 'PLAN ' + e.args.join(' '), coupe: true, avec: plain(e.args[1] || '') === a.id ? b : a }); });
        }
        for (const m of pendant.splice(0)) v.wait(m.d ?? m.part * (dur ?? c.text.length * 0.078)).then(() => { if (speaking === c && running && !stopped && cap && cap.t0 === t0) run(m.c); });
        cap = { ...chunk(c.text), t0, dur: dur || c.text.length * 0.078 + 0.1, color: { nox: '#8feaff', claude: '#f2a585', codex: '#b9b0ff', gemini: '#8fbaff', centi: '#a8ecc9' }[a.id] || '#f2b92e' };
        const essai = !voice && !offline && ui.trial?.() ? voixEssai.dit(a.id, prononce(c.spoken || c.text), a.hero.off) : null;
        await v.say(a, c.text, dur, voice && slow ? ralentir(voice.env, slow) : voice?.env);
        if (a.hero.off) { a.hero.peek = false; a.hero.setExpression('sommeil'); }
        if (essai) await essai;
        if (talkPose && a.hero.motion.pose === talkPose) a.hero.motion.clearPose();
        cap = null; ui.caption(null); lastTalk = a; a.lens = false; fx.punch = 0;
        subtitles.push({ start: t0 - playT0, end: v.simTime - playT0, who: a.name, text: c.text });
        return undefined;
      }
      case 'souris': { // SOURIS pose | range ; TOBI souris prend | clic 2 | pousse NOX | lache ; NOX souris clic 3
        const k = plain(c.args[0] || 'pose');
        if (k === 'pose') { souris.pose(); return undefined; }
        if (k === 'range') { souris.range(); return undefined; }
        if (k === 'prend') { souris.prend(a); return v.wait(0.4); }
        if (k === 'lache') { souris.lache(); return v.wait(0.3); }
        if (k === 'pousse') { sfx('glisse'); return souris.pousse(actor(plain(c.args[1] || 'nox'))); }
        if (k === 'clic') return souris.clique(a, Number(c.args[1]) || 1, () => { sfx('clicsouris'); room.laptop.clic(); });
        throw new Error(`souris : ${c.args[0]} inconnu`);
      }
      case 'moustique': { const k = plain(c.args[0] || 'reveil'); if (k === 'range') moustique.range(); else moustique.va(k); return undefined; } // MOUSTIQUE reveil | joue | part | passe | range
      case 'claque': return claque.fait(plain(c.args[0] || 'frappe')); // TOBI claque leve | frappe | frotte | baisse
      case 'cache': return claque.fait(plain(c.args[0] || 'yeux') === 'stop' ? 'baisse' : 'yeux'); // TOBI cache yeux : la main droite devant les yeux ; TOBI cache stop
      case 'linge': if (plain(c.args[0] || 'chaise') === 'range') linge.range(); else linge.met(); return undefined; // LINGE chaise : ses vêtements entassés sur le dossier
      case 'attrape': if (plain(c.args[0] || '') === 'stylo') return stylo.attrape(); if (plain(c.args[0] || '') !== 'cahier') throw new Error(`attrape : ${c.args[0]} inconnu`); a.look = null; return cahier.attrape(); // TOBI attrape cahier : sur le bureau, de la main gauche
      case 'cahier': { const k = plain(c.args[0] || 'pose'); if (!a) { if (k === 'range') cahier.range(); else cahier.pose(); return undefined; } return cahier.fait(k); } // CAHIER pose ; TOBI cahier leve | pointe | frappe | bas | lache
      case 'saute': { // CODEX saute bureau : il bondit du sol sur le meuble
        const p = PERCHOIRS[plain(c.args[0] || '')], t = actor('tobi'); if (!p) throw new Error(`place inconnue pour saute : ${c.args[0]}`);
        a.look = null; a.follow = null; a.goal = null; const y = Math.atan2(v.pos(t).x - p[0], v.pos(t).z - p[2]); await v.hop(a, new THREE.Vector3(...p), y); a.faceYaw = y; return undefined;
      }
      case 'blemit': paleur.met(plain(c.args[0] || '') !== 'non'); return undefined; // TOBI blemit : il perd toutes ses couleurs
      case 'caresse': { // TOBI caresse ecran | stop : sa main va et vient sur le haut du PC
        if (plain(c.args[0] || 'ecran') === 'stop') { a.fixe = null; a.hero.mains.pose('R', null); return v.wait(0.35); }
        a.look = a.fixe = ecranPC; a.cheat = 0.5; // il parle sans quitter son écran des yeux, le visage ouvert vers nous
        a.hero.mains.pose('R', caresseEcran(v));
        return v.wait(0.5);
      }
      case 'tape': { // les lettres apparaissent à l'écran, au rythme des doigts
        if (a?.id === 'nox' && /^telephone$/.test(plain(c.args[0] || ''))) return porte.tape(); // NOX tape telephone : trois appuis sur l'écran que Tobi lui tend
        for (const ch of c.text.replace(/\\n/g, '\n')) {
          if (stopped) break;
          { const cote = room.laptop.type(ch); if (a?.id === 'tobi' && frappe.actif) frappe.touche(room.laptop.derniere); else a?.hero.tap?.(cote); } sfx('key');
          await v.wait(/[.,;:!?\n]/.test(ch) ? 0.1 : 0.03 + Math.random() * 0.035);
        }
        return undefined;
      }
      case 'tableau': room.board.write(c.text.split('|').map((x) => x.trim())); return undefined;
      case 'mimique': return a.hero.setExpression(plain(c.args[0] || 'neutre'));
      case 'panne': a.glitch = true; if (a.id === 'nox') { a.hero.grey = true; a.hero.setExpression('doute'); } return undefined; // plus de Wi-Fi : l'IA perd les pédales
      case 'eteint': a.hero.off = true; a.hero.grey = true; a.look = null; a.hero.setExpression('sommeil'); return undefined; // Nox s'affaisse, yeux fermés ; ses répliques ne rouvrent qu'un œil
      case 'veille': a.hero.off = a.hero.veille = a.hero.grey = true; a.look = null; a.hero.setExpression('veille'); return undefined; // batterie faible : yeux mi-clos, voix faible, il reste avec nous
      case 'ralentit': a.ralenti = parseFloat(c.args[0]) || 0.55; return undefined; // sa prochaine réplique ralentit, comme une batterie qui lâche
      case 'coin': a.glitch = 'coin'; a.look = null; return undefined; // puni, face au mur (repare le libère)
      case 'sons': discret = /^discret/.test(plain(c.args[0] || '')); return undefined;
      case 'projette': { // NOX projette Titre | +50 | légende : l'image sort de lui et flotte au-dessus ; NOX projette stop
        if (plain(c.args[0] || '') === 'stop') { projo.stop(); return undefined; }
        if (plain(c.args[0] || '') === 'radar' && plain(c.args[1] || '') === 'descend') { projo.descend(); return undefined; }
        if (/^(futurs)$/.test(plain(c.args[0] || '')) && plain(c.args[1] || '') === 'zero') { projo.descend(); return undefined; }
        if (plain(c.args[0] || '') === 'vise') { projo.vise(parseInt(c.args[1], 10) || 0); return undefined; }
        const deja = projo.on; if (!deja) sfx('projecteur');
        a.look = null; projo.show(a, c.text.split('|').map((x) => x.trim()));
        return v.wait(0.5);
      }
      case 'ecrit': { // TOBI ecrit 17 + 28 = : debout devant le tableau (TOBI marche tableau), les signes suivent sa main
        const lent = /^lentement\s+/i.test(c.text), entoure = /\s+entour[ée]$/i.test(c.text); c = { ...c, text: c.text.replace(/^lentement\s+/i, '').replace(/\s+entour[ée]$/i, '') };
        const [debut, fin] = c.text.includes('>') ? c.text.split('>').map((x) => x.trim()) : ['', c.text]; // « déjà écrit > ajouté »
        const tout = debut ? `${debut} ${fin}` : fin, n0 = debut ? debut.length + 1 : 0;
        a.ecrit = true; a.look = null; a.faceYaw = Math.PI; await v.wait(0.4);
        const d = a.hero.play(lent ? 'ecritlent' : 'ecrit') || 2.6; sfx('feutre'); if (lent) v.wait(1.9).then(() => { if (!stopped) sfx('feutre'); }); await v.wait(d * 0.14);
        if (entoure) { // > 45 entouré : le résultat en grand sous le calcul, puis le cercle
          for (let i = 1; i <= fin.length && !stopped; i++) { room.board.resultat(debut, fin, i, 0); await v.wait((d * 0.6) / fin.length); }
          await v.wait(d * 0.2); a.hero.play('entoure'); sfx('trait'); await v.wait(0.26);
          for (let i = 1; i <= 14 && !stopped; i++) { room.board.resultat(debut, fin, fin.length, i / 14); await v.wait(0.05); }
        } else for (let i = n0 + 1; i <= tout.length && !stopped; i++) { room.board.calcul(tout, i); await v.wait((d * 0.7) / (tout.length - n0)); }
        await v.wait(0.6); a.ecrit = false; a.faceYaw = 0.25; return undefined; // il se retourne vers la chambre, le tableau reste visible à côté de lui
      }
      case 'barre': // TOBI barre : il raye ce qu'il vient d'écrire et reste face au tableau
        a.ecrit = true; a.look = null; a.faceYaw = Math.PI; await v.wait(0.35);
        a.hero.play('barre'); await v.wait(0.27); sfx('trait');
        for (let i = 1; i <= 6 && !stopped; i++) { room.board.barre(i / 6); await v.wait(0.05); }
        return v.wait(0.45);
      case 'couette': { // TOBI couette tete | buste | vole | non : il dort dessous
        const k = plain(c.args[0] || 'buste');
        if (k === 'non') { couette.range(); return undefined; }
        if (!['tete', 'buste', 'vole'].includes(k)) throw new Error(`couette inconnue : ${c.args[0]}`);
        couette.met(a, k); return v.wait(k === 'vole' ? 0.3 : 0.5);
      }
      case 'sourire': a.hero.sourire?.(plain(c.args[0] || '') !== 'stop'); return undefined; // CODEX sourire : son énorme sourire commercial, jusqu'à CODEX sourire stop
      case 'lit': { const m = a.hero.motion, on = m.pose === 'phone', stop = plain(c.args[0] || '') === 'stop'; if (stop ? on : !on) stop ? m.clearPose() : m.togglePose('phone'); return v.wait(0.35); } // TOBI lit telephone : il le garde devant lui, à deux mains, même en parlant
      case 'chaussettes': chausse(false); return undefined; // il a retiré ses baskets
      case 'avance': { const d = new THREE.Vector3(0, 0, 0.1).applyQuaternion(a.hero.root.quaternion); if (a.id === 'codex') pasAvant = d.clone(); return v.glide(a, a.hero.root.position.clone().add(d), a.hero.root.rotation.y, 0.45); } // un petit pas, même perché
      case 'fume': smoker = plain(c.args[0] || '') === 'stop' ? null : a; puffT = 0; return undefined;
      case 'jette': a.look = null; return v.toss(a);
      case 'pendant': { const m = /^(\d+(?:[.,]\d+)?)\s*(%|s)?\s+(.+)$/.exec(c.text), suite = m && parseStory(m[3])[0]; if (!suite || suite.verb === 'dit') throw new Error(`PENDANT incomplet : ${c.raw}`); const n = parseFloat(m[1].replace(',', '.')); pendant.push({ d: m[2] === '%' ? null : n, part: m[2] === '%' ? n / 100 : null, c: { ...suite, n: c.n, free: true } }); return undefined; }
      case 'musique': musicCuts.push({ start: v.simTime - playT0, on: /^repr/.test(plain(c.args[0] || 'coupe')) }); return undefined; // MUSIQUE coupe | reprend
      case 'repare': a.hero.off = a.hero.peek = a.hero.veille = false; a.glitch = false; a.hero.grey = false; a.hero.root.rotation.z = 0; a.hero.setExpression('neutre'); return undefined;
      case 'bras': { // TOBI bras croises | normal : il garde les bras croisés tant qu'on ne dit rien d'autre
        const m = a.hero.motion, k = plain(c.args[0] || ''), on = m.pose === 'crossed';
        if (k === 'hanches') { if (m.pose !== 'hips') m.togglePose('hips'); return v.wait(0.35); } // les poings sur les hanches, tant qu'on ne dit rien d'autre
        if (k === 'normal' && m.pose === 'hips') { m.clearPose(); return v.wait(0.3); }
        if (k !== 'croises' && k !== 'normal') throw new Error(`bras : ${c.args[0]} inconnu`);
        if (k === 'croises' && !on) m.togglePose('crossed'); if (k === 'croises' && a.hero.seat) devantSoi(a, 'crossed'); if (k === 'normal' && on) m.clearPose();
        return v.wait(0.3);
      }
      case 'geste': {
        const k0 = plain(c.args[0] || '');
        if (k0 === 'pompes') return v.wait(a.hero.play('pushups', () => a.hero.play('prone_flat')) || 0.2); // deux pompes, puis à plat ventre
        if (k0 === 'pompes_rapides' || k0 === 'turbo') { a.hero.play('pushups_fast'); return v.wait(0.2); }
        if (k0 === 'effondre' || k0 === 'collapse') return v.wait(a.hero.play('collapse', () => a.hero.play('prone_flat')) || 0.2);
        if (k0 === 'releve') { a.sens = false; a.hero.play('idle'); return v.wait(0.5); }
        const ASSIS = { tempes: 'facepalm', menton: 'think' }; // ces deux gestes visent le visage debout : assis, on prend leur cousin qui marche assis
        const k = k0, d = a.hero.play((a.hero.seat && ASSIS[k]) || GESTES[k] || k);
        return v.wait(d || 0.2);
      }
      case 'danse': a.baseLoco = 'dance'; a.hero.motion.setLocomotion('dance'); return v.wait(parseFloat(c.args[0]) || 3).then(() => { a.baseLoco = 'idle'; a.hero.motion.setLocomotion('idle'); });
      case 'apparait': { // déjà là, sans marcher
        const k = plain(c.args[0] || 'tapis'), up = PERCHOIRS[k];
        if (!up && !LIEUX[k]) throw new Error(`place inconnue pour apparait : ${c.args[0]}`);
        a.follow = null; a.goal = null; // il est posé là : il ne suit plus personne
        if (up) a.hero.root.position.set(...up); else place(a, LIEUX[k]);
        if (up) { const t = actor('tobi'), vers = a !== t && t.hero.root.visible ? v.pos(t) : { x: 0, z: 0 }; a.look = null; a.faceYaw = a.hero.root.rotation.y = Math.atan2(vers.x - up[0], vers.z - up[2]); } // tourné vers Tobi dès la première image, quel que soit l'épisode joué avant
        a.hero.root.visible = true; return undefined;
      }
      case 'entre': { // arrive par la porte
        const l = LIEUX[plain(c.args[0] || 'tapis')];
        place(a, LIEUX.couloir); a.hero.root.visible = true; a.look = null;
        for (const b of v.actors) if (b !== a && b.hero.root.visible) b.look = a;
        await trajet(a, new THREE.Vector3(l[0], 0, l[1]), false, c.free);
        return undefined;
      }
      case 'marche': case 'court': {
        const l = LIEUX[plain(c.args[0] || '')]; a.sens = false;
        if (!l) throw new Error(`lieu inconnu : ${c.args[0]}`);
        await v.leave(a);
        await toGround(a); // perché sur un meuble : il descend d'abord, il ne marche pas dans le vide
        a.look = null;
        for (const b of v.actors) if (b !== a && b.hero.root.visible) b.look = a; // les autres le suivent des yeux
        return trajet(a, new THREE.Vector3(l[0], 0, l[1]), c.verb === 'court', c.free);
      }
      case 'regarde': {
        const b = /^(pc|ecran)$/.test(plain(c.args[0] || '')) ? ecranPC : REGARDS[plain(c.args[0] || '')] || actor(plain(c.args[0] || ''));
        a.look = b || null; a.fixe = plain(c.args[1] || '') === 'tenu' ? b : null; // TOBI regarde pc tenu : il parle sans quitter l'écran des yeux, jusqu'au prochain regarde
        if (b && !a.hero.seat && !a.spot) v.face(a, b, true);
        return v.wait(0.4);
      }
      case 'monte': if (auto) follow(actor('tobi')); await mount(v, plain(c.args[0] || 'bras')); track = null; return undefined;
      case 'descend': return putDown(v);
      case 'sortie': {
        const t = a;
        a.look = null;
        if (auto) follow(t);
        await v.leave(a); await v.walkTo(a, new THREE.Vector3(0.05, 0, 2.5));
        track = null; cut('sortie');
        a.faceYaw = 0; await v.wait(0.5);
        a.hero.motion.togglePose('handle'); await v.wait(0.7);
        track = null;
        v.swing(room.entryDoor, -1.5, 1.2);
        await v.glide(a, new THREE.Vector3(0.1, 0, 3.0), 0, 1.2);
        a.hero.motion.clearPose();
        await v.glide(a, new THREE.Vector3(0.05, 0, 3.6), 0, 1.0);
        return undefined;
      }
      case 'tourne': { const cible = actor(plain(c.args[0] || '')); if (cible) { const q = cible.hero.root.position, o = a.hero.root.position; a.look = cible; a.faceYaw = null; return v.glide(a, o.clone(), Math.atan2(q.x - o.x, q.z - o.z), 0.35); } const y = { porte: 0, fenetre: Math.PI, bureau: Math.PI / 2, lit: -Math.PI / 2 }[plain(c.args[0] || '')]; if (y === undefined) throw new Error(`tourne : ${c.args[0]} inconnu`); a.sens = a.id === 'tobi'; a.faceYaw = null; if (!a.sens) a.look = null; return v.glide(a, a.hero.root.position.clone(), y, 0.4); } // TOBI tourne porte | fenetre | bureau | lit, NOX tourne tobi : debout, il change de sens sur place
      case 'pivote': return v.turn(a, { bureau: false, lit: -0.72, face: Math.PI / 2, nox: 1.0 }[plain(c.args[0] || 'chambre')] ?? true); // TOBI pivote [lit] : vers la chambre, vers ceux qui sont alignés sur le lit, ou face au bureau sans taper
      case 'travaille': a.look = null; if (auto || !c.free) follow(a); await v.acts.desk(a, { lit: -0.72, chambre: true }[plain(c.args[0] || '')]); track = null; return undefined;
      case 'assis': a.look = null; if (auto || !c.free) follow(a); await v.acts.edge(a); track = null; if (auto) talkShot(a); return undefined;
      case 'dort': return v.acts.sleep(a);
      case 'frigo': a.look = null; if (auto) { track = null; cut('frigo'); } return v.acts.fridge(a);
      case 'remet': a.look = null; if (auto) { track = null; cut('frigo'); } return v.acts.fridgeBack(a);
      case 'miroir': a.look = null; if (auto) { track = null; cut('miroir'); } return v.acts.mirror(a);
      case 'fenetre': return v.acts.window(a);
      case 'limite': { // la limite atteinte se voit sur sa tête : une jauge qui se remplit, vire au rouge, et il perd ses couleurs
        const c = document.createElement('canvas'); c.width = 512; c.height = 176; const g = c.getContext('2d');
        const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
        const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true, toneMapped: false })); sp.renderOrder = 900;
        sp.scale.set(0.5, 0.17, 1); v.scene.add(sp); limits.push(sp);
        const skin = []; a.hero.root.traverse((m) => { if (m.material?.color && !skin.includes(m.material)) skin.push(m.material); });
        for (const m of skin) if (!m.userData.base) m.userData.base = m.color.clone();
        const grey = new THREE.Color('#8d8d93'), draw = (k, t) => {
          g.clearRect(0, 0, 512, 176); const red = k >= 1;
          g.fillStyle = 'rgba(22,22,26,.92)'; g.beginPath(); g.roundRect(6, 6, 500, 164, 30); g.fill();
          g.strokeStyle = red ? (Math.sin(t * 9) > 0 ? '#e5383b' : '#ff8a8c') : '#d97757'; g.lineWidth = 6; g.stroke();
          g.fillStyle = '#2a2a30'; g.beginPath(); g.roundRect(36, 100, 440, 40, 20); g.fill();
          g.fillStyle = red ? '#e5383b' : '#d97757'; g.beginPath(); g.roundRect(36, 100, Math.max(40, 440 * (0.7 + 0.3 * k)), 40, 20); g.fill();
          g.fillStyle = '#fff'; g.font = '800 46px "Inter", "Segoe UI", sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
          g.fillText(red ? 'Limite atteinte' : `${Math.round(70 + 30 * k)} %`, 256, 56); tex.needsUpdate = true;
        };
        (async () => { // 0,8 s pour remplir la jauge, puis il grisonne ; la bulle reste au-dessus de lui
          for (let t = 0; sp.parent; t += 1 / 30) {
            const k = Math.min(1, t / 0.8), e = 1 - (1 - k) ** 3, head = eyes(a);
            sp.position.set(head.x, head.y + 0.28 + 0.01 * Math.sin(t * 3), head.z);
            const pop = t < 0.25 ? 0.7 + 0.3 * (1 - (1 - t / 0.25) ** 3) : 1; sp.scale.set(0.5 * pop, 0.17 * pop, 1);
            draw(e, t);
            if (k >= 1) for (const m of skin) m.color.copy(m.userData.base).lerp(grey, Math.min(0.75, (t - 0.8) * 1.5));
            await v.wait(1 / 30);
          }
        })();
        return v.wait(1.4);
      }
      case 'leve': a.look = null; a.hero.motion.clearPose(); await v.leave(a); if (auto) talkShot(a); return undefined; // recadre : debout, la tête sortirait du plan
      case 'prend': a.look = null; if (auto) follow(a); await v.take(a, OBJETS[plain(c.args[0] || '')]); track = null; return undefined;
      case 'pose':
        if (a.held?.name === 'pen' && v.pos(a).z < -0.9) { const it = a.held; a.look = null; a.faceYaw = Math.PI; await v.wait(0.45); await v.wait((a.hero.play('barre') || 1) * 0.3); v.putAt(it, new THREE.Vector3(0.3, 0.925, -1.815), a); it.obj.rotation.set(0, 0, Math.PI / 2); sfx('pose'); await v.wait(0.35); a.faceYaw = 0.25; return v.wait(0.35); } // le feutre retourne sur le rebord du tableau
        return v.drop(a);
      case 'utilise': v.useHeld(a); return v.wait(a.held?.def.use === 'drink' ? 3 : 0.3);
      case 'donne': return v.give(a, actor(plain(c.args[0] || '')));
      case 'suit': await toGround(a); a.follow = actor(plain(c.args[0] || '')); return undefined;
      case 'seul': a.follow = null; a.goal = null; return undefined;
      case 'sort': a.hero.root.visible = false; return undefined;
      default: throw new Error(`instruction inconnue : ${c.raw}`);
    }
  }
  return {
    get running() { return running && !closing; },
    get busy() { return running; }, // vrai aussi pendant la remise en place de fin
    get overlay() { return ui.state2; },
    get done() { return lineIdx; },
    get ffing() { return ffing; },
    get noir() { return ouverture; }, // rideau encore fermé avant FONDU direct : l'export ne garde pas ces images
    get voices() { return voices; },
    set voices(l) { voices = l; },
    subtitles, clips, sfx: sfxList, musicCuts,
    async play(text, opts = {}) {
      if (running) return;
      setClock(text);
      ui.serie?.(null); ui.fin?.(null); clearLimits(); decors.set('chambre'); findBlockers(); /* après le retour à la chambre : sinon les meubles d'un autre décor faussaient la caméra */ subtitles.length = 0; clips.length = 0; sfxList.length = 0; musicCuts.length = 0; lineIdx = 0; offline = !!opts.silent; cap = null; ui.caption(null); ui.counter(''); v.quiet = true; look.hideInsert(true); look.setMood('soir');
      hiddenForShot = [];
      const list = parseStory(text);
      adresse(list);
      { const d = list.findIndex((c) => c.verb === 'fondu'), l = list.findIndex((c) => c.verb === 'dit'); ouverture = d >= 0 && plain(list[d].args[0] || '') === 'direct' && (l < 0 || d < l); }
      running = true; stopped = false; ui.state(true); v.locked = true;
      ui.curtain(true, true);
      await reset();
      playT0 = v.simTime;
      await v.wait(0.1);
      try {
        for (const c of list) {
          if (stopped) break;
          ui.line(`Ligne ${c.n} : ${c.raw}`);
          const t = c.direct ? fast(c) : run(c);
          if (c.free) { const q = Promise.resolve(t).finally(() => pending.delete(q)); pending.add(q); } else await t;
        }
        await Promise.allSettled([...pending]);
        ui.line(stopped ? 'Lecture arrêtée.' : 'Fin de l’histoire.');
      } catch (e) { ui.line(`Erreur : ${e.message}`); }
      ouverture = false; closing = true; ui.curtain(true, true); ui.card('');
      await reset();
      ui.curtain(false, true);
      v.camera.fov = 26; v.camera.updateProjectionMatrix();
      v.actors.forEach((a) => { a.hero.root.visible = !a.extra; });
      v.locked = false; track = null; auto = false; v.quiet = false; look.hideInsert(true); look.setMood('soir'); ui.caption(null);
      v.actors.forEach((a) => { a.look = null; });
      v.setView('chambre', true);
      running = false; closing = false; ui.state(false);
    },
    stop() { stopped = true; voixEssai.stop(); },
  };
}

// Le téléphone posé contre l'oreille, dans la main droite.
const PHONE_EAR = { pos: [0.04, 0.07, 0.03], rot: [Math.PI / 2, Math.PI / 2, 0] };
const ENERGIE = { excite: 1.35, colere: 1.4, panique: 1.5, illumine: 1.3, fier: 1.1, triste: 0.55, gene: 0.75, calme: 0.8, sec: 0.6, constat: 0.65, chuchote: 0.5, resigne: 0.6 };

// Les gestes mx_ viennent de src/mocap-mixamo.json, qui reste sur le poste de l'auteur (voir docs/GUIDE_TECHNIQUE.md).
// Sans ce fichier, c'est le cas de la version publique, chaque geste retombe sur son équivalent d'origine.
const REPLI = { mx_panique: 'emo_panique', mx_surpris: 'emo_surpris', mx_colere: 'emo_colere', mx_question: 'emo_fier', mx_triste: 'emo_triste', mx_doute: 'emo_doute', mx_montre: 'emo_idee', mx_gene: 'emo_gene', mx_epaules: 'emo_justifie', mx_parle: 'talk_stand', mx_parle_assis: 'talk_sit', rk_parle_assis_1: 'mx_parle_assis', rk_parle_assis_2: 'mx_parle_assis', rk_parle_assis_3: 'mx_parle_assis', rk_parle_assis_4: 'mx_parle_assis', mx_texto_debout: 'phone' };
const clipFor = (a, name) => (!name || a.hero.motion.has(name) ? name : REPLI[name] ? clipFor(a, REPLI[name]) : null);
const PARLE_ASSIS = ['rk_parle_assis_1', 'mx_parle_assis', 'rk_parle_assis_4', 'rk_parle_assis_2', 'rk_parle_assis_3']; // assis, il ne refait pas le même geste à chaque réplique
const EMOTIONS = { panique: 'mx_panique', surpris: 'mx_surpris', colere: 'mx_colere', fier: 'mx_question', triste: 'mx_triste', curieux: 'mx_doute', illumine: 'mx_montre', gene: 'mx_gene', mauvaisefoi: 'mx_epaules', excite: 'mx_deux_mains', content: 'mx_rire', resigne: 'mx_decu' };


const QUALITE = { max: 1440, hd: 1080, fast: 720 };

export function mountStory(v, stories) {
  const el = (id) => document.getElementById(id);
  el('storyBox').hidden = false;
  let voices = null, pubs = null;
  const pick = el('storyPick'), panel = document.querySelector('.panel');
  // Navigation : quatre espaces toujours accessibles
  let here = 'lib', before = 'lib', listTop = 0;
  const go = (name) => {
    if (name !== 'ep') player.stop();
    if (name === 'pubs') pubs.render();
    if (here === 'lib') listTop = el('eps').scrollTop;
    if (name !== here) { before = here; here = name; }
    for (const id of ['lib', 'ep', 'write', 'settings', 'pubs']) el(id).hidden = id !== name;
    if (name === 'lib') { renderEps(); el('eps').scrollTop = listTop; }
    document.querySelectorAll('[data-back]').forEach((b) => { b.textContent = before === 'ep' ? '← Retour à l\'épisode' : '← Tous les épisodes'; });
    panel.dataset.tab = name === 'coulisses' ? 'jouer' : 'film';
    el('transport').hidden = name !== 'ep';
    el('nav').querySelectorAll('button').forEach((b) => b.setAttribute('aria-current', b.dataset.go === (name === 'ep' ? 'lib' : name)));
    if (name !== 'ep' && name !== 'lib') refresh();
  };
  el('nav').querySelectorAll('button').forEach((b) => b.addEventListener('click', () => go(b.dataset.go)));
  document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => go(before === 'ep' ? 'ep' : 'lib')));
  el('nav').hidden = false;
  panel.dataset.tab = 'film';
  el('nav').querySelector('button').setAttribute('aria-current', 'true');
  // Les réglages de la vidéo restent les mêmes d'une fois à l'autre
  const REGLAGES = 'tobinox.reglages', CHOIX = ['storyFormat', 'storyQuality', 'storyFps', 'storyCaps', 'storyMusic', 'storyTrial', 'storySafe', 'storySerie'];
  let reglages = {};
  try { reglages = JSON.parse(localStorage.getItem(REGLAGES) || '{}'); } catch { /* réglages illisibles */ }
  for (const id of CHOIX) {
    const x = el(id), box = x.type === 'checkbox';
    if (id in reglages) { if (box) x.checked = reglages[id]; else if ([...x.options].some((o) => o.value === reglages[id])) x.value = reglages[id]; }
    x.addEventListener('change', () => {
      reglages[id] = box ? x.checked : x.value;
      try { localStorage.setItem(REGLAGES, JSON.stringify(reglages)); } catch { /* navigation privée */ }
    });
  }
  // Listes courtes affichées en contrôle segmenté
  for (const id of ['storyFormat', 'storyFps', 'storyQuality']) {
    const sel = el(id), seg = document.createElement('div'); seg.className = 'seg'; seg.setAttribute('role', 'group'); seg.setAttribute('aria-label', sel.getAttribute('aria-label'));
    const paint = () => [...seg.children].forEach((b) => b.setAttribute('aria-pressed', b.dataset.v === sel.value));
    for (const o of sel.options) {
      const b = document.createElement('button'); b.type = 'button'; b.textContent = o.text; b.dataset.v = o.value;
      b.addEventListener('click', () => { sel.value = o.value; sel.dispatchEvent(new Event('change')); paint(); });
      seg.append(b);
    }
    sel.hidden = true; sel.after(seg); paint();
  }
  for (const k of Object.keys(stories)) pick.add(new Option(k, k));
  el('storyText').value = stories[pick.value];
  // Parcours : choisir un épisode l'ouvre et le lance tout de suite. Tout est déjà réglé, il ne reste qu'à créer la vidéo.
  const refresh = () => {
    const c = parseStory(el('storyText').value).filter((x) => x.verb === 'dit');
    const secs = Math.round(c.reduce((n, x) => n + x.text.length * 0.078 + 0.35, 0));
    const voice = voices?.state() || 'none';
    const row = el('rowVoice');
    row.textContent = { ready: 'Prêtes', auto: 'Créées avec la vidéo', none: 'Clé à ajouter' }[voice];
    row.className = voice === 'ready' ? 'ok' : voice === 'none' ? 'todo' : '';
    el('rowVideo').textContent = `${short() ? 'Short' : 'YouTube'} · ${QUALITE[el('storyQuality').value]}p`;
    el('rowScript').textContent = `${c.length} répliques · environ ${secs} s`;
    el('epVoices').hidden = voice === 'ready';
    el('epStatus').textContent = `Voix : ${row.textContent.toLowerCase()} · ${el('rowVideo').textContent} · Réglages →`;
  };
  const halt = async () => { // arrête la lecture et remet tout en place sans attendre les animations
    if (!player.busy) return;
    player.stop();
    for (let i = 0; i < 6000 && player.busy; i++) { v.step(1 / 30, true); await tick(); }
  };
  const replay = async () => {
    await halt();
    player.play(el('storyText').value);
  };
  let opening = 0;
  const openEp = (k) => {
    pick.value = k; pick.dispatchEvent(new Event('change'));
    const m = /^(\d+)\.\s*(.*)$/.exec(k), text = stories[k];
    el('epNum').textContent = m ? `Épisode ${m[1]}` : k.startsWith('Mon script') ? 'Mon script' : 'Hors saison';
    el('epTitle').textContent = m ? m[2] : k.replace(/^Mon script : /, '');
    el('epPitch').textContent = (/^#\s*Pitch\s*:\s*(.*)$/mi.exec(text) || [])[1] || '';
    const list = episodeKeys(), at = list.indexOf(k);
    el('epPrev').disabled = at <= 0; el('epNext').disabled = at < 0 || at === list.length - 1;
    go('ep'); el('storyNow').textContent = ''; refresh();
    const me = ++opening;
    (voices?.warm() || Promise.resolve()).catch(() => {}).then(() => { if (me === opening) { refresh(); replay(); } });
  };
  pick.addEventListener('change', () => { el('storyText').value = stories[pick.value]; });
  const episodeKeys = () => ordered(); // précédent et suivant suivent l'ordre de la liste
  const step = (d) => { const list = episodeKeys(), k = list[list.indexOf(pick.value) + d]; if (k) openEp(k); };
  el('epBack').addEventListener('click', () => go('lib'));
  el('epPrev').addEventListener('click', () => step(-1));
  el('epNext').addEventListener('click', () => step(1));
  el('epPub').addEventListener('click', () => { go('pubs'); pubs.show(pick.value); });
  el('epStatus').addEventListener('click', () => go('settings'));
  el('storyText').addEventListener('input', refresh);
  ['storyFormat', 'storyQuality'].forEach((id) => el(id).addEventListener('change', refresh));
  // Liste des épisodes : triée (plus récents, plus anciens, ou à publier d'abord) et filtrée par la recherche.
  const ORDER = 'tobinox.ordre', FAVS = 'tobinox.favoris';
  // Favoris : gardés dans ce navigateur. Au premier passage, les épisodes que l'auteur a aimés sont déjà cochés.
  const FAV_START = ['141.', '146.', '150.'];
  // Favoris gardés par numéro d'épisode : un titre peut changer sans perdre l'étoile. Les anciens favoris (titre complet) sont convertis.
  const favId = (k) => (/^(\d+)\./.exec(k) || [])[1] || k;
  const favSet = (() => { try { const raw = localStorage.getItem(FAVS); if (raw) return new Set(JSON.parse(raw).map(favId)); } catch { /* stockage bloqué */ } return new Set(Object.keys(stories).filter((k) => FAV_START.some((p) => k.startsWith(p))).map(favId)); })();
  const favs = { has: (k) => favSet.has(favId(k)), add: (k) => favSet.add(favId(k)), delete: (k) => favSet.delete(favId(k)) };
  const saveFavs = () => { try { localStorage.setItem(FAVS, JSON.stringify([...favSet])); } catch { /* stockage bloqué */ } };
  const sortKey = () => el('epsSort')?.value || 'desc';
  const plainTxt = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  const ordered = () => {
    const keys = Object.keys(stories), num = (k) => { const m = /^(\d+)\./.exec(k); return m ? Number(m[1]) : null; };
    const eps = keys.filter((k) => num(k) !== null), rest = keys.filter((k) => num(k) === null); // démos et scripts maison, à la fin
    const s = sortKey();
    eps.sort((a, b) => (s === 'asc' ? num(a) - num(b) : num(b) - num(a)));
    if (s === 'todo') eps.sort((a, b) => (pubs?.published(a) ? 1 : 0) - (pubs?.published(b) ? 1 : 0));
    return [...eps, ...rest];
  };
  // Étiquettes : ligne « # Étiquettes : A, B » en tête du script, plus la série (SERIE astuce → Nox t'explique, Astuce)
  const etiquettes = (k) => { const t = stories[k] || '', e = ((/^#\s*[ÉE]tiquettes?\s*:\s*(.*)$/mi.exec(t) || [])[1] || '').split(/\s*[,·]\s*/).filter(Boolean), se = /^SERIE\s+(\w+)/m.exec(t)?.[1]; if (se) e.unshift("Nox t'explique", se === 'actu' ? 'Actu' : 'Astuce'); return [...new Set(e)]; };
  const majFiltres = () => { const sel = el('epsSort'); if (!sel) return; const v = sel.value, toutes = [...new Set(Object.keys(stories).flatMap(etiquettes))].sort((a, b) => a.localeCompare(b, 'fr')); sel.querySelectorAll('option[data-tag]').forEach((o) => o.remove()); for (const t of toutes) { const o = document.createElement('option'); o.value = 'tag:' + t; o.dataset.tag = '1'; o.textContent = '🏷 ' + t; sel.append(o); } if ([...sel.options].some((o) => o.value === v)) sel.value = v; };
  const renderEps = () => {
    const q = plainTxt((el('epsSearch')?.value || '').trim()), words = q.split(/\s+/).filter(Boolean);
    const shown = ordered().filter((k) => sortKey() !== 'fav' || favs.has(k)).filter((k) => !sortKey().startsWith('tag:') || etiquettes(k).includes(sortKey().slice(4))).filter((k) => !words.length || words.every((w) => plainTxt(k + ' ' + etiquettes(k).join(' ') + ' ' + ((/^#\s*Pitch\s*:\s*(.*)$/mi.exec(stories[k]) || [])[1] || '')).includes(w)));
    el('epsCount').textContent = words.length ? `${shown.length} épisode${shown.length > 1 ? 's' : ''} sur ${Object.keys(stories).length}` : `${Object.keys(stories).length} épisodes`;
    el('eps').replaceChildren(...shown.map((k) => {
    const m = /^(\d+)\.\s*(.*)$/.exec(k), li = document.createElement('li'), b = document.createElement('button'), n = document.createElement('span');
    b.type = 'button'; n.textContent = m ? m[1].padStart(2, '0') : '—';
    b.append(n, m ? m[2] : k);
    const et = etiquettes(k); if (et.length) { const box = document.createElement('i'); box.className = 'etq'; for (const t of et) { const c = document.createElement('em'); c.textContent = t; box.append(c); } b.append(box); }
    if (pubs?.published(k)) { const tag = document.createElement('small'); tag.textContent = 'Publiée'; b.append(tag); }
    b.addEventListener('click', () => openEp(k));
    const star = document.createElement('button'); star.type = 'button'; star.className = 'fav' + (favs.has(k) ? ' on' : ''); star.textContent = favs.has(k) ? '★' : '☆';
    star.setAttribute('aria-label', favs.has(k) ? 'Retirer des favoris' : 'Ajouter aux favoris'); star.title = star.getAttribute('aria-label');
    star.addEventListener('click', (e) => { e.stopPropagation(); if (favs.has(k)) favs.delete(k); else favs.add(k); saveFavs(); renderEps(); });
    li.append(b, star);
    return li;
  }));
    if (!shown.length) { const li = document.createElement('li'); li.className = 'epsCount'; li.textContent = sortKey() === 'fav' && !words.length ? 'Aucun favori. Touche l’étoile d’un épisode pour l’ajouter.' : 'Aucun épisode ne correspond.'; el('eps').append(li); }
  };
  majFiltres();
  try { const o = localStorage.getItem(ORDER); if (o && el('epsSort')) el('epsSort').value = o; } catch { /* stockage bloqué */ }
  el('epsSearch')?.addEventListener('input', () => { renderEps(); el('eps').scrollTop = 0; });
  el('epsSort')?.addEventListener('change', () => { try { localStorage.setItem(ORDER, sortKey()); } catch { /* stockage bloqué */ } renderEps(); el('eps').scrollTop = 0; });
  // Les scripts écrits ici restent dans ce navigateur et rejoignent la liste
  const MINE = 'tobinox.scripts';
  const loadMine = () => { try { return JSON.parse(localStorage.getItem(MINE) || '{}'); } catch { return {}; } };
  Object.assign(stories, loadMine());
  for (const k of Object.keys(stories)) if (![...pick.options].some((o) => o.value === k)) pick.add(new Option(k, k));
  pubs = mountPublications({ el, stories, open: (k) => openEp(k), save, onChange: () => renderEps() });
  renderEps();
  mountWriter({ el, parseStory, goSettings: () => go('settings'), onTry: (title, pitch, text) => {
    const k = `Mon script : ${title}`, body = /^#\s*Pitch\s*:/mi.test(text) || !pitch ? text : `# Pitch : ${pitch}\n${text}`;
    stories[k] = body;
    try { localStorage.setItem(MINE, JSON.stringify({ ...loadMine(), [k]: body })); } catch { /* navigation privée */ }
    if (![...pick.options].some((o) => o.value === k)) pick.add(new Option(k, k));
    renderEps(); openEp(k);
  } });
  const short = () => el('storyFormat').value === 'short';
  const format = () => document.querySelector('.app').classList.toggle('portrait', short());
  el('storyFormat').addEventListener('change', format); format();
  const safe = () => el('safe').classList.toggle('on', el('storySafe').checked); // repère des zones cachées par YouTube et TikTok
  el('storySafe').addEventListener('change', safe); safe();
  const st = { alpha: 0, target: 0, card: '', serie: null, fin: null, finT: 0 };
  // Signature « Nox t'explique » : pastille et carte du guide, dessinées comme dans la vidéo exportée.
  const dessineSerie = () => {
    const c = el('serie'), r = c.getBoundingClientRect(), k = devicePixelRatio || 1;
    if (c.width !== Math.round(r.width * k) || c.height !== Math.round(r.height * k)) { c.width = Math.round(r.width * k); c.height = Math.round(r.height * k); }
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height);
    dessinePastille(x, c.width, c.height, st.serie); if (st.fin) dessineFin(x, c.width, c.height, st.fin, st.finT / 0.5);
  };
  let exporting = false;
  const ui = {
    state2: st,
    curtain: (on, instant) => { st.target = on ? 1 : 0; if (instant) st.alpha = st.target; el('curtain').style.opacity = st.alpha; },
    caption: (c) => {
      st.caption = c;
      const box = el('cap');
      box.hidden = !c || !el('storyCaps').checked;
      if (box.hidden) return;
      box.style.setProperty('--w', c.color);
      box.replaceChildren(...c.words.flatMap((w, i) => { const n = document.createElement(i === c.active ? 'b' : 'span'); n.textContent = w; return [n, ' ']; }));
    },
    counter: (t) => { st.counter = t; el('counter').textContent = t; el('counter').hidden = !t; },
    serie: (t) => { st.type = t; t = st.serie = el('storySerie').checked ? t : null; if (t) document.fonts?.load('700 20px Quicksand'); dessineSerie(); },
    fin: (g) => { st.fin = g; st.finT = 0; dessineSerie(); },
    card: (t) => { st.card = t; el('card').textContent = t; el('card').hidden = !t; },
    line: (t) => { const n = el('storyNow'); n.dataset.line = t; if (!/^(Ligne|Fin de|Lecture)/.test(t)) n.textContent = t; }, // pas de jargon à l'écran
    state: (on) => { el('storyPlay').disabled = on; el('storyStop').disabled = !on; el('storyExport').disabled = exporting; },
    tick: (dt) => { if (st.fin) { st.finT += dt; if (st.finT < 0.6) dessineSerie(); } const d = st.target - st.alpha; if (d) { st.alpha += Math.sign(d) * Math.min(Math.abs(d), dt / 0.7); el('curtain').style.opacity = st.alpha; } },
  };
  el('storySerie').addEventListener('change', () => ui.serie(st.type || null)); // éteinte par défaut (choix de l'auteur, 23 décembre 2026) ; elle s'allume même pendant la lecture
  ui.trial = () => el('storyTrial').checked;
  const player = createPlayer(v, ui);
  el('storyPlay').addEventListener('click', replay);
  el('storyStop').addEventListener('click', () => player.stop());
  el('epVoices').addEventListener('click', async () => {
    if (!voices.ready()) { go('settings'); return; }
    if (!(await voices.allow(ui.line))) return;
    await halt();
    ui.line('Création des vraies voix…');
    await voices.generate();
    refresh();
    if (player.voices.length) { ui.line(''); replay(); } else ui.line(el('elNow').textContent);
  });
  // Gestes privés : le mot de passe ouvre le coffre une fois par appareil, puis tout se met à jour seul. Voir docs/GUIDE_TECHNIQUE.md.
  el('gestesForm').hidden = gestures.bundled || gestures.saved;
  el('gestesOff').hidden = gestures.bundled || !gestures.saved;
  el('gestesForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    ui.line('Ouverture des gestes…');
    try { await unlockGestures(el('gestesPass').value); location.reload(); } catch (err) { el('gestesPass').value = ''; ui.line(`Gestes non ouverts : ${err.message}`); }
  });
  el('gestesOff').addEventListener('click', () => { forgetGestures(); location.reload(); });
  mountSauvegarde({ el, save, say: (t) => { el('saveNow').textContent = t; } });
  if (!gestures.bundled) syncGestures().then((changed) => { if (changed) location.reload(); }).catch(() => {}); // hors ligne : on garde la copie de l'appareil
  let musicFile = null, warned = false;
  el('storyMusicFile').addEventListener('change', async (e) => {
    const f = e.target.files[0];
    musicFile = f ? await new AudioContext().decodeAudioData(await f.arrayBuffer()) : null;
    ui.line(f ? `Musique importée : ${f.name}` : 'Musique générée par le Studio.');
  });
  const exportRun = async (draft) => { // brouillon : sous-titres et images, sans créer de voix ni dépenser de crédits
    try {
      if (!draft && !player.voices.length && !voices.ready() && !warned) { // une seule alerte, puis on laisse exporter sans voix
        warned = true;
        ui.line('Il manque ta clé ElevenLabs. Ajoute-la dans Réglages, ou clique encore pour créer une vidéo muette.');
        return;
      }
      if (!draft && !player.voices.length && voices.ready() && !(await voices.allow(ui.line))) return;
      await halt();
      if (!draft && !player.voices.length && voices.ready()) { ui.line('Création des voix…'); await voices.generate(); refresh(); }
      const fps = Number(el('storyFps').value);
      exporting = true; el('storyExport').disabled = true; el('storyDraft').disabled = true;
      const big = QUALITE[el('storyQuality').value], long = Math.round((big * 16) / 9 / 2) * 2;
      const size = short() ? { width: big, height: long } : { width: long, height: big };
      const lines = parseStory(el('storyText').value).filter((c) => c.verb === 'dit').length || 1;
      el('storyBar').hidden = false;
      const out = await exportVideo(v, player, el('storyText').value, { ...size, fps, captions: draft || el('storyCaps').checked, music: el('storyMusic').checked ? { file: musicFile } : null, onProgress: (s) => { ui.line(`Export en cours : ${s.toFixed(0)} s de vidéo`); el('storyBar').firstElementChild.style.width = `${Math.min(98, (player.done / lines) * 100)}%`; } });
      el('storyBar').hidden = true;
      const nom = nomFichier(pick.value, el('storyText').value) + (draft ? '-brouillon' : '');
      save(out.blob, `${nom}.mp4`); save(new Blob([out.srt], { type: 'text/plain' }), `${nom}.srt`);
      ui.line(`Ta vidéo est prête : ${out.seconds.toFixed(0)} s, dans tes téléchargements.`);
      v.lastExport = out; if (!draft) pubs.markVideo(pick.value);
    } catch (e) { el('storyBar').hidden = true; ui.line(`Export impossible : ${e.message}`); }
    exporting = false; el('storyExport').disabled = false; el('storyDraft').disabled = false;
  };
  el('storyExport').addEventListener('click', () => exportRun(false));
  el('storyDraft').addEventListener('click', () => exportRun(true));
  v.story = player;
  el('storyVoices').addEventListener('change', async (e) => {
    const files = [...e.target.files].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const ctx = new AudioContext(), list = [];
    for (const f of files) list.push({ name: f.name, buffer: await ctx.decodeAudioData(await f.arrayBuffer()) });
    player.voices = list;
    const lines = parseStory(el('storyText').value).filter((c) => c.verb === 'dit').length;
    ui.line(`${list.length} voix importées pour ${lines} répliques.${list.length !== lines ? ' Attention : le nombre ne correspond pas.' : ''}`);
  });
  voices = mountVoices({ el, player, parseStory, onChange: refresh });
  refresh();
  v.exportVideo = (t, o) => exportVideo(v, player, t, o);
}
