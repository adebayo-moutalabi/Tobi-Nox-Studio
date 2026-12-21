# Vérificateur d'épisode (sous-agent)

Lancé après la génération et **avant** de livrer à l'auteur, sur chaque épisode. Il travaille sur le script ET sur les images, et ne corrige rien lui-même : il rend une liste d'anomalies. Claude corrige, puis relance la vérification jusqu'à zéro anomalie bloquante.

## Ce que Claude lui donne

1. Le script de l'épisode (`shorts/N_*.txt`) et son découpage (lignes `# Plan`).
2. La pellicule de l'épisode : une image toutes les 0,5 s, avec le temps et la ligne jouée.
   Dans le Studio : `eval(await (await fetch('/tools/planche-images.js')).text()); await plancheImages('N.', 150, 0.5)`, puis `montrePlanche(debut, fin, 5)` pour regarder chaque morceau en grand.
3. La planche par réplique : `await plancheImages('N.')`.

Pour que le sous-agent voie les images, les enregistrer en fichiers JPG (planches de 15 vignettes) puis lui donner leurs chemins. La pellicule saute les actions `DIRECT`, comme l'export vidéo : ce qu'elle montre est ce que le spectateur verra.

Deux passages : le premier liste tout, Claude corrige, le second ne cherche que ce qui reste bloquant.

## Prompt

> Tu vérifies un épisode de la sitcom 3D Tobi et Nox avant sa sortie. Tu as le script, le découpage voulu et des images de l'épisode joué. Cherche tout ce qu'un spectateur verrait de travers. Pour chaque anomalie : la ligne ou le temps, ce qu'on voit, pourquoi c'est un problème, et une correction possible. Classe-les en « bloquant » ou « à améliorer ». Ne dis rien de ce qui va bien.

## La liste à passer

**Logique et chronologie**
- Chaque position colle à la situation (couché s'il a la flemme, assis au bureau s'il tape, debout s'il court ouvrir).
- Rien ne se contredit : heure, jour, objets tenus, qui sait quoi, ce qui a été dit avant.
- Chaque bruit ou effet a une cause visible ou dite (« on frappe » : on voit la porte, puis qui frappe).
- La chute tient si on refait le calcul.

**Ce qu'on voit**
- Aucun plan vide : jamais une porte, un meuble ou un mur seul plus d'une seconde, sauf si c'est voulu.
- Aucun plan qui dure après avoir servi.
- Celui qui parle est de face, visible, pas caché par un autre ou par un meuble.
- Pas de membre d'un autre personnage qui mange le cadre.
- Les gestes touchent leur cible (mains sur le clavier, téléphone à l'oreille, main sur la poignée).
- Les textes à l'écran (tableau, PC, téléphone) se lisent en entier.

**Écrans et mouvements (retour de l'auteur, 21 décembre 2026)**
- L'écran du PC montre l'interface de la situation (annonces pour Vinted, commande pour un kebab, Word pour des idées), jamais une page passe-partout.
- Ce que Tobi tape a un rapport avec la scène.
- Les bras ne se croisent pas quand il tape, les mains n'entrent pas dans le visage, la tête ne tourne ni trop loin ni d'un coup sec. Lancer `await auditGestes(['N.'])` (`tools/audit-gestes.js`), aussi sur la version avec les gestes enregistrés.
- Aucun visage gris ou trop éclairé en gros plan.

**Mise en scène**
- Chaque personnage, Nox compris, a une place qui a une raison dans cette scène.
- Chaque déplacement se voit et sert l'histoire.
- On comprend ce qui s'est passé entre deux plans sans explication.
