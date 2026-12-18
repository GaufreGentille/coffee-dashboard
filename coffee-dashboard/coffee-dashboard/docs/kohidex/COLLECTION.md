# Kohidex · Collection V1 / recette

Prévisualisation : `/?kohidex=collection`. Mode démonstration local : un booster de bienvenue par stockage navigateur, cinq cartes distinctes, historique, quantités, filtres, replay du même tirage, ajout de booster fictif pour tester les doublons. Ne pas confondre ce mode avec un inventaire de compte. Le stockage local est modifiable et ne doit jamais alimenter Supabase.

## Mode membre (non déployé)
1. Créer ou sélectionner un projet Supabase de test isolé, jamais celui de production. Appliquer le schéma communauté nécessaire si besoin, puis examiner `supabase/004_kohidex_test.sql` (convention SQL numérotée du dépôt, pas une migration CLI).
2. Exécuter les tests SQL sur la base de test, vérifier les advisors. Aucun rôle client ne doit lire/écrire les tables privées ni appeler grant_pack. Le schéma kohidex_private ne doit pas être exposé au Data API.
3. Ajouter uniquement les UUID des comptes de test confirmés dans kohidex_private.test_members, puis activer settings.enabled. Configurer les variables VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY de la preview avec le projet de test et VITE_KOHIDEX_TEST_ENABLED=true. Ne jamais exposer service_role.
4. Tester avec deux comptes confirmés différents : premier accès donne exactement un booster ; rafraîchir n'en crée pas d'autre ; deux ouvertures concurrentes du même UUID donnent le même historique et cinq cartes au total ; le compte B ne peut ouvrir le booster A ; un compte non autorisé/non confirmé est refusé. Fermer pendant l'ouverture puis revoir le tirage dans l'historique. Tester connexion/déconnexion, mobile et mouvement réduit.
5. Les 150 cartes utilisées sont réservées à la preview (droits non validés). Les niveaux de loot sont provisoires, reprennent le hash de la simulation, et ne sont pas la rareté agricole. Les futurs boosters doivent avoir un catalogue éligible et une rareté validée. Les actions communautaires (première contribution après contrôle, quiz, codes) restent à intégrer via la primitive interne grant_pack et des règles validées côté serveur. Aucun achat.

## Sécurité
Tables dans un schéma privé, RLS sans accès client, wrappers publics invoker, implémentations definer privées à search_path vide et contrôle auth.uid + confirmation + liste test. Pas de service_role côté navigateur, pas de paramètres de tiers/quantités/user_id côté client. Ouverture transactionnelle avec verrou sur le booster, historique immuable, contrainte unique par récompense et carte par paquet, reprise idempotente. Aucun trigger sur auth.users : attribution paresseuse du bienvenue au premier accès, y compris membres existants confirmés.


## Révision des niveaux (atelier 09)
Les niveaux sont désormais déterminés par la finition réelle : commune, argentique, holo (dont reverse et prism hors Obscure), emboss, full art, Obscure (prioritaire sur tout autre champ). Poids provisoires 55/16/15/9/4/1 ; cinquième carte holo ou supérieure, poids renormalisés. Les anciens tirages locaux conservent leurs identifiants et quantités ; leurs libellés de rareté sont recalculés à la relecture. Le SQL 004 n’a pas été appliqué : si une base externe l’a déjà exécuté, prévoir une migration explicite des contraintes et des tiers avant tout usage.


## Taux standard validés (atelier 10)
Remplace les taux provisoires de l'atelier 09 : 74/10/7/5/3/1, aucune garantie sur le cinquième emplacement. Cinq cartes distinctes par paquet, doublons autorisés entre paquets. Renormalisation seulement si une catégorie est épuisée. Aucun tirage historique modifié. Le script SQL 004 est toujours non déployé.


## Recette album (atelier 11)
Ouvrir un booster depuis l'album, vérifier les cinq exemplaires et la progression. Ajouter un booster fictif et vérifier les doubles, filtres et tris. Carte manquante = emplacement non interactif ; carte possédée = vrai rendu, agrandissement et verso consultables. Vérifier la loupe, Échap, retour au focus, lien atlas, pagination (12 par page), recherche accents, mobile. Le renderer partagé est chargé en tant que module public et encapsulé dans un Shadow DOM ; aucune CSS globale d'atlas n'est appliquée à React.


## Recette missions (atelier 12)
En démo, réussir le quiz et la mission atlas, vérifier +1 booster chacun et refus du double crédit après actualisation ; tester une réponse fausse puis correction. Code KOHIDEX-DEMO valide une fois, les autres codes refusés. Réclamer un succès débloqué, recharger, vérifier l'idempotence. Ne pas confondre succès acquis et récompense récupérée. Le serveur devra stocker questions/corrections privées, calendrier côté serveur, tentatives plafonnées, codes hachés/expiration/quotas atomiques, validation de contribution par modération et calcul des succès à partir de l'inventaire. Aucun transfert depuis localStorage. Les RPC réelles restent à développer et tester dans le projet isolé.


## Atelier 13
Planification locale des missions et codes à échéance. Avant production : droits administrateur serveur, réponses privées, versionnement des missions, journal d'administration, quotas atomiques par événement, validation des tentatives. Aucun SQL appliqué.


## État vérifié au 18 décembre 2026 · Kohidex-dev
Projet de test isolé `lujbassbrycphfhqxmti`, région eu-west-3, coût annoncé nul à la création. Projet de production inchangé. Le script 004 a été appliqué dans la migration distante `kohidex_test_collection`, suivi de `kohidex_collection_card_indexes` (script 005). Les mentions antérieures de SQL non appliqué décrivent les ateliers précédents. Vérifications SQL avec deux identités synthétiques et un rollback : bienvenue unique, cinq cartes distinctes, rejeu identique, quantité totale cinq, accès au booster d'un autre compte refusé, inventaires isolés. Contrôle après rollback : 150 cartes actives, zéro compte et zéro booster, settings.enabled=false, six tables RLS, lecture directe de l'inventaire et exécution de grant_pack interdites au rôle authenticated, ouverture interdite à anon. Les six avis INFO RLS sans policy correspondent au refus volontaire des accès directs. Deux index de FK ajoutés. Le test de concurrence et la recette via Auth/HTTP/navigateur restent à faire. Pour la suite : client de test et session d'auth distincts de la communauté de production, configuration de preview seulement, compte confirmé explicitement autorisé ; aucun transfert de localStorage. Les RPC missions/succès/codes et les permissions admin réelles ne sont pas encore installées.


## Atelier 15 · Connexion de preview
Client `kohidexTestClient.js` dédié à Kohidex-dev avec clé publique publishable et storageKey `ks-kohidex-dev-auth-v1`. Instanciation exclusivement sur deploy-preview-13 et localhost ; aucune modification de communityClient, CommunityAuth, variables de production ou données locales. L'inscription de test utilise PKCE et une page de retour séparée sans lecture de jetons. L'utilisateur se connecte ensuite avec son mot de passe de test. Dans Supabase Auth > URL Configuration, autoriser `https://deploy-preview-13--kissasoko.netlify.app/herbarium/auth-confirm.html` comme URL de redirection ; cette configuration n'est pas accessible via le connecteur. La confirmation par email reste obligatoire ; SMTP par défaut réservé aux adresses de l'équipe Supabase. L'autorisation du premier testeur exige son UUID confirmé dans test_members avant settings.enabled=true. Aucun accès aux comptes de production. Mode membre remonte le composant sur changement de mode ou d'identité afin de ne pas afficher la collection précédente. Test navigateur et activation restent à réaliser.


## Atelier 16 · Récompenses serveur (Kohidex-dev)
Script 006 : 99 questions générales, 36 découvertes, calendrier Paris côté serveur, 10 tentatives par mission/semaine (provisoire), cinq succès calculés sur l'inventaire, codes hachés SHA-256, quota global 1–10000, 15 essais code/heure, une réclamation par membre, verrouillage transactionnel commun avec les ouvertures. Administration limitée aux codes, rôle privé explicite ; code affiché une seule fois à sa création. Les réponses ne sont pas retournées par les RPC membre. Attention : les mêmes banques restent visibles dans le bundle de démonstration ; avant production, supprimer ce mode public et utiliser une banque privée distincte. Contributions modérées, édition serveur des missions et accès production restent à faire.


## Atelier 17 · Calendrier et échanges (test)
Migration 008 : calendrier serveur modifiable pour les semaines futures seulement, consultation de la banque par administrateur, remplacement/restauration de missions, contrôle des réponses et doublons textuels. Les semaines publiées restent verrouillées. Échanges 1:1 de doubles, pas de devise, dernier exemplaire protégé des deux côtés, offre valable 7 jours et maximum 10 offres actives par membre. Aucun exemplaire réservé : disponibilité revérifiée au moment de l'acceptation ; transaction atomique et verrous membres dans un ordre déterministe, rejeu idempotent, historique côté participants. Aucun email ni identifiant de membre dans la liste. Limite d'affichage 200 offres, V1 sans recherche de personnes ni multi-cartes. La contribution communautaire attend l'accès au vrai projet et une validation modérateur identifiable ; aucun crédit sur simple publication. Questions de démo encore présentes dans le bundle de test. Production inchangée.


## Atelier 18 · Navigation par onglets
Six onglets : boosters (historique inclus), album, missions (codes inclus), succès, échanges, administration. En démo, échanges absents et administration locale explicitement signalée. En mode membre, administration visible uniquement après confirmation du rôle par le serveur ; les RPC administratives gardent leurs propres contrôles. Une seule vue montée à la fois, filtres et pagination album conservés au niveau parent, compteur des boosters, onglets accessibles clavier, navigation hash et retour navigateur. Navigation verrouillée pendant l’ouverture pour préserver l’iframe et le tirage. Aucune modification du moteur de récompenses, des tirages ou de Supabase.


## Atelier 19 · Comptoir visuel
Réutilisation du moteur de rendu des cartes de l’album (finitions et agrandissement), prévisualisation des deux cartes avant publication, quantité possédée affichée séparément, recherche locale par nom/numéro/espèce dans les offres retournées, six offres par page, filtres existants et états vides. Aucun classement, profil public, messagerie ou autre réseau social. Le Discord de GaufreGentille reste le lieu de discussion ; lien d’invitation exact à renseigner, aucune URL inventée. Aucune modification du moteur serveur des échanges. Production inchangée.


## Atelier 20 · Préparation du lancement
Rayon physique commun de 3 mm sur format 63 × 88 mm : CSS proportionnel 4,7619 % / 3,4091 %, dos SVG rx=30 sur 630 × 880, cache versionné pour album, catalogue, booster. Lien Discord confirmé : https://discord.com/invite/nWgpYF5FSH. Règles de lancement retenues : 1 booster de bienvenue, 1 par quiz et 1 par découverte chaque semaine, 1 par succès, 1 par événement et membre. Cinq cartes distinctes par booster, taux inchangés. Pas de connexion quotidienne obligatoire, pas de classement, pas de récompense automatique par commentaire. Les 150 cartes existantes constituent le pool intégral de saison 01 ; ne pas confondre avec les 216 fiches de l'atlas. Texte d'introduction à valider avant intégration. Bloquants production : accès au projet Supabase historique, fusion PR #13 actuellement conflictuelle, droits photo marqués pending sur 150/150 visuels (dont Catisic et BRS 2299 à revoir), banque de réponses de démonstration publique, authentification commune et QA multi-membres. Ne pas activer les visuels ni la collection en production avant résolution. Aucun déploiement main effectué.


Introduction éditoriale validée le 18 décembre 2026 et intégrée au catalogue preview. Texte général valable pour les futures saisons. Les mentions d'accès par compte Kissa Sōko décrivent la cible de lancement ; l'environnement de test reste séparé jusqu'à la migration de production. Les droits photographiques restent à documenter : gratuité et vocation éducative ne suffisent pas à établir une autorisation de reproduction publique. Aucun statut de droit modifié.


## Réconciliation avec main
Fusion de main 57b5251411496aa9464f18d4ae6e1eb052a3c9d3 dans la branche de preview. App.jsx reprend la version main avec intégration Twitch, plus les quatre ajouts Kohidex (import, navigation, route, rendu). Les huit fichiers spécifiques Twitch/Netlify/confidentialité sont repris à l'identique depuis main. Atlas : graphe identique, version de travail enrichie conservée (216 identifiants identiques, 188 sources contre 162, aucune source main absente ou changée, observations de main conservées ; notices enrichies et 150 cartes conservées), CSS des dossiers scientifiques repris depuis main et finitions récentes conservées. Pas de modification des visuels ni de main. Lancement conditionné à la migration et aux tests de production.


## Version de lancement · 18 décembre 2026
Finition vintage réservée à Vitória Incaper 8142. Fronton, Nyasaland, Sende et 74140 passent en papier mat ; leur champ `drawTier: 1` conserve le niveau Argentique déjà enregistré par le serveur, sans modification de Supabase ni des taux. Illustrations chargées à l'approche de l'écran dans le catalogue et l'album, chargement immédiat conservé pour l'ouverture des boosters. Crédit PXL Roasters enregistré avec autorisation confirmée par Raph, sauf pour Maracaturra (042), Catisic (082) et Roubi 2 (118) : leurs photos à marque tierce ont été remplacées par des photos fournies par Raph, qui les indique libres de licence.

### Réponses des futurs quiz
Les RPC membre ne renvoient jamais les réponses et la correction est faite par le serveur. En revanche les banques 006 et `kohidexQuestions.mjs` sont lisibles dans ce dépôt public. Pour les prochaines semaines, saisir les questions depuis l'onglet Administration : elles sont stockées uniquement dans `kohidex_private.mission_overrides`, jamais dans Git. Ne plus ajouter de question ni de réponse dans le dépôt. Un renouvellement complet de la banque par défaut demandera un script privé, validé par Raph et exécuté hors du dépôt.
