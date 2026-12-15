# Atlas génétique · prototype 01

Page autonome /atlas-genetique/ (noindex). Branche séparée du live, aucun lien de navigation sur le site public. Les entrées `index` ne sont pas des fiches validées ; elles sont explicitement signalées. Les liens sont typés et sourcés individuellement dans data.json. Sources prioritaires : Tasse imparfaite et RD2 Vision pour le cadre, WCR pour les généalogies de sélection, PXL Roasters (Marco De Sousa Rosa) pour l'inventaire et le contexte historique, avec crédit. L'atlas PXL annoncé à 272 entrées n'a pas pu être lu intégralement ; pas de copie intégrale revendiquée. Les divergences sont documentées plutôt que corrigées silencieusement. La page est un prototype, non un catalogue exhaustif.

## Vérification
- Vérifier le build, le chargement de data.json et l'accessibilité de la page /atlas-genetique/.
- Tester recherche, filtres, parentés, changement d'espèce, mobile, liens sources.
- Revoir chaque attribution, les parentés et les sources avant publication. Compléter l'inventaire PXL avec export fourni par l'auteur si possible.
- Ne pas fusionner sans validation éditoriale et graphique.

## Dossiers d’enquête

Les fiches `controversy` portent un indicateur Sujet à débat, indépendamment de leur statut documentaire. Les observations `evidence` sont datées, attribuées et liées à une source ; `unknown` décrit ce qui ne peut pas être conclu ; `related` désigne des appellations associées sans lien de parenté. Ne jamais convertir une similitude de marqueurs en pourcentage d’ascendance. Une origine génétique ne démontre ni une route de circulation, ni une fraude. Le dossier Chiroso inclut les travaux 2021/2024 et les résultats institutionnels Cenicafé 2025/2026, qui nécessitent un recoupement sur des échantillons identiques. Les rapports PDF Cenicafé ont été consultés en texte, mais leur capture de page a échoué ; contrôler les tableaux sur les PDF originaux avant publication.

## Cartographie et Herbarium (prototype 02)

Deux vues synchronisées : fiche, carte SVG (focus et réseau). Les affiliations sont séparées des liens de filiation ; co-parents affichés dans le focus ; les nœuds non documentés restent explicitement marqués. Les lignes du petit arbre sont ancrées dans des cellules de taille uniforme. Navigation clavier, déplacement et zoom. Pas de dépendance externe ajoutée. Les 8 cartes TCG de démonstration partagent les données de l’atlas (`collectible` ne contient que métadonnées éditoriales et champs à compléter). Format 63:88, recto/verso, six finitions, Obscure pour les identités controversées. Rareté et profil sensoriel volontairement non évalués ; provenance contextualisée quand disponible. Les illustrations SVG sont symboliques, pas des diagnostics morphologiques. Les finitions peuvent être changées dans la galerie de test. Aucune persistance ni compte, aucune modification Supabase. Vérifier rendu, lisibilité, alignement, interactions et mobile avant fusion.

Les filtres génétique et sensoriel sont également actifs dans la galerie. Deux profils sourcés de démonstration (Geisha Panama T2722 et BRS 2314) sont stockés au niveau de la fiche botanique et affichés sur la carte ; aucune valeur n’est inventée pour les autres entrées. Les familles sensorielles sont des regroupements éditoriaux des descripteurs des sources, pas des caractères génétiques absolus.

### Correctif caméra

Le recadrage n'est plus déclenché par le ResizeObserver du SVG. Observation du panneau HTML et comparaison des dimensions réelles du viewport : un vrai redimensionnement préserve le centre et l'échelle. En réseau, sélection d'un nœud sans modification des filtres = cadrage conservé ; nouveau focus, nouveau périmètre réseau ou bouton Ajuster = recadrage. Déplacement possible depuis un nœud avec seuil de 5 px et suppression du clic après glissement. Vérifier molette, glissement sur fond/nœud, sélection en réseau, changement de focus, retour fiche/carte, redimensionnement et Ajuster.

## Prototype 03 : séparation et lecture

Herbarium est accessible via /herbarium/ et une entrée dédiée du menu, l’atlas via /atlas-genetique/. Une seule base data.json. L’atlas affiche un résumé à droite, la fiche intégrale sous la carte mentale (ou au centre en mode fiche), et conserve les données précédentes. Les cartes ont une inclinaison maximale ±6° avec amortissement et un foil surtout dans l’illustration ou le cadre, déplacement réduit et différé. Liens directs vers la fiche via ?cultivar=identifiant#detail. Aucun changement de production ni Supabase.

## Enrichissement documentaire : Canephora et Arabica

Notices de travail WCR, Incaper et Embrapa, liens parentaux BP 42, Encapa 03, groupes WCR explicitement nommés, compositions clonales séparées des croisements. Les informations de rendement sont contextualisées. Les divergences SA 237, Roubi, BRS 3220 et Lempira sont signalées ; les documents de sélection originaux restent à recouper. Enrichissement des Catimors, Laurina, Maracaturra, Batian et Ruiru 11. Les données agronomiques sont sourcées individuellement. Les codes expérimentaux de clones Incaper ne sont pas assimilés à des noms officiels. Les fiches de l’inventaire sans preuve individuelle restent à documenter.

### Arabica : seconde passe

Pedigrees détaillés WCR, Cenicafé et littérature brésilienne. Les liens interspécifiques restent visibles en mode focus, par exemple S.274 → croisement initial de Sln.6. Une accession sans pedigree confirmé conserve son statut à documenter. Les controverses incluent les classifications discordantes, les hypothèses alternatives et les corrections du manuscrit ; aucun changement silencieux du livre. Les entrées et les liens ne sont pas un inventaire mondial exhaustif.

## Prototype 04

Mode sombre local à l’atlas, rangement par niveaux des filiations documentées, liens directs au survol ou à la sélection en vue réseau, bouton tous les liens. Déplacement des nœuds et groupes avec recalcul des arêtes, positions conservées durant la session par disposition. Agrandissement et réinitialisation des blocs. Pas de modification des données ou des cartes.

### Ajustement de la manipulation

Seuls les nœuds participant à au moins un lien explicite avec un autre matériel présent dans le graphe sont déplaçables individuellement (parenté, composition, association ou hypothèse signalée). La simple appartenance à un groupe ne suffit pas. Les cadres et nœuds isolés sont fixes dans la disposition ; les glisser déplace la caméra. Le survol et la sélection restent disponibles sur toutes les entrées. Aucun changement de données ou de cartes.

## Herbarium : lot photographique 01

Les chemins des cinq photos fournies sont préparés (Typica, Bourbon, Gesha Panama Full Art, Chiroso Obscure, BRS 2314). Les photos ne sont pas incluses dans ce commit : transfert binaire depuis le chat non disponible via ce connecteur, et crédits/licences individuels non confirmés. `collectible.art` reste désactivé ; ne passer `enabled` à true qu’après dépôt de l’image, vérification de son identité, source et crédit, et `rights: cleared`. Bourbon orange conservé séparément, sans attribution taxonomique automatique. La galerie conserve le dessin symbolique tant que la photo ne charge pas. Aucune modification du corpus scientifique.

### Finitions v7

Foil global sur le recto des cartes standard Holo, Reverse, Gold et Obscure Prism ; matte et emboss inchangés. Full Art Gesha : couche indépendante masquée par sélection de pixels rouges et tracé manuel des branches sur la photo de référence (prototype spécifique, à contrôler visuellement ; aucun foil global de secours). L’atelier photo local accepte les noms des fichiers du lot 01 d’origine ou optimisés, sans téléversement ; URLs objet éphémères, aucune persistance. Les données de publication restent verrouillées jusqu’à attribution et droits vérifiés. Les autres Full Art demanderont chacun un masque propre.

### Lot 01 : lancement direct de la préversion

Un lanceur HTML autonome fourni à Raph ouvre la vraie page Netlify avec les cinq WebP optimisés dans le fragment d’URL. Le module les récupère uniquement sur deploy-preview-13--kissasoko.netlify.app, efface le fragment, vérifie les identifiants et le format et les conserve dans localStorage si possible. Aucun transfert au serveur, aucune publication des photos, aucun changement des données de l’atlas. Le bouton Retirer les photos efface aussi le lot local. Les crédits et droits restent à établir avant publication générale.

### Lanceur V9

Remplace la navigation à très long fragment par une ouverture de fenêtre et un transfert postMessage du lot après handshake avec jeton aléatoire. Le récepteur n’est actif que sur la préversion #13, exige l’opener et le jeton, valide les cinq identifiants et renvoie un accusé de réception. Le lanceur envoie les images uniquement à l’origine Netlify exacte. Aucun fichier publié ; le lot reste en stockage navigateur. L’ancien fragment reste compatible.

### V10 : photos intégrées au dépôt de test

Les cinq WebP du lot de travail sont désormais des blobs Git réels dans public/herbarium/art/. Affichage automatique uniquement sur la préversion #13, sans lanceur ni import. Premier lot affiché par défaut ; décocher pour voir les autres gabarits. Les champs rights et enabled restent en attente pour la publication générale. Ne pas fusionner les fichiers Herbarium ni les photos dans main avant validation des crédits/licences.

### V11 : correctif de chargement photographique

Le navigateur ne déclenchait pas nécessairement le chargement lazy d’une image détachée du DOM : le code attendait load avant de l’insérer. Insérer l’image immédiatement, utiliser eager pour les cinq cartes du lot, signaler les erreurs explicitement et conserver le Full Art après chargement. Les anciennes fonctions de lanceur ne s’activent plus sans panneau de statut. Aucun changement de données, production ou Supabase.

### V12 : rareté et dégustation, carte agrandie

Indice éditorial de rareté à cinq niveaux, sources et justification par carte, distinct des finitions et de la controverse. Les quatorze cartes ont une estimation révisable, sans recensement mondial. Descripteurs de lots déclarés et observations de sélection distincts. Aucune note aromatique inventée pour les clones non documentés. La loupe déplace la carte entière dans un dialogue natif, conserve le recto/verso et les effets, puis la remet dans la grille. Corpus synchronisé avec main ; photos conservées en preview uniquement.

### V13 : lot 02 et foil diffus

Cinq photos associées selon leurs noms d’origine, sans interversion stylistique. Pink Bourbon, Mibirizi, Pacas, Laurina Full Art, BP 936. Droits/identification à confirmer, préversion uniquement. Retrait des gradients répétitifs de la couche holo active, remplacement par nappes radiales et linéaires douces ; masque spécifique Laurina (fruits rouges et tracé branches), à vérifier à l’écran. Aucun transfert manuel. Les crédits provisoires restent au verso.

### V15 : lot 03

Cinq photos originales intégrées en WebP. Finition Vintage argentique exclusive à Vitória, non proposée dans le sélecteur global et conservée lors des essais de finitions. Pacamara Full Art : masque des cerises et tracé du rameau sur photographie originale, à contrôler visuellement. Les quatre autres finitions suivent la V14. Pacamara : estimation de rareté et exemples de lots sourcés. Aucun changement de main. Droits/crédits et attribution précise de la photo Vitória sans nom explicite restent à confirmer.


### V18 : lot 06

Quatre nouvelles cartes photographiques (026 Villa Sarchi, 027 Ruiru 11, 028 Starmaya, 029 Catimor), intégrées aux fiches existantes. Pacamara figure déjà au numéro 015 : aucune seconde carte et aucun remplacement de sa photo. Catimor représente la famille de croisements, sans identification d'une lignée particulière. Données de tasse et estimations de disponibilité ajoutées uniquement lorsque les références WCR déjà indexées les étayent ; absence de profil ou de rareté conservée lorsque non documentée. Photographies fournies par Raph, converties en WebP sans génération ; droits, crédit et identification à confirmer. Même composant HTML/CSS/JS, même format et mêmes effets. Préversion #13 uniquement ; aucune fusion.


### V19 : lots 07 et 08

Dix fiches de l’atlas complétées avec les métadonnées de collection 030–039. Neuf photos originales optimisées en WebP ; 032 Batian reste symbolique : le fichier fourni présente la même photographie que Catimor (029), à une autre taille et avec un léger recadrage. Attribution des deux à vérifier avant publication ; aucune ancienne carte modifiée. Icatu (038) utilise la photo à fruits rouges, sans présumer une lignée précise ; l'image Icatu jaune reste hors dépôt faute de fiche distincte et d'identification précise. Photo BM139 à confirmer par rapport à BM71. Masques Full Art propres aux deux nouvelles photos ; gabarit et CSS existants conservés. Potentiel qualitatif documenté par WCR lorsque disponible, pas de notes aromatiques inventées ; rareté laissée non évaluée en l'absence d'éléments de diffusion suffisants. Crédits et droits en attente, préversion #13 uniquement.


### V21 : lots 09 à 12

Cartes 040–059 sur les entrées existantes de l’atlas, 15 Arabica et 5 Canephora. Dix-neuf WebP originaux, dimension maximale 1000 px ; Anacafé 14 (043) reste en illustration symbolique en raison d'un fichier identique à la photo source Catimor. Batian (032) reste à compléter. Filigrane Sweet Maria’s conservé dans le fichier Maracaturra ; attribution et droits à confirmer. Les quatre Full Art utilisent le mécanisme de masque existant, avec tracés propres et zone verte pour Milenio (cerises immatures sur la photo). Ajustements ciblés des titres longs. Pas de nouveau profil sensoriel ou indice de rareté inventé ; données scientifiques et cartes 001–039 conservées. Préversion #13 uniquement.


### V22 : lots 13 à 16

Cartes 060–079, données des fiches de l'atlas conservées. Nouvelle photo distincte pour Batian (032), sans changement de finition. Dix-neuf WebP originaux optimisés à 1000 px maximum. Anacafé 14 (043) reste en attente : le nouveau fichier reproduit la photo Catimor (029). Evaluna (067) et Jequitibá ES8122 (076) restent symboliques : leurs fichiers reproduisent respectivement Starmaya (028) et Diamante ES8112 (059). Comparaison des fichiers et des points caractéristiques visuels, y compris recadrages. Attributions à confirmer. Nyasaland reçoit la finition archive proposée, sans changement de Vitória. Quatre nouveaux Full Art avec masques du composant existant et tracés adaptés ; contrôle visuel restant. Aucun visuel généré, aucune nouvelle information scientifique déduite des photos. Droits et crédits en attente. Préversion #13 uniquement.


### V23 : compléments photographiques

Anacafé 14 (043), Evaluna (067) et Jequitibá ES8122 (076) : trois nouvelles photographies fournies par Raph, optimisées en WebP, sans doublon détecté par comparaison perceptuelle avec les fichiers sources disponibles. Identités et droits à confirmer avant publication. 79 cartes photographiques. Casiopea (065) passe provisoirement du Full Art Gold à la finition mate au format botanique ; photo existante conservée. Recherche d'un visuel de Casiopea en fruits : pistes GreenLab Biotechnology et Aquiares Estate, aucune autorisation de réutilisation explicite établie. Aucun changement de gabarit ni des autres cartes ; préversion #13 uniquement.


### V24 : repasse documentaire de l’atlas

{"before":{"rows":216,"history":32,"agronomy":90,"agronomyFields":238,"cup":41,"reading":0,"emptyCountry":69},"after":{"rows":216,"history":86,"agronomy":155,"agronomyFields":499,"cup":70,"reading":150,"emptyCountry":38},"changed":213}

Enrichissement à partir des notices WCR, des sources déjà indexées, de Cenicafé, de la littérature éthiopienne, d’Incaper et de l’histoire agricole hawaïenne. Les valeurs d’essais ne sont pas des garanties. Colombia et Limu-1 documentés ; liens généalogiques inchangés (Colombia : ajout éventuel des arêtes à valider séparément). Les repères documentaires distinguent la lecture du graphe des données propres aux accessions. Les fiches les moins documentées conservent leurs lacunes ; aucune note sensorielle ni rareté inventée. Métadonnées des 79 cartes intactes ; données scientifiques partagées actualisées. Pas de changement de gabarit ni de publication sur main.


### V25 : approfondissement et contrôle ciblé

{"history":117,"agronomy":157,"agronomyFields":514,"cup":90,"withContext":216,"cardHistory":79,"cardCount":79}

Tous les matériels photographiques ont un historique développé. Les champs détaillés WCR de rendement et de potentiel de tasse priment sur les résumés lorsque ceux-ci divergent ; IAPAR 59 et Paraíso : divergence de productivité explicitée. Compléments sur Rume Sudan, Limani, S4808, KP423, sélections éthiopiennes et notices Herbarium. Les observations sensorielles de lots ou d’essais ne sont pas assimilées à des arômes génétiques. Aucun changement de métadonnées des cartes ni du graphe.


### V26 : lots 17 à 20

20 nouvelles entrées 080–099, 17 photos originales optimisées. 99 cartes, 96 photographiques. Catisic : filigrane Dreamstime, photo non publiée ; IPR 103 : photo nommée IPR 103 portant le panneau IPR-107, employée pour 088, fichier nommé IPR 107 non attribué ; BRS 2299 : doublon exact du fichier BRS Ouro Preto, photo non publiée. BP 534 et BP 939 gardent les finitions Holo et Mat convenues malgré les noms de fichier vintage. Les 79 métadonnées précédentes et les données scientifiques ne changent pas. Crédits et droits en attente, PR #13 uniquement.


### V26 : relief Emboss et Full Art

Emboss : nouveau module canvas à résolution bornée, hauteur approximée par chrominance/luminance, lumière directionnelle pilotée par le pointeur, relief statique au repos, biseau des cadres et des titres. Les photographies restent inchangées ; aucun rendu IA. 17 cartes Emboss au total, dont 16 avec photo. Le module a été vérifié syntaxiquement et par un test de réponse à l’éclairage sur données synthétiques ; rendu réel à vérifier. Les quatre nouveaux Full Art reprennent le masque de foil existant. Ajustements ciblés des nouveaux titres longs.
