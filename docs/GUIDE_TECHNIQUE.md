# Guide technique du Studio

Ce guide explique comment modifier le Studio sans le casser. Il s'adresse à une personne ou à une IA qui découvre le code.

`REPRISE.md` donne la vue d'ensemble. `CHARTE_SCRIPTS.md` donne les règles d'écriture. Ce fichier donne les recettes de code.

## Comment un épisode devient une vidéo

1. Un script texte est écrit dans `shorts/`.
2. `src/studio-app.js` le rend disponible dans le Studio.
3. `parseStory` (`src/story.js`) transforme chaque ligne en commande.
4. `run` (`src/story.js`) exécute chaque commande : déplacer, cadrer, parler, afficher.
5. `src/exporter.js` capture les images et le son, puis crée le MP4.

## Où changer quoi

| Je veux changer | Fichier | Point d'entrée |
|---|---|---|
| Une commande de script | `src/story.js` | `run`, un `case` par commande |
| Le cadrage automatique | `src/story.js` | `frame` |
| L'heure et la date | `src/story.js` | `setClock`, `timeJump` |
| Les gestes et émotions | `src/story.js` | `EMOTIONS`, `REPLI`, `clipFor` |
| L'écran du PC | `src/desk-screen.js` | `drawBoard`, `drawApp`, `drawTool` |
| L'écran du second PC | `src/desk-screen.js` | `createLockScreen` |
| Les écrans plein cadre | `src/look.js` | `drawCard` |
| La lumière | `src/look.js` | `setMood` |
| Les actions sur les meubles | `src/room-actions.js` | `desk`, `bedEdge`, `sleep` |
| La marche | `src/viewer.js` | `walkTo`, `aroundChair` |
| Le regard | `src/viewer.js` | bloc `most`, `a.cheat` |
| La chambre | `src/room.js` | `buildStatic`, `buildDeskItems` |
| Le corps de Nox | `src/nox-corps.js` | `mouleNox`, et les couleurs dans `NOX_PALETTE` (`src/nox.js`) |

## Recettes

### Ajouter une commande de script

1. Ajouter un `case` en minuscules dans `run` (`src/story.js`). Le premier mot de la ligne devient `c.verb`.
2. Lire le texte avec `c.text`, ou les mots avec `c.args`.
3. Renvoyer une promesse si le script doit attendre.
4. Documenter la commande dans `CHARTE_SCRIPTS.md`.

### Ajouter une application sur le PC

1. Ajouter sa couleur dans `APPS` (`src/desk-screen.js`).
2. Ajouter sa mise en page dans `drawTool`.
3. Ajouter un autre nom possible dans `ALIAS`, si besoin.
4. L'utiliser dans un script : `PC Nom : titre | ligne 1 | ligne 2`.
5. L'ajouter à la liste de `CHARTE_SCRIPTS.md`.

Les applications sont des imitations, sans logo.

### Régler le cadrage

`frame` essaie des positions de caméra, puis garde la première qui respecte toutes ces conditions :

- le visage est du bon côté ;
- rien ne cache le personnage ;
- la caméra reste dans la pièce et hors des personnages.

Trois réglages comptent :

- **`a.cheat` :** à quel point le regard s'ouvre vers la caméra. Il vaut 0,55 debout, 0,5 pour Tobi assis et 0 sinon.
- **`need` :** l'angle minimal entre la caméra et le visage.
- **`chairAhead` :** retire la chaise vide si elle passe devant le plan.

Après un changement, relancer `tools/audit-cadrage.js` et regarder de vraies images. L'audit ne juge pas la beauté d'un plan.

## Contrôles à lancer

| Contrôle | Commande | Ce qu'il vérifie |
|---|---|---|
| Heure et date | `node tools/audit-temps.mjs` | Les contradictions entre le script et l'écran |
| Cadrage | Coller `tools/audit-cadrage.js` dans la console, puis `await auditCadrage()` | Le personnage qui parle est visible |
| Meubles | Coller `tools/audit-meubles.js` dans la console, puis `await auditMeubles()` | Rien n'entre dans un meuble |
| Corps et téléphone | Coller `tools/audit-corps.js` dans la console, puis `await auditCorps(['406.'])` | Les bras n'entrent pas dans le buste, la main et le téléphone ne sautent pas, l'image du téléphone ne tremble pas |

Dans la console, garder l'onglet au premier plan. Ne pas lancer deux contrôles en même temps : ils pilotent la même lecture.

Pour les plans : `node tools/plans.mjs 384` mesure un épisode avant et après la règle des plans, `--voir` montre les lignes, `--ecrire` les remplace. À l'image, `tools/audit-plans.js` dit qui on voit vraiment et quand tombent les coupes, et `tools/bande-video.js` montre des images de la vraie vidéo. `tools/voix-muettes.js` leur donne le rythme des vraies voix sans crédits ElevenLabs.

Pour vérifier des scripts : `node tools/controle-episodes.mjs 101 140` contrôle les tons, les plans avant chaque personnage, la durée estimée (moins d'une minute), l'accroche et les mots interdits (« mémoire », « Puis-je »).

### Gestes, écrans et objets du 21 décembre 2026

- **Gestes :** coller `tools/audit-gestes.js` dans la console, puis `await auditGestes(['375.'])`. `{}` veut dire que rien n'est à corriger. Il cherche les bras croisés, les mains dans le visage et les têtes tordues ou trop rapides.
- **Pose de base (`socle`, src/motion.js) :** l'animateur ne réécrit que les os qui bougent. Chaque os revient donc à sa pose de base avant chaque image, sinon un geste fini laisse l'épaule tournée.
- **Cou (`cou`, src/viewer.js) :** vitesse et angle limités, le buste suit au-delà d'un petit angle.
- **Sites et applications (`src/sites.js`) :** `genreDuSite` choisit l'interface d'après le titre et les lignes. Pour un nouveau site, ajouter son mot dans la liste des genres, puis son dessin dans `dessineSite`.
- **Téléphone du bureau :** `src/telephone.js`. **Projections :** `src/projection.js` (`S.mode`).

## Lieux, regard et jeux (13 novembre 2026)

- **Lieux :** `src/lieux.js` construit la laverie, le kebab et la BU. Chaque lieu réutilise les murs de la chambre et pose ses meubles là où étaient le bureau, l'armoire, la kitchenette et le lit. Les meubles de la chambre deviennent invisibles mais restent des obstacles pour la caméra : c'est pour cela que les nouveaux meubles occupent les mêmes volumes. Pour ajouter un lieu : écrire une fonction comme `kebab(g)`, l'ajouter à `BUILD` et `TINT`.
- **Regard :** dans `applyLook()` de `src/viewer.js`, la direction du regard est lissée (`a.aim`), le personnage cligne quand il change de cible, et `listen()` fait hocher et pencher la tête de celui qui écoute.
- **Jeux :** `src/jeux.html` (gabarit et style) et `src/jeux-app.js` (les trois jeux). `node build.mjs` produit `jeux.html`. Un jeu est un objet `{ id, nom, ico, pitch, start(), stop() }` ajouté à la liste `JEUX` ; le score, le record et le lien de défi sont communs.
- **Revenir en arrière :** l'étiquette Git `version-2026-11-13` marque la version d'avant. `versions/studio-2026-11-13.html` en garde une copie consultable sur le site.

## Animations Mixamo

Les gestes les plus humains de Tobi viennent de Mixamo. La FAQ d'Adobe autorise leur usage dans un projet, mais interdit de distribuer les fichiers d'animation bruts. Le dépôt étant public, ces données n'y sont jamais en clair.

| Élément | Sur GitHub ? |
|---|---|
| `src/mocap-mixamo.json` | Non, jamais en clair |
| `studio-mixamo.html` | Non |
| `studio.html`, `tobi.html`, `nox.html` | Oui, sans données Mixamo |
| `tools/mixamo/` | Oui : scripts seulement |
| `gestes.chiffre` | Oui : chiffré, illisible sans le mot de passe |

`node build.mjs` crée toujours les pages publiques. Si `src/mocap-mixamo.json` existe, il crée aussi `studio-mixamo.html`. Sans ce fichier, `clipFor` utilise les gestes d'origine.

**Pour travailler en local :** lancer `node tools/serveur-local.mjs`, puis ouvrir http://localhost:4173. Cette adresse ouvre `studio-mixamo.html` s'il existe, et lit toujours la dernière compilation.

**Pour avoir les gestes sur tous ses appareils :** le site publie `gestes.chiffre`, une copie chiffrée en AES-256-GCM. Sans le mot de passe, ce fichier est illisible.

1. Ouvrir le Studio en ligne, puis la partie **Vidéo**.
2. Entrer le mot de passe et cliquer sur **Déverrouiller mes gestes**. C'est à faire une seule fois par navigateur.
3. Ensuite, le Studio vérifie le coffre à chaque ouverture et prend seul la nouvelle version.

Le mot de passe n'est ni enregistré ni envoyé. La clé qui en découle reste dans le navigateur déverrouillé (`src/gestes-prives.js`). **Retirer mes gestes de cet appareil** efface cette clé et la copie.

### Sauvegarde complète

Le navigateur range les données du Studio par adresse de site. Si l'adresse change (comme le passage de github.io à adebayomoutalabi.fr le 9 décembre 2026), le Studio repart vide. **Réglages → Sauvegarde → Sauvegarder tout** met dans un seul fichier les favoris, le suivi des publications, les épisodes modifiés, les réglages, les choix de voix et les répliques ElevenLabs déjà générées (`src/sauvegarde.js`). **Restaurer** ajoute ce fichier sans rien effacer. Les clés API et les gestes privés n'y vont jamais.

**Pour mettre à jour les gestes :**

1. Recréer `src/mocap-mixamo.json`.
2. Lancer `node tools/chiffrer-gestes.mjs` avec le même mot de passe.
3. Compiler, puis envoyer `gestes.chiffre` sur GitHub. Les appareils se mettent à jour seuls.

**Mot de passe oublié :** supprimer `gestes.chiffre`, relancer le script avec un nouveau mot de passe, puis déverrouiller chaque appareil. Il faut pour cela le fichier `src/mocap-mixamo.json`.

**Pour recréer les données :**

1. Télécharger les FBX sur Mixamo, sans peau.
2. Définir `MIXAMO_SRC` avec leur dossier.
3. Lancer `blender -b -P tools/mixamo/convert.py`.
4. Depuis la racine du projet, lancer `python tools/mixamo/make.py`.

`NAMES`, dans `tools/mixamo/make.py`, fait le lien entre chaque fichier et son nom `mx_`.

### Gestes du pack « Everyday Actions 2 » (23 décembre 2026)

`node tools/pack/lancer.mjs dossier-des-fbx` lit les FBX « Rokoko Default » du pack d'Anderson Rohr et ajoute les gestes `rk_` dans `src/mocap-mixamo.json`. Blender n'est pas nécessaire. Même règle que Mixamo : ni les FBX ni les gestes adaptés ne vont en clair dans le dépôt. Pour les retirer, effacer les clés `rk_` du fichier privé : `clipFor` revient à `mx_parle_assis`, puis au geste d'origine.

- `GESTES`, dans `tools/pack/convertir.mjs`, donne le fichier, le début, la fin et la hauteur de repos de la main.
- `r`, dans les données, liste les moments où la main de l'acteur est au repos. Tobi pose alors la sienne sur sa cuisse (`motion.auRepos`, `mainsPosees`).
- `PARLE_ASSIS`, dans `src/story.js`, alterne les gestes d'une réplique à l'autre. Un objet en main ou le bureau juste devant : il garde `mx_parle_assis`, mains basses.
- Écartés après mesure : la frappe (le dos de l'acteur bouge de moins d'un degré) et le téléphone (l'acteur est affalé, une seule main). `mesure`, ajouté à la fin de la commande, affiche ces chiffres sans rien écrire.

## Mouvement des écrans

Les cartes (`INSERT`, `TEMPS`, messages) sont animées dans `src/look.js`. L'entrée dure `ENTER` (0,3 s), avec une courbe qui ralentit en arrivant et un léger rebond. La sortie dure `LEAVE` (0,16 s) et accélère en partant. Les éléments d'une carte arrivent avec un décalage de `STEP` (0,08 s). Le décalage total reste sous une demi-seconde. `look.hideInsert(true)` coupe net : on l'utilise au début et à la fin d'une lecture. Aucun mouvement n'est linéaire.

## Caméra, marche et vie des personnages (audit du 22 novembre 2026)

- **Meubles devant l'objectif :** `clearProps` (src/story.js) ne cache plus le meuble : il passe à 12 % d'opacité en 0,15 s (`fadeProp`, `fadeStep`), puis revient. Les matériaux sont clonés le temps du fondu et rendus ensuite. Un meuble estompé a `userData.faded` : l'audit de cadrage l'ignore. Les grands panneaux (plus de 2,2 m, comme « bois ») et les murs restent exclus.
- **Panne et réflexion :** `fumer` (src/story.js) crée des boules opaques, car des images transparentes laissaient des carrés noirs dans l'ombrage. `NOX eteint` passe par `hero.off` et `hero.peek` (src/nox.js). `NOX ralentit` règle `playbackRate` à la lecture et à l'export, et `ralentir` (src/talk.js) cale la bouche dessus. `MUSIQUE coupe` remplit `player.musicCuts`, lu par `addMusic`. `TOBI jette` est `toss` dans src/viewer.js.
- **Projection et tableau :** `src/projection.js` dessine l'image projetée par Nox ; ses objets portent `userData.lumiere`, ce qui les retire de l'ombrage à l'export (`src/look.js`). `TOBI ecrit` appelle `room.board.calcul`. Une voix éteinte passe par `voie` (`src/sound.js`), à la lecture comme à l'export. `SONS discrets` agit sur `autoSfx` (`src/story.js`).
- **Effets :** `EFFET punch_in | shake | whip_cut` et l'inclinaison de `PLAN contre` vivent dans l'objet `fx` de `moveShot`. L'inclinaison est appliquée par `v.afterCamera`, appelé par le viewer après `controls.update()` : sinon elle serait effacée à chaque image.
- **Plans à deux (23 décembre 2026) :** `place2(a, b, epaule)` (src/story.js) essaie des centaines de places et quatre ou cinq focales, projette les deux têtes dans l'image, garde celles qui tiennent dans la zone visible des Shorts, puis écarte les places où un meuble ou un corps cache quelqu'un (`seen`, `blocks`, `bouge`). `bouge` prévoit les 10 cm que fait la tête quand il finit de parler. `aDeux` pose la caméra, `ouvre` tourne les deux vers nous comme au théâtre. `adresse` note dans `c.avecId` avec qui former le duo. `shot.calme` réduit l'arc de caméra pour que l'épaule reste dans le cadre.
- **Volume de l'export :** `src/volume.js` mesure la vidéo comme YouTube (UIT-R BS.1770) et la met à -14 LUFS, avec des pics sous -1 dB. Vérifié avec ffmpeg (`ebur128`) : même valeur au dixième près. Sans voix, rien ne change.
- **Coupe pendant une réplique :** `PLAN … puis … 1.4` remplit `ensuite`, lu par `case 'dit'` : le second plan part après ce délai, seulement si la même réplique est encore en cours.
- **Regard caméra :** `REGARD camera` pose `a.lens` pour une réplique ; `applyLook` (src/viewer.js) vise alors la caméra.
- **Marche :** `navPath` (src/viewer.js) n'intervient que si la ligne droite traverse un meuble. Grille de 10 cm, meubles de la chambre en rectangles (`NAV`) avec une marge de 24 cm pour Tobi et 17 cm pour Nox, A* sans couper les coins, puis on ne garde que les virages. Les points intermédiaires sont dans `a.pathRest` : pas de freinage avant le dernier. Hors de la chambre (`DECOR`), `v.navOn` est faux et la marche reste en ligne droite. Si un meuble bouge dans `src/room.js`, mettre `NAV` à jour.
- **Glissade :** la foulée suit déjà la vitesse réelle (`NATURAL.stride`, `setStride`) et les animations se fondent entre elles (`crossFadeTo` dans src/motion.js).
- **Vie permanente :** Tobi respire (`breathe`, torse et cou, plus ample après une course) et cligne déjà des yeux toutes les 2 à 5 s. L'antenne de Nox suit son humeur : lente au calme, penchée quand il doute, tremblante quand il a peur, boule rouge et cyan en colère.
- **Zone sûre 9:16 :** case « Zone sûre 9:16 » dans Vidéo. Repère affiché dans le Studio seulement (`#safe`), jamais exporté : 15 % en haut, 22 % en bas, 15 % à droite. L'audit de cadrage signale « zone cachée des Shorts » quand les yeux de celui qui parle y tombent.
- **Tester sans attendre :** la voix d'essai du navigateur parle en temps réel. Pour faire avancer un épisode image par image (`__perso.step`), décocher « voix d'essai » d'abord.

## Écrans, animations et décors du sprint 3 (22 novembre 2026)

- **Meubles découpés :** `src/room.js` range chaque meuble dans sa zone (`ZONE = 'lit'`, `'bureau'`…) : la chambre a des maillages `mobilier_<zone>` et `bois_<zone>` au lieu de deux grands blocs. Un meuble devant la caméra s'estompe donc seul. Pour un nouveau meuble, poser `ZONE = 'nom';` avant de le construire.
- **Écrans d'applications :** `look.screen(type, titre, lignes)` dans `src/look.js`, dessinés par `drawScreen` sur la même carte que les INSERT, donc présents dans l'export. L'écran est redessiné à chaque image tant qu'il est affiché (minuteur, onde, compteur de vues). `scan` n'a pas de fond : il se pose sur la scène.
- **Animations au sol :** `prone()` dans `src/clips.js` incline les hanches et garde les pieds au sol. Clips `pushups` et `collapse` (une fois), `prone_flat` et `pushups_fast` (en boucle). Au sol, `story.js` coupe la gestuelle de parole (`ground`), sinon les bras quittaient le sol.
- **Panne des IA :** `a.glitch` (src/viewer.js, `glitch()`) remplace le demi-tour des logos vers la caméra. Pour Nox, `hero.grey` grise l'antenne et le voyant (src/nox.js).
- **Décors :** `CHAMBRE vide` cache `mobilier_objets`, la chaise (`room.chairGone`) et le sac ; `LUMIERE alarme` et `froide` sont deux lumières de `story.js`, éteintes à chaque `reset()`.
- **Obstacles de caméra :** `findBlockers()` se relance après chaque changement de décor et au début de chaque lecture, après le retour à la chambre. Avant, un épisode joué juste après un épisode à l'amphi calculait sa caméra avec les meubles de l'amphi.

## Série « Nox t'explique » (21 décembre 2026)

- `SERIE astuce` ou `SERIE actu` en tête du script : classe l'épisode dans la série. La pastille de `src/serie.js` est éteinte par défaut ; la case `#storySerie` (réglages de la vidéo) l'allume, dans l'aperçu (canvas `#serie`) et dans l'export (`src/exporter.js`).
- `GUIDE MOT &` : la carte de fin du guide `MOT` défini dans `src/guides.js`, en bas de l'image pendant 3,4 s, puis elle s'efface. Avec `&`, la réplique suivante se joue en même temps.
- Les guides sont des pages HTML dans `guides/` (charte : `guides/guide.css`, une page = 1080 × 1350). Pour les images du carrousel : imprimer la page en PDF avec Edge ou Chrome (`--headless --print-to-pdf`).
- `NOX projette etapes | Texte ; barre | Texte | …` : suite numérotée lisible, `barre` raye la ligne, `NOX projette vise N` en met une en avant.
- `PC Safari : actu-tech.fr | Titre | …` : écran d'article d'actualité (genre `info` de `src/sites.js`).
- `tools/controle-episodes.mjs` refuse « Commente MOT » sans guide, sans page publiée, sans sources ou sans la carte `GUIDE MOT`.

## Objets, relief et mouvements souples (23 décembre 2026)

- **Objets du bureau (`src/objets.js`) :** chaque objet est une fonction qui assemble des volumes arrondis (`plaque`, `tour`, `tube`) dans un `Objet`. Les matières communes sont dans `MAT`.
- **Relief (`src/relief.js`) :** grain des murs, tapis, tissu, et `lisere(root)`, la lumière qui détache un personnage du fond.
- **Mouvements souples (`src/souplesse.js`) :** des ressorts font suivre le bras, puis la main (`createRessorts`), et `createEcrase` tasse puis étire un personnage qui se pose. Réglage : `NATURAL.souple`.
- **Mains (`src/mains.js`) :** `hero.mains.pose('R', { p, doigts, pouce, courbe, penche })` amène la main sur un point de la chambre, `null` la rend à son geste. `devant(hero, x, y, z)` donne un point devant la poitrine.
- **Souris, écrans animés, pâleur :** `src/souris.js`, `src/ecrans-pc.js` (captcha, Tobi-GPT), `src/paleur.js`.
- **Plans fixes :** dans `PLANS` (`src/story.js`), une ligne `nom: [[caméra], [cible], ouverture]`. La caméra reste à plus de 24 cm de la tête de Tobi, sinon elle entre dans sa joue : `tools/audit-plans.js` le signale.

| Contrôle | Dans la console | Ce qu'il cherche |
|---|---|---|
| Objets traversés | `tools/audit-traverse.js`, puis `await auditTraverse(['389.'])` | Un personnage dans un objet ou dans un autre |
| Fluidité | `tools/mesure-fluidite.js`, puis `await mesureFluidite(['384.'])` | Les à-coups des bras et du corps, avant et après |

## Corps posé sur les objets (23 décembre 2026)

| Fichier | Rôle |
|---|---|
| `src/assise.js` | Cuisses posées sur la chaise, pieds au sol, mains au repos sur les cuisses. |
| `src/frappe.js` | Chaque frappe est faite par un doigt sur la vraie touche. `LIBRES` liste les gestes qui demandent une main ; `sert` regarde dans l'animation laquelle bouge, l'autre reste au clavier. |
| `src/souris.js` | Souris tenue par contact. Nox se penche pour l'atteindre. |
| `src/prises.js` | Téléphone tenu à une ou deux mains, pouces sur l'écran. Caresse du haut de l'écran (`caresseEcran`). |
| `src/mains.js` | Le moteur commun : cible du poignet, doigts, et buste qui se penche si le bras est trop court. `aise` : part de la longueur du bras à partir de laquelle il se penche (0,9 sinon). |
| `gardeMains` dans `src/talk.js` | Dernier garde-fou : une main libre s'arrête avant le bureau, le dossier de la chaise et Nox. Les zones sont dans `hero.avoid` (`src/story.js`). |
| `src/bras.js` | Une main qui va d'une pose à une autre : `va(pose, durée, { allure, via, courbe, coude })`. Les poses sont données dans le repère du buste (`buste`) ou de la chambre (`monde`). |
| `src/claque.js` | Main droite sur le visage : claque, joue frottée, yeux cachés. La trace rouge est une copie des triangles de la joue, elle suit donc la bouche. |
| `src/cahier.js`, `src/moustique.js`, `src/linge.js` | Le cahier tenu de la main gauche, le moustique, le linge du dossier de la chaise. |

**Lot 397-401 (24 décembre 2026) :**

| Fichier | Rôle |
|---|---|
| `src/capuche.js` | La capuche relevée ou baissée. |
| `src/mains-visage.js` | Mains sur les yeux, à plat sur le bureau, sur le ventre, au bord de la capuche. |
| `src/stylo.js` | Le stylo pris, serré, brandi, baissé, reposé. |
| `src/porte-telephone.js` | Le téléphone posé, tendu à Nox, reposé ; Nox touche l'écran. |
| `src/lueurs.js` | La lampe de bureau seule, et la lueur de Codex dans le noir. |

- **Deux mains :** les faire partir avant la coupe ou dans le noir. Une seconde main qui part décale le buste de 10 cm en une image.
- **Un Aîné vu de dos :** `dos` le laisse regarder Tobi quand la caméra est derrière lui (plan `menace`). Sinon il se tourne vers la caméra et tourne le dos à Tobi.
- **Plan `reflet` :** la caméra suit le téléphone à chaque image (`vueReflet`).
- **Paupières :** `hero.paupieres` de 0 à 1 ferme les yeux de force.

**Une main sur le visage :** le regard tourne la tête et le buste après le calcul du bras. La main doit viser la tête de l'image précédente, vue depuis le buste (`vraie()` dans `src/claque.js`). Sinon elle tombe 7 cm à côté.

**Coupe et regard :** quand la caméra saute de plus de 35 cm, la tête est tout de suite posée dans sa nouvelle direction (`coupe` dans `src/viewer.js`). On ne la voit plus pivoter juste après un changement de plan.

**Mesurer la bonne image :** l'image est dessinée pendant `step`. L'histoire peut changer de plan juste après. Un contrôle doit donc lire les positions tout de suite après `step`, avant d'attendre, sinon il voit la nouvelle caméra avec l'ancienne tête.

Contrôle : `tools/audit-contacts.js` suit la vraie surface du corps. Un ou deux centimètres sous les cuisses, c'est le poids du corps. Au-delà de 2,5 cm, regarder les images.

Les plans du bureau sont dans `PLANS` (`src/story.js`) : position de la caméra, point visé, angle.

## Bras, téléphone et caméra qui suit (25 décembre 2026)

- **Ordre d'une image :** l'histoire bouge les objets, puis `hero.update` anime le corps, puis le regard et la respiration tournent le buste, et `hero.finit` pose les bras en dernier. Une main ajoutée avant `finit` quitte son objet de plusieurs centimètres.
- **Changer de prise :** `mains.pose(n, c)` part de la place réelle de la main et rejoint la nouvelle prise en 0,3 s. `mains.pose(n, c, true)` la pose tout de suite, à réserver aux coupes.
- **Se pencher vers un objet de côté :** `vers: true` dans la prise penche le buste vers l'objet et pas droit devant.
- **Devant le buste :** le sweat arrive à 20 ou 22 cm des épaules et une manche fait 5 cm de rayon. Un poignet à moins de 27 cm devant les épaules s'enfonce. Les bras croisés sont `XR` et `XL` dans `src/prises.js`.
- **Un objet dans la main droite :** la gauche se pose seule sur la cuisse quand il est assis (`oisive` dans `src/character.js`).
- **Caméra qui suit un objet :** passer par `suit()` dans `src/story.js`. Appeler `aim()` à chaque image change le plan 30 fois par seconde, et l'image tremble. Les suivis se font dans `afterCamera`, après `telephone.colle()`.

## Le corps de Nox (25 décembre 2026)

- **Principe :** chaque pièce est une suite d'anneaux reliés par `Moule.peau`. Les normales sont calculées sur la grille, donc aucune facette ne se voit. `courbe` passe par toutes les cotes données.
- **À ne pas bouger :** les os, le bout des doigts, le dessous des pieds et la largeur de la tête. Les gestes et les cadrages en dépendent.
- **Trois matières dans un seul maillage :** la coque, le métal clair et le caoutchouc. `m.material` est donc une liste : passer par `[o.material].flat()` pour changer une couleur.
- **Écran :** la dalle ne reçoit pas la lumière de la pièce, le visage se lit toujours. La vitre bombée par-dessus n'ajoute que des reflets.
- **Une surface ajoutée a besoin de normales** (`computeVertexNormals`), même en matière simple. Sans elles, l'ombre de contact l'éteint.
- **Après un changement :** relancer `node export-glb.mjs nox` pour garder `nox.glb` à jour.

## Fiches, pages et petits objets (25 décembre 2026)

| Fichier | Rôle |
|---|---|
| `src/fiches.js` | Les fiches projetées par Nox : bilan, flèche, jauge, cadenas, vitrine. |
| `src/ecrans-telephone.js` | Les écrans du téléphone de Tobi, dessinés pour le gros plan. |
| `src/pages-pc.js` | Les pages du navigateur propres à une histoire (`REGLES_PAGES` choisit la page d'après l'adresse). |
| `src/accessoires.js` | Écouteur, multiprise, mug emballé, petites pompes, sieste, et la main de Tobi dessus. |
| `guides/textes-a-envoyer.md` | Les réponses à coller quand quelqu'un commente VIDEO, VOCAL ou CHECK. |

- Chaque fichier explique ses commandes dans ses premières lignes.
- Dans `NOX projette`, un espace insécable garde deux mots ensemble (« 3 / 100 »).
- Les tags viennent de `THEMES` (`src/publications.js`). Attention aux morceaux de mots : « révis » se trouvait dans « prévisible ». Mettre `\b` devant, puis relire les tags de tous les épisodes.

## Pièges connus

- **Places de `apparait` :** les perchoirs (en hauteur) sont `bureau`, `chaise`, `lit` et `rebord`. Les autres noms (`frigo`, `fenetre`, `porte`…) posent le personnage **au sol**. Une place inconnue arrête l'épisode avec une erreur.
- **`NOX suit tobi`** dure jusqu'à `NOX seul`, un `apparait` ou un `DECOR`. Sans arrêt, Nox court après Tobi pendant tout l'épisode.
- Un personnage perché qui doit `marche`, `court` ou `suit` saute d'abord au sol (`toGround` dans `src/story.js`).

- **Texte de script :** les fichiers de `shorts/` sont inclus à la compilation. Après une modification, relancer `node build.mjs`.
- **Cache du site :** GitHub Pages garde les pages environ 10 minutes. Faire Ctrl+F5.
- **Lecture en cours :** `story.play` est ignoré tant qu'une lecture tourne.
- **Effets du soir :** l'occlusion et le halo ne s'activent qu'à l'export. Vérifier la lumière sur une image exportée.
- **Chaise cachée :** `audit-cadrage.js` peut annoncer « caché » à tort quand la chaise est retirée du plan. Regarder l'image.
