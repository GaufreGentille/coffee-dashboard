# Kohidex · Référentiel du projet

Nom approuvé le 17 décembre 2026 : **Kohidex** (kōhī, café en japonais, et index ; clin d’œil au Pokédex). Ancien nom : Herbarium. Marque mère : Kissa Sōko. Signature éditoriale : Le café à collectionner. Ce document est la référence de reprise du chantier. Les dossiers et URL historiques `herbarium` sont conservés pour ne pas casser les liens, l’atlas ou les prévisualisations. Aucun changement de production sans validation.

## Identité graphique

- Papier #F4EDE3, encre #07172B, orange #DA5D16. Pas de doré, vert botanique ajouté, motif planétaire, ornement victorien ni emoji.
- Titres : Bodoni Moda, italique, 800 ; textes et petits libellés : DM Sans, polices locales du site.
- Dos universel : fond encre, cadre fin, motif caféier crème et orange, titre Kohidex et signature Kissa Sōko. Aucun numéro de saison, espèce, rareté ni indice de tirage. Identique pour toutes les cartes lors de leur révélation. Les fiches scientifiques au verso du catalogue demeurent consultables séparément dans le moteur existant.
- Booster : enveloppe crème bombée, bande supérieure continue, illustration botanique originale de Kissa Sōko dans un cadre rectangulaire fin, débordement en haut à gauche, nom en bas, saison 01 / Variétés, 5 cartes. Visuels de test à valider dans le navigateur.
- La source de l'illustration est `public/kissa-hero-botanical.png` (blob 94f9c06a66f443484ace333e05c5c042d92c364c), utilisée directement sans copie. `public/kissa-bottom-botanical.png` reste disponible pour de futures déclinaisons. Le motif vectoriel du dos est une adaptation originale simplifiée de ce langage graphique ; sa source SVG est dans `public/herbarium/brand/`.

## Saisons

01 Variétés (en cours) ; pistes non verrouillées : méthodes d’extraction, process, figures emblématiques, marques et manufactures, terroirs, science du café. Les saisons ont leur propre emballage ; le dos reste universel.

## État technique

- Branche `feat/atlas-genetique`, PR 13, preview Netlify ; ne pas fusionner main sans demande.
- Catalogue : 150 cartes photographiques actives à ce stade. Dernier lot de 14 photos (160–173 proposés) non intégré ; numérotation et identifications à réconcilier avant activation. Six références difficiles laissées de côté à la demande de Raph. Aucun nouveau lot photographique ajouté par le chantier identité.
- Format 63 × 88. Full Art V34 : masque cerises et opacité atténuée ; Emboss V30 à préserver. Les droits et crédits des photos restent à vérifier avant publication.
- Animation validée : retournement continu 180°, passage de profil, déchirure SVG continue (atelier 04, commit 5114aa9bf8d4fe994ec811ec1f4703696d6ff9bf). Pas de lamelles. Ne pas modifier le moteur du retournement ou de déchirure pour un changement visuel. Les assets du dos ne sont que l'habillage.
- Simulation actuelle : 5 cartes distinctes par booster, doublons entre boosters, taux validés 74/10/7/5/3/1 par niveau croissant. Aucune rareté garantie. Les données de session sont fictives.
- Suite envisagée : utiliser les comptes Supabase existants, booster de bienvenue après confirmation email et pour les anciens membres, inventaire persistant, moteur de loot serveur transactionnel et idempotent, règles anti-abus, récompenses communautaires/quiz/live, codes événementiels et administration. Aucun déploiement Supabase réalisé à ce stade. Aucun achat ni valeur monétaire.

## Reprise et fichiers

- `public/herbarium/booster.html` : structure, illustration de l'enveloppe, dos de la pile.
- `public/herbarium/booster.css` : DA et habillage du dos, positionnement.
- `public/herbarium/booster.js` : moteur d'ouverture et révélation, `cover()` pour le dos de la carte.
- `public/herbarium/booster-loot.js` : simulation seulement.
- `public/herbarium/brand/kohidex-back.svg` : motif vectoriel universel sans texte, typographie HTML avec polices locales.
- `public/atlas-genetique/data.json` : catalogue ; `atlas-cards.js` et `atlas.css` : moteur des cartes.
- `docs/kohidex/PROMPTS.md` : prompts de référence pour de futurs visuels, pas un historique exhaustif des générations.
- `docs/kohidex/assets.json` : manifeste des sources et usages.

## Validation

Tester le booster scellé, déchirure par glissement et bouton, cinq cartes, retournement à 90°, récapitulatif, nouvelle ouverture, mobile et mouvement réduit. Vérifier les couleurs, la lisibilité et l'absence de saison sur le dos. Préserver la prévisualisation privée, les IDs, les URLs existantes et l'intégrité de la collection.

## Chantier collection V1
Album de démonstration persistant localement, distinct des comptes. Accès `/?kohidex=collection`. Le même atelier ouvre les boosters via messages same-origin avec session éphémère, sans transmettre de jeton. Backend candidat dans `supabase/004_kohidex_test.sql` ; désactivé et réservé à une liste de comptes test. Aucun SQL appliqué. Voir `docs/kohidex/COLLECTION.md`.


## Atelier 07 · Révélation rare
Effets purement visuels dans `public/herbarium/booster-celebration.js` : halo et particules pour niveau 3, confettis renforcés et cartouche pour niveau 4. Déclenchés après le flip validé (ou sur la meilleure rareté non révélée lors du récapitulatif). Nettoyage à la navigation ; mouvement réduit sans confettis. Bouton de test de niveau 4 uniquement dans l’atelier autonome fictif, jamais dans l’album ou le tirage serveur. Aucun changement de probabilités ni des finitions.


## Atelier 08 · Confettis papier
Célébration exceptionnelle : deux vagues (explosion ascendante puis pluie), simulation canvas à gravité, traînée, flottement et rotation indépendante. 144 éléments sur grand écran, 101 sur mobile, durée maximale 4,8 s. Palette Kissa Sōko, halo doux, aucun flash stroboscopique. Nettoyage du canvas et du RAF au changement de carte ; mouvement réduit respecté. Aucun changement de tirage ni de flip ; le niveau Très rare conserve sa célébration d'origine.


## Atelier 09 · Confort et raretés
Sachet 218 × 388 px, ratio 1,78 inspiré du booster Pokémon Scarlet & Violet 116 × 65 mm (Currys Business). Pile interne au ratio 63:88 ; déchirure aux coordonnées d'origine. Caption masquée sans reflow, cadre scène et iframe supprimés. Clic récapitulatif : agrandissement du recto, pas de verso scientifique. Raretés : commune < argentique < holo (reverse/prism inclus hors Obscure) < emboss < full art < Obscure. Poids provisoires 55/16/15/9/4/1. Obscure reçoit la grande célébration, emboss/full art l'effet plus léger. Aucune modification du moteur de flip ou des assets de cartes. Base test non déployée.


## Atelier 10 · Taux standard validés
Décision de Raph : Commune 74 %, Argentique 10 %, Holo 7 %, Emboss 5 %, Full Art 3 %, Obscure 1 %. Les cinq emplacements utilisent la même table de loot, sans garantie. Une carte ne peut apparaître qu'une fois dans un paquet ; elle reste éligible dans les paquets suivants, quelle que soit sa rareté. Si une catégorie est épuisée dans un paquet, les poids des catégories restantes sont renormalisés. Bouton de test Obscure maintenu exclusivement dans la simulation autonome. Historique et inventaires existants inchangés. SQL de test mis à jour, non appliqué à Supabase.


## Atelier 11 · Album personnel
Moteur de cartes original partagé (`atlas-cards.js`), rendu isolé dans un composant web Shadow DOM pour ne pas modifier la CSS du site React. 12 cartes/page, emplacements manquants sans charger les photos, clic sur carte possédée = agrandissement puis verso et lien scientifique disponibles. Quantités et doubles visibles, recherche insensible aux accents, filtres possession/rareté, tri numéro/nom/rareté/quantité, progression par rareté et sélection saison 01. Les inventaires locaux et l'historique restent inchangés. Aucun changement de loot, de visuel des cartes, de moteur d'ouverture ou de base Supabase. Lien `/?kohidex=collection`.


## Atelier 12 · Missions et succès
Prototype local : quiz café hebdomadaire (3/3), mission atlas hebdomadaire (1/1), rotation de quatre semaines sur lundi Europe/Paris, code de test `KOHIDEX-DEMO` à usage unique et cinq succès avec un booster chacun. Validation locale à partir des réponses et des cartes réellement possédées ; clés de récompense uniques dans le registre des boosters, aucun changement des tirages ou de l'album. Mode membre verrouillé pour ces récompenses ; le client ne constitue pas une preuve serveur. Première contribution modérée, vrais codes Twitch et événements et administration à brancher après validation Supabase. Aucun SQL appliqué.


## Atelier 13 · Administration locale et banques de questions
99 questions générales et 36 découvertes liées aux notices de l’atlas. Calendriers indépendants ; rotation sans répétition avant épuisement de chaque banque. Suppression des slogans inutiles. Edition des missions par semaine, recherche des banques, export JSON, codes locaux à expiration et désactivation, une réclamation par code. Le contenu d'une mission déjà réclamée est verrouillé localement. Pas de rôle admin réel ni de mutation Supabase. Relecture éditoriale nécessaire avant publication.


## Atelier 14 · Base de test Supabase
Projet Kohidex-dev créé le 18 décembre 2026, schéma de collection installé et contrôlé (150 cartes, taux validés, tests SQL transactionnels et contrôle des accès). Base laissée désactivée, sans compte ni tirage résiduel. Détails et prochaines étapes dans COLLECTION.md. Aucun changement de production. Les interfaces de récompenses et administration restent locales ; la connexion Auth/preview reste à réaliser.


## Atelier 15 · Session de test indépendante
Connexion et inscription Kohidex-dev dans la preview, clé publique et stockage de session distincts, mode membre accessible sans configuration des variables de production. Aucun changement de la communauté. La base reste désactivée jusqu'à autorisation du premier compte confirmé. Voir COLLECTION.md pour le retour de confirmation et les vérifications.


## Atelier 16 · Récompenses serveur
Missions, succès, codes événementiels et administration des codes sur Kohidex-dev. Voir COLLECTION.md pour les limites de test et la séparation production.
