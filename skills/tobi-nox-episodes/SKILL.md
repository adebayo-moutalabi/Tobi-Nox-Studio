---
name: tobi-nox-episodes
description: Écrit, vérifie et importe de nouveaux épisodes de la mini-sitcom 3D Tobi et Nox (YouTube Shorts), selon la direction de décembre 2026 — trois pistes (recadrage, duo complice, effet papillon), une observation sur les gens par épisode, chute courte et logique, titres feed et recherche, question épinglée — dans le format de lot que tools/importer-lot.mjs met directement dans le Studio. Use when the author asks for new episodes, scripts, ideas, a batch, titles or YouTube texts for Tobi et Nox, says « génère des épisodes », « nouveaux scripts », « un lot », or wants to brief another agent.
---

# Écrire des épisodes Tobi et Nox

Ce skill transforme une demande (« donne-moi des épisodes ») en un lot prêt à jouer dans le Studio : scripts, titres, textes YouTube. Il résume la direction validée par l'auteur le 12 décembre 2026. Ses retours plus récents, dans `PREFERENCES_AUTEUR.md`, passent avant.

## 0. L'ordre de travail (règle de l'auteur, 12 décembre 2026)

Toujours dans cet ordre, jamais le texte en premier :

1. **Le cadre** : le lieu, le moment, et où est chacun au départ, choisi pour la situation. Quelqu'un qui a la flemme de se lever est couché. Quelqu'un qui tape est assis au bureau. Pas de Tobi debout sur le tapis et de Nox assis sur le lit par défaut.
2. **Le découpage** : la liste des plans, et pour chacun qui est où et ce qu'on voit.
3. **Les mouvements entre les plans** : ce qui se passe d'un plan à l'autre (il se lève, traverse la chambre, s'assoit au bureau, court à la porte, revient vers Nox). Chaque épisode fait changer de place Tobi ou Nox au moins deux fois.
4. **Le texte** : ce qui est dit, posé sur ce découpage. Écrire la chute d'abord, puis remonter jusqu'à l'accroche.
4 bis. **Ce qui manque se crée** : un plan, un décor, un objet ou un figurant que l'épisode demande et que le Studio n'a pas encore se construit avant la génération (exemples : `FOULE 5` et `PLAN file` pour une file d'attente dans le couloir, `BRUIT toc`). Le noter dans la section 7.
5. **La relecture** : un deuxième regard note chaque épisode avec la grille de `RELECTEUR.md` (seuil 15 sur 20). En dessous, on réécrit ou on écarte.
6. **La génération** : import dans le Studio, contrôles, puis planche d'images (section 10) regardée à l'œil.

## 1. Avant d'écrire

1. Lire la fin de `PREFERENCES_AUTEUR.md` (les dernières sections changent souvent les règles).
2. Lister ce qui existe : `node tools/importer-lot.mjs --titres`. Un sujet déjà fait n'est repris que si l'angle et la chute sont vraiment neufs, et on le dit à l'auteur.
3. Choisir le mélange du lot : les trois pistes (section 3) et les trois types (section 4), sans deux épisodes du même sujet côte à côte.
4. Écrire directement les épisodes : l'auteur préfère des scripts à une liste d'idées.

## 2. L'ADN de la série

- **Le moteur :** Tobi se raconte une grande vision. Nox le ramène au réel. Tobi trouve une façon encore plus absurde de continuer.
- **Une observation sur les gens dans chaque épisode,** pour que quelqu'un qui ne connaît ni l'IA ni la chaîne rie quand même. L'IA et la tech sont un décor et un accélérateur, jamais le sujet d'un tutoriel.
- **La vie réelle d'un étudiant :** argent, fin de mois, partiels, stage, CROUS, amour par messages, famille, réseaux, seconde main, petites humiliations, hypocrisie.
- **Ce qui fait rire l'auteur :** l'absurde logique, le sarcasme, la gêne, la parodie, les jeux de mots et doubles sens, la mauvaise foi.
- **Ce qu'il refuse :** l'humour noir, les gags visuels et les grimaces, les blagues forcées, les chutes prévisibles, les simples conversations sur l'IA, le format « Nox enfant, Tobi parent ».
- **Une seule logique simple par épisode,** poussée jusqu'au bout. Si l'histoire ne se raconte pas en une phrase, elle est trop compliquée.

## 3. Les trois pistes (qui gagne à la fin)

Elles cohabitent. Pour trois vidéos par semaine : une de chaque.

| Piste | Principe | Fin typique |
|---|---|---|
| **V1 · Recadrage** | Tobi s'invente une vision ou une excuse, Nox le démonte au réel. | Nox casse la dernière illusion d'un mot. |
| **V2 · Duo complice** | Nox commence sceptique, puis embarque avec Tobi face au monde extérieur (recruteur, CROUS, budget, prof). | L'absurde finit par marcher, ou un coup de génie involontaire. Modèles validés : le CV trop honnête qui décroche un entretien, les pâtes vendues 4 € « artisanales ». |
| **V3 · Effet papillon** | Un micro-problème banal, une solution « simple » (souvent une IA), une réaction en chaîne disproportionnée. | Tobi et Nox constatent les dégâts avec calme. |

Mélange possible dans un épisode : V1 au début (Nox freine), puis V2 (une contrainte extérieure les oblige à s'allier).

**Ressorts validés :** jargon pro ou LinkedIn traduit en vraie vie ; quiproquo de message (mauvaise conversation, mauvais groupe) ; les IA qui commentent Tobi comme un documentaire ; la micro-victoire pathétique fêtée comme une levée de fonds.

## 4. Les trois types (ce qu'on attend du public)

- **Débat :** deux positions défendables. La question épinglée relance le débat. But : commentaires.
- **Miroir :** le spectateur se reconnaît tout de suite. But : partages (« c'est toi »).
- **Surprise :** une chute inattendue mais logique après coup. But : revisionnages.

## 5. La structure en 4 temps (30 à 35 s)

| Temps | Ce qui se passe |
|---|---|
| **0–3 s · Accroche** | Aucune exposition, pas de bonjour. Tobi lance une décision, un problème ou une action déjà en cours. La première réplique est courte. |
| **3–15 s · Ping-pong** | Questions très courtes de Nox ou d'un Aîné, qui font apparaître les failles. Tobi ne recule jamais : « oui, mais », et il aggrave. |
| **15–25 s · Escalade** | Des détails précis et chiffrés (« il me reste 12 € », « 42 onglets »), un écran qui montre la réalité, une relance toutes les 8 à 12 s. |
| **25–35 s · Chute** | Elle casse une seule attente posée au début. Le mot drôle est le dernier mot. Rien après. Elle rappelle si possible une phrase ou un chiffre du début. |

**Écrire la chute à l'envers :** noter ce que la première réplique fait supposer au spectateur, casser une seule de ces suppositions, la plus simple à comprendre, puis remonter pour que tout y mène.

**Chiffres :** 12 à 16 répliques, 80 à 115 mots, une seule `TEMPS` au plus, 50 s au maximum. Un rire toutes les 8 à 10 s. Répliques de 12 mots au plus.

## 6. Les personnages et qui parle

- **Tobi** (L3, boursier, chambre CROUS) : vif, enthousiaste, de mauvaise foi, jamais bête. Il croit à ce qu'il dit.
- **Nox** (son IA, petit robot de 45 cm) : posé, sec, loyal. Il pique sans humilier. **6 mots au plus au milieu de l'épisode**, jusqu'à 12 sur la chute si un détail concret la rend plus drôle. Il a le plus souvent la dernière réplique.
- **Les Aînés,** un ou deux par épisode, présents dans la chambre (pas dans l'écran du PC) :
  - **Claude**, le grand frère posé, trop réfléchi dans l'urgence ;
  - **Codex**, qui agit avant la fin de la phrase (« C'est fait. ») et va trop loin ;
  - **Gemini**, qui a tout lu et donne des chiffres avec trop d'assurance.

  Les trois ensemble restent un événement. Pas de formule rituelle : jamais « Je préfère être honnête », et le « Fun fact » de Gemini seulement quand l'épisode s'y prête.
- **Seuls TOBI, NOX, CLAUDE, CODEX et GEMINI parlent.** Inès (son crush, sans romance du côté de Nox), la mère, un prof, un recruteur ou le CROUS s'expriment par messages, mails, appels ou écrans.
- **La mère reste rare,** surtout dans les chutes.
- **Interdits :** Centi et Karim.
- **Phrases de la série,** une vidéo sur trois au plus : « Nox. Aie la vision. », « J'appelle ta mère. », « Tobi. Non. », « C'est un investissement. ».

## 7. Ce que le Studio sait montrer

Le corps du script n'a besoin que de ces lignes. Les gros plans, les placements et l'en-tête sont ajoutés par l'outil d'import.

| Besoin | Ligne |
|---|---|
| Réplique | `TOBI dit (ton) texte`. Tons : neutre, calme, curieux, fier, content, excite, illumine, ironique, sec, constat, punchline, gene, mauvaisefoi, resigne, triste, colere, surpris, panique, chuchote |
| Message reçu ou envoyé | `TOBI message Inès \| message reçu \| > message envoyé` (aussi Maman, Prof, Famille, Cousin, un prénom…) |
| Appel | `TOBI appelle` … `TOBI raccroche`, ou `ECRAN appel \| \| Maman ; Appel entrant` |
| Écran du PC | `PC Mail de X \| ligne \| ligne`, `PC Safari : Titre \| …`, `PC Banque \| Solde : 12 €`, `PC Word : CV.docx \| …`, `PC Agenda \| …`, `PC Excel \| Nom : valeur`, `PC Stats \| Libellé \| Chiffre`, puis une ligne `PC` seule pour le montrer en plein cadre |
| Écran d'application | `ECRAN banque \| Compte \| 4,17 € \| Kebab ; -7,50 €`, `ECRAN vinted`, `ECRAN tiktok`, `ECRAN document`, `ECRAN rencontre`, `ECRAN scan`, `ECRAN interphone` |
| Chiffre plein écran | `INSERT Titre \| GROS CHIFFRE \| légende` |
| Compteur qui monte | `COMPTEUR Libellé : valeur` |
| Heure, jour, saut dans le temps | `HEURE 23:47`, `AMBIANCE soir\|jour` avant une heure de l'autre moitié de la journée, `TEMPS Trois jours plus tard \| Jour 4 \| 20 €` (une seule fois) |
| Son | `BRUIT ding\|pop\|bip\|sonnerie\|alarme\|marteau` |
| Effets (2 au plus) | `EFFET punch_in` avant la chute, `EFFET shake`, `EFFET whip_cut`, `REGARD camera` (une fois au plus) |
| Lumière | `LUMIERE alarme\|froide\|normale`, `LAMPE eteinte`, `VOLET ferme` |
| Gestes de Tobi | `TOBI geste victoire &`, `TOBI geste effondre` (toujours suivi de `TOBI geste releve` avant qu'il reparle), `TOBI geste pompes` |
| Actions | `TOBI frigo`, `TOBI court porte`, `TOBI sortie`, `NOX panne` / `NOX repare` |

**Positions et déplacements (pour le cadre et le découpage) :**

| Tobi | Ce que ça donne |
|---|---|
| `dort` | couché dans le lit (ses répliques couchées se filment avec `PLAN lit`, sinon le gros plan cadre ses pieds) |
| `assis` | assis au bord du lit |
| `travaille`, puis `pivote` | assis au bureau devant le PC, puis tourné vers la chambre pour parler |
| `leve` | se lève de là où il est |
| `marche <lieu>`, `court <lieu>` | centre, tapis, fenetre, lit, bureau, armoire, frigo, miroir, couloir, porte |
| `frigo` puis `remet` | ouvre le frigo et prend quelque chose, puis le remet (sinon il le garde en main) |
| `danse 2.5`, `appelle` / `raccroche`, `message` | danse, téléphone à l'oreille, lit ses messages |

Nox : `assis` (lit), `travaille` puis `pivote` (bureau), `marche <lieu>`, `suit tobi` / `seul`. Les Aînés : `ia: CLAUDE rebord` choisit où il se pose (bureau, chaise, lit, rebord, milieu, droite). Ne pas poser un Aîné sur le bureau si Nox y travaille.

Pièges vus en images : un personnage qui marche vers un meuble lui tourne le dos (le ramener vers le centre avant qu'il parle) ; un objet pris dans le frigo reste dans sa main tout l'épisode.

**Ajouts du 13 décembre 2026 :** `BRUIT toc` (on frappe à la porte), `FOULE 5` (une file d'étudiants dans le couloir de l'étage, la porte s'ouvre ; `FOULE 0` les fait partir), `PLAN file` (la file vue par-dessus l'épaule de Tobi, à la porte), `PLAN tableau` cadre tout le tableau et cache qui passe devant. Les déplacements sont suivis par la caméra et un long trajet est coupé au montage.

**Ajouts du lot 354-363 :** `PLAN hublot` (laverie : le hublot de la machine arrêtée, un sweat rose oublié dedans ; Tobi est retiré du plan), `FOULE 1 extincteur` (un agent de sécurité incendie, gilet jaune, extincteur en main), `PLAN agent` (la porte ouverte vue depuis la chambre, Tobi écarté : faire `TOBI marche frigo` avant). La BU a une affiche « CHUT » au lieu d'une fenêtre de nuit. Un trajet de Nox (qui marche quatre fois moins vite que Tobi) est coupé au montage dès qu'il dépasse 1,3 s. Pour un déplacement qui ne raconte rien, préférer `DIRECT NOX marche <lieu>` : il se fait hors champ.

**Ajouts du lot 364-366 :** `PLAN couche` (Tobi allongé dans le lit, visage et buste vus d'au-dessus : le gros plan ne marche pas quand il est couché). Sur un écran `PC Safari`, une ligne `[TEXTE]` devient un gros bouton vert et une ligne `(texte)` un petit lien gris, pour les pages pièges (`PC Safari : Mon compte | Vous perdrez vos avantages | [CONTINUER] | (résilier)`). Pour s'asseoir au bord du lit sans 3 s de marche muette, `DIRECT TOBI assis`.

**Ajouts du lot 367-371 (21 décembre 2026) :**
- `TOBI prend stylo` (assis, il l'a tout de suite en main), `TOBI jette` (l'objet tenu traverse l'image ; le lancer avec `&`, puis `ATTENDRE 0.8`).
- `TOBI geste compter` : il compte sur ses doigts, un par un (environ 3 s, prévoir un `BRUIT disque` avant).
- `TOBI fume` / `TOBI fume stop` : de petits nuages sortent de son front quand il réfléchit trop.
- `NOX ralentit 0.5` : sa prochaine réplique ralentit jusqu'à la moitié de sa vitesse. `NOX eteint` : il s'affaisse, yeux fermés, et n'ouvre qu'un œil pour parler. `NOX repare` le rallume.
- `CLAUDE coin` : puni, face au mur (avec `PLAN gros CLAUDE` juste avant).
- `MUSIQUE coupe` / `MUSIQUE reprend` : silence net avant une chute, entendu dans la vidéo exportée.
- Bruits : `coupure`, `disque`, `fanfare`, `buzzer`, `caisse`, `pschitt`, `larsen`.

**Ajouts du 21 décembre 2026, d'après ses retours sur 367-371 :**
- `SONS discrets` en tête de script : les écrans n'ajoutent plus aucun bruit et le téléphone vibre au lieu de sonner. À mettre dans tous les nouveaux épisodes.
- `TOBI marche tableau`, `PLAN ardoise`, puis `TOBI ecrit 17 + 28 =` ; pour compléter : `TOBI ecrit 17 + 28 = > 45` (avant le `>` : déjà écrit).
- `NOX projette Titre | +50 | légende` puis `PLAN projection` : l'image sort de son antenne et flotte au-dessus de lui. `NOX projette stop` l'éteint. Nox lit toujours le contenu à voix haute, pour ceux qui ne lisent pas l'écran.
- `CLAUDE eteint` / `CLAUDE repare` : un Aîné s'endort et se réveille. Un personnage éteint parle tout bas, d'une voix étouffée.
- `PLAN bureauduo` : Tobi debout au bureau et l'Aîné posé dessus, dans la même image.
- Bruits d'objets réels : `feutre`, `projecteur`, `vibre`. Éviter `ding`, `buzzer`, `fanfare`, `caisse`, `whoosh`, `larsen`, `disque` : l'auteur les trouve classiques. Exception voulue par lui le 23 décembre 2026 : `NOX projette` joue un petit twing doux (déjà dans la commande, ne rien ajouter). Deux bruits au plus par épisode, seulement pour un objet qu'on voit ; sinon, couper la musique.

- `NOX veille` : batterie faible, yeux mi-clos, voix faible jusqu'à `NOX repare`. Son texte peut passer sur un plan de Tobi (`PLAN fenetre`, `PLAN gros TOBI`).
- `TOBI ecrit lentement C-O-R…`, `TOBI barre` (raye le mot), `TOBI ecrit 17 + 28 = > 45 entouré` (résultat en grand, encerclé), `TOBI geste brandir`.
- `PC Alerte : Pas d'Internet | Wi-Fi coupé` : écran rouge. Bruits sobres : `clic`, `bouchon`, `reconnexion`.
- **ChatGPT dans un script de l'auteur = `CODEX`**, mêmes répliques.
- Réveil : `AMBIANCE aube` (chambre sombre le matin), `HEURE 07:00 seule` (sans la date), `TOBI couette buste|tete|vole|non`, `TOBI chaussettes`, `TOBI prend baskets`. Plans : `reveil`, `chevet` (Nox au pied du lit), `couche`, `chaussettes`.
- `NOX projette courbe | 14,20 € | légende` : courbe rouge qui plonge ; Nox posé en `ecran`, elle se plaque au mur. Places : `bout`, `ecran` (bureau), `chevet` (sol).
- `NOX avance` (petit pas, même perché), `EFFET zoom_lent`, ton `plat` et mimique `vide` (regard vide). Bruits : `souris`, `chaise`, `drap`, `drapsec`, `pas`.
- **Fiche de l'auteur :** ses répliques se reprennent mot pour mot. Pour raccourcir, couper les attentes et les trajets, jamais les blagues. `TOBI ecrit … &`, puis `PLAN ardoise`, puis une réplique : il parle en écrivant.

**Ajouts du 21 décembre 2026 (lot 375-379) :**
- **Ce que Tobi tape a un rapport avec la scène**, dans la bonne application : `ECRAN Word : idees.docx`, `ECRAN Chat : Mes IA`, `ECRAN Recherche : …`, `ECRAN Mail : …`, `ECRAN Code : …`, `ECRAN PowerPoint : …`, `ECRAN Commande`, puis `TOBI tape …`.
- **L'écran suit la situation :** nommer le site dans `PC Safari : Titre | …` (Vinted, Uber Eats, SNCF, Leboncoin, LinkedIn, Wikipédia…) : `src/sites.js` dessine l'interface qui va avec. `PC Mon panier | Article : prix | Total : … | [VALIDER]` et `PC Navigation privée | …` existent aussi.
- **Téléphone sur le bureau :** `TELEPHONE message Maman | reçu | > envoyé`, `TELEPHONE appel Maman`, `TELEPHONE vibre 2`, `TELEPHONE range`, à filmer avec `PLAN telephone`.
- **Projections :** `NOX projette panier | Nom ; prix | …`, `NOX projette liste | 11 projets abandonnés | …` (liste floue), `NOX projette camembert | rouge ; 4 h 10 | orange ; 2 h 30 | vert ; 12 min`, puis `NOX projette vise 2` pour en montrer un seul.
- `AMBIANCE nuit` (seul le PC éclaire), `TABLEAU schema` (croquis de la startup), `TOBI bras croises` / `TOBI bras normal`, `TOBI pose stylo` devant le tableau (il le repose sur le rebord). Bruits : `tapote`, `notif`, `vibrecourt`, `pose`.
- **Places :** quand Tobi est assis au bureau et tourné vers la chambre, il cache la place `ecran`. Celui qui parle se met en `bureau` ou en `bout`.

**Ajouts du 23 décembre 2026 (lot 389-393) :**

- Souris du PC : `SOURIS pose` / `SOURIS range`, `TOBI souris prend`, `TOBI souris clic 2`, `TOBI souris pousse NOX &` (il la fait glisser devant Nox), `TOBI souris lache`, `NOX souris clic 3`.
- Mains posées au bon endroit : `TOBI caresse ecran` / `stop`, `TOBI lit telephone` / `stop` (téléphone tenu devant lui, assis), `TOBI bras croises` marche aussi assis.
- Visages : `CODEX sourire` / `stop` (grand rire de ChatGPT, yeux plissés, sans dents), `TOBI blemit` / `non` (il perd ses couleurs), mimique `vide`, ton `blase` (Nox, yeux mi-clos).
- Tourner la chaise : `TOBI pivote face` (vers le bureau sans taper), `TOBI pivote lit`. Regarder l'écran : `NOX regarde pc`.
- Écrans : `PC Captcha feux` ou `escaliers` (`| erreur`), `PC Captcha | valide`, `PC Tobi-GPT` (`| allume`), et `CLONE dit (ton) texte` : la voix de Tobi, filtrée, depuis le PC.
- Projections : `NOX projette affiche | GRÈVE | GÉNÉRALE`, `NOX projette planning | 06:00 ; 22:00 ; TRAVAIL`.
- Places : perchoirs `bout` (bout du bureau), `ecran` (près du PC), `lit1`, `lit2`, `lit3` (alignés sur le lit), `flotte` (Gemini au-dessus du PC) ; `TOBI marche pc` (debout devant le PC).
- Plans fixes : `poste` (Tobi au PC et Nox), `debout` (Tobi debout et Nox), `face`, `alibi` et `attable` (Tobi seul au bureau), `bout` et `souris` (Nox seul), `conseil` et `ia` (les IA sur le bureau), `greve` et `syndicat` (les IA alignées sur le lit).
- Bruits : `envoi`, `clicsouris`, `glisse`.

**Plans à deux (23 décembre 2026) :** l'outil d'import pose les plans tout seul selon cette règle : les deux personnages ensemble dès la première image, première coupe avant 2 s, au plus la moitié du temps avec un seul visage, aucun plan fixe de plus de 5 s ni de moins de 0,5 s. Pour choisir soi-même : `PLAN duo TOBI` (les deux, Tobi de face), `PLAN ots NOX` (par-dessus l'épaule de celui qui écoute), `PLAN reaction NOX` (celui qui écoute), et une coupe pendant la réplique avec `PLAN duo TOBI puis gros TOBI 1.4` ou `puis reaction NOX 60%`. Garder le gros plan pour la chute et les émotions fortes. Une chose à comprendre à la fois : une réaction vient juste après sa cause, jamais en même temps.

**Face à face au bureau (23 décembre 2026, demande de l'auteur : des plans professionnels) :** pour une scène à deux au bureau, partir du découpage du 393 et du 389. Les règles complètes sont dans `CHARTE_SCRIPTS.md`, « Découper comme une scène de film ».

- Départ : `DIRECT TOBI travaille`, `DIRECT NOX apparait voisin`.
- Plans : `devant`, `complice`, `cote` pour situer ; `champ` (Tobi par-dessus Nox) et `contrechamp` (Nox) pour dialoguer ; `visage` et `regard` quand ça monte ; `main`, `lecture`, `clicnox` pour un détail.
- Couper sur celui qui écoute au milieu de la phrase : `PLAN visage puis contrechamp 62%`. Première coupe avant 2 secondes.
- `PENDANT 45% TOBI pivote bureau` avant une réplique : le mouvement part au milieu de la phrase.
- `TOBI regarde pc tenu` : il parle sans quitter l'écran des yeux.
- Codex n'a jamais de grandes dents ni un visage de travers.

**Pièges vus par le vérificateur :** un Aîné posé `milieu` et Tobi qui va au `centre` se marchent dessus ; Nox à côté des pieds de Tobi donne des gros plans mangés par une chaussure ; une réplique dite couché filmée en `PLAN lit` ne montre pas le visage (le faire asseoir avec `TOBI assis`) ; un écran du PC trop chargé se lit mal, préférer un `INSERT`.

**Ce qui manque encore :** d'autres voix que les cinq personnages, un plan selfie de visio, une IA à l'intérieur de l'écran du PC. Règle de l'auteur (13 décembre 2026) : on ne contourne plus, on le construit. Noter le besoin dans `besoins`, le créer, puis l'ajouter à cette liste.

**Interdits de date :** aucun mois ni jour de la semaine dans le dialogue sans `date:`. Rien d'affiché ne contredit l'heure.

## 8. Le format du lot

Un seul fichier texte, un bloc par épisode. Le numéro après `=== ÉPISODE` est facultatif : vide, l'outil prend le prochain libre.

```text
=== ÉPISODE
titre: Quand l'IA écrit ton CV sans mentir 📄
recherche: Faire son CV avec l'IA pour un stage
slug: quand_l_ia_ecrit_ton_cv_sans_mentir
pitch: Tobi demande à Claude un CV 100 % honnête pour troller une offre de stage absurde.
accroche: Un CV 100 % honnête
question: Tu enverrais un CV 100 % honnête ?
direction: V2 · Surprise
ambiance: soir 21:00
ia: CLAUDE rebord
tableau: STAGE DE RÊVE | J-1
depart: TOBI assis, NOX travaille pivote
besoins: aucun
decoupage:
- Cadre : chambre, le soir. Tobi assis au bord du lit, téléphone en main. Nox au bureau.
- Plan 1 (lit) : Tobi lit l'offre, énervé.
- Mouvement : Tobi se lève, traverse la chambre et s'assoit au bureau.
- Plan 2 (écran) : le CV s'écrit en direct.
- Mouvement : ding, Tobi se relève d'un coup. Chute de Nox.
---
TOBI dit (colere) « Stage non payé, cinq ans d'expérience. » Ils rigolent ?
PC Safari : Offre de stage | Non rémunéré | 5 ans d'expérience exigés
PC
NOX dit (calme) Ferme l'onglet.
…
EFFET punch_in
NOX dit (punchline) Ils répondent : « Enfin un candidat honnête. »
```

| Champ | Rôle |
|---|---|
| `titre` | Titre publié, pensé pour le feed : une situation qu'on reconnaît, 60 caractères au plus, un emoji à la fin. Honnête, sans « Mon IA m'a vu… » forcé. |
| `recherche` | Ce que les gens tapent sur YouTube. Il ouvre la description. |
| `slug` | Nom de fichier en minuscules, sans accents, mots séparés par `_`. |
| `pitch` | L'histoire en une phrase, sans dévoiler la chute (affichée dans le Studio, puis dans la description). |
| `accroche` | 3 à 6 mots affichés pendant les 3 premières secondes. |
| `question` | La question épinglée en commentaire (pas dans la vidéo). |
| `direction` | Piste et type, pour le suivi. |
| `ambiance` | `jour` ou `soir`, puis l'heure de départ si l'histoire en dit une. |
| `depart` | Obligatoire : la position de départ choisie pour la situation, ex. `TOBI dort, NOX travaille pivote`. |
| `decoupage` | Obligatoire : le cadre, puis une ligne `-` par plan et par mouvement entre deux plans (au moins 3). Recopié en tête du fichier de l'épisode. |
| `ia` | 0 à 2 Aînés : `CLAUDE`, `CODEX`, `GEMINI`, avec leur place si besoin : `CLAUDE rebord`. |
| `tableau` | Facultatif : le texte du tableau de la chambre, lignes séparées par `\|`. |
| `decor` | Facultatif : `laverie`, `kebab`, `bu`, `amphi`, `couloir`, `dehors` (pas de PC ni de frigo hors de la chambre). |
| `date` | Facultatif : `Mardi` ou `Mardi 9 juin`, seulement si le dialogue dit un jour. |
| `besoins` | Ce qu'il faudrait ajouter au Studio, ou `aucun`. |

Les hashtags, la description complète et les textes TikTok et Instagram sont générés par le Studio (espace Publications) à partir de ces champs.

## 9. Originalité

- Chaque lot couvre au moins cinq sujets différents et les trois pistes.
- Avant de garder une idée, vérifier la liste des titres. L'outil d'import affiche aussi les trois épisodes les plus proches : s'il en trouve un, changer d'angle ou le signaler.
- Pas deux chutes du même mécanisme dans un lot : révélation par message, chiffre final, retournement de règle, boucle sur la première phrase, etc.
- Varier qui ouvre, où ça se passe (chambre, laverie, BU, couloir), et l'heure.
- Une idée venue d'un autre créateur sert seulement d'inspiration de mécanique, jamais de sujet ou de gag repris. Aucun nom de chaîne de référence dans le dépôt : elles sont gardées en privé dans `lancement/`.

## 10. Produire

1. Écrire le lot dans un fichier hors du dépôt, ou dans `lancement/` (privé).
2. Vérifier sans écrire : `node tools/importer-lot.mjs lot.txt --essai`, puis faire relire le lot avec `RELECTEUR.md`.
3. Importer : `node tools/importer-lot.mjs lot.txt`.
4. `node build.mjs`, `node tools/controle-episodes.mjs A B`, `node tools/audit-temps.mjs`.
5. Regarder la planche d'images de chaque épisode : `eval(await (await fetch('/tools/planche-images.js')).text()); await plancheImages('N.')`. Vérifier que chacun est là où le découpage le dit, de face quand il parle, sans objet qui n'a rien à faire là.
5 bis. Regarder la pellicule (une image toutes les 0,5 s) : `await plancheImages('N.', 150, 0.5)` puis `montrePlanche(debut, fin, 5)`. Chercher les plans vides, trop longs, ce qu'on ne comprend pas entre deux plans. Puis lancer le sous-agent de `VERIFICATEUR.md` et corriger jusqu'à zéro anomalie bloquante.
5 ter. Mesurer les plans : `node tools/plans.mjs N` (texte), puis `eval(await (await fetch('/tools/audit-plans.js')).text()); await auditPlans(['N.'])` (image). « alertes » doit être vide. `await bandeVideo('N.')` (tools/bande-video.js) montre des images de la vraie vidéo exportée.
5 quater. Chercher les objets traversés et les gestes tordus : `auditTraverse(['N.'])` (tools/audit-traverse.js) et `auditGestes(['N.'])` (tools/audit-gestes.js). `{}` veut dire que tout va bien.
6. Lancer l'audit de cadrage dans le Studio : `eval(await (await fetch('/tools/audit-cadrage.js')).text()); await auditCadrage(['N.'])`. `{}` veut dire que tout va bien. Pour une réplique où Tobi est « caché », raccourcir la réplique ; s'il est « hors du cadre » après `effondre`, ajouter `TOBI geste releve`.
7. Une ligne dans `JOURNAL.md`, un commit par lot, puis `git branch -f fable-v2 main && git push origin main fable-v2`.
8. Répondre à l'auteur en français simple, avec un tableau : numéro, titre, piste, chute. Signaler les épisodes à ne pas publier côte à côte et ce qui n'a pas été vérifié en images.

## 11. Vérifier un script avant de le garder

- [ ] Le cadre et la position de départ vont avec la situation (couché, au bureau, à la porte…).
- [ ] Le découpage est écrit avant le texte, avec les mouvements entre les plans.
- [ ] On comprend la situation en 3 secondes, sans contexte.
- [ ] Une seule logique, racontable en une phrase.
- [ ] Une observation sur les gens, compréhensible sans connaître l'IA.
- [ ] La chute casse une seule attente, le mot drôle est le dernier mot, rien après.
- [ ] Nox fait 6 mots au plus au milieu, 12 au plus sur la chute.
- [ ] 12 à 16 répliques, 80 à 115 mots, une seule `TEMPS` au plus.
- [ ] Seuls les cinq personnages parlent, et la mère n'est pas dans la chute (sauf exception assumée).
- [ ] Pas de mois ni de jour sans `date:`, et l'ambiance va avec l'heure.
- [ ] Le titre est honnête, l'accroche courte, la question ouvre un débat.

## 12. La série cousine « Nox t'explique » (21 décembre 2026)

- Mêmes personnages et même chambre, mais `SERIE astuce` ou `SERIE actu` en première ligne : ces lignes servent au classement. Depuis le 23 décembre 2026, la pastille est éteinte par défaut : l'auteur l'allume lui-même avec une case dans les réglages de la vidéo.
- **Actu :** une vraie info étonnante, vérifiée dans deux sources au moins, décryptée en 35 à 45 s, chute sur la vie de Tobi, question débat épinglée. Pas de promesse de guide.
- **Astuce :** un vrai outil ou conseil gratuit, le piège dit honnêtement par un Aîné, puis `GUIDE MOT &` juste avant « Commente MOT ». Le guide existe avant la vidéo (`src/guides.js`, `guides/`), sinon le contrôle refuse.
- Chiffres et noms d'outils vérifiés le jour même (les produits changent de nom : NotebookLM est devenu Gemini Notebook).
