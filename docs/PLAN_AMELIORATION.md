# Plan pour améliorer le Studio et la série

Ce plan complète `docs/STRATEGIE.md` (le but et la façon de produire) : il dit quoi améliorer en priorité.

Écrit le 22 décembre 2026. Ce document propose des pistes et un ordre pour les mener. Rien n'est lancé sans l'accord de l'auteur.

## 1. Ce que disent les chiffres

Ces chiffres portent sur les 29 shorts publiés sur YouTube (relevé de décembre 2026, médiane de 1 414 vues par vidéo).

| Constat | Chiffres | Ce qu'on en tire |
|---|---|---|
| **Les vidéos courtes font plus de vues** | Moins de 42 s : médiane de 1 680 vues. De 43 à 55 s : 1 193 vues. | Viser **30 à 40 s**. Ses derniers scripts durent 49 à 60 s. |
| **Les vidéos longues font plus de « j'aime »** | 2,3 « j'aime » pour 100 vues au-delà de 43 s, contre 1,4 en dessous | Les fans aiment les histoires plus longues, mais le fil YouTube les pousse moins. |
| **Le « duo parent-enfant » est en tête** | Les 7 vidéos les plus vues : jour de congé, animal, pari, tatouage, crise d'ado, argent de poche, en cours à ma place | ⚠️ **Contradiction à trancher.** La charte (`CHARTE_SCRIPTS.md`, skill d'écriture) refuse le format « Nox enfant, Tobi parent ». C'est pourtant celui qui marche le mieux. |
| **Le « conseil des IA » et la tech pure font moins** | Réunion, start-up, Claude Code gratuit, insulter Claude : 950 à 1 240 vues | À garder pour la variété, mais pas comme base. |

**Décision demandée à l'auteur :** réautoriser le duo parent-enfant (par exemple un épisode sur trois) ou garder la règle actuelle.

## 2. Écriture des épisodes

| Piste | Ce que ça change | Effort |
|---|---|---|
| **A. Durée cible 30 à 40 s** | Le contrôle des épisodes avertit au-delà de 40 s (aujourd'hui : 60 s). Ses scripts restent joués mot pour mot ; on lui propose des coupes, avec leurs raisons, quand ils dépassent. | Petit |
| **B. Fiche épisode unique** | Une seule fiche par épisode : situation en une phrase, attente cassée, chute, durée, miniature (le moment qui intrigue), légende TikTok, question épinglée. Le Studio la remplit et la contrôle. | Moyen |
| **C. Banque de situations éprouvées** | Liste des mécanismes qui ont marché : l'IA qui veut quelque chose comme un ado, Tobi qui joue le parent puis subit sa propre règle, le pari, la phrase répétée devant le prof. Chaque nouvel épisode en part, avec un angle neuf. | Petit |
| **D. Miniature pensée dès l'écriture** | Chaque script marque la réplique qui servira de miniature (`MINIATURE` sur la ligne). Le Studio en exporte l'image, prête pour TikTok et YouTube. | Moyen |
| **E. Mesure après publication** | L'espace Publications garde les vues à 48 h et à 7 jours. Tous les 10 épisodes, un bilan compare les formats (duo, conseil des IA, hybride, « Nox t'explique »). | Moyen |

## 3. Mouvements et 3D

Les gestes les plus vivants viennent de Mixamo et ne sont visibles qu'avec son mot de passe. Les pages publiques et les autres appareils jouent les anciens gestes.

| Piste | Ce que ça change | Effort |
|---|---|---|
| **F. Jeu d'acteur : anticipation et poids** | Avant un grand geste, un petit mouvement inverse ; en parlant, le poids passe d'une jambe à l'autre, pieds ancrés. Celui qui écoute réagit (hoche la tête, sourcils, recul). C'est sur la liste depuis le 13 novembre. | Moyen |
| **G. Visage de Tobi** | Plus d'expressions (sourcils, paupières, coin de la bouche) et des transitions douces entre elles. C'est ce qui porte le plus la comédie en gros plan. | Moyen |
| **H. Gestes libres de droits** | Remplacer peu à peu les gestes Mixamo par des animations libres (CC0) transposées sur Tobi avec `tools/mocap.mjs`. Tout le monde voit alors les mêmes gestes, sans mot de passe. | Gros |
| **I. Visages recentrés automatiquement** | Le cadrage déplace seul la caméra quand un visage tombe sous les boutons de TikTok ou de YouTube. Aujourd'hui, l'audit le signale seulement. | Moyen |
| **J. Défauts connus** | Pied qui entre dans le matelas, avant-bras dans le sweat (`mx_colere`), Tobi qui passe dans Nox, épaule trop grande dans les plans de Codex. | Petit à moyen |
| **K. Matières** | Tissu du sweat, peau, objets du bureau, placards qui s'ouvrent. Utile, mais moins important que le visage et le jeu d'acteur. | Gros |

## 4. Outils du Studio

| Piste | Ce que ça change | Effort |
|---|---|---|
| **L. Une seule commande de vérification** | `node tools/verifier.mjs 389` lance tous les contrôles (temps, cadrage, meubles, gestes) dans un navigateur sans fenêtre, puis rend un rapport et une planche d'images. Aujourd'hui, il faut coller trois scripts dans la console. | Moyen |
| **M. Export plus rapide et sans surveillance** | Lancer l'export depuis la ligne de commande, onglet au premier plan géré par l'outil, plusieurs épisodes à la suite pendant la nuit. | Moyen |
| **N. Envoi TikTok préparé** | Le Studio prépare la vidéo en 720p (moins de 10 Mo), la légende, les hashtags, le moment de la miniature et l'horaire. L'envoi reste fait sur TikTok Studio. | Petit |
| **O. Documentation rangée** | Un seul point d'entrée court pour une IA ou une personne, `TACHES.md` mis à jour (plusieurs points y sont déjà faits), puis le Studio réutilisable pour une autre série. | Moyen |

## 5. Ordre proposé

1. **Trancher les deux décisions :** le duo parent-enfant (section 1) et la durée cible.
2. **Pistes A, C et N** : rapides, effet direct sur les vues.
3. **Pistes F et G** : le jeu d'acteur et le visage, ce que le public voit le plus.
4. **Piste L** : vérifier plus vite et plus sûrement chaque épisode.
5. **Pistes D, E et I**.
6. **Pistes H, K, M et O** : les gros chantiers, un par un.

Chaque piste se fait en commits séparés, avec une ligne dans `JOURNAL.md`, des images regardées pour tout ce qui touche à la caméra ou aux gestes, et la sortie validée par l'auteur.
