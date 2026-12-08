# Drills personnalisés préflop

L’entrée **Drills** ouvre le nouveau système de scénarios. Les anciens modules théoriques ne sont pas réactivés.

## Parcours

1. Choisir une range dans la bibliothèque, tous dossiers confondus.
2. Créer un scénario : nom, action source détectée, table HU ou 3–6 joueurs, position Hero et tapis de départ. Dans la séquence, chaque étape de Hero possède ses boutons personnalisables, une réponse juste et une explication facultative. Les actions adverses sont automatiques.
3. Enregistrer, modifier, dupliquer ou supprimer le scénario.
4. Choisir une range et cocher les scénarios à travailler, définir le nombre total de **mains** et 1–6 tables simultanées.
5. Recevoir la main avant la première décision de Hero, répondre, puis jouer la suite du coup. Feedback juste/faux pendant une seconde ; les adversaires jouent automatiquement, puis Hero répond à nouveau. Après la dernière décision, la main suivante arrive automatiquement. Un bilan reprend les erreurs par étape.

## Règles

- Un scénario s’applique uniquement aux classes de mains associées au nom exact de son action source. Une fréquence strictement positive suffit ; les mains mixtes peuvent donc apparaître dans plusieurs scénarios. Tirage uniforme par classe, sans pondération par combos ou fréquence.
- Fold utilise la même interprétation que les flashcards : les folds implicites sont inclus.
- Blindes 0,5 / 1 bb, sans ante, préflop uniquement. Tous les joueurs ont le même tapis initial (2–1 000 bb). Montants de raise exprimés en total engagé sur la street.
- Le simulateur contrôle l’ordre de parole, les folds, les calls et les relances minimales. Les situations à tapis et les side pots ne sont pas pris en charge dans cette version.
- Pot, contributions et tapis restants sont calculés depuis les blindes et les étapes déjà jouées. Hero reste en bas, même si sa position change. La table conserve une géométrie de pilule horizontale au ratio 2,2:1, indépendamment de la hauteur de l’écran.
- Les badges joueurs affichent position et tapis ; les actions sont regroupées dans le récapitulatif au-dessus de la table. Pour 4 tables, disposition 2 × 2 ; pour 5–6 tables, disposition 3 × 2. Sur un écran peu haut, ces tables utilisent un affichage miniature ; sur mobile elles restent empilées.
- Chaque étape Hero possède 2–6 boutons : libellé, action et montant total pour une relance. Le bouton juste est coché dans cette étape ; aucune réponse globale n’est demandée dans le contexte du scénario. Les libellés et actions ne peuvent pas être dupliqués, sauf sizings distincts d’une relance.
- La bonne réponse vient de la configuration du scénario, pas d’un solver. Après une erreur intermédiaire, la séquence continue avec l’action de référence, annoncée dans le feedback.
- Le nombre de mains désigne le total sur toutes les tables. Les statistiques comptent chaque décision de Hero séparément.
- Pause et fermeture de l’onglet arrêtent les temporisations ; le bouton de fin de session ouvre un bilan sans perdre les décisions validées.
- Une range ou une action supprimée rend son scénario indisponible ; il reste possible de le réassocier ou de le supprimer.

## Sauvegarde

`AppConfig.scenarioDrill` contient les scénarios, les compteurs cumulés et les 200 dernières décisions. Sauvegarde locale via le store existant et synchronisation du compte via `/api/sync` (config JSON existante, aucune migration SQL). La remise à zéro des préférences conserve ces données. La session, la préparation et le brouillon sont désormais conservés dans `config.drillWorkspace` ; chaque réponse et son checkpoint sont enregistrés ensemble. Voir [la mémoire du workspace](workspace-memory.md).

Les scénarios v2 utilisent `steps`, avec `options` et `correctId` sur chaque étape Hero. Les anciens scénarios `moves` + `correct` sont convertis à la lecture : les actions Hero déjà scriptées deviennent des questions, les actions adverses restent automatiques, et la décision finale est ajoutée à la séquence. La conversion est enregistrée lors de l’édition ; les ranges et anciennes statistiques sont conservées.

## Vérification

- `npm run test:scenarios` : filtrage exact, fréquences nulles et mixtes, toutes positions HU/3–6 joueurs, ordre de parole, pot et tapis, actions légales, cartes, déduplication, migration idempotente, réponses personnalisées par étape, séquence à trois décisions Hero et statistiques persistantes.
- Vérification navigateur sur une route temporaire isolée, sans synchronisation ni données utilisateur : première décision avant le limp, erreur initiale puis suite corrigée, réponse finale et main suivante automatiques, pause, trois tables simultanées, bilan, sauvegarde et modification du bon bouton dans la séquence.
- Nouvelle navigation et pages Accueil/Builder/Flashcards/Révisions vérifiées sur desktop et mobile, avec bibliothèque, paramètres et navigation mobile accessibles.
- Éditeur desktop vérifié sans scroll de page à 1024×768, 1280×640 et 1440×900 (la liste des étapes défile si nécessaire). Entraînement trois tables vérifié sans scroll à 1024×768, 1280×640, 1366×768, 1440×900 et 1920×1080 ; mobile 390×844 sans débordement horizontal. Ratio des tables mesuré à 2,2:1 sur tous ces formats.

## Timer et sons

Le timer est optionnel (0 = sans limite, jusqu’à 3600 secondes) et recommence à chaque décision de Hero. La pause suspend le chrono. Le checkpoint conserve le temps restant et les alertes déjà jouées ; une session restaurée attend une reprise explicite.

À 10 secondes : fond orange pendant une seconde et son 1 deux fois. À 5 secondes : fond rouge pendant une seconde et son 2 une fois. Le son 0 accompagne limp, call et raise de Hero ou des adversaires. Les sons simultanés des tables sont regroupés, et un bouton permet de les couper. Les fichiers originaux sont servis depuis public/audio.

À zéro, la décision est enregistrée comme manquée (sans inventer de fold), puis le drill poursuit la ligne de référence. Une réponse au même instant ne peut pas compter deux fois. Les anciens checkpoints restent compatibles, sans timer.

Validation : npm run test:timer, test:scenarios et test:workspace.

## All-in et sessions multi-ranges

L’action All-in est disponible dans les réponses de Hero et les actions automatiques adverses. Le montant correspond au tapis initial, blindes incluses ; la table affiche les jetons engagés, le pot et le statut All-in. Face à un tapis adverse de même taille, les choix sont Fold ou Call. Les tapis restent identiques pour tous les joueurs du scénario.

Dans la bibliothèque, Ranges du drill permet de cocher plusieurs ranges, puis de choisir leurs scénarios. Le tirage adaptatif couvre les mains des actions sources sélectionnées et équilibre les scénarios à priorité égale. La sélection est conservée dans la configuration synchronisée.

## Variantes adverses OR

Sur une action adverse Raise, le bouton or placé après le montant ajoute une nouvelle ligne dans le même bloc. Chaque ligne peut contenir une autre action ou un autre sizing, jusqu’à six variantes. La liste de questions Hero garde les mêmes étapes. Le sélecteur Réponse face à permet de configurer les boutons et la bonne réponse pour chaque contexte adverse. Les boutons hérités impossibles dans une variante sont retirés (par exemple Raise face à un tapis identique). Les modifications des boutons dans un contexte ne changent pas les autres.

La main est tirée dans la même action source avant le tirage de la variante. Les variantes non maîtrisées et les moins vues sont prioritaires ; la variante tirée est figée dans le checkpoint de la main ; une mauvaise réponse ne change pas de branche. L’éditeur vérifie toutes les combinaisons (maximum 128), dont l’ordre de parole, les sizings, les boutons et les réponses. La suite commune reste légale dans chaque branche encore active. Une branche s’arrête dès que le tour de mise est terminé ; les étapes suivantes restent disponibles pour les autres branches.

Les réponses de toutes les variantes sont visibles simultanément dans Bonne réponse pour chaque variante. Chaque ligne a son propre choix (ex. Call vs 2,5x / Fold vs 3x). Le menu Modifier les boutons pour sert uniquement à choisir les boutons à éditer. Le résumé de l’étape indique toutes les associations variante / réponse.

## Assistance et options en cours de session

Le bouton Info à droite de chaque table affiche la range complète du dossier source, sa légende et la main actuelle encadrée en jaune. Il suspend cette table et son chrono jusqu’à fermeture ; les autres tables continuent.

La roue dentée de la barre de gauche propose Pause après une erreur (Off par défaut) et Time bank Off / 7 s / 15 s / 25 s. Le time bank est le chrono par décision de Hero ; changer sa durée réinitialise les chronos courants et annule les anciennes alertes. Une erreur ou un timeout avec la pause activée maintient la correction sur cette seule table jusqu’à Continuer cette table. Désactiver l’option libère les tables en attente.

Les réglages sont sauvegardés dans la préparation et le checkpoint. Les arrêts par table et l’ouverture de la range font partie du checkpoint ; la reprise après refresh reste globalement en pause comme auparavant.

## Tirage adaptatif des mains

Le scheduler partage la couverture entre les scénarios utilisant une même range et une même action source. Il propose les mains les moins vues, évite les mains déjà actives et les six dernières mains quand le pool le permet, puis donne la priorité aux erreurs à couverture égale. Les mains restent strictement filtrées par action source ; aucun fold voisin extérieur n’est ajouté au drill.

La maîtrise exige deux bonnes réponses consécutives pour chaque décision de Hero et chaque contexte adverse. Une ouverture commune aux branches partage sa progression ; Call vs 2,5x et Fold vs 3x ont des progressions distinctes. Une erreur ou un timeout remet la série de cette décision à zéro. Une main maîtrisée est mise de côté, puis un cycle d’entretien reprend lorsque le pool est maîtrisé. Un pool plus petit que le nombre de tables peut imposer des doublons.

La progression adaptative est propre à la session et sauvegardée en JSON dans son checkpoint. Un refresh ne relance pas le tirage à zéro. Une nouvelle session recommence un nouveau cycle. Validation : npm run test:scheduler et session navigateur de 20 mains / 40 décisions sur six tables, incluant refresh et reprise.

## Fin automatique des branches

Une branche peut se terminer sur une action adverse (Call, Check ou Fold) dès que le moteur ne donne plus la parole à aucun joueur. Après Hero Raise, Vilain Raise or Call peut donc produire deux suites : Raise conserve la question de Hero, Call termine directement la branche. L’éditeur indique Fin du scénario au lieu d’exiger un bouton de réponse impossible. Une relance ne termine pas le tour de mise, et un call multiway ne le termine pas si un autre joueur doit encore agir. Chaque branche doit contenir au moins une décision de Hero.

Validation : test:scenarios (les deux ordres Raise/Call, Check, joueur multiway restant et statistiques), test:scheduler et session navigateur complète de six tables avec les deux variantes.

## Brouillons automatiques et confort d’édition

Après le chargement initial des données synchronisées, les ranges existantes puis les nouveaux imports reçoivent un brouillon par action contenant des mains (Fold implicite compris). Le nom reprend l’action ; le titre de range et le chemin des dossiers servent à préremplir position, format et tapis. Ces champs restent modifiables si les noms ne suffisent pas. La séquence des brouillons générés est vide : aucun choix stratégique n’est inventé, et ils ne sont pas sélectionnables pour jouer avant configuration.

La génération conserve les scénarios, séquences, noms, statistiques et brouillons d’édition existants. Une source déjà couverte par un scénario ne crée pas de doublon. Le registre generatedSources empêche qu’une suppression manuelle soit annulée au prochain import. Les identifiants sont déterministes et compatibles avec les routes de l’éditeur.

Chaque bloc de la séquence se replie au second clic, indépendamment des autres blocs. La suppression est accessible dans son en-tête. L’état ouvert/fermé est conservé avec le brouillon. Les nouveaux raises ouvrent à 2 bb ; une re-relance conserve un montant légal au minimum requis. Les sizings des scénarios déjà enregistrés ne sont pas modifiés.

Validation : test:templates, test:scenarios, test:scheduler, test:workspace et navigateur (import réel via le store, blocs indépendants, en-tête, brouillon vide et raises Hero/Vilain).
