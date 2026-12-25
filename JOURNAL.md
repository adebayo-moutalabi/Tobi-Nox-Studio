# Journal du projet

Une entrée par modification, la plus récente en bas. Le code entre crochets est le commit : `git show <code>` montre ce qui a changé, `git revert <code>` l'annule.

Avant le 4 novembre 2026 soir, plusieurs sujets ont pu être groupés dans un même commit. Depuis, chaque modification a le sien.

## Fondations

- **[11b3e1e] Studio de base.** Tobi et Nox modélisés en code, chambre fidèle aux photos, langage de script, export vidéo. Décisions : style low-poly généré par code pour rester identique d'un plan à l'autre ; Nox mesure 45 cm ; Tobi sans barbe.
- **[e05b66b] Format Short.** Vertical, import des voix ElevenLabs, sous-titres, premier sketch.
- **[e2b8663] Bible.** Plan de série retravaillé, pilote « Mon serveur ». Nox sec mais loyal, Aînés en personnages originaux.
- **[676b3b2] Guide d'un Short.** Noms des Aînés (Chat et Claude pour l'instant), coiffure : tresses plaquées du modèle. Les références restent privées, hors du dépôt.
- **[b5bbfe8] Voix automatiques.** Le Studio génère les voix avec la clé de l'auteur.
- **[0f1a199] Synchro.** Bouche calée sur le volume réel de la voix ; un mot de ton règle voix, visage, geste et réaction.

## Rendu et rythme

- **[8d66339] Rendu proche des références.** Ambiance du soir, cadrage avec de l'air au-dessus de la tête, sous-titres plus petits avec mot surligné, écrans plein cadre, gestes plus vifs, frappe clavier réaliste, bruitages et musique. Correction d'un flou à l'export si la fenêtre changeait de taille.
- **[1d04b67] Six épisodes et rendu adouci.** Épisodes 2 à 6 et 8, volumes arrondis, ombres de contact, halo, respiration et transferts de poids.
- **[ede4a2c] Mouvements enregistrés.** Tobi utilise des animations CC0 pour le repos, la marche et la parole. Regards croisés (Nox déplacé au coin du bureau), caméra vivante, visage de Nox stabilisé, chocolat retiré, export plus rapide, réglage 720p.

## Indépendance, nouveaux épisodes, documentation

- **[ce21d44] Mouvements optionnels.** `RECORDED_MOTION` dans `src/config.js` : l'auteur ne veut pas dépendre d'animations téléchargées.
- **Blocages de caméra supprimés.** Les visées de caméra testaient toute la chambre, ce qui figeait l'image à chaque plan. Index `three-mesh-bvh`, reflet réel du miroir limité à 80 cm.
- **Trois épisodes en mouvement.** 9 (sur le lit), 11 (réveil, miroir, bureau), 12 (pitch debout). Nox se pose à côté de Tobi sur le lit.
- **Interface simplifiée.** Liste d'épisodes, deux actions (Regarder, Créer la vidéo), réglages dans un panneau latéral, atelier dans ce panneau. Identité isolée dans le bloc `CHARTE GRAPHIQUE`, avec des couleurs provisoires.
- **Documentation.** `REPRISE.md` et ce journal.
- **Lecture fluide.** Effets lourds réservés à l'export, recadrage quand un personnage se lève, lampe de chevet, plans côte à côte sur le lit.
- **Charte d'écriture.** `CHARTE_SCRIPTS.md`, utilisable par n'importe qui. Premières phrases cultes dans les épisodes 1 et 3.
- **Identité et parcours.** Base du site de l'auteur (Fraunces, Inter, fond sombre, filets), jaune de Nox comme couleur d'action. Choisir un épisode l'ouvre et le lance ; les réglages sont repliés dans la fiche ; un seul bouton crée la vidéo. Chaque script porte un `# Pitch :`.
- **Préparation des effets.** Les variantes d'export des matériaux sont compilées à l'ouverture, en parallèle (`look.warm()`).
- **Export fiabilisé.** Encodage logiciel (433 ms contre 15 ms par image au test), arrêt immédiat de la lecture avant un export ou un nouveau lancement.
- **Navigation et écriture.** Quatre espaces (Épisodes, Écrire, Coulisses, Réglages), barres de défilement masquées. Espace Écrire : brouillon écrit ou dicté, analyse et scénarios par Claude (`src/writer.js`), script à valider, puis animation. Sans clé Claude, la consigne se copie vers une autre IA.
- **Néon retiré.** La bande lumineuse du bureau semblait traverser Tobi quand il s'assoit.
- **Mains séparées.** `keepHandsApart()` dans `src/talk.js` empêche les mains de se traverser ou d'entrer dans le buste, hors gestes voulus (applaudir, clavier, objets).
- **Choix de l'IA.** L'espace Écrire accepte une clé Claude, OpenAI ou Gemini. Modèles dans le haut de `src/writer.js`.
- **Nouveaux épisodes.** 13, 14 et 15 : Tobi entre par la porte. L'ambiance se choisit par script ; les épisodes 11, 12 et 15 passent de jour.
- **Réglages et navigation.** Plus de débordement horizontal, navigation réduite à quatre icônes discrètes.
- **Caméra.** Tous les objets de la chambre comptent comme obstacles (tableau, portes, chaise, frigo). Les personnages suivent du regard celui qui marche.
- **Assise.** Tobi s'arrête devant le lit et s'assoit dessus (`setLift`), arrive face à la chaise tournée vers lui, puis pivote vers le bureau.
- **Les Aînés.** Claude, Chat et Gemini : même corps que Nox, couleur et taille propres (`aine()` dans `src/cast.js`), commandes `entre` et `apparait`, une voix réglable chacun. Épisodes 16 à 20.
- **Aînés en logos.** Claude Code (crabe en pixels), Codex (nuage `>_`) et Gemini (étoile en lévitation) remplacent les Nox recolorés. Les tracés viennent des logos, le squelette et les gestes de ceux de Nox (`src/logos.js`). À l'arrêt, un logo reste tourné vers la caméra pour rester reconnaissable. Codex remplace Chat.
- **Départ immédiat et épisodes plus longs.** Les Aînés sont en place dès la première image, les épisodes 16 à 19 sont réécrits, les épisodes 21 à 29 ajoutés. Durées mesurées sans voix : 46 à 60 s.
- **Aînés plus petits et mieux placés.** Environ un quart plus petits. Ils regardent celui qui parle, en gardant leur logo lisible, et se posent sur le bureau, le lit ou le rebord (`PERCHOIRS` dans `src/story.js`).
- **Épisodes 30 à 37 et nouveaux titres.** Un, deux ou trois Aînés selon l'épisode. Tous les titres sont réécrits pour accrocher.
- **Bureau corrigé.** Le bandeau rouge scintillait parce que la tablette avait une face confondue avec lui. Nox s'assoit désormais vraiment sur le plateau, loin du bord.
- **Anciens épisodes réécrits et épisodes 38 à 45.** Les épisodes 2 à 6, 8, 9, 11 à 15 et 20 sont allongés et replacés dans la vie étudiante, avec moins d'entrées par la porte. Huit histoires étudiantes s'ajoutent.
- **Cadrage vertical.** Le cadre d'un Short est étroit : les plans reculent pour garder le corps, les gestes et un peu de décor, sans changer la version horizontale. Celui qui parle s'adresse à son interlocuteur dans tous les épisodes.
- **Logique et répétitions.** Le compteur de projets ne reste que dans l'épisode 3, les chutes répétées sont remplacées, Tobi est partout en licence 3, Léa est définie dans la Bible.
- **Phrases cultes rétablies.** Les réductions de la version précédente sont annulées : les phrases reviennent là où elles tombent juste. Le placard à projets remplace le compteur.
- **Suivi.** `SUIVI_GAGS.md`, `VOIX.md`, bouton « Copier la liste de mes voix » et section des demandes de l'auteur.
- **Prononciation.** `src/prononciation.js` corrige ce que la voix dit sans changer les sous-titres.
- **Sketchs plus riches.** Avec les vraies voix, l'épisode 45 durait 33 s au lieu de 51 s estimées. Nouvelle cible : 140 à 170 mots. L'épisode 45 est réécrit, les épisodes 46 à 51 écrits à ce format.
- **Celui qui parle est toujours à l'image.** Quand aucun plan normal n'était possible, la caméra repartait sur le plan large, où l'armoire cache le bureau. Elle tourne désormais autour du personnage. Vérifié réplique par réplique sur tous les épisodes avec `tools/audit-cadrage.js`.

## Demandes de l'auteur

À compléter à chaque échange : ce qui a été demandé, et où cela se trouve.

| Date | Demande | Résultat |
|---|---|---|
| 5 nov. 2026 | Aînés en vrais logos animés, pas des Nox recolorés | `src/logos.js` |
| 5 nov. 2026 | Scripts de 40 à 60 s, personnages déjà en place | Charte et épisodes |
| 5 nov. 2026 | Logos plus petits, qui regardent celui qui parle, pas toujours au sol | `PERCHOIRS`, `showLogo()` |
| 5 nov. 2026 | Un, deux ou trois Aînés selon l'épisode | Charte |
| 5 nov. 2026 | Titres plus accrocheurs | Tous les épisodes |
| 5 nov. 2026 | Corriger la ligne rouge et les places au bureau | `src/room.js`, `src/room-actions.js` |
| 5 nov. 2026 | Réécrire les anciens scripts, rester sur la vie étudiante | Épisodes 2 à 20 et 38 à 45 |
| 5 nov. 2026 | Ne plus couper les personnages en Short, garder du décor | `frame()` dans `src/story.js` |
| 5 nov. 2026 | Pas d'Aînés sur la kitchenette | `PERCHOIRS` |
| 5 nov. 2026 | Tobi est un étudiant en galère, revoir le loyer | Bible et épisode 26 |
| 5 nov. 2026 | Léa : bosseuse, inspirante, son crush | Bible et épisode 32 |
| 5 nov. 2026 | Garder les phrases cultes, qu'elles tombent juste | Charte et `SUIVI_GAGS.md` |
| 5 nov. 2026 | Placard à projets plutôt que cimetière | Épisodes 3, 9, 19 et 24 |
| 5 nov. 2026 | Documenter les voix et chaque demande | `VOIX.md` et cette section |
| 5 nov. 2026 | Corriger « Aie la vision » et « annales » à l'oral | `src/prononciation.js`, épisode 39 |
| 5 nov. 2026 | Sketchs plus drôles et plus longs, épisode 45 trop court | Charte, épisodes 45 à 51 |
| 5 nov. 2026 | Voir le personnage qui parle dans tous les épisodes | `frame()`, `tools/audit-cadrage.js` |
| 5 nov. 2026 | Skills pour les vidéos | Hyperframes, Claude Animation Base et Lemo-Opuscar, installés hors du dépôt |
| 5 nov. 2026 | Skill de logo sûr pour le filigrane et les deux chaînes | `logo-design` version 1.4.5, vérifié puis installé hors du dépôt |
| 5 nov. 2026 | Mascotte Tobi & Nox, mignonne et souriante | Version 2 retenue : Tobi lève les bras, Nox a les yeux rieurs. Avatar, emblème et filigrane conservés hors du dépôt |
| 5 nov. 2026 | Logo personnel final | Direction Orbite choisie par l'auteur, fournie dans son archive Logo-Adebayo-Moutalabi, conservée hors du dépôt |
| 5 nov. 2026 | Publier les meilleures vidéos dès le matin, avec fiches par plateforme | Ordre retenu : épisodes 46, 50, 51, puis 47 en réserve. Fiches dans une page privée, hors du dépôt |
| 5 nov. 2026 | Vidéos floues sur YouTube et fichiers nommés « histoire » | Export 1440p par défaut, débit relevé, fichier au nom de l'épisode |
| 5 nov. 2026 | « Aie » doit se dire « è » | Écriture « Haie » envoyée à la voix, réglable et testable dans Réglages. À confirmer à l'écoute |
| 5 nov. 2026 | Écouter l'histoire avant de télécharger | Voix d'essai gratuites du navigateur, vraies voix rejouées sans crédit si elles existent |
| 5 nov. 2026 | Navigation fluide et flèches cachées dans les réglages | Retour à l'épisode, épisode précédent et suivant, liste qui garde sa position, débordement corrigé |
| 5 nov. 2026 | Voir ce qui est publié et étudier les résultats | Espace Publications du Studio, avec titres, textes, statut par plateforme, chiffres et sauvegarde |
| 5 nov. 2026 | Meilleurs titres et hashtags | Titres retravaillés pour la recherche, hashtags IA, robot, Claude ou entrepreneuriat quand ils sont justes |
| 5 nov. 2026 | Ne plus dépendre d'ElevenLabs plus tard | Marche à suivre dans `VOIX.md` |
| 5 nov. 2026 | Protéger les crédits ElevenLabs | Voix d'essai pour écouter, solde affiché, coût annoncé et confirmé avant la vidéo finale |
| 5 nov. 2026 | Épisodes plus drôles, logiques et indépendants | Nouvelle formule dans `CHARTE_SCRIPTS.md`, épisodes 52 à 55, idées dans `IDEES_EPISODES.md`, placard abandonné |
| 5 nov. 2026 | La clé ElevenLabs disparaît au redémarrage | Clé gardée par défaut dès qu'elle est collée, sauf si l'auteur décoche l'option, et message clair si elle manque |
| 6 nov. 2026 | Garder les mêmes voix et réglages | Voix, modèle, format, qualité et options gardés. Une voix manquante n'est plus remplacée au hasard |
| 6 nov. 2026 | Guide YouTube et stratégie des nouveaux comptes | `PUBLICATION.md`, avec les tags YouTube ajoutés aux fiches |
| 6 nov. 2026 | Plus de lumière dans le Studio | Soir plus lumineux et commande `LUMIERE vive` ou `douce` par épisode |
| 6 nov. 2026 | Scripts plus drôles, inspirés de ce qui marche ailleurs | Épisodes 56 à 60, ressorts adaptés à Tobi et Nox sans reprendre de gag |
| 6 nov. 2026 | Commentaire épinglé jugé inutile | Retiré des étapes obligatoires |
| 6 nov. 2026 | Rythme compatible avec les crédits ElevenLabs | Trois vidéos par semaine et budget dans `PUBLICATION.md` |
| 6 nov. 2026 | Coût pour publier plus souvent | Besoins en crédits et offres conseillées dans `PUBLICATION.md` |
| 6 nov. 2026 | Épisodes d'une minute et plus qui retiennent jusqu'au bout | Compteur à l'image, format TikTok dans la charte, épisodes 61 à 63 |
| 6 nov. 2026 | Durée libre de 50 à 115 secondes, avec crédits maîtrisés | Format normal de 50 à 60 s, grands formats réservés aux meilleures idées |
| 6 nov. 2026 | « Aie » toujours mal prononcé | Écriture « Est » envoyée à la voix. À confirmer à l'écoute |
| 6 nov. 2026 | Plus d'effets à l'image | Commandes `PC`, `appelle` et `raccroche` |
| 6 nov. 2026 | Histoires trop rapides et difficiles à suivre | Épisode 58 réécrit avec contexte, charte corrigée pour des répliques plus claires |
| 6 nov. 2026 | Dialogues plus humains et moins de blancs | Silences des voix coupés, réponses enchaînées et consignes d'émotion renforcées |
| 6 nov. 2026 | Titres et descriptions plus reconnaissables | Titres de série numérotés, descriptions courtes et appel à s'abonner |
| 6 nov. 2026 | Gestes et téléphone plus humains | Téléphone visible à l'oreille, gestes calés sur les mots appuyés et énergie selon le ton |
| 6 nov. 2026 | Appliquer l'épisode 58 aux autres | Épisodes 52 à 63 réécrits avec contexte, durée visée de 40 à 90 secondes |
| 6 nov. 2026 | Personnages IA plus vivants | Claude grand frère honnête, Codex stagiaire surexcité, Gemini premier de la classe |
| 6 nov. 2026 | Regarder la bonne personne avant de parler | Le Studio repère le prénom appelé ou la personne qui répond, puis tourne le personnage avant la réplique |
| 6 nov. 2026 | Épisode du procès pas assez drôle | Remplacé par un entretien annuel de Tobi avec ses IA |
| 6 nov. 2026 | Audit complet | Bug de plan de dos corrigé, contrôle ajouté à `tools/audit-cadrage.js` et priorités relevées dans un audit privé |
| 6 nov. 2026 | Appliquer l'audit à tout le Studio | Dialogues plus oraux, plans variés, écrans animés, sous-titres plus grands, gestes alternés et actions dans les épisodes récents |
| 6 nov. 2026 | Plans dans les vêtements et bras trop répétitifs | Caméra interdite dans les personnages, gestes plus rares et mouvements de bras réduits |
| 6 nov. 2026 | Téléphone, main sur la tête et bras assis | Tête gardée près du téléphone, gestes à la tête retirés, bras calmes en position assise |
| 6 nov. 2026 | Visages trop peu visibles | Regard vers le bas limité et contrôle ajouté à `tools/audit-cadrage.js` |
| 6 nov. 2026 | Plus de projets fous et de revers | Épisodes 64 à 67 sur l'entrepreneuriat |
| 6 nov. 2026 | Épisodes 59 et 62 pas assez réussis | Histoires réécrites : appel à la mère et carte bloquée par Nox |
| 6 nov. 2026 | Mains, téléphone et objets traversés | Caméra plus précise de près, mains gardées au-dessus du bureau, téléphone tenu dans la paume |
| 6 nov. 2026 | Bras ni figés ni répétitifs | Poses de mains tenues puis changées pendant la phrase, Nox anime aussi ses bras |
| 6 nov. 2026 | Moins de positions identiques | Départs et actions choisis selon chaque histoire dans les épisodes récents |
| 6 nov. 2026 | Garder les retours de l'auteur | Fichier `PREFERENCES_AUTEUR.md` |
| 6 nov. 2026 | Émotions visibles dans le corps | Poses de panique, doute, colère, fierté, tristesse, idée, gêne et justification pour Tobi |
| 6 nov. 2026 | Demander l'abonnement à la fin | Écran court « Abonne-toi », réglable dans le Studio |
| 6 nov. 2026 | Mains et gestes assis trop pauvres | Troisième phalange, doigts animés, poignets vivants et gestes assis calmes |
| 7 nov. 2026 | Sauts dans le temps invisibles | Les écrans `INSERT` restent maintenant à l'image avant le plan suivant |
| 7 nov. 2026 | Téléphone à l'envers et mal tenu | Téléphone dans la paume, droit, caméra du téléphone en haut et plan du côté de la main |
| 7 nov. 2026 | Corps dans les meubles et personnages fusionnés | Contrôle ajouté à `tools/audit-cadrage.js` |
| 7 nov. 2026 | Abonnement et pop-ups trop rapides | Messages amicaux variés, durée plus longue et styles selon le type d'écran |
| 7 nov. 2026 | Fin trop jaune et trop rapide | Écran sobre, phrases d'abonnement plus claires, affiché 4,5 secondes |
| 7 nov. 2026 | Messages sur téléphone | Commande `message`, bip, Tobi prend son téléphone et le message s'affiche à l'écran |
| 7 nov. 2026 | Claude trop poli | « Puis-je » retiré de presque tous les épisodes et épisode 42 réécrit |
| 7 nov. 2026 | Vraies interfaces de message | Conversations avec bulles sur téléphone et écran PC façon MacBook avec boîte mail |

**Idées gardées pour plus tard :** petit frère, grande sœur, partenaires de travail, Léa à l'écran.

## Essai des gestes Mixamo (branche `essai/mixamo`, 6 novembre 2026)

- 22 animations Mixamo adaptées au squelette de Tobi, dans `src/mocap-mixamo.json` : parole, émotions, téléphone en main.
- Elles ne pilotent que le haut du corps, sans la tête ni le cou, pour garder le regard vers l'interlocuteur.
- Cadrage repris sur les épisodes 13 et 54.
- Audit de tous les épisodes : reste l'épisode 31 ligne 11 (visage de Tobi peu visible) et l'ancienne démo « Le matin de l'examen ».
- La branche n'est pas envoyée sur GitHub : il faut d'abord valider le rendu et vérifier la licence Mixamo pour un dépôt public.
- Retour arrière : `git switch main`.

## Meubles, caméra, temps et applications (branche `essai/mixamo`, 6 novembre 2026)

- Nouvel audit `tools/audit-meubles.js` : il mesure, image par image, ce qui entre dans le lit, la chaise, le bureau, les armoires et le frigo.
- Tobi contourne la chaise, avance d'un pas quand il se lève, et se couche sur le matelas.
- Caméra : Tobi s'ouvre de trois quarts vers l'objectif, on filme le côté de son visage, et la chaise vide sort du plan si elle passe devant.
- Lumière : jour plus doux sur le visage, soir moins violet, halo réduit.
- Nouvelle commande `TEMPS` : un calendrier dont les pages s'envolent. Elle est utilisée dans l'épisode 62.
- Imprimante tournée vers la pièce. Le second ordinateur affiche une heure propre à chaque épisode, qui avance, et le jour de l'histoire.
- `PC` ouvre l'application logique : Word, PowerPoint, Excel, Canva, navigateur, banque, terminal, code, notes, fichiers, statistiques, discussion, caméra et agenda.
- Les messages peuvent afficher une heure avec `[23:47]`.
- Il reste un contact d'environ une seconde quand Tobi se couche (pied dans le matelas) et l'épisode 66, ligne 15 (visage de Nox peu visible).

## Heure et date, documentation (6 novembre 2026)

- L'heure et la date du second PC suivent l'histoire : `HEURE`, `DATE`, sauts de temps qui font avancer la date.
- `tools/audit-temps.mjs` cherche les contradictions entre le script et l'écran.
- Les épisodes qui parlent d'une heure ou d'un jour ont reçu leurs réglages. L'épisode 61 affiche 23:59, puis 00:00.
- L'épisode 25 passe en ambiance de nuit : il se déroule à 5 h.
- Nox redevient d'abord « mon IA » dans la charte, à la demande de l'auteur.
- `build.mjs` crée les pages publiques sans données Mixamo, et `studio-mixamo.html` sur le poste de l'auteur.
- Les scripts de conversion Mixamo rejoignent `tools/mixamo/`.
- Nouveaux documents : `docs/GUIDE_TECHNIQUE.md`, `AGENTS.md` et `TACHES.md`.

## Mêmes gestes en ligne et en local (6 novembre 2026)

- Les gestes sont publiés chiffrés dans `gestes.chiffre`. Le mot de passe de l'auteur les ouvre une fois par appareil, puis ils se mettent à jour seuls.
- **Retirer mes gestes de cet appareil** revient aux gestes d'origine.
- `tools/serveur-local.mjs` : http://localhost:4173 ouvre toujours la dernière version, avec les gestes.

## Retouches des épisodes 1 à 9 (6 novembre 2026)

- Retouches légères : vraies applications, conversation de l'épisode 8, heure de l'épisode 5 et saut dans le temps de l'épisode 7.
- L'épisode 3 ne change pas : il respectait déjà les règles.

## Retouches des épisodes 11 à 20 (6 novembre 2026)

- Retouches légères : applications adaptées, saut de temps de l'épisode 11 et réplique de Claude plus naturelle.
- Les épisodes 13, 15 et 20 ne changent pas : ils respectaient déjà les règles.

## Retouches des épisodes 21 à 50 (7 novembre 2026)

- Retouches légères : applications selon chaque histoire, messages lisibles, heures et dates corrigées.
- Logique corrigée : épisode 28 (le message correspond à ce que dit Codex), 39 (mai), 45 (exposé un vendredi) et 46 (chambre 314, au-dessus de la 214).
- Nox s'assoit sur le lit dans les épisodes 34 et 38 : il n'est plus dans les jambes de Tobi.
- Les épisodes 22, 35, 41, 42, 43, 49 et 50 ne changent pas ici : ils respectaient déjà les règles, ou sont déjà aimés et publiés.

## Version visible (7 novembre 2026)

- Le Studio affiche la date de compilation : on voit tout de suite si le site est à jour.

## Audit du site (7 novembre 2026)

- Le Studio s'adapte enfin au téléphone : la balise d'affichage mobile manquait.
- La page d'accueil renvoie vers la chaîne YouTube et présente Nox comme une IA.

## Titres avec les noms des IA (7 novembre 2026)

- Les titres, descriptions et hashtags citent Claude Code, Codex et Gemini quand ils jouent.
- Le mot « Aînés » disparaît des textes publics.
- L'ordre de publication commence par Tobi contre ses IA.
- Dix idées d'épisodes avec les IA rejoignent `IDEES_EPISODES.md`.

## Titres plus variés (7 novembre 2026)

- Les noms des IA restent seulement dans les titres où elles sont le sujet.
- Hashtags précis : IA présentes, sujet de l'épisode, six au maximum.
- L'ordre de sortie alterne les épisodes avec les IA et ceux sur la vie de Tobi.

## Douze nouveaux épisodes (7 novembre 2026)

- Épisodes 10 et 68 à 78 : huit avec les IA, quatre sur les projets et la vie de Tobi.
- Ils utilisent les nouvelles normes : contexte dès le début, applis, messages, calendrier, heure et date.

## Premières secondes (7 novembre 2026)

- Nouvelle commande `ACCROCHE`, et début plus direct pour les nouveaux épisodes.
- Seize épisodes prioritaires reçoivent une accroche.

## Claude plus naturel et nouveaux épisodes réécrits (7 novembre 2026)

- La formule répétée de Claude Code disparaît des dialogues.
- Les épisodes 10 et 68 à 78 sont réécrits : ils commencent dans la crise et sont plus courts.

## Caméra dégagée des meubles (7 novembre 2026)

- La caméra évite les positions où un meuble bouche le haut ou le centre de l'image.
- L'audit de cadrage signale maintenant « meuble devant ». Le bas de l'image peut montrer le lit où un personnage est assis.

## Épisodes plus courts (7 novembre 2026)

- Nouvelle durée visée : de moins de 40 secondes à 1 minute.
- Premier passage sur les épisodes 45, 46, 47, 48, 50 et 62.

## Nouvelles chaussures (7 novembre 2026)

- Tobi porte des chaussures bleu marine à semelle blanche.

## Retour de l'épisode 75 (7 novembre 2026)

- L'épisode 75 retrouve ses dialogues d'origine, sans la formule répétée de Claude Code.
- L'auteur relira ensuite les épisodes un par un.

## Retour des versions d'origine (7 novembre 2026)

- Les épisodes 10 et 68 à 78 retrouvent leur première version, avec les accroches et sans la formule répétée de Claude Code.
- Les épisodes 45, 46, 47, 48, 50 et 62 retrouvent leur version d'avant le raccourcissement.
- Les chaussures et les réglages de caméra restent.

## Clé ElevenLabs plus stable (7 novembre 2026)

- La clé est gardée à deux endroits dans le navigateur, et le gestionnaire de mots de passe de Chrome peut l'enregistrer.
- Elle n'est jamais envoyée sur GitHub.

## Nouvelle fin de l'épisode 69 (7 novembre 2026)

- L'auteur a choisi la version où Tobi redevient stagiaire sous les ordres de Nox.

## Voix françaises (7 novembre 2026)

- Le Studio cherche des voix françaises dans la bibliothèque ElevenLabs, les fait écouter et les donne au personnage choisi.
- Les voix françaises du compte passent en premier dans les listes.

## Recréer les voix (7 novembre 2026)

- Changer de voix oublie toujours les anciennes répliques, même importées.
- Nouveau bouton pour tout recréer, avec le coût affiché avant.
- La recherche de voix françaises filtre aussi par âge et par mot-clé.

## Voix plus lisibles et gardées (7 novembre 2026)

- Les menus de voix sont lisibles, et les étiquettes des voix sont traduites.
- Recherche par nom, et bouton pour voir plus de voix.
- Les répliques d'un épisode se téléchargent dans un ZIP, pour ne pas les perdre.

## Épisodes d'actualité et écrans animés (8 novembre 2026)

- 21 nouveaux épisodes, 79 à 99, tirés de sketchs d'actualité sur l'IA, adaptés à la série : chambre de Tobi, CROUS, mémoire, Maman, Claude calme, Codex « C'est fait », Gemini qui a tout lu.
- Une accroche dans les trois premières secondes, des applications sur le PC et de vrais messages à la place de cartes quand c'est naturel.
- Les sujets non vérifiés ou trop proches d'une autre chaîne ne sont pas repris. Le document d'origine reste privé, hors du dépôt.
- Écrans animés : la carte monte et se pose avec un léger rebond, le titre, le chiffre puis le détail arrivent l'un après l'autre, un reflet passe une fois, puis la carte sort en 0,16 s au lieu de disparaître d'un coup.
- Messages : chaque bulle saute depuis son côté, et trois points s'affichent quand le contact écrit. Le calendrier fait rebondir la date après les pages arrachées.

## Épisodes 79, 88 et 97 réécrits (8 novembre 2026)

- Réécrits à la voix des personnages, avec un dialogue qui s'enchaîne : la liste de Tobi contre Claude s'affiche dans Notes, l'entretien avec la recruteuse IA se termine par un mail, et la page Wikipédia de Tobi repose sur des articles écrits par Codex.
- Regard : seul un prénom appelé (« Nox, … », « Merci, Claude ! ») désigne celui à qui l'on parle. Avant, « insulter Claude » faisait regarder Claude.

## Épisodes d'actualité raccourcis (8 novembre 2026)

- Épisodes 79, 80, 81, 83, 84, 86, 88, 89, 91, 93, 96, 98 et 99 réécrits en format court : environ 25 à 40 secondes sans les écrans, une chute à presque chaque échange, des mots simples.
- Le mémoire est remplacé par un exposé, un dossier de stage ou un CV. Claude, Codex et Gemini sont sur le bureau.

## Regard, brouillon vidéo et retouches (8 novembre 2026)

- Regard : un personnage regarde celui à qui il répond. Ceux qui écoutent tournent la tête avec un léger retard, puis le corps.
- Bouton « Vidéo brouillon (sans voix) » : vidéo avec sous-titres, sans créer de voix ni dépenser de crédits.
- Épisode 88 : retour à la version plus longue. Épisode 79 : la vanne du crabe revient, « cruauté premium » est retiré.
- Épisodes 83 et 84 réécrits avec de nouveaux titres. Le mémoire devient DM ou rapport dans 82, 85, 94 et 95.

## Visuels du PC et IA Promo (8 novembre 2026)

- Nouvelle appli `Chat` : discussion avec une IA, réponse écrite mot à mot, publicité qui glisse avec un bouton « Voir l'offre » (épisode 80).
- Nouvelle appli `Jeu` : aperçu animé d'un jeu de plateforme, avec le héros, les ennemis et le boss (épisode 86).
- Nouveau personnage IA Promo, l'IA à trente centimes : une étiquette de prix jaune (épisode 93). Il a sa voix à choisir dans les réglages ElevenLabs.

## Centi, écran Claude Code et limite animée (8 novembre 2026)

- IA Promo devient Centi.
- Nouvelle appli `Claude` : le terminal de Claude Code, avec une alerte de limite et sa jauge animée (épisodes 70, 79 et 93).
- Nouvelle action `limite` : une jauge au-dessus de la tête de l'IA, qui vire au rouge, puis l'IA grisonne (épisode 93).

## Épisode 100 et recette des Shorts qui retiennent (10 novembre 2026)

- Nouvel épisode 100, « Mon IA a démissionné », écrit sur le modèle de « Mon IA a perdu la mémoire », le Short qui retient le mieux (58,5 % restent).
- Épisodes 82, 87, 90, 92, 94 et 95 réécrits avec la même recette. Les épisodes 82 et 92 changent de titre.
- Chaque épisode a une question pour les commentaires, dans la fiche Publications.
- Dix-huit nouvelles idées dans `IDEES_EPISODES.md`.

## Épisodes 101 à 128 (11 novembre 2026)

- Les dix-huit idées du 10 novembre deviennent les épisodes 101 à 118.
- Dix nouvelles histoires sur la même recette : épisodes 119 à 128 (ghosting, crise d'ado, peur du noir, grève, cuisine…).
- Chaque épisode a son titre, son accroche et sa question pour les commentaires dans la fiche Publications.
- Épisodes 129 et 130 : les deux idées avec Claude Code, Codex et Gemini restées sans épisode (noms de domaine, plan pour devenir riche).

## Épisodes plus drôles et dix nouveaux (13 novembre 2026)

- Chaîne : 28 abonnés, 8 Shorts publiés entre 919 et 1 400 vues. Les épisodes 120 et 130 sont publiés et n'ont pas changé.
- Épisodes 101 à 119 et 121 à 129 réécrits : crise dès la première réplique, trois paliers, au moins six punchlines, chute qui retourne tout. Plusieurs titres changent.
- Dix nouveaux épisodes, 131 à 140 (argent de poche, crush, partiel en un mot, groupe de famille, beaux-parents IA…).
- Nouvel outil `tools/controle-episodes.mjs` : tons connus, plans de caméra, durée estimée, mots interdits.

## Épisodes en 30-40 secondes (13 novembre 2026)

- Épisodes 101 à 119, 121 à 129 et 131 à 140 réécrits : une seule mécanique comique, 12 à 16 répliques, 25 à 35 secondes sans les voix, un écran au plus.
- L'amoureuse de Tobi s'appelle désormais Inès partout (bible, épisodes, fiches).
- L'écran de fin « Abonne-toi » dure 2,5 secondes.
- Vingt nouvelles idées au même format dans `IDEES_EPISODES.md`.

## Mouvements, lieux et mini-jeux (13 novembre 2026)

- Point de retour : étiquette `version-2026-11-13` et copie du Studio dans `versions/`.
- Regard plus humain : la tête ne saute plus d'une personne à l'autre, on cligne en changeant de regard, et celui qui écoute hoche et penche la tête.
- Trois nouveaux lieux avec la commande `DECOR` : laverie, kebab et BU. Les épisodes 133 (BU) et 137 (kebab) les utilisent.
- Page `jeux.html` : « Nox, attrape ! » (3D), « Fin de mois » et « Tobi. Non. », avec record et lien de défi à partager.
- Charte : boîte à outils comique en huit points.

## Suite de la refonte (13 novembre 2026)

- Jeux : quatrième jeu « Nox en ville » (monde ouvert, missions, trottinette, voitures), sons, bouton pour les couper, cinq meilleurs scores sur l'appareil.
- Lieux : amphi, couloir et extérieur (`DECOR amphi`, `DECOR couloir`, `DECOR dehors`). L'amphi et l'extérieur ont été vus en image, pas le couloir.
- Restent à faire : objets plus fins dans la chambre, poids du corps et élan avant les gestes.

## Session Fable v2, branche `fable-v2` (14 novembre 2026)

- Étiquette `studio-stable-avant-fable`, travail sur la branche `fable-v2` : `main` et le site public ne changent pas.
- T1 : foulée calée sur la vitesse, arrêt progressif, transfert de poids, gestes de repos, Nox qui penche. Interrupteurs dans `src/config.js`. Scène « Démo · Mouvements naturels ».
- T2 (début) : guirlande et affiches dans la chambre.
- Suivi dans `PROGRESS.md`, `CHANGELOG.md` et `CREDITS.md`.

## Fusion de fable-v2 et dix épisodes « famille » (16 novembre 2026)

- La branche `fable-v2` est fusionnée dans `main` : pose de repos debout, regard, foulée, Nox qui penche, scène de démonstration. Chaque réglage reste débrayable dans `src/config.js`.
- Chaîne : 37 abonnés. En tête : « Mon IA a pris un jour de congé » (2 300 vues), « Mon IA fait sa crise d'ado » (2 100), « Mon IA m'a demandé de l'argent de poche » (1 800).
- Leur recette : Nox se comporte comme un membre de la famille, les rôles parent-enfant s'inversent, et la chute renvoie à Tobi sa propre phrase.
- Dix épisodes sur cette recette, 141 à 150 : animal de compagnie, retour à 4 h, fugue, téléphone, bulletin, soirée, frigo à code, premier jour de fac, copine, contrôle parental.

## Liste des épisodes triée, avec recherche (16 novembre 2026)

- Les épisodes s'affichent du plus récent au plus ancien. Un menu permet aussi « Plus anciens d'abord » et « À publier d'abord », et le choix reste en mémoire.
- Une barre de recherche filtre par numéro, titre ou mot du résumé, sans tenir compte des accents.
- « Précédent » et « Suivant » suivent l'ordre de la liste.

## Favoris, réécritures et dix nouveaux épisodes (16 novembre 2026)

- Studio : une étoile sur chaque épisode pour le mettre en favori, et « ★ Mes favoris » dans le menu de tri. Les épisodes 141, 146 et 150 sont cochés au départ.
- Épisodes 142 à 145 et 147 à 149 réécrits : même idée, chutes plus fortes.
- Dix nouveaux épisodes, 151 à 160, à trier par l'auteur.
- Épisode 152 : plan du lit quand Tobi parle allongé, au lieu d'un gros plan sur ses jambes.

## Analyse des 12 Shorts et dix nouveaux épisodes (17 novembre 2026)

| Short | Durée | Vues | J'aime |
|---|---|---|---|
| Mon IA a pris un jour de congé | 35 s | 2 425 | 33 |
| Mon IA veut un animal de compagnie | 27 s | 2 200 (en 1 jour) | 22 |
| Mon IA fait sa crise d'ado | 41 s | 2 153 | 38 |
| Mon IA m'a demandé de l'argent de poche | 36 s | 2 044 | 37 |
| Mon IA a corrigé mon message à mon crush | 43 s | 1 781 | 43 |
| Mes IA m'ont fait un plan pour devenir riche | 60 s | 1 510 | 34 |
| Mon IA a perdu la mémoire | 55 s | 1 474 | 34 |
| Mon IA a dragué ma recruteuse | 65 s | 1 453 | 45 |
| Mes IA ont fait une réunion sans moi | 35 s | 1 222 | 31 |
| Mes IA m'ont viré de ma start-up | 46 s | 1 209 | 41 |
| Plus que 4 jours pour insulter Claude | 53 s | 1 071 | 27 |
| Claude Code gratuit à vie | 42 s | 943 | 20 |

- Les Shorts où Nox prend un rôle de la famille et qui durent moins de 41 secondes font le plus de vues.
- Les histoires de cœur et de travail font le plus de « j'aime » (crush, recruteuse, start-up).
- Les sujets d'actualité sur l'IA font le moins de vues.
- Presque aucun commentaire : deux en tout.
- Épisodes 161 à 170 : rôle de famille et relation (Inès, la mère, les potes), 25 à 35 secondes.
- Épisodes 161 à 170 réécrits pour être plus drôles : une blague par réplique de Nox, rôle d'autorité retourné, chute dite et surenchère. Six nouvelles idées (crush, prof, baby-sitter, mère, grand frère) et quatre resserrées. Méthode ajoutée à `CHARTE_SCRIPTS.md`.
- Plus d'amoureuse pour Nox : épisodes 136, 149, 151, 161 et 170 remplacés (commentateur de foot, tasse cassée, déçu, la mère qui préfère Nox, docteur Nox). Nouveaux épisodes 171 à 180 écrits avec la méthode des sketchs (jeu de la scène, observation, chute). Gemini passe sur le rebord de la fenêtre dans les épisodes à trois IA.
- 18 novembre 2026 : épisodes 181 à 190 autour de GTA, qui sort le 19 novembre sur console seulement (pas de version PC). Le compteur `Recherché ★★` montre les étoiles comme dans le jeu.
- Retour de l'auteur : la série GTA ne plaît pas. Nouvelles idées proposées avant écriture.
- Épisodes 191 à 200 sur le modèle des favoris (Nox fait l'enfant, Tobi le parent, la chute retourne la situation) : gros mot, mise à jour, prénom, mauvaises fréquentations, BU, d'où viennent les IA, petit frère, tatouage, dodo chez Codex, punition.
- Épisodes 201 à 210 sur l'argent étudiant (Noël à 25 €, pitch à la mère, bourse, Vinted, dette à Karim, salle de sport, loyer CROUS, livreur, Black Friday, masters) : un chiffre dès la première réplique, 15 à 20 répliques, la pire idée de Tobi, puis le verdict de Nox. Une question vide dans la fiche de publication supprime le commentaire à épingler.
- Épisodes 211 à 220 avec huit systèmes de blague relevés sur des chaînes de sketchs animés (analyse privée dans `lancement/`). Ni Centi ni Karim.
- Centi et Karim retirés de 29 épisodes non publiés. Karim devient le cousin, la tante ou la mère, selon la scène. Centi devient la version gratuite de Gemini (93, 115, 139, 165, 194) ou disparaît (207). Le 132, déjà publié, n'est pas modifié.
- 20 novembre 2026 : épisodes 221 à 230 (classement des excuses, « T'es fâché ? », mère et IA, septembre contre novembre, mère contre livreur, parents-profs en 2045, repas de famille, train pour Paris au Texas, vocaux partie 2, rumeur du groupe de la famille).
- Analyse des 15 Shorts publiés : recette « Mon IA veut + privilège humain, phrases de parent, boomerang ». Épisodes 231 à 237 écrits avec cette recette (week-end, youtubeur, chambre, marque, prime de Noël, console, arrêt maladie).
- « Je préfère être honnête » et « Fun fact » retirés de 25 épisodes non publiés, chaque réplique réécrite. Charte mise à jour.
- Épisodes 238 à 242 avec déplacements, Nox perché ou qui suit Tobi, changements de lieu et chutes variées. Règles de mise en scène ajoutées à la charte. Porter Nox sur l'épaule est mis de côté : il rentre dans la tête de Tobi.
- Bugs de mise en scène corrigés : Nox qui suivait Tobi sans jamais s'arrêter (il court après lui dans tous les lieux), Nox posé au sol près de la porte quand le script croyait le percher sur le frigo, et un personnage perché qui marchait dans le vide. Le Studio vide les « suit » à chaque changement de lieu, fait sauter au sol un personnage perché avant de marcher, et refuse une place inconnue. `controle-episodes` signale les places inconnues et un « NOX suit » jamais arrêté.
- Retour de l'auteur : il préfère ses anciens épisodes en favoris (50 à 60 s) et trouve la mise en scène récente déréglée. Noté dans les préférences, avec la contradiction sur la durée.
- Caméra : comme sur un tournage, un meuble qui passe devant l'objectif est retiré le temps du plan (jamais les murs, ni le meuble sous le personnage). Nox et les logos tournent davantage le visage vers la caméra quand ils parlent. Audit de cadrage : 150 passe de 9 problèmes à 0, et 149 de 6 à 0. L'audit nomme maintenant l'objet qui gêne.
- Titres : 141 épisodes non publiés renommés au format qui marche (« Mon IA… », « Mes IA… »), sans changer leur histoire. Les favoris sont maintenant gardés par numéro d'épisode : les anciens favoris (titre complet) sont convertis et restent cochés.
- 21 novembre 2026 : retour à l'essence des épisodes 1 à 100, décrite dans la charte. Épisodes 243 à 250 dans cet esprit (URSSAF, dropshipping, imprimante 3D, soirée payante, levée de fonds au repas de Noël, newsletter, carte refusée au kebab, baby-sitting). Le contrôle ne signale plus « trop long » qu'au-delà de 60 s.
- 22 titres corrigés : le nouveau titre faisait faire à l'IA ce que fait Tobi (par exemple « Mon IA a contesté mon 4 sur 20 », devenu « Mon IA m'aide à contester mon 4 sur 20 »).
- Épisodes 251 à 258 dans l'esprit des épisodes 1 à 100 (pitch dans l'ascenseur, premier salaire de stage, business plan, friperie, premier salarié, prêt à la banque, Instagram de CEO, hackathon).
- 67 titres forcés (« Mon IA m'a vu… », « a vu », « a lu », « a compté ») remplacés par des titres normaux. Règle des titres ajoutée à la charte.
- 22 novembre 2026 : analyse du creux (épisode 34 publié avec un titre forcé, 726 vues). Épisodes de Noël 259 à 261 (lettre au Père Noël, calendrier de l'Avent, sapin dans 9 m²).
- 22 novembre 2026 : nouvelle analyse de la chaîne et huit épisodes sur des idées neuves, 262 à 269 (hoquet, première vis, tram évacué, documentaire animalier, virus, CAF, parle en dormant, action ou vérité).
- 22 novembre 2026, audit de l'auteur (sprint 1) : plus d'écran « Abonne-toi », écrans et messages calés sur le nombre de mots (1,2 s + 0,18 s par mot), contrôle des scripts aux nouvelles règles (50 s, 16 répliques, un seul TEMPS), charte et bible mises à jour, questions épinglées pour 201 à 273. Épisodes 262, 263 et 267 retravaillés ; 270 à 273 ajoutés (CAF contre Codex, réponse à Inès, 4 IA sur un devoir, entretien de stage) ; 34 et 58 remplacés par leurs versions courtes.
- 22 novembre 2026, audit de l'auteur (sprint 2) : meubles estompés à 12 % au lieu de disparaître, plans par-dessus l'épaule et contre-plongée penchée, effets punch_in, shake et whip_cut, regard caméra, zone sûre 9:16 dans le Studio, marche autour des meubles (grille et A*), respiration de Tobi, antenne de Nox selon l'humeur. Audit 141 à 273 : 40 problèmes contre 41 avant.
- 22 novembre 2026, audit de l'auteur (sprint 3) : chambre découpée en un maillage par meuble, 8 écrans d'applications (Vinted, appel, document, TikTok, scan, banque, interphone, rencontre), pompes, effondrement, panne des IA, chambre vide, alarme, lumière froide, sons. Épisodes 274 à 286 (le backlog de l'audit). Correction : la caméra se trompait d'obstacles après un épisode joué dans un autre décor.
- 25 novembre 2026 : huit idées « Nox enfant » refusées. Nouvelles idées centrées sur les projets de Tobi.
- 26 novembre 2026 : scan des Shorts qui sur-performent dans la niche (12 chaînes, analyse privée dans `lancement/`). Aucun outlier sur notre chaîne ; sujets chauds : GTA 6 et Black Friday. Les épisodes 181 à 190 et 209 avaient été refusés, de nouvelles idées sont proposées.
- 26 novembre 2026 : épisodes 287 à 292 (GTA 6 : stream, week-end, business plan ; Black Friday : grille-pains, formation à -90 %, fausses économies). Cadrage sans problème.
- 2 décembre 2026 : épisodes 293 à 299 (cours séchés, TobiGPT, faire rire Nox, Wi-Fi revendu, rentier avec 12 €, fiches vendues, les 4 types d'étudiants). Cadrage sans problème.
- 2 décembre 2026 : épisodes 300 à 306, plus sarcastiques (sarcasme à 100 %, Tobi Plus, agence de rupture, record du monde, coach de vie, étude de marché, augmentation demandée à sa mère). Cadrage sans problème.
- 2 décembre 2026 : épisodes 307 à 313 (sosie qui va en cours, semaine sans téléphone, CV de 14 pages, escape game dans la chambre, lit sur Airbnb, dîner gastronomique à 3 € pour Inès, syndicat des grasses matinées). 29 à 35 s, cadrage sans problème. Écarté : un budget de Noël, trop proche du 201.
- 7 décembre 2026 : l'auteur trouve 307 à 313 « pas si drôles ». Épisodes 314 à 320 écrits sur le modèle des favoris 62 et 146 : réveil par tous les moyens, amende pour le bruit, journée sans Nox, chips mangées la nuit, élection du coloc du mois, start-up de Codex dans la chambre, calendrier de l'Avent en kebabs. 31 à 43 s. Cadrage corrigé sur 314 et 315 (Tobi se relève après chaque chute).

## À faire

Voir `TACHES.md`.
- 9 décembre 2026 : épisodes 321 à 328 écrits par un consortium de 4 auteurs IA (sitcom américaine, sketch français, Shorts viraux, cartoon absurde : 16 scripts), notés par 2 jurys (script doctor et panel de 3 étudiants), puis corrigés selon le jury. Semestre en x16, pots de la fac, tout en 4 fois, poêle qui trempe, sweat porte-bonheur, chaise à vêtements, 3 heures avant de répondre à Inès, note minimum. 40 à 47 s, cadrage sans problème. Scripts et avis gardés en privé dans lancement/consortium-2026-12-09/.
- 9 décembre 2026 : nouveau coffre des gestes (`gestes.chiffre`) avec un nouveau mot de passe, l'ancien étant oublié. Le site est passé de github.io à adebayomoutalabi.fr : chaque appareil doit déverrouiller les gestes une fois sur la nouvelle adresse.
- 9 décembre 2026 : Réglages → Sauvegarde. « Sauvegarder tout » met dans un fichier les favoris, le suivi des publications, les épisodes modifiés, les réglages et les voix déjà générées ; « Restaurer » les ajoute sans rien effacer. Jamais de clé API ni de gestes dedans. Ajouté après le changement d'adresse du site, qui avait vidé le Studio (données recopiées à la main depuis l'ancienne adresse).
- 9 décembre 2026 : épisodes 329 à 336, humour de la vie réelle avec une observation sur les comportements humains par épisode (débat, miroir, surprise) : épargne qui finit en commande, « j'arrive dans 5 minutes », pause des réseaux annoncée sur les réseaux, post LinkedIn sur une commande de pizzas, repas de famille et cousin parfait, « dernier prix ? », « ok. » avec un point, résumé de série qui raconte la soirée. 28 à 42 s, cadrage sans problème. Les trois exemples de l'auteur reprenaient des sujets déjà faits (CV, plan pour devenir riche, entretien passé par l'IA) : seule la mécanique des pizzas est reprise.
- 9 décembre 2026 : épisodes 337 à 344, lot libre sur les petites gênes et contradictions du quotidien : « vous aussi » au serveur, vocal de 7 minutes, quatorze « un de ces quatre », courses le ventre vide, deux heures pour un câble à 6 €, critique gastronomique d'un kebab, addition en parts égales, pull de la tante. 29 à 41 s, cadrage sans problème (une réplique raccourcie dans le 337).
- 12 décembre 2026 : méthode de production industrielle. `skills/tobi-nox-episodes/` (SKILL.md, PROMPT.md à copier pour un autre agent, exemple-lot.txt) et `tools/importer-lot.mjs` qui crée les épisodes, enregistre titre, titre de recherche, accroche et question, ajoute l'épisode au Studio et signale les sujets déjà faits. Le titre de recherche ouvre la description YouTube. Premier lot importé avec : 345 CV 100 % honnête, 346 pâtes à 4 € le bol, 347 flemme d'éteindre la lumière.
- 12 décembre 2026 : mise en scène d'abord. L'outil d'import exige une position de départ (`depart:`) et un découpage plan par plan avec les mouvements (`decoupage:`), refuse un épisode où personne ne bouge ou où la situation parle du lit alors que Tobi est debout, et permet de poser les Aînés ailleurs (`ia: CLAUDE rebord`). Nouvel outil `tools/planche-images.js` : une image par réplique pour vérifier à l'œil. Épisodes 345 à 347 refaits, 348 à 353 ajoutés à partir des tableaux de l'auteur (loyer et faux incubateur, IA toujours d'accord, révisions à 23 h 47, réponse à Inès, visio de la mère, site à un seul bouton).
- 13 décembre 2026 : revue des 3 pilotes et 14 épisodes de l'auteur. Grille de relecture sur 20 (`skills/tobi-nox-episodes/RELECTEUR.md`), étape de relecture ajoutée au skill, 4 épisodes corrigés prêts à importer dans un lot privé, préférences et contradictions notées.
- 13 décembre 2026 : mise en scène corrigée après les retours de l'auteur. Tobi tape vraiment sur le clavier (pose et ordinateur rapprochés), la caméra suit les déplacements et coupe les longs trajets, le plan du tableau se lit en entier, la porte d'entrée s'ouvre sur un vrai couloir avec une file d'étudiants (`FOULE`, `PLAN file`, `BRUIT toc`). 349 et 345 retouchés. Outils `planche-images.js` (mode pellicule) et `essai-scene.js`. Stratégie (`docs/STRATEGIE.md`), format pour l'agent d'idées (`FORMAT_IDEES.md`) et vérificateur par sous-agent (`VERIFICATEUR.md`).
- 13 décembre 2026 : lot 354-363 (laverie, cagnotte, « on peut s'appeler ? », photo à la BU, photo de profil retouchée, Secret Santa, kebab, enfermé dehors, chauffage au CROUS, désabonnement). Relu sur 20 par un sous-agent (14 à 17, corrigé), puis vérifié en images par deux sous-agents, deux passages. Créés pour l'occasion : `PLAN hublot`, `PLAN agent`, `FOULE 1 extincteur`, un sweat rose oublié dans la machine arrêtée, une affiche à la BU. Moteur : un long trajet de Nox est coupé au montage. Outil : la pellicule saute les actions DIRECT, comme l'export.

- 13 décembre 2026 : message clair « La 3D est désactivée dans ce navigateur » sur le Studio, Tobi, Nox et les jeux, au lieu d'un écran noir quand WebGL est coupé (cas vu dans le Chrome de l'auteur).

- 14 décembre 2026 : épisodes 364 à 366 à partir de trois fiches de l'auteur (test de personnalité, score écolo, résiliation avant minuit), relus sur 20 et vérifiés en images. Créés : PLAN couche, bouton vert et lien gris sur l'écran Safari.

- 21 décembre 2026 : retour de l'auteur (pas fan des histoires, dialogues et chutes) noté, avec le constat sur les épisodes 345 à 366. Aucun épisode produit.

- 21 décembre 2026 : idée du grille-pain refusée. Nouvelle direction proposée, l'histoire racontée en voix off. Aucun épisode produit.

- 21 décembre 2026 : décision de l'auteur, l'histoire racontée en voix off est réservée aux vidéos longues. Les Shorts restent des scènes jouées.

- 21 décembre 2026 : l'auteur aime beaucoup l'idée « Le jour où toutes les IA ont planté ». Plan de production proposé, aucun épisode produit.

- 21 décembre 2026 : épisodes 367 à 371 d'après cinq fiches de l'auteur, vérifiés en images (audit de cadrage sans défaut). Créés : stylo à prendre et à jeter, geste compter, front qui fume, Nox qui ralentit et s'éteint, Claude au coin, coupure de musique et sept bruitages.

- 21 décembre 2026 : retours de l'auteur sur 367 à 371. Créés : écriture au tableau, projection de Nox, voix faible d'une IA éteinte, sons d'objets réels, `SONS discrets`. 367, 370 et 371 réécrits, fin du 368 changée, bruitages retirés du 368 et du 369.

- 21 décembre 2026 : 367, répliques de la fiche de l'auteur remises mot pour mot ; Tobi peut parler en écrivant au tableau.

- 21 décembre 2026 : 367 refait selon la correction A de l'auteur. Nouveau dans le Studio : `NOX veille`, `TOBI barre`, `TOBI ecrit lentement`, résultat en grand `entouré`, `PC Alerte`, bruits `clic`, `bouchon`, `reconnexion`.

- 21 décembre 2026 : épisodes 372 à 374 d'après trois scripts de l'auteur, répliques mot pour mot, Codex à la place de ChatGPT. Créés : couette, chaussettes et baskets, courbe projetée au mur, ambiance aube, plans reveil, chevet et chaussettes, zoom lent, cinq bruits sobres.

- 21 décembre 2026 : bras et tête de Tobi. Un geste terminé laissait les épaules tournées, donc les bras se croisaient dès qu'il tapait : chaque os repart maintenant de sa pose de base. La tête tourne comme un vrai cou, sans se pencher. Nouveau contrôle `tools/audit-gestes.js`, passé sur tous les épisodes. Couché, Tobi ne lève plus le bras en parlant.

- 21 décembre 2026 : écrans du PC crédibles (`src/sites.js`) : une interface par situation (annonces, commande, trajet, banque, visio, encyclopédie, panier, navigation privée…), de vrais mails et une application choisie pour la frappe (`ECRAN Word`, `Chat`, `Recherche`, `Mail`, `Code`, `PowerPoint`, `Commande`). Le contrôle des scripts signale un écran passe-partout.

- 21 décembre 2026 : épisodes 375 à 379 d'après cinq scripts de l'auteur, répliques mot pour mot. Créés : téléphone posé sur le bureau (`TELEPHONE`), projections panier, liste et camembert, `AMBIANCE nuit`, `TABLEAU schema`, `TOBI bras croises`, feutre reposé sur le rebord, cinq bruits sobres. La lumière de face baisse quand la caméra est tout près : le visage de Tobi ne devient plus gris.

- 21 décembre 2026 : piste « actualité drôle » notée dans les préférences, aucun épisode produit.
- 21 décembre 2026 : série cousine « Nox t'explique » : pastille `SERIE`, carte de fin `GUIDE`, premier guide (`guides/cours.html`, Gemini Notebook), projection `etapes`, écran d'article d'actualité, contrôle des promesses. Épisodes 380 (actu, IA mariées) et 381 (astuce, réviser 120 pages).
- 21 décembre 2026 : 380, les deux blagues de faux flirt de Nox remises à la demande de l'auteur (ouverture et chute).
- 21 décembre 2026 : épisodes 380 à 383 refaits d'après l'étude de l'auteur, répliques mot pour mot. Créés : `VITESSE` (vitesse des voix ElevenLabs, 1.1 ici, prise en compte par le contrôle), écran de carnet NotebookLM, guides PROMPT et MVP. Coupes et corrections seulement proposées, en attente de son avis.
- 21 décembre 2026 : 375 à 380, la musique de fond revient après la réplique coupée (`MUSIQUE reprend`) : sans ça, elle restait coupée jusqu'à la fin.
- 22 décembre 2026 : seize nouveaux gestes (mains sur la tête, soupir, col, menton, se pencher, se figer, doigt levé, se frotter les mains, bras au ciel, « moi ? », montre, bâiller, poing, mains jointes, tempes, abattu), étiquettes et filtre dans la liste, carte bancaire, carte du guide sans lien épinglé. Épisodes 384 à 388 (« Hybrides », scripts de l'auteur mot pour mot) et guides ORAL, MOTS et ZERO.
- 22 décembre 2026 : tags et hashtags propres à chaque épisode (34 sujets détectés dans le script, les IA présentes, la série, des mots généraux qui tournent). On passe de 8 à environ 350 listes de tags YouTube différentes pour 387 épisodes, 265 caractères en moyenne au lieu de 72. Instagram et TikTok reçoivent 5 hashtags au plus.
- 22 décembre 2026 : 24 anciennes vidéos publiées sur YouTube programmées sur TikTok (@tobietnox), 2 par jour du 22 décembre au 2 janvier (limite du calendrier de TikTok), compressées en 720p pour l'envoi, légendes et hashtags propres, miniature choisie dans la vidéo à un moment qui intrigue. Les 01 à 04, d'abord envoyées avec une miniature noire ou trop uniforme, ont été remises en ligne avec une meilleure miniature (TikTok ne permet pas de modifier une vidéo programmée).
- 22 décembre 2026 : `docs/PLAN_AMELIORATION.md` : constats chiffrés (durée, duo parent-enfant en tête des vues, en contradiction avec la charte) et 15 pistes classées pour l'écriture, les mouvements, la 3D et les outils du Studio. Rien n'est lancé sans l'avis de l'auteur.
- 23 décembre 2026 : nettoyage du journal (une même ligne du 9 décembre y était répétée 445 fois par erreur).
- 23 décembre 2026 : `docs/PLAN_AMELIORATION.md` revu après une étude complète : direction (montrer le duo, première seconde, fil rouge), cinq plans de base, chantiers classés, dépôts GitHub vérifiés avec leur licence, méthode et test sur 12 épisodes. Correction de l'erreur sur les 7 vidéos les plus vues. Les statistiques privées restent hors du dépôt.
- 23 décembre 2026 : défaut corrigé dans les décors (laverie, BU, kebab, amphi, couloir, dehors) : au premier plan d'un épisode, la caméra ne connaissait pas encore la place des meubles et pouvait se mettre derrière l'un d'eux.
- 23 décembre 2026 : vrais plans à deux. `PLAN duo` et `PLAN ots` cherchent la meilleure place parmi des centaines, nouveau `PLAN reaction` (celui qui écoute), et coupe pendant une réplique (`PLAN duo TOBI puis gros TOBI 1.4`). Debout, Tobi et Nox se tournent vers la caméra au lieu d'être filmés de dos.
- 23 décembre 2026 : règle du trois quarts : celui qui parle garde toujours son visage et sa bouche visibles, même quand il regarde l'autre de côté (avant, Tobi parlait parfois de pur profil).
- 23 décembre 2026 : plus d'image noire au début ni à la fin de la vidéo exportée. La première image est déjà dans la scène. Nouvel outil `tools/bande-video.js` : il fabrique la vraie vidéo en petit et en montre des images.
- 23 décembre 2026 : règle des plans et ses outils. `tools/plans.mjs` varie les plans d'un épisode sans toucher aux répliques, `tools/audit-plans.js` mesure à l'image (temps avec un seul visage, première coupe, plan le plus long). Le contrôle des épisodes et l'import d'un lot appliquent la règle aux nouveaux épisodes. Une question s'adresse maintenant à celui qui va répondre.
- 23 décembre 2026 : épisodes 384 et 388 passés aux plans à deux (seules les lignes PLAN changent, aucune réplique).
- 23 décembre 2026 : volume de l'export réglé tout seul à -14 LUFS, le niveau de YouTube et TikTok (la dernière vidéo exportée était à -15,9). Mesure comparée à ffmpeg : identique.
- 23 décembre 2026 : skill des épisodes : règle des plans, nouvelles commandes de caméra et mesures ajoutées. `tools/plans.mjs` ne retouche jamais un épisode déjà mis en scène.
- 23 décembre 2026 : gros plan d'un personnage assis : si l'autre est derrière lui, la caméra vise là où son visage peut vraiment aller, au lieu de filmer sa nuque (vu dans le 377, ligne 42). Celui qui gêne sort du plan.
- 23 décembre 2026 : plan d'amélioration mis à jour (chantiers 1 et 2 faits) et demande de l'auteur notée : des sauvegardes régulières. Comparaison avant et après sur 20 épisodes (340 à 359) : 12 défauts de cadrage avant, 2 après, aucun nouveau.
- 23 décembre 2026 : son de la projection de Nox : un « twing » doux remplace le bruit de clapet et de ventilateur, que l'auteur n'aime pas. Deux autres au choix : `BRUIT kalimba` et `BRUIT bulle`. Le bruit ne part plus deux fois quand le script et la projection le demandent ensemble (9 épisodes).
- 23 décembre 2026 : Objets refaits (src/objets.js) : ordinateurs, imprimante, livres, bouteilles, mouchoirs, lampe, plantes, linge, corbeille, chaise, téléphone, tasse ; bords arrondis et matières (métal, plastique, papier). L'imprimante est reculée au fond du bureau et Nox a sa place à côté : il ne la traverse plus. Nouveau contrôle tools/audit-traverse.js : 0 objet traversé sur les épisodes 300 à 388.
- 23 décembre 2026 : Mouvements façon dessin animé (src/souplesse.js, réglage NATURAL.souple) : le bras suit l'épaule et la main arrive en dernier, les sauts ont une vraie courbe et passent au-dessus des meubles, Nox et les logos se tassent en se posant puis s'étirent, virages et arrêts progressifs, gestes filmés lissés et sans saut à chaque boucle. Une petite IA au sol fait un pas de côté quand Tobi arrive. Mesure tools/mesure-fluidite.js : à-coup le plus fort de l'avant-bras de Tobi 4407 → 496 degrés/s.
- 23 décembre 2026 : Relief de la chambre : drap et oreiller en tissu, tapis épais, radiateur à ailettes, poignées et prises en volume, grain des murs, ombres de contact aussi en journée, et un liseré de lumière qui détache les personnages du fond (src/relief.js).
- 23 décembre 2026 : La pastille « Nox t'explique · Astuce » n'apparaît plus par défaut : une case dans les réglages de la vidéo l'allume quand l'auteur le veut. Les poignées s'effacent avec leur meuble devant la caméra.
- 23 décembre 2026 : Nouveaux moyens de mise en scène pour les cinq scripts de l'auteur : souris tenue, poussée et cliquée, main posée sur l'écran, téléphone lu et bras croisés assis (les mains se placent sur l'objet), test « Je ne suis pas un robot » et clone Tobi-GPT sur le PC (voix filtrée), pancarte et planning projetés, énorme sourire de ChatGPT, Tobi qui pâlit, onze plans fixes. À la coupe, un meuble gênant est déjà retiré : plus de fondu visible.
- 23 décembre 2026 : Épisodes 389 à 393 : les cinq scripts de l'auteur, mot pour mot, mis en scène avec leurs titres, étiquettes, tags et questions. Vérifiés en images et par un vrai export du 390 (39 s, sous-titres, voix du clone filtrée).
- 23 décembre 2026 : Plans fixes corrigés : la caméra entrait dans la joue de Tobi quand il lisait son téléphone (391, image presque noire) et pendant le clic de Nox (389). Nouveau plan attable. tools/audit-plans.js signale désormais « caméra dans la tête de… ».
- 23 décembre 2026 : Notes à jour : préférences de l'auteur (twing, objets, fluidité, pastille éteinte), charte et skill (nouvelles commandes et nouveaux plans), guide technique, plan d'amélioration, reprise.
- 23 décembre 2026 : Tobi tient vraiment les choses : cuisses posées sur la chaise (src/assise.js), chaque doigt sur sa vraie touche (src/frappe.js), souris tenue par contact, téléphone calé dans les doigts avec les pouces sur l'écran (src/prises.js), mains au repos sur les cuisses. Les doigts passaient sous le clavier et les cuisses entraient de 6 cm dans la chaise.
- 23 décembre 2026 : Tobi ne traverse plus la chaise, le bureau ni le lit : il pivotait parfois de plus d'un tour complet en un quart de seconde en s'installant ; ses mollets entraient de 25 cm dans le matelas ; ses mains passaient dans le bord du bureau et le dossier. La chaise ne se retourne plus toute seule. Nouveau contrôle tools/audit-contacts.js.
- 23 décembre 2026 : Nouveau visage de Codex, centré : deux yeux ronds, une petite bouche au milieu qui s'ouvre vraiment quand il parle, et un grand rire > < sans dents pour « CODEX sourire ». L'ancien avait un seul œil à gauche et la bouche à droite : l'auteur trouvait qu'il faisait peur.
- 23 décembre 2026 : La corbeille est au fond du bureau : les pieds de Tobi assis passaient dedans.
- 23 décembre 2026 : L'image projetée par Nox se centre au-dessus de lui quand il est près du PC, au lieu de passer derrière l'étagère.
- 23 décembre 2026 : Neuf plans de face-à-face au bureau (devant, complice, champ, contrechamp, visage, regard, cote, main, lecture), la place « voisin » pour Nox, et PENDANT 45% pour un mouvement au milieu d'une réplique.
- 23 décembre 2026 : Épisode 393 redécoupé comme une scène de film : mêmes mots, Tobi se tourne vers Nox, plans qui se répondent, réaction de Tobi avant sa réplique.
- 23 décembre 2026 : Assis au clavier, Tobi peut lâcher les touches pour un geste, puis ses mains y reviennent par-dessus le bureau. Le geste « ciel » se voit à l'image. Ses mains restent en place même quand il est hors champ.
- 23 décembre 2026 : Nox se penche et pose vraiment la main sur la souris : son bras est trop court pour l'atteindre debout. La souris s'arrête juste sous sa main.
- 23 décembre 2026 : Tobi peut parler sans quitter l'écran des yeux (TOBI regarde pc tenu). Nouveau plan clicnox. Un personnage qui apparaît sur un perchoir se tourne tout de suite vers Tobi.
- 23 décembre 2026 : 389 : nouveau découpage face à face au bureau, texte inchangé.
- 23 décembre 2026 : 390 : on voit le visage de Tobi dès la première image. 391 : le long plan de fin est coupé par la réaction de Nox. Textes inchangés.
- 23 décembre 2026 : Geste d'une seule main au bureau : l'autre reste posée sur le clavier au lieu de se croiser (vu au 382 et au 387). Un geste de Tobi assis s'arrête avant Nox. L'audit des contacts ignore la chaise quand elle est rangée pour le plan.
- 23 décembre 2026 : Notes à jour : retours de l'auteur (gestes réels, plans professionnels, visage de Codex, chaise), charte et skill (découper comme une scène de film, relire les plans avant de publier), guide technique (corps posé sur les objets), reprise.
- 23 décembre 2026 : Tobi a un vrai poignet dans la manche : quand sa main se plie, on ne voit plus de trou entre la manche et la main.
- 23 décembre 2026 : Épisode 393 : la caresse de l'écran est refaite (coude plié, poignet droit, paume posée qui glisse sur le bord). Signalé par l'auteur.
- 23 décembre 2026 : Épisode 393 : le visage de Tobi s'ouvre toujours vers nous pendant la caresse. Avant, cela dépendait de la lecture précédente (réglage jamais remis à zéro).
- 23 décembre 2026 : Quatre gestes filmés de conversation assise (pack « Everyday Actions 2 » d'Anderson Rohr), en privé comme Mixamo. Les mains se posent sur les cuisses entre deux gestes. Mains basses s'il tient un objet ou s'il est face au bureau.
- 23 décembre 2026 : Notes : retour de l'auteur sur la main du 393 et essai du pack de gestes filmés.
- 23 décembre 2026 : Le visage de Tobi est ouvert vers nous dès la première lecture (382, 387 et 393 : il n'est plus filmé de dos).
- 23 décembre 2026 : Coffre `gestes.chiffre` refait par l'auteur avec son mot de passe : les quatre gestes de conversation assise arrivent aussi sur le site, chiffrés.
- 23 décembre 2026 : La tête est déjà posée quand le plan change, elle ne pivote plus après une coupe
- 23 décembre 2026 : Trois bruits discrets : moustique, moustique de fin et claque
- 23 décembre 2026 : Nox projette un bilan de l'année en cartes et un radar
- 23 décembre 2026 : Album photo sur le PC et téléphone en miroir
- 23 décembre 2026 : Une main qui va vraiment au visage : claque, joue frottée, yeux cachés
- 23 décembre 2026 : Nouveaux objets : le cahier, le moustique et le linge sur la chaise
- 23 décembre 2026 : Nouveaux tons, visages et gestes : espoir, voix brisée, regard fou, guet, torse bombé, tête penchée
- 23 décembre 2026 : Commandes et plans du lot 394-396
- 23 décembre 2026 : Épisode 394 : J'ai demandé à mes IA de me noter sur 10
- 23 décembre 2026 : Épisode 395 : Mon IA a fait mon bilan 2026
- 23 décembre 2026 : Épisode 396 : Mes IA m'aident à tuer un moustique à 3 h du matin
- 23 décembre 2026 : Les épisodes 394 à 396 dans la liste, avec titres, descriptions, tags et questions épinglées
- 23 décembre 2026 : Notes : charte, guide technique et retours de l'auteur pour le lot 394-396
- 23 décembre 2026 : Studio reconstruit avec les épisodes 394 à 396
- 24 décembre 2026 : La capuche de Tobi se met et s'enlève
- 24 décembre 2026 : Le stylo : pris, serré, brandi, reposé
- 24 décembre 2026 : Mains sur les yeux, à plat sur le bureau, sur le ventre, au bord de la capuche
- 24 décembre 2026 : Téléphone en selfie, posé, tendu à Nox, et notification sur l'écran
- 24 décembre 2026 : Lampe de bureau seule la nuit et lueur douce de Codex
- 24 décembre 2026 : Codex garde la bouche fermée quand il se tait
- 24 décembre 2026 : Nox projette le dressing, les futurs et les paroles de la nuit
- 24 décembre 2026 : Bruits discrets : craquement et gargouillis
- 24 décembre 2026 : Une IA filmée de dos regarde vraiment Tobi
- 24 décembre 2026 : Commandes et plans du lot 397-401
- 24 décembre 2026 : Épisode 397 : J'ai demandé à mes IA de me défendre dans une embrouille
- 24 décembre 2026 : Épisode 398 : Mon IA juge ma tenue avant de voir mon crush
- 24 décembre 2026 : Épisode 399 : Mon IA calcule mes chances de devenir millionnaire
- 24 décembre 2026 : Épisode 400 : Mon IA a noté tout ce que j'ai dit en dormant
- 24 décembre 2026 : Épisode 401 : Mes IA en mode sécurité face à un bruit à 2 h du matin
- 24 décembre 2026 : Les épisodes 397 à 401 dans la liste, avec titres, descriptions, tags et questions épinglées
- 24 décembre 2026 : Notes : charte, guide technique et retours de l'auteur pour le lot 397-401
- 24 décembre 2026 : Studio reconstruit avec les épisodes 397 à 401
- 25 décembre 2026 : Guides VIDEO, VOCAL et CHECK, et les trois textes prêts à envoyer
- 25 décembre 2026 : Nox peut projeter cinq nouvelles fiches : bilan, flèche, jauge, cadenas et avant/après d'un site
- 25 décembre 2026 : Six pages du navigateur faites pour une histoire, et la page Word vraiment blanche avec son curseur
- 25 décembre 2026 : Écrans du téléphone lisibles en plein cadre, écouteur, multiprise, mug emballé, facture, sieste au bureau, poings sur les hanches et quatre sons
- 25 décembre 2026 : Trois tons de voix en plus : suave, voix blanche et voix forte
- 25 décembre 2026 : Téléphone : écran verrouillé avec l'heure, capture envoyée à la mauvaise personne et message aimé par tout le groupe
- 25 décembre 2026 : Contrôle des épisodes : un PENDANT entre le plan et la réplique ne compte plus comme un plan manquant
- 25 décembre 2026 : Petites pompes paumes à plat, plans du sol, de l'horloge, du bouton et de l'étagère, IA figées, Nox qui cligne lentement, écran du téléphone plein cadre dès la première image
- 25 décembre 2026 : Neuf comédies, épisodes 402 à 406 et 412 à 415, montées mot pour mot
- 25 décembre 2026 : Plan lecture : l'écran du PC tient en entier dans l'image, plus rien n'est coupé sur les bords
- 25 décembre 2026 : Onze épisodes astuces et faits réels, 407 à 411 et 416 à 421, montés mot pour mot
- 25 décembre 2026 : Tobi penché sur le bureau : sa main droite reste à côté de Nox au lieu de le toucher
- 25 décembre 2026 : Épisodes 410, 418 et 419 : première coupe plus tôt et plan long coupé, texte inchangé
- 25 décembre 2026 : Titres, descriptions, tags et commentaires épinglés des épisodes 402 à 421, tags hors sujet corrigés
- 25 décembre 2026 : Notes : retours de l'auteur sur les épisodes 402 à 421 et points à lui proposer
- 25 décembre 2026 : Mode d'emploi des fiches, écrans, pages et objets du lot 402-421
- 25 décembre 2026 : Studio reconstruit avec les fiches de publication et les derniers réglages
- 25 décembre 2026 : Note corrigée : le total du 404 est juste une fois la livraison comptée
- 25 décembre 2026 : Motion design et son : règles, formats et outils retenus après l'étude des inspirations de l'auteur
- 25 décembre 2026 : Motion design et son : méthode d'étude et gain attendu des sons formulés plus justement
- 25 décembre 2026 : Bras croisés et téléphone à deux mains : les avant-bras passent devant le sweat, ils ne rentrent plus dans le buste
- 25 décembre 2026 : Téléphone filmé de près : la caméra ne tremble plus et l'écran reste collé au téléphone
- 25 décembre 2026 : Mains : elles passent d'une prise à l'autre sans sauter, se posent après le regard, et la main libre va sur la cuisse
- 25 décembre 2026 : Téléphone pris, tendu ou reposé : il glisse dans la main et Tobi se penche vers lui au lieu de tendre le bras
- 25 décembre 2026 : Contrôle public tools/audit-corps.js : bras dans le buste, main ou téléphone qui saute, écran qui tremble
- 25 décembre 2026 : Notes : bras et téléphone, ordre de calcul d'une image, retours de l'auteur, essai de sons en attente
- 25 décembre 2026 : Pages reconstruites avec les corrections des bras et du téléphone
- 25 décembre 2026 : Nox : corps moulé lisse, écran à vitre bombée, halo doux des yeux, articulations, gants, bottes et plaque qui suit le ventre
- 25 décembre 2026 : Export 3D réparé (assemblé comme le Studio, sans gestes privés) et nox.glb refait avec le nouveau corps
- 25 décembre 2026 : Notes : construction du corps de Nox et retour de l'auteur
- 25 décembre 2026 : Pages reconstruites avec le nouveau Nox
