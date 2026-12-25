# Motion design et son : les règles retenues

Tirées de l'étude du 25 décembre 2026 (une vingtaine de vidéos regardées en planches d’images). Le détail des références reste privé, dans `lancement/`.

## Les quatre formats

| Format | Ce que c'est | Rythme | Sons |
|---|---|---|---|
| **Sitcom** | Tobi et Nox jouent une scène | Le jeu et les répliques mènent | Deux au plus, pour un objet qu'on voit |
| **Tableau** | Épisode hybride : un tableau animé explique, un personnage parle | Une idée par phrase | Trois ou quatre petits sons doux |
| **Film produit** | Présentation d'un site ou d'une application, sans la sitcom | Mouvement, puis pause pour lire | Un son par grande arrivée |
| **Émission habillée** | Extrait d'une émission du client, avec mots clés et images | La voix mène | Presque rien sous la voix |

## Garder le fil quand ça va vite

Les durées sont des repères maison, à ajuster après essai.

1. **Une vidéo, une phrase.** Si on ne peut pas la raconter en une phrase, elle a trop d'idées.
2. **Un fil rouge visible.** Le même objet (téléphone, carte, petite mascotte) passe d'un plan à l'autre.
3. **Jamais plus de 2,5 secondes de mouvement sans un mot à lire ou à entendre.** Repère maison : la référence trop rapide allait jusqu'à 4 secondes.
4. **Après une arrivée, on se pose** au moins 0,9 seconde. Pour un texte : 0,3 seconde par mot, et jamais moins de 0,9 seconde.
5. **Un titre de 2 à 4 mots, un seul mot en couleur.** Il reste en place pendant que l'image bouge.
6. **Tester sans le son.** L'histoire doit se comprendre.

## Faire bouger comme un pro

- **Vitesse :** départ doux, milieu rapide, long freinage. Rien ne démarre ni ne s'arrête net.
- **Arriver freine, partir accélère.** Presque jamais de rebond.
- **Durée d'un geste d'interface :** autour de 0,35 seconde.
- **Flou :** seulement sur ce qui va très vite. Le Studio n'en a pas encore pour la caméra.
- **Raccord :** un élément survit à la coupe et devient le plan suivant.
- **Rien ne grandit depuis zéro.** Un objet entre par le bord ou arrive un peu trop grand puis se pose.

## Le son

- **Le son tombe sur l'arrivée**, pas sur le départ : le choc, la pose, le clic.
- **Vrais objets d'abord.** Clavier, souris, chaise, porte et feutre viennent aujourd'hui de sons calculés ; un son appris d’un vrai enregistrement devrait être plus naturel, à vérifier à l’oreille.
- **Le silence compte.** Pas deux gros sons à moins d'une seconde.
- **La voix passe devant.** Aucun son fort pendant un mot important ni juste avant la chute.
- **Familles pour un film produit :** souffle court (passage), basse (arrivée forte), éclat (logo), montée (attente), page (changement d'écran). Pas dans la sitcom.
- Une IA mesure un son, elle ne l'entend pas. **L'auteur écoute toujours** avant de valider.

## Les outils

| Outil | Ce qu'il fait | Licence | Avis |
|---|---|---|---|
| [EarShot](https://github.com/Leonxlnx/earshot) | Fabrique un bruitage à partir d'une phrase, sur l'ordinateur, sans clé | MIT, les sons créés sont à nous | **À essayer en premier** |
| [Openverse](https://api.openverse.org/v1/) | Cherche des sons et images libres ; le filtre CC0 marche sans compte | Celle de chaque fichier | Utile pour ce qu'EarShot ne sait pas faire |
| [Real SFX](https://clipwing.pro/skills/real-sfx) | Place de vrais sons à la bonne image dans une vidéo finie | Sons d'interface CC0 ; aucune licence trouvée pour le skill | Reprendre l'idée, ne rien copier ici |
| [Cinetic](https://github.com/Leonxlnx/cinetic) | Films de lancement en code, avec répétition du texte et contrôle du rythme | MIT | Pour les films produit |
| [motionmaxxing](https://github.com/Tejashmakwana/motionmaxxing) | Même but, avec contrôles automatiques | Apache 2.0 | Deuxième choix, version encore jeune |
| [reanimate](https://github.com/NiazMorshed2007/reanimate) | Étudie une animation image par image pour la refaire | MIT | Pour comprendre un mouvement, jamais pour copier un film |
| [librosa](https://github.com/librosa/librosa), [WhisperX](https://github.com/m-bain/whisperX) | Trouver les temps d'une musique ; caler des sous-titres au mot | ISC ; BSD | Plus tard, si besoin |
| [Poly Haven](https://polyhaven.com/) | Textures et lumières 3D | CC0 | Bon pour la chambre |
| [UniRig](https://github.com/VAST-AI-Research/UniRig) | Pose un squelette dans un modèle 3D | MIT | Inutile pour l'instant, nos personnages en ont un |
| Hunyuan3D | Photo vers modèle 3D | Sa licence exclut l'Union européenne | **Ne pas utiliser** |

Avant d'installer un skill : lire ses scripts, annoncer le nom, la source et la taille à l'auteur, attendre son accord.

**« Make visuals look better. »** Le conseil vient bien de la [documentation de Claude](https://platform.claude.com/docs/en/build-with-claude/prompt-engineering/prompting-claude-opus-5-6) : ces quatre mots améliorent la plupart des visuels, pour 15 à 40 % de texte produit en plus. À garder pour les images que le public verra.
