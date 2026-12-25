# Tâches à faire

Cette liste rassemble ce qui reste à faire. Quand une tâche est terminée, la retirer d'ici et l'ajouter à `JOURNAL.md`.

## Audit du 22 novembre 2026 : sprints 2 et 3

Le sprint 1 est fait (fin nette, durée des écrans, règles d'écriture, scripts de l'audit). Reste, dans l'ordre de l'audit :

**Sprint 2, caméra et mouvements** — fait le 22 novembre 2026 : meubles estompés à 12 %, plans `ots` et `contre` (et les noms de l'audit), `EFFET punch_in | shake | whip_cut`, `REGARD camera`, zone sûre 9:16, marche autour des meubles, respiration de Tobi, antenne de Nox selon l'humeur. Audit des épisodes 141 à 273 : 40 problèmes restants contre 41 avant. Reste :
- Le grand panneau « bois » (fenêtre, bas du lit, côtés des meubles) est un seul maillage : on ne peut pas l'estomper sans rendre tout le bois transparent. Il faut le découper par meuble dans `src/room.js`. C'est la plus grosse source des « meuble devant » restants.
- « Visage peu visible » et « de dos » dans quelques épisodes (par exemple 169, 240) : à reprendre plan par plan.
- Centrer automatiquement les visages dans la zone sûre : pour l'instant, l'audit de cadrage signale seulement quand les yeux tombent dans une zone cachée.

**Sprint 3, nouveaux écrans et décors** — fait le 22 novembre 2026 : 8 écrans d'applications, pompes, effondrement, panne des IA, chambre vide, alarme, lumière froide, sons (marteau, alarme, sonnerie), et les 13 épisodes du backlog (274 à 286). Le panneau « bois » est découpé par meuble. Reste :
- Une salle d'examen et un tribunal dédiés : pour l'instant, l'amphi avec la lumière froide, et la chambre avec Claude sur le bureau.
- Nox caché dans le sac pendant le partiel (279) : il est assis à côté de Tobi.
- Recentrer automatiquement les visages dans la zone sûre.

## Motion design et son (25 décembre 2026)

Règles et outils : `docs/MOTION_ET_SON.md`. À faire dans cet ordre, chaque étape validée par l'auteur :

1. **Sons plus vrais :** EarShot est installé (25 décembre 2026), hors du projet. Neuf bruits du quotidien sont prêts à écouter, avant et après, au même volume. L'auteur choisit ceux qu'il garde, puis on les met dans `src/sound.js` et on les essaie sur un épisode. Aucun son du Studio n'a changé pour l'instant.
2. **Format « Tableau » :** un épisode hybride avec le tableau animé en haut et le personnage en bas, un petit Nox qui agit sur le tableau.
3. **Raccords et flou :** un objet qui passe d'un plan à l'autre, et un léger flou sur les mouvements de caméra très rapides.
4. **Films de présentation de sites :** plus tard, avec les logos et les vraies captures fournis par l'auteur.

## Priorité haute

1. **Regarder les nouveaux épisodes 10, 68 à 78 et 79 à 99,** puis choisir ceux à garder. Les faits d'actualité des épisodes 79 à 99 sont à revérifier avant publication.
2. **Regarder les vidéos en entier :** valider les gestes, la caméra et la lumière sur de vrais exports.
3. **Sauvegarde des gestes :** garder `src/mocap-mixamo.json` et les FBX hors de ce dossier de session, par exemple dans un dépôt privé.

- **Épisodes de plus d'une minute :** les raccourcir seulement si la rétention le demande.
- **Sweat de Tobi :** l'auteur doit décider s'il garde le moutarde.

- **Lumière selon l'heure :** la nuit, lampes allumées et fenêtre sombre ; le jour, lumière du soleil cohérente avec l'heure affichée. Rien ne doit être laissé au hasard.
- **Défilement du Studio :** l'auteur signale un souci quand on remonte tout en haut. À préciser avec lui.

## Demandes du 8 novembre 2026

- **Visuels du PC :** faits le 8 novembre (Chat, Jeu, IA Promo). Choisir une voix ElevenLabs pour IA Promo.
- **Mémoire trop fréquent :** revoir les épisodes qui citent encore le mémoire, dont 82, 85, 94 et 95.
- **Places des IA :** revoir les anciens épisodes où Claude est par terre, et les plans mal cadrés.
- **Épisodes 82, 85, 87, 90, 92, 94 et 95 :** à raccourcir et adapter de la même façon si l'auteur le demande.

## Suite de la refonte (13 novembre 2026)

- **Mouvements :** transferts de poids du bassin avec pieds ancrés, anticipation avant les grands gestes, réactions du visage de celui qui écoute.
- **Lieux :** amphi, couloir de la résidence, extérieur de nuit. Permettre les écrans `PC` hors de la chambre.
- **Chambre et personnages :** textures et détails plus fins (tissu du sweat, peau, objets du bureau).
- **Jeux :** classement partagé entre joueurs (demande un petit serveur), sons, nouveaux jeux.

## Documentation et code

4. **Revoir la documentation et le code :** une personne ou une IA doit pouvoir les comprendre et les modifier facilement. L'auteur y reviendra.
5. **Faire du projet un framework réutilisable :** documenter comment quelqu'un crée sa propre série avec ses personnages, ses lieux et sa charte.

## Décisions de l'auteur

6. **Statut de Nox :** garder « mon IA » pour l'instant, puis adapter si besoin. Les épisodes 58 et 66 disent encore « Mon robot » dans le titre.
7. **Second PC :** il affiche l'heure et la date. Des informations liées à l'histoire restent possibles plus tard.
8. **Licence Mixamo :** vérifier les conditions actuelles d'Adobe, ou remplacer ces gestes par des animations libres si le projet doit les publier.
9. **Musique :** tester une musique très discrète sur quelques vidéos, et comparer la rétention.
10. **Identité du Studio :** valider le bloc `CHARTE GRAPHIQUE`.
11. **Expérience du Studio :** l'auteur doit préciser ce qu'il veut.
- **Accès au dépôt :** l'auteur réfléchit à limiter le dépôt et le site aux personnes autorisées. Un dépôt privé ne suffit pas : GitHub Pages gratuit ne publie plus le site, il faudrait un autre hébergement avec connexion.

## Image

12. **Coucher de Tobi :** un pied entre dans le matelas pendant environ une seconde.
13. **Derniers plans signalés par l'audit :** visage de Nox peu visible (23, ligne 49 ; 56, ligne 25 ; 66, ligne 15), Nox de dos (34) et Tobi hors du cadre (55, ligne 42).
14. **Premiers plans :** l'épaule de Tobi est parfois grande dans les plans de Codex, et le bord d'un meuble passe devant Claude dans l'épisode 17.
15. **Démo « Le matin de l'examen » :** Tobi passe dans Nox.
16. **Nox au sol à côté de Tobi :** à surveiller dans les prochains épisodes. L'épisode 34 est corrigé.
17. **Colère :** l'avant-bras de `mx_colere` peut entrer dans le sweat.
18. **Tobi :** améliorer le visage, le tissu du sweat et la peau.
19. **Chambre :** améliorer les textures et faire ouvrir les placards.
20. **Autres lieux :** voir `REPRISE.md`.
    - **Croisements très courts :** au 389 (ligne 38), la main de Tobi passe dans un objet du bureau pendant une image ; au 390 (lignes 41 à 43), elle touche Nox pendant deux images.

## Épisodes et voix

21. **Remonter l'épisode 7** au format actuel.
22. **Tester les voix ElevenLabs** sur la vidéo finale, après confirmation du coût.
23. **Noter les noms des voix** dans `VOIX.md`.

## Outils à brancher par l'auteur

24. **Extensions :** Social Media Skills et YouTube Transcriber ne sont pas installés.
25. **Claude in Chrome :** non connecté.
