# Plan pour améliorer le Studio et la série

Ce plan complète `docs/STRATEGIE.md` (le but et la façon de produire) : il dit quoi améliorer en priorité.

Écrit le 22 décembre 2026, revu le 23 décembre après une étude complète. Les statistiques privées de la chaîne ne sont pas ici : le dépôt est public. Rien n'est lancé sans l'accord de l'auteur.

## 1. La direction

1. **Montrer Tobi et Nox ensemble.** C'est une série sur un duo, mais quatre plans sur cinq des épisodes récents sont un gros plan d'un seul personnage (590 sur 727).
2. **Lancer le problème dans la première seconde.** La première coupe arrive aujourd'hui à 3,65 s (médiane).
3. **Relier les épisodes** par une histoire qui avance, pour donner une raison de revenir.

**Correction du 23 décembre.** La première version disait que les 7 vidéos les plus vues étaient toutes « Nox ado, Tobi parent ». C'est faux : « pari » et « en cours à ma place » n'en font pas partie. De plus, les 7 épisodes « ado » sont sortis la même semaine, un par jour : on ne peut pas séparer l'effet du format de celui de la semaine ou du rythme. À tester sur deux épisodes, sans changer la règle de la charte.

## 2. Les plans de base

| Plan | Quand | Dans le Studio |
|---|---|---|
| À deux | Au début, puis après un déplacement | Fait : `PLAN duo TOBI` |
| Par-dessus l'épaule | L'un parle à l'autre | Fait : `PLAN ots NOX` |
| Gros plan | Une émotion, la chute | Existe |
| Réaction | Celui qui écoute | Fait : `PLAN reaction NOX`, ou `puis reaction NOX 60%` pendant la réplique |
| Détail d'objet | Un indice, un prix, un écran | À créer selon l'épisode |

**Règle contrôlée par `tools/plans.mjs` et `tools/audit-plans.js` :** au plus la moitié de gros plans d'un seul personnage, les deux ensemble dans les 5 premières secondes, première coupe avant 2 s, aucun plan fixe de plus de 5 s.

## 3. Chantiers, dans l'ordre proposé

| Ordre | Chantier | Contenu | Effort |
|---|---|---|---|
| 1 | **Plans à deux** | Fait le 23 décembre 2026, avec le contrôle automatique. Appliqué aux épisodes 384 et 388 ; les nouveaux lots le reçoivent à l'import. Reste : les autres épisodes pas encore publiés, si l'auteur le veut | Moyen |
| 2 | **Début et fin** | Fait le 23 décembre 2026 : plus d'image noire au début ni à la fin, première coupe avant 2 s, volume réglé à -14 LUFS. Reste à l'écriture : enjeu dit tout de suite, fin qui reboucle | Petit |
| 3 | **Fil rouge** | Le tableau de la chambre affiche la dette de Tobi envers Nox, qui change à chaque épisode | Petit |
| 4 | **Image** | Lumière principale chaude le jour, objectif plus long pour les visages, flou d'arrière-plan léger, un peu de grain | Moyen |
| 5 | **Jeu d'acteur** | Commencé le 23 décembre 2026 : bras et mains qui suivent en souplesse, sauts en courbe, corps qui se tasse et s'étire, mains posées sur les objets. Reste : élan avant un grand geste, réactions de celui qui écoute, expressions plus riches | Gros |
| 6 | **Bouche** | Sons mesurés dans l'audio au lieu d'être devinés à partir du texte (`src/talk.js`) | Moyen |
| 7 | **Lieux et objets** | Objets du bureau et relief de la chambre refaits le 23 décembre 2026. Reste : utiliser d'abord laverie, kebab, BU, amphi, couloir et rue (4 épisodes récents sur 55), puis en créer avec Blender | Gros |

Restent valables depuis la première version : durée cible de 30 à 40 s (à décider par l'auteur), miniature choisie dès l'écriture, relevé à 48 h et à 7 jours, gestes libres de droits à la place de Mixamo, une seule commande de vérification, export sans surveillance, visages recentrés, défauts connus (pied dans le matelas, avant-bras dans le sweat, Tobi qui passe dans Nox).

## 4. Dépôts vérifiés le 23 décembre 2026

| Dépôt | Usage | Licence | Avis |
|---|---|---|---|
| [threejs-cinematic-skill-for-agents](https://github.com/michaelheina/threejs-cinematic-skill-for-agents) | Objectifs, flou, grain, lumière | MIT | Prendre ses recettes. Vise Three.js r187, le Studio est en 0.170 |
| [threejs-skills](https://github.com/CloudAI-X/threejs-skills) | Fiches Three.js | MIT | Prendre après lecture |
| [n8ao](https://github.com/N8python/n8ao) | Ombres de contact | CC0 | Essayer |
| [Rhubarb Lip Sync](https://github.com/DanielSWolf/rhubarb-lip-sync) | Formes de bouche tirées de l'audio | MIT | Essayer en mode `phonetic` (hors anglais, moins précis) |
| [Quaternius](https://quaternius.com/) | Gestes 3D | CC0 | Prendre |
| [Mesh2Motion](https://github.com/Mesh2Motion/mesh2motion-app) | Gestes sur un personnage | CC0 | Essayer |
| [mcp-for-blender](https://github.com/ahujasid/mcp-for-blender) | Claude pilote Blender | GPL-3.0 | Essayer pour les décors, comme outil séparé |
| [kimodo](https://github.com/nv-tlabs/kimodo) | Texte vers geste | Code Apache-2.0, modèle sous licences NVIDIA | Plus tard |
| [HY-Motion](https://github.com/Tencent-Hunyuan/HY-Motion-1.0) | Texte vers geste | Tencent | **Ne pas utiliser** : la licence exclut l'Union européenne |
| [realism-effects](https://github.com/0beqz/realism-effects) | Flou de mouvement | MIT | Éviter : plus de mise à jour depuis février 2024 |

**Logiciels :** le montage reste dans le Studio. DaVinci Resolve (version gratuite) pour une bande-annonce ou une compilation, Blender pour les objets et les décors.

## 5. La méthode par épisode

Idée en une phrase, trois débuts dont un gardé, découpage avec les cinq plans, texte de l'auteur mot pour mot, Studio, contrôle avec planche d'images, export, bilan à 48 h et à 7 jours.

**Test avant de généraliser :** 12 épisodes en trois semaines, un sur deux avec la nouvelle mise en scène. On la garde si elle gagne au moins 5 points de spectateurs qui restent.

Chaque chantier se fait en commits séparés, avec une ligne dans `JOURNAL.md` et des images regardées pour tout ce qui touche à la caméra ou aux gestes.
