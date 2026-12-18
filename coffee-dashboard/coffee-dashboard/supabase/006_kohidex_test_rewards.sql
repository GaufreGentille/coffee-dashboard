-- Kohidex-dev only. Run after 004 and 005. No production activation.
begin;
create table kohidex_private.mission_templates(
 kind text not null check(kind in ('quiz','discovery')), slot integer not null check(slot>=0),
 title text not null, description text not null, href text, questions jsonb not null,
 primary key(kind,slot),check(jsonb_typeof(questions)='array')
);
insert into kohidex_private.mission_templates(kind,slot,title,description,href,questions) values
('quiz',0,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q001","prompt":"Quel procédé sèche la cerise entière ?","choices":["Nature","Lavé","Décaféination"],"answer":0,"explanation":"Nature"},{"id":"q002","prompt":"Quel instrument estime le TDS d''une boisson ?","choices":["Colorimètre","Réfractomètre","Tamis"],"answer":1,"explanation":"Réfractomètre"},{"id":"q003","prompt":"Quel filtre caractérise un V60 classique ?","choices":["Disque métallique","Tissu cylindrique","Papier conique"],"answer":2,"explanation":"Papier conique"}]'::jsonb),
('quiz',1,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q004","prompt":"Que désigne le café vert ?","choices":["Grains non torréfiés","Grains moulus","Grains caramélisés"],"answer":0,"explanation":"Grains non torréfiés"},{"id":"q005","prompt":"Quel mécanisme caractérise la presse française ?","choices":["Percolation sous haute pression","Immersion puis piston","Vapeur seule"],"answer":1,"explanation":"Immersion puis piston"},{"id":"q006","prompt":"Quel procédé retire généralement la pulpe avant séchage ?","choices":["Nature traditionnel","Torréfaction","Lavé"],"answer":2,"explanation":"Lavé"}]'::jsonb),
('quiz',2,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q007","prompt":"Quel élément demeure souvent sur le grain dans le procédé honey ?","choices":["Mucilage","Feuilles","Racines"],"answer":0,"explanation":"Mucilage"},{"id":"q008","prompt":"Quel est le but principal du séchage du café ?","choices":["Augmenter sa caféine","Réduire son humidité","Le torréfier"],"answer":1,"explanation":"Réduire son humidité"},{"id":"q009","prompt":"Que retire le déparchage du café ?","choices":["La caféine","La pulpe fraîche uniquement","La parche"],"answer":2,"explanation":"La parche"}]'::jsonb),
('quiz',3,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q010","prompt":"Que mesure un colorimètre de torréfaction ?","choices":["La couleur","La pression","La dureté de l''eau"],"answer":0,"explanation":"La couleur"},{"id":"q011","prompt":"Qu''est-ce que le premier crack ?","choices":["Le début de la mouture","Un phénomène de rupture audible du grain","Une méthode de fermentation"],"answer":1,"explanation":"Un phénomène de rupture audible du grain"},{"id":"q012","prompt":"Quelle réaction contribue au brunissement pendant la torréfaction ?","choices":["Photosynthèse","Osmose inverse","Réaction de Maillard"],"answer":2,"explanation":"Réaction de Maillard"}]'::jsonb),
('quiz',4,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q013","prompt":"Quelle transformation se produit généralement lors de la torréfaction ?","choices":["Perte de masse","Gain important d''eau","Formation de nouvelles graines"],"answer":0,"explanation":"Perte de masse"},{"id":"q014","prompt":"Que libère notamment le café torréfié au dégazage ?","choices":["Azote liquide","CO₂","Sel"],"answer":1,"explanation":"CO₂"},{"id":"q015","prompt":"À quoi sert une valve unidirectionnelle sur un sachet ?","choices":["Moudre les grains","Ajouter de l''eau","Laisser sortir le gaz en limitant l''entrée d''air"],"answer":2,"explanation":"Laisser sortir le gaz en limitant l''entrée d''air"}]'::jsonb),
('quiz',5,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q016","prompt":"Quel phénomène accélère le vieillissement aromatique du café moulu ?","choices":["L''exposition à l''oxygène","Le stockage hermétique","L''absence de lumière"],"answer":0,"explanation":"L''exposition à l''oxygène"},{"id":"q017","prompt":"Quel outil permet de mesurer la masse de café ?","choices":["Thermomètre","Balance","Chronomètre"],"answer":1,"explanation":"Balance"},{"id":"q018","prompt":"Quelle unité sert couramment à exprimer la dose d''espresso ?","choices":["Bar","Degré Celsius","Gramme"],"answer":2,"explanation":"Gramme"}]'::jsonb),
('quiz',6,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q019","prompt":"Que désigne le ratio 1:2 en espresso lorsqu''il est massique ?","choices":["Deux grammes de boisson par gramme de café","Deux minutes par gramme","Deux bars par gramme"],"answer":0,"explanation":"Deux grammes de boisson par gramme de café"},{"id":"q020","prompt":"Que désigne le ratio d''infusion 1:16 en filtre ?","choices":["16 g de café pour 1 g d''eau","16 g d''eau pour 1 g de café","16 bars de pression"],"answer":1,"explanation":"16 g d''eau pour 1 g de café"},{"id":"q021","prompt":"Quel ajustement augmente généralement la résistance du lit de café en espresso ?","choices":["Moudre plus gros","Retirer le café","Moudre plus fin"],"answer":2,"explanation":"Moudre plus fin"}]'::jsonb),
('quiz',7,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q022","prompt":"Quel défaut désigne un écoulement préférentiel dans le lit de café ?","choices":["Channeling","Dégazage","Décaféination"],"answer":0,"explanation":"Channeling"},{"id":"q023","prompt":"Quel geste répartit la mouture avant le tassage ?","choices":["Rinçage de la tasse","Distribution","Émulsion du lait"],"answer":1,"explanation":"Distribution"},{"id":"q024","prompt":"À quoi sert le tassage en espresso ?","choices":["Faire bouillir l''eau","Colorer le grain","Former un lit de mouture régulier"],"answer":2,"explanation":"Former un lit de mouture régulier"}]'::jsonb),
('quiz',8,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q025","prompt":"Quelle pièce reçoit la mouture dans un porte-filtre ?","choices":["Le panier","La buse vapeur","Le manomètre"],"answer":0,"explanation":"Le panier"},{"id":"q026","prompt":"Quel appareil indique la pression ?","choices":["Réfractomètre","Manomètre","Hygromètre"],"answer":1,"explanation":"Manomètre"},{"id":"q027","prompt":"Quel appareil sert à mesurer la température ?","choices":["Balance","Tamis","Thermomètre"],"answer":2,"explanation":"Thermomètre"}]'::jsonb),
('quiz',9,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q028","prompt":"Quelle est la masse de solides dissous dans 40 g de boisson à 8 % de TDS ?","choices":["3,2 g","0,32 g","8 g"],"answer":0,"explanation":"3,2 g"},{"id":"q029","prompt":"Que représente le rendement d''extraction ?","choices":["Le volume du paquet","La part de la masse sèche dissoute","La pression maximale"],"answer":1,"explanation":"La part de la masse sèche dissoute"},{"id":"q030","prompt":"Une boisson peut-elle être concentrée tout en ayant un faible rendement d''extraction ?","choices":["Non","Uniquement avec du lait","Oui"],"answer":2,"explanation":"Oui"}]'::jsonb),
('quiz',10,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q031","prompt":"Quelle méthode prépare du café par immersion froide prolongée ?","choices":["Cold brew","Moka classique","Espresso"],"answer":0,"explanation":"Cold brew"},{"id":"q032","prompt":"Quel appareil emploie la pression de vapeur pour faire monter l''eau à travers le café ?","choices":["Presse française","Cafetière moka","V60"],"answer":1,"explanation":"Cafetière moka"},{"id":"q033","prompt":"Quelle méthode utilise un piston dans un cylindre muni d''un filtre ?","choices":["Chemex","Cafetière à siphon","AeroPress"],"answer":2,"explanation":"AeroPress"}]'::jsonb),
('quiz',11,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q034","prompt":"Dans une Chemex classique, quel matériau filtre le café ?","choices":["Papier","Céramique pleine","Verre massif"],"answer":0,"explanation":"Papier"},{"id":"q035","prompt":"Quel phénomène entraîne le retour de la boisson dans un siphon après retrait de la chaleur ?","choices":["Magnétisme","Différence de pression","Cristallisation"],"answer":1,"explanation":"Différence de pression"},{"id":"q036","prompt":"Dans le café turc traditionnel, que fait-on généralement de la mouture ?","choices":["On la retire avec un filtre papier","On la torréfie après service","Elle reste dans la boisson servie"],"answer":2,"explanation":"Elle reste dans la boisson servie"}]'::jsonb),
('quiz',12,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q037","prompt":"Qu''est-ce qu''un Americano ?","choices":["Espresso allongé avec de l''eau","Espresso avec crème fouettée","Café vert infusé"],"answer":0,"explanation":"Espresso allongé avec de l''eau"},{"id":"q038","prompt":"Quel ingrédient caractérise le cappuccino classique en plus du café ?","choices":["Tonic","Lait et mousse de lait","Jus de citron"],"answer":1,"explanation":"Lait et mousse de lait"},{"id":"q039","prompt":"Qu''est-ce qu''un affogato classique ?","choices":["Café filtre glacé sans lait","Café vert au sirop","Glace arrosée d''espresso"],"answer":2,"explanation":"Glace arrosée d''espresso"}]'::jsonb),
('quiz',13,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q040","prompt":"Qu''est-ce que le cupping ?","choices":["Une dégustation comparative du café","Un réglage de moulin","Un procédé de décaféination"],"answer":0,"explanation":"Une dégustation comparative du café"},{"id":"q041","prompt":"À quoi sert de casser la croûte en cupping ?","choices":["Tasser la mouture","Libérer les arômes de la surface","Filtrer au papier"],"answer":1,"explanation":"Libérer les arômes de la surface"},{"id":"q042","prompt":"Dans une dégustation, que décrit le corps ?","choices":["La couleur du sachet","Le poids du moulin","La sensation tactile en bouche"],"answer":2,"explanation":"La sensation tactile en bouche"}]'::jsonb),
('quiz',14,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q043","prompt":"Quel sens perçoit les arômes rétronasaux ?","choices":["Odorat","Ouïe","Vue"],"answer":0,"explanation":"Odorat"},{"id":"q044","prompt":"Quelle saveur de base évoque le saccharose ?","choices":["Salée","Sucrée","Amère"],"answer":1,"explanation":"Sucrée"},{"id":"q045","prompt":"Quelle saveur de base évoque le sel de table ?","choices":["Sucrée","Acide","Salée"],"answer":2,"explanation":"Salée"}]'::jsonb),
('quiz',15,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q046","prompt":"L''astringence est principalement quelle sensation ?","choices":["Tactile et asséchante","Olfactive uniquement","Visuelle"],"answer":0,"explanation":"Tactile et asséchante"},{"id":"q047","prompt":"À quoi sert une roue des arômes ?","choices":["Calculer la pression","Structurer le vocabulaire sensoriel","Peser les grains"],"answer":1,"explanation":"Structurer le vocabulaire sensoriel"},{"id":"q048","prompt":"Qu''est-ce qu''un test triangulaire ?","choices":["Noter trois prix","Mesurer trois températures","Identifier l''échantillon différent parmi trois"],"answer":2,"explanation":"Identifier l''échantillon différent parmi trois"}]'::jsonb),
('quiz',16,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q049","prompt":"À quoi sert une dégustation à l''aveugle ?","choices":["Réduire les biais liés à l''identité des échantillons","Supprimer tous les arômes","Augmenter le TDS"],"answer":0,"explanation":"Réduire les biais liés à l''identité des échantillons"},{"id":"q050","prompt":"Pourquoi rincer souvent un filtre papier avant infusion ?","choices":["Augmenter la caféine","Éliminer un éventuel goût de papier et préchauffer","Fermer les pores"],"answer":1,"explanation":"Éliminer un éventuel goût de papier et préchauffer"},{"id":"q051","prompt":"Pourquoi préchauffer une tasse ?","choices":["Diminuer la dose sèche","Changer l''espèce","Limiter le refroidissement initial de la boisson"],"answer":2,"explanation":"Limiter le refroidissement initial de la boisson"}]'::jsonb),
('quiz',17,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q052","prompt":"Qu''est-ce que le blooming en filtre ?","choices":["Une préhumidification de la mouture","Le refroidissement de la tasse","Le broyage à sec"],"answer":0,"explanation":"Une préhumidification de la mouture"},{"id":"q053","prompt":"Quel paramètre décrit la taille des particules de mouture ?","choices":["Colorimétrie","Granulométrie","Altitude"],"answer":1,"explanation":"Granulométrie"},{"id":"q054","prompt":"Que signifie D50 dans une distribution granulométrique cumulée ?","choices":["Diamètre maximal","Masse totale du café","Diamètre médian selon la base de mesure"],"answer":2,"explanation":"Diamètre médian selon la base de mesure"}]'::jsonb),
('quiz',18,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q055","prompt":"Quel outil sépare des particules selon leur taille ?","choices":["Tamis","Réfractomètre","Manomètre"],"answer":0,"explanation":"Tamis"},{"id":"q056","prompt":"Que mesure un humidimètre pour café vert ?","choices":["La teneur en sucre dissous de la tasse","La teneur en eau","Le volume de mousse"],"answer":1,"explanation":"La teneur en eau"},{"id":"q057","prompt":"Que décrit la densité apparente d''un lot de grains ?","choices":["Temps de cuisson","Quantité de lait","Masse par volume occupé"],"answer":2,"explanation":"Masse par volume occupé"}]'::jsonb),
('quiz',19,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q058","prompt":"Que signifie une fermentation en milieu anaérobie ?","choices":["En absence ou forte limitation d''oxygène","Sous lumière UV obligatoire","À température nécessairement négative"],"answer":0,"explanation":"En absence ou forte limitation d''oxygène"},{"id":"q059","prompt":"Quel gaz est souvent produit par les levures lors de la fermentation des sucres ?","choices":["Hélium","CO₂","Ozone"],"answer":1,"explanation":"CO₂"},{"id":"q060","prompt":"Quel est le rôle courant du tri optique ?","choices":["Déterminer les notes de tasse avec certitude","Extraire la caféine","Repérer des grains selon leurs caractéristiques visuelles"],"answer":2,"explanation":"Repérer des grains selon leurs caractéristiques visuelles"}]'::jsonb),
('quiz',20,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q061","prompt":"Que signifie un grain peaberry ou caracoli ?","choices":["Une graine unique arrondie dans le fruit","Une cerise à quatre graines obligatoires","Un grain déjà moulu"],"answer":0,"explanation":"Une graine unique arrondie dans le fruit"},{"id":"q062","prompt":"Quel terme désigne la peau externe du fruit ?","choices":["Endosperme","Exocarpe","Radicule"],"answer":1,"explanation":"Exocarpe"},{"id":"q063","prompt":"Quel tissu constitue l''essentiel du grain de café mature ?","choices":["Pétale","Écorce du tronc","Endosperme"],"answer":2,"explanation":"Endosperme"}]'::jsonb),
('quiz',21,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q064","prompt":"Quel facteur influence la maturation du fruit ?","choices":["Température de culture","Couleur du moulin","Taille de la tasse"],"answer":0,"explanation":"Température de culture"},{"id":"q065","prompt":"Quel organisme cause la rouille orangée du caféier ?","choices":["Un virus uniquement","Un champignon","Un mammifère"],"answer":1,"explanation":"Un champignon"},{"id":"q066","prompt":"Quel est le rôle d''une pépinière ?","choices":["Torréfier le café","Filtrer l''eau","Élever de jeunes plants"],"answer":2,"explanation":"Élever de jeunes plants"}]'::jsonb),
('quiz',22,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q067","prompt":"Qu''est-ce que l''agroforesterie ?","choices":["Association d''arbres et de cultures","Culture sans aucune plante","Séchage au four"],"answer":0,"explanation":"Association d''arbres et de cultures"},{"id":"q068","prompt":"Que signifie récolte sélective ?","choices":["Récolter toutes les feuilles","Choisir les fruits selon leur maturité","Moudre à la ferme"],"answer":1,"explanation":"Choisir les fruits selon leur maturité"},{"id":"q069","prompt":"Quel est l''intérêt de tracer un numéro de lot ?","choices":["Augmenter son volume","Garantir un goût identique","Relier un produit à son historique"],"answer":2,"explanation":"Relier un produit à son historique"}]'::jsonb),
('quiz',23,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q070","prompt":"Que désigne un blend ?","choices":["Un assemblage de cafés","Une méthode unique de récolte","Une variété génétique"],"answer":0,"explanation":"Un assemblage de cafés"},{"id":"q071","prompt":"Un café décaféiné contient-il nécessairement zéro caféine ?","choices":["Oui","Non","Uniquement si torréfié clair"],"answer":1,"explanation":"Non"},{"id":"q072","prompt":"Quel procédé de décaféination peut employer du CO₂ supercritique ?","choices":["Tassage espresso","Séchage nature","Extraction au dioxyde de carbone"],"answer":2,"explanation":"Extraction au dioxyde de carbone"}]'::jsonb),
('quiz',24,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q073","prompt":"Quelle substance est recherchée lors de la décaféination ?","choices":["Caféine","Cellulose uniquement","Eau de la tasse"],"answer":0,"explanation":"Caféine"},{"id":"q074","prompt":"Dans l''eau de préparation, que décrit la dureté ?","choices":["La quantité de caféine","Notamment la teneur en calcium et magnésium","La température seule"],"answer":1,"explanation":"Notamment la teneur en calcium et magnésium"},{"id":"q075","prompt":"Quelle propriété de l''eau influence sa capacité à tamponner les acides ?","choices":["Couleur","Viscosité de la tasse","Alcalinité"],"answer":2,"explanation":"Alcalinité"}]'::jsonb),
('quiz',25,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q076","prompt":"Que peut favoriser une eau dure chauffée dans une machine ?","choices":["Dépôts de tartre","Formation de graines","Disparition du CO₂ du sachet"],"answer":0,"explanation":"Dépôts de tartre"},{"id":"q077","prompt":"Pourquoi purger une buse vapeur après usage ?","choices":["Augmenter la mouture","Évacuer les résidus de lait","Réduire le volume du panier"],"answer":1,"explanation":"Évacuer les résidus de lait"},{"id":"q078","prompt":"Quel est le rôle du nettoyage d''un moulin ?","choices":["Créer une nouvelle variété","Augmenter la pression de chaudière","Retirer les résidus et huiles anciennes"],"answer":2,"explanation":"Retirer les résidus et huiles anciennes"}]'::jsonb),
('quiz',26,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q079","prompt":"Quelle information donne une date de torréfaction ?","choices":["Quand le café a été torréfié","Quand il a été planté","Quand il a été récolté avec certitude"],"answer":0,"explanation":"Quand le café a été torréfié"},{"id":"q080","prompt":"Quel facteur influence le goût d''un café en plus de son origine ?","choices":["Le nom du consommateur","La préparation","La couleur du mur"],"answer":1,"explanation":"La préparation"},{"id":"q081","prompt":"Un café filtre est-il toujours moins caféiné par portion qu''un espresso ?","choices":["Oui dans tous les cas","Oui s''il est noir","Non, cela dépend notamment de la dose et du volume"],"answer":2,"explanation":"Non, cela dépend notamment de la dose et du volume"}]'::jsonb),
('quiz',27,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q082","prompt":"Quel est le rôle d''une mouture fraîche avant infusion ?","choices":["Limiter le temps d''exposition de la mouture à l''air","Supprimer toute acidité","Augmenter la masse sèche"],"answer":0,"explanation":"Limiter le temps d''exposition de la mouture à l''air"},{"id":"q083","prompt":"Quelle méthode de conservation limite l''exposition à l''humidité et à l''oxygène ?","choices":["Sachet ouvert près de l''évier","Emballage bien fermé","Récipient ouvert au soleil"],"answer":1,"explanation":"Emballage bien fermé"},{"id":"q084","prompt":"Quelle grandeur est exprimée en bars ?","choices":["Masse","Temps","Pression"],"answer":2,"explanation":"Pression"}]'::jsonb),
('quiz',28,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q085","prompt":"Quel défaut peut résulter de grains insuffisamment séchés pendant le stockage ?","choices":["Risque accru de moisissures","Création automatique de mousse","Décaféination complète"],"answer":0,"explanation":"Risque accru de moisissures"},{"id":"q086","prompt":"Que désigne une extraction par percolation ?","choices":["Chauffage des grains à sec","Passage de l''eau à travers un lit de café","Tassage sans eau"],"answer":1,"explanation":"Passage de l''eau à travers un lit de café"},{"id":"q087","prompt":"Pourquoi noter la recette de préparation ?","choices":["Garantir une note aromatique","Modifier la variété","Pouvoir reproduire et comparer le résultat"],"answer":2,"explanation":"Pouvoir reproduire et comparer le résultat"}]'::jsonb),
('quiz',29,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q088","prompt":"Quel rôle jouent les protéines du lait dans la mousse ?","choices":["Contribuer à stabiliser les bulles","Créer la caféine","Torréfier la boisson"],"answer":0,"explanation":"Contribuer à stabiliser les bulles"},{"id":"q089","prompt":"Quel rendement obtient-on avec 20 g de café sec et 4 g de solides extraits ?","choices":["5 %","20 %","80 %"],"answer":1,"explanation":"20 %"},{"id":"q090","prompt":"Quelle saveur de base évoque l''acide citrique ?","choices":["Salée","Umami","Acide"],"answer":2,"explanation":"Acide"}]'::jsonb),
('quiz',30,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q091","prompt":"Comment appelle-t-on un café préparé à partir d''une seule provenance déclarée ?","choices":["Café de pure origine","Blend obligatoire","Café instantané"],"answer":0,"explanation":"Café de pure origine"},{"id":"q092","prompt":"Quel phénomène transfère la chaleur par contact direct ?","choices":["Convection uniquement","Conduction","Rayonnement uniquement"],"answer":1,"explanation":"Conduction"},{"id":"q093","prompt":"Quel phénomène transporte la chaleur par mouvement d''air ?","choices":["Conduction seule","Osmose","Convection"],"answer":2,"explanation":"Convection"}]'::jsonb),
('quiz',31,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q094","prompt":"Pourquoi mesurer la masse de café avant et après torréfaction ?","choices":["Calculer la perte de masse","Calculer directement la caféine","Identifier les arômes"],"answer":0,"explanation":"Calculer la perte de masse"},{"id":"q095","prompt":"Quel outil sert à prélever un échantillon de grains dans un sac ?","choices":["Porte-filtre","Sonde de prélèvement","Buse vapeur"],"answer":1,"explanation":"Sonde de prélèvement"},{"id":"q096","prompt":"Quel procédé enlève l''eau du café soluble par sublimation sous vide ?","choices":["Tassage","Dépulpage","Lyophilisation"],"answer":2,"explanation":"Lyophilisation"}]'::jsonb),
('quiz',32,'Le quiz du Kissaten','Trois bonnes réponses pour gagner un booster.',null,'[{"id":"q097","prompt":"Quel est le rôle principal du refroidissement après torréfaction ?","choices":["Limiter la poursuite des transformations thermiques","Réhumidifier entièrement les grains","Fermenter les cerises"],"answer":0,"explanation":"Limiter la poursuite des transformations thermiques"},{"id":"q098","prompt":"Que signifie une mouture bimodale ?","choices":["Deux espèces de café obligatoires","Deux modes dans la distribution de tailles","Deux températures d''eau"],"answer":1,"explanation":"Deux modes dans la distribution de tailles"},{"id":"q099","prompt":"Quel est le rôle de la préinfusion en espresso ?","choices":["Ajouter du lait","Sécher le filtre","Humidifier le lit avant l''extraction principale"],"answer":2,"explanation":"Humidifier le lit avant l''extraction principale"}]'::jsonb),
('discovery',0,'Découverte · Caturra','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=caturra#detail','[{"id":"d001","prompt":"Caturra : de quelle lignée est-elle issue ?","choices":["Typica","Bourbon","Geisha"],"answer":1,"explanation":"Bourbon"}]'::jsonb),
('discovery',1,'Découverte · Hybride de Timor','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=hybride-de-timor#detail','[{"id":"d002","prompt":"Quelles espèces sont à l''origine des hybrides historiques de Timor ?","choices":["Arabica et Liberica","Canephora et Eugenioides","Arabica et Canephora"],"answer":2,"explanation":"Arabica et Canephora"}]'::jsonb),
('discovery',2,'Découverte · Bourbon','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=bourbon#detail','[{"id":"d003","prompt":"Quelle île a participé à la diffusion de Bourbon ?","choices":["La Réunion","Madagascar","Jamaïque"],"answer":0,"explanation":"La Réunion"}]'::jsonb),
('discovery',3,'Découverte · Geisha (Panama)','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=geisha-panama#detail','[{"id":"d004","prompt":"Le nom Geisha garantit-il à lui seul l''identité du matériel panaméen ?","choices":["Oui","Non","Seulement en altitude"],"answer":1,"explanation":"Non"}]'::jsonb),
('discovery',4,'Découverte · Maragogipe','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=maragogipe#detail','[{"id":"d005","prompt":"De quelle lignée Maragogipe est-il issu selon l''atlas ?","choices":["Bourbon","Sarchimor","Typica"],"answer":2,"explanation":"Typica"}]'::jsonb),
('discovery',5,'Découverte · Pacas','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=pacas#detail','[{"id":"d006","prompt":"Pacas est une sélection d''un mutant de quelle lignée ?","choices":["Bourbon","Typica","Catimor"],"answer":0,"explanation":"Bourbon"}]'::jsonb),
('discovery',6,'Découverte · Java','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=java#detail','[{"id":"d007","prompt":"Quelle origine a été confirmée pour Java dans l''atlas ?","choices":["Typica uniquement","Éthiopienne","Canephora uniquement"],"answer":1,"explanation":"Éthiopienne"}]'::jsonb),
('discovery',7,'Découverte · Catimor','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=catimor#detail','[{"id":"d008","prompt":"Que désigne le terme Catimor ?","choices":["Un clone unique","Un procédé","Un ensemble de cultivars"],"answer":2,"explanation":"Un ensemble de cultivars"}]'::jsonb),
('discovery',8,'Découverte · T5296','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=t5296#detail','[{"id":"d009","prompt":"De quel programme T5296 est-il issu ?","choices":["Sarchimor","Typica","Java"],"answer":0,"explanation":"Sarchimor"}]'::jsonb),
('discovery',9,'Découverte · Cuscatleco','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=cuscatleco#detail','[{"id":"d010","prompt":"De quelle population Cuscatleco est-il issu ?","choices":["T5175","T5296","ET26"],"answer":1,"explanation":"T5296"}]'::jsonb),
('discovery',10,'Découverte · IAPAR 59','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=iapar-59#detail','[{"id":"d011","prompt":"Quel parent de IAPAR 59 est indiqué dans la fiche ?","choices":["Pacamara","SL28","Villa Sarchi"],"answer":2,"explanation":"Villa Sarchi"}]'::jsonb),
('discovery',11,'Découverte · Starmaya','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=starmaya#detail','[{"id":"d012","prompt":"Quelle particularité permet la production des semences F1 de Starmaya ?","choices":["Un parent mâle-stérile","Une absence totale de fleurs","Une multiplication par torréfaction"],"answer":0,"explanation":"Un parent mâle-stérile"}]'::jsonb),
('discovery',12,'Découverte · Batian','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=batian#detail','[{"id":"d013","prompt":"Batian est-il un enfant direct de Ruiru 11 selon la fiche ?","choices":["Oui","Non","La fiche ne distingue aucun matériel"],"answer":1,"explanation":"Non"}]'::jsonb),
('discovery',13,'Découverte · Catiguá MG2','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=catigua-mg2#detail','[{"id":"d014","prompt":"Quel parent jaune figure dans l''ascendance de Catiguá MG2 ?","choices":["Yellow Bourbon","Amarelo de Botucatu","Catuaí Amarelo IAC 86"],"answer":2,"explanation":"Catuaí Amarelo IAC 86"}]'::jsonb),
('discovery',14,'Découverte · Catisic','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=catisic#detail','[{"id":"d015","prompt":"À quel type de sol Catisic est-il décrit comme adapté ?","choices":["Acide","Sable marin pur","Sans aucune matière minérale"],"answer":0,"explanation":"Acide"}]'::jsonb),
('discovery',15,'Découverte · Costa Rica 95','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=costa-rica-95#detail','[{"id":"d016","prompt":"Quelle difficulté est désormais documentée pour Costa Rica 95 ?","choices":["Absence de fructification","Sensibilité à certaines races de rouille","Incapacité de germer"],"answer":1,"explanation":"Sensibilité à certaines races de rouille"}]'::jsonb),
('discovery',16,'Découverte · Evaluna','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=evaluna#detail','[{"id":"d017","prompt":"Quelle accession éthiopienne est citée dans le pedigree d''Evaluna ?","choices":["ET26","T5296","ET06"],"answer":2,"explanation":"ET06"}]'::jsonb),
('discovery',17,'Découverte · Harar Rwanda','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=harar-rwanda#detail','[{"id":"d018","prompt":"À quel groupe le génotypage cité rattache-t-il Harar Rwanda ?","choices":["Typica","Canephora","Liberica"],"answer":0,"explanation":"Typica"}]'::jsonb),
('discovery',18,'Découverte · IHCAFE 90','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=ihcafe-90#detail','[{"id":"d019","prompt":"De quelle population IHCAFE 90 est-il issu ?","choices":["ET06","T5175","T5296"],"answer":1,"explanation":"T5175"}]'::jsonb),
('discovery',19,'Découverte · IPR 103','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=ipr-103#detail','[{"id":"d020","prompt":"Quel parent figure dans le croisement de IPR 103 ?","choices":["SL34","Geisha","Icatu nain"],"answer":2,"explanation":"Icatu nain"}]'::jsonb),
('discovery',20,'Découverte · Mibirizi','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=mibirizi#detail','[{"id":"d021","prompt":"Les deux accessions CATIE Mibirizi se placent-elles dans le même groupe ?","choices":["Non","Oui","Elles sont toutes deux des Canephora"],"answer":0,"explanation":"Non"}]'::jsonb),
('discovery',21,'Découverte · Nyasaland','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=nyasaland#detail','[{"id":"d022","prompt":"Depuis quel pays le matériel Nyasaland a-t-il été introduit au Malawi en 1878 ?","choices":["Japon","Jamaïque","Colombie"],"answer":1,"explanation":"Jamaïque"}]'::jsonb),
('discovery',22,'Découverte · RAB C15','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=rab-c15#detail','[{"id":"d023","prompt":"À partir de quel matériel RAB C15 a-t-il été sélectionné ?","choices":["SL28","Pacas","Sln.6"],"answer":2,"explanation":"Sln.6"}]'::jsonb),
('discovery',23,'Découverte · Ruiru 11','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=ruiru-11#detail','[{"id":"d024","prompt":"Quelle maladie le programme Ruiru visait-il notamment ?","choices":["Anthracnose des baies (CBD)","Mildiou de la vigne","Oïdium du blé"],"answer":0,"explanation":"Anthracnose des baies (CBD)"}]'::jsonb),
('discovery',24,'Découverte · S4808','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=s4808#detail','[{"id":"d025","prompt":"Quel est le statut commercial de S4808 dans la fiche ?","choices":["Diffusion mondiale confirmée","Encore en évaluation","Ancienne variété abandonnée partout"],"answer":1,"explanation":"Encore en évaluation"}]'::jsonb),
('discovery',25,'Découverte · Tekisic','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=tekisic#detail','[{"id":"d026","prompt":"Quel autre nom est donné à Tekisic ?","choices":["Improved Typica","Improved Geisha","Improved Bourbon"],"answer":2,"explanation":"Improved Bourbon"}]'::jsonb),
('discovery',26,'Découverte · Laurina','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=laurina#detail','[{"id":"d027","prompt":"Quelle caractéristique est associée à Laurina ?","choices":["Teneur en caféine réduite","Absence garantie de caféine","Caféine toujours doublée"],"answer":0,"explanation":"Teneur en caféine réduite"}]'::jsonb),
('discovery',27,'Découverte · Acaiá','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=acaia#detail','[{"id":"d028","prompt":"Pour quel caractère Acaiá a-t-il notamment été sélectionné ?","choices":["Couleur du bois","Grosseur des graines","Absence de racines"],"answer":1,"explanation":"Grosseur des graines"}]'::jsonb),
('discovery',28,'Découverte · Icatu','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=icatu#detail','[{"id":"d029","prompt":"Quel parent a été tétraploïdisé dans le programme historique Icatu ?","choices":["Bourbon rouge","Geisha","Canephora"],"answer":2,"explanation":"Canephora"}]'::jsonb),
('discovery',29,'Découverte · 74110','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=74110#detail','[{"id":"d030","prompt":"Quel lieu de collecte est rapporté pour 74110 ?","choices":["Metu, Illubabor","Ruiru, Kenya","CATIE, Costa Rica"],"answer":0,"explanation":"Metu, Illubabor"}]'::jsonb),
('discovery',30,'Découverte · BP 534','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=bp-534#detail','[{"id":"d031","prompt":"Dans quelle population BP 534 a-t-il été sélectionné selon l''atlas ?","choices":["Typica","Congolensis","Bourbon"],"answer":1,"explanation":"Congolensis"}]'::jsonb),
('discovery',31,'Découverte · BRS 1216','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=brs-1216#detail','[{"id":"d032","prompt":"Quelle année correspond au croisement contrôlé de BRS 1216 ?","choices":["1903","1972","2004"],"answer":2,"explanation":"2004"}]'::jsonb),
('discovery',32,'Découverte · BRS 2357','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=brs-2357#detail','[{"id":"d033","prompt":"Quel caractère des entre-nœuds est indiqué pour BRS 2357 ?","choices":["Courts","Toujours absents","Toujours très longs"],"answer":0,"explanation":"Courts"}]'::jsonb),
('discovery',33,'Découverte · BRS 3193','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=brs-3193#detail','[{"id":"d034","prompt":"BRS 3193 a-t-il été retenu dans la composition de BRS Ouro Preto ?","choices":["Oui","Non","Il est son unique clone"],"answer":1,"explanation":"Non"}]'::jsonb),
('discovery',34,'Découverte · Sende','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=sende#detail','[{"id":"d035","prompt":"Quelle origine de collecte est rapportée pour Sende ?","choices":["Sumatra","La Réunion","Haru, West Wollega"],"answer":2,"explanation":"Haru, West Wollega"}]'::jsonb),
('discovery',35,'Découverte · Castillo','Consulte la fiche et réponds à la question.','/atlas-genetique/?cultivar=castillo#detail','[{"id":"d036","prompt":"Quel organisme a décrit Castillo en 2005 ?","choices":["Cenicafé","ICCRI","Scott Agricultural Laboratories"],"answer":0,"explanation":"Cenicafé"}]'::jsonb);
create table kohidex_private.mission_attempts(
 user_id uuid not null references auth.users(id) on delete cascade, reward_key text not null,
 attempts integer not null check(attempts between 1 and 10), primary key(user_id,reward_key)
);
create table kohidex_private.season_species(card_id text primary key references kohidex_private.cards(id),species text not null);
insert into kohidex_private.season_species(card_id,species) values
('typica','arabica'),
('bourbon','arabica'),
('caturra','arabica'),
('villa-sarchi','arabica'),
('maragogipe','arabica'),
('pacas','arabica'),
('pache','arabica'),
('mundo-novo','arabica'),
('catuai','arabica'),
('pacamara','arabica'),
('sl28','arabica'),
('sl34','arabica'),
('k7','arabica'),
('kent','arabica'),
('jackson-2-1257','arabica'),
('rume-sudan','arabica'),
('geisha-panama','arabica'),
('java','arabica'),
('bourbon-mayaguez-139','arabica'),
('bourbon-mayaguez-71','arabica'),
('hybride-de-timor','arabica'),
('catimor','arabica'),
('sarchimor','arabica'),
('t5296','arabica'),
('cuscatleco','arabica'),
('parainema','arabica'),
('limani','arabica'),
('iapar-59','arabica'),
('obata-red','arabica'),
('marsellesa','arabica'),
('ipr-107','arabica'),
('centroamericano','arabica'),
('milenio','arabica'),
('mundo-maya','arabica'),
('esperanza','arabica'),
('casiopea','arabica'),
('h3','arabica'),
('starmaya','arabica'),
('s795','arabica'),
('ab3-java','arabica'),
('anacafe-14','arabica'),
('batian','arabica'),
('bpl10-java','arabica'),
('caripe-criollo','arabica'),
('catigua-mg2','arabica'),
('catimor-129','arabica'),
('catisic','arabica'),
('costa-rica-95','arabica'),
('ec15-mundomex','arabica'),
('evaluna','arabica'),
('fronton','arabica'),
('harar-rwanda','arabica'),
('ihcafe-90','arabica'),
('ipr-103','arabica'),
('kartika-1','arabica'),
('kp423','arabica'),
('lempira','arabica'),
('mibirizi','arabica'),
('monte-claro','arabica'),
('nayarita','arabica'),
('nyasaland','arabica'),
('oro-azteca','arabica'),
('paraiso','arabica'),
('pop3303-21','arabica'),
('rab-c15','arabica'),
('ruiru-11','arabica'),
('s4808','arabica'),
('sl14','arabica'),
('sln-5b','arabica'),
('sln-6','arabica'),
('tekisic','arabica'),
('venecia','arabica'),
('laurina','arabica'),
('blue-mountain','arabica'),
('wush-wush','arabica'),
('pink-bourbon','arabica'),
('chiroso','arabica'),
('maracaturra','arabica'),
('castillo','arabica'),
('colombia','arabica'),
('icatu','arabica'),
('acaia','arabica'),
('yellow-bourbon','arabica'),
('74110','arabica'),
('74112','arabica'),
('74158','arabica'),
('sende','arabica'),
('limu-1','arabica'),
('bp-534','canephora'),
('bp-936','canephora'),
('bp-939','canephora'),
('brs-1216','canephora'),
('brs-2299','canephora'),
('brs-2314','canephora'),
('brs-2336','canephora'),
('brs-2357','canephora'),
('brs-3137','canephora'),
('brs-3193','canephora'),
('brs-3210','canephora'),
('brs-3213','canephora'),
('inifap-00-24','canephora'),
('inifap-00-28','canephora'),
('naro-kituza-robusta-1','canephora'),
('naro-kituza-robusta-10','canephora'),
('roubi-1','canephora'),
('roubi-2','canephora'),
('sa-237','canephora'),
('tr11','canephora'),
('tr4','canephora'),
('tr9','canephora'),
('trs1','canephora'),
('xanh-lun','canephora'),
('nemaya','canephora'),
('vitoria-incaper-8142','canephora'),
('emcaper-8151','canephora'),
('diamante-es8112','canephora'),
('marilandia-es-8143','canephora'),
('brs-ouro-preto','canephora'),
('jequitiba-es8122','canephora'),
('centenaria-es8132','canephora'),
('emcapa-8111','canephora'),
('conquista-es8152','canephora'),
('catuai-amarelo-iac-86','arabica'),
('catuai-amarelo-iac-30','arabica'),
('devamachy','arabica'),
('s-333','arabica'),
('icatu-nain','arabica'),
('catuai-vermelho-iac-99','arabica'),
('amarelo-de-botucatu','arabica'),
('garnica','arabica'),
('kona-typica','arabica'),
('741','arabica'),
('744','arabica'),
('7440','arabica'),
('7454','arabica'),
('7487','arabica'),
('74140','arabica'),
('74148','arabica'),
('74165','arabica'),
('754','arabica'),
('75227','arabica'),
('dessu','arabica'),
('7395','arabica'),
('ababuna','arabica'),
('melko-ch2','arabica'),
('gawe','arabica'),
('yachi','arabica'),
('wush-wush-7514','arabica'),
('merdacheriko','arabica'),
('bunowashi','arabica');
create table kohidex_private.event_codes(
 id uuid primary key default gen_random_uuid(), title text not null, code_hash bytea unique not null,
 expires_at timestamptz not null, active boolean not null default true,
 max_uses integer not null check(max_uses between 1 and 10000), uses integer not null default 0 check(uses>=0 and uses<=max_uses),
 created_at timestamptz not null default now(), created_by uuid references auth.users(id) on delete set null
);
create index on kohidex_private.event_codes(created_by);
create table kohidex_private.code_attempts(
 user_id uuid not null references auth.users(id) on delete cascade, hour_start timestamptz not null,
 attempts integer not null check(attempts between 1 and 15), primary key(user_id,hour_start)
);
create table kohidex_private.reward_admins(user_id uuid primary key references auth.users(id) on delete cascade);
alter table kohidex_private.mission_templates enable row level security;
alter table kohidex_private.mission_attempts enable row level security;
alter table kohidex_private.season_species enable row level security;
alter table kohidex_private.event_codes enable row level security;
alter table kohidex_private.code_attempts enable row level security;
alter table kohidex_private.reward_admins enable row level security;
revoke all on all tables in schema kohidex_private from public,anon,authenticated;
create function kohidex_private.reward_week() returns date language sql stable set search_path='' as $$select date_trunc('week',now() at time zone 'Europe/Paris')::date$$;
create function kohidex_private.current_mission(k text) returns kohidex_private.mission_templates
language sql stable set search_path='' as $$
 select m from kohidex_private.mission_templates m where m.kind=k and m.slot=mod((kohidex_private.reward_week()-date '1970-01-05')/7,(select count(*)::integer from kohidex_private.mission_templates t where t.kind=k))
$$;
create function kohidex_private.achievement_state(u uuid) returns jsonb language sql stable set search_path='' as $$
 with counts as (
 select count(*) filter(where i.card_id is not null)::int as owned,count(*)::int as total,
 count(*) filter(where s.species='canephora' and i.card_id is not null)::int as cane_owned,count(*) filter(where s.species='canephora')::int as cane_total,
 count(*) filter(where c.tier=5 and i.card_id is not null)::int as obscure_owned,count(*) filter(where c.tier=5)::int as obscure_total
 from kohidex_private.cards c left join kohidex_private.inventory i on i.card_id=c.id and i.user_id=u left join kohidex_private.season_species s on s.card_id=c.id where c.active and c.season=1
 )
 select jsonb_agg(jsonb_build_object('id',a.id,'key','achievement:s01:'||a.id,'title',a.title,'description',a.description,'value',a.n,'target',a.target,'ready',a.target>0 and a.n>=a.target) order by a.ord)
 from counts cross join lateral (values
 (1,'first','La première pousse','Obtenir une première carte.',least(owned,1),1),
 (2,'25','Botaniste amateur','Posséder 25 cartes différentes.',least(owned,25),25),
 (3,'canephora','Canéphoriste','Compléter les cartes Canephora.',cane_owned,cane_total),
 (4,'obscure','L’Herbier interdit','Posséder toutes les Obscure.',obscure_owned,obscure_total),
 (5,'season01','Maître du Kohidex','Compléter la saison 01.',owned,total)) a(ord,id,title,description,n,target)
$$;
create function kohidex_private.reward_state() returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); w date:=kohidex_private.reward_week(); m kohidex_private.mission_templates; k text; result jsonb:='[]'; rk text;
begin
 foreach k in array array['quiz','discovery'] loop
 m:=kohidex_private.current_mission(k); rk:=k||':'||w;
 result:=result||jsonb_build_array(jsonb_build_object('id',k,'key',rk,'title',m.title,'description',m.description,'href',m.href,'questions',(select jsonb_agg(q-'answer'-'explanation' order by ord) from jsonb_array_elements(m.questions) with ordinality as x(q,ord)),'attemptsRemaining',10-coalesce((select attempts from kohidex_private.mission_attempts a where a.user_id=u and a.reward_key=rk),0)));
 end loop;
 return jsonb_build_object('week',w,'missions',result,'achievements',kohidex_private.achievement_state(u),'isAdmin',exists(select 1 from kohidex_private.reward_admins a where a.user_id=u));
end $$;
create function kohidex_private.submit_mission(p_kind text,p_key text,p_answers integer[]) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); rk text; m kohidex_private.mission_templates; n int; score int; tries int;
begin
 if p_kind is null or p_kind not in ('quiz','discovery') then raise exception 'Mission inconnue'; end if;
 rk:=p_kind||':'||kohidex_private.reward_week();
 if p_key is distinct from rk then raise exception 'Mission expirée, recharge la page'; end if;
 perform pg_advisory_xact_lock(hashtextextended(u::text,701842));
 if exists(select 1 from kohidex_private.packs where user_id=u and reward_key=rk) then return jsonb_build_object('granted',false,'reason','already'); end if;
 m:=kohidex_private.current_mission(p_kind); n:=jsonb_array_length(m.questions);
 if p_answers is null or cardinality(p_answers)<>n or array_ndims(p_answers)<>1 or array_lower(p_answers,1)<>1 or exists(select 1 from unnest(p_answers) a where a is null or a not between 0 and 2) then raise exception 'Réponses invalides'; end if;
 insert into kohidex_private.mission_attempts(user_id,reward_key,attempts) values(u,rk,1) on conflict(user_id,reward_key) do update set attempts=kohidex_private.mission_attempts.attempts+1 where kohidex_private.mission_attempts.attempts<10 returning attempts into tries;
 if not found then return jsonb_build_object('granted',false,'reason','limit','attemptsRemaining',0); end if;
 select count(*) into score from jsonb_array_elements(m.questions) with ordinality x(q,i) where (q->>'answer')::int=p_answers[i::int];
 if score<>n then return jsonb_build_object('granted',false,'reason','incorrect','score',score,'attemptsRemaining',10-tries); end if;
 perform kohidex_private.grant_pack(u,rk,1); return jsonb_build_object('granted',true);
end $$;
create function kohidex_private.claim_achievement(p_id text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); a jsonb; rk text;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,701842));
 select x into a from jsonb_array_elements(kohidex_private.achievement_state(u)) x where x->>'id'=p_id;
 if a is null or not coalesce((a->>'ready')::boolean,false) then raise exception 'Succès non débloqué'; end if;
 rk:=a->>'key';if exists(select 1 from kohidex_private.packs where user_id=u and reward_key=rk) then return jsonb_build_object('granted',false,'reason','already'); end if;
 perform kohidex_private.grant_pack(u,rk,1);return jsonb_build_object('granted',true);
end $$;
create function kohidex_private.redeem_code(p_code text) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_member(); e kohidex_private.event_codes; rk text; tries int;
begin
 perform pg_advisory_xact_lock(hashtextextended(u::text,701842));
 insert into kohidex_private.code_attempts(user_id,hour_start,attempts) values(u,date_trunc('hour',now()),1) on conflict(user_id,hour_start) do update set attempts=kohidex_private.code_attempts.attempts+1 where kohidex_private.code_attempts.attempts<15 returning attempts into tries;
 if not found then return jsonb_build_object('granted',false,'reason','limit'); end if;
 if p_code is null or length(p_code)>64 then return jsonb_build_object('granted',false,'reason','invalid'); end if;
 select * into e from kohidex_private.event_codes where code_hash=sha256(convert_to(upper(btrim(p_code)),'UTF8')) for update;
 if not found then return jsonb_build_object('granted',false,'reason','invalid'); end if;
 rk:='event:'||e.id;
 if exists(select 1 from kohidex_private.packs where user_id=u and reward_key=rk) then return jsonb_build_object('granted',false,'reason','already'); end if;
 if not e.active or e.expires_at<=now() or e.uses>=e.max_uses then return jsonb_build_object('granted',false,'reason','invalid'); end if;
 perform kohidex_private.grant_pack(u,rk,1);update kohidex_private.event_codes set uses=uses+1 where id=e.id;
 return jsonb_build_object('granted',true);
end $$;
create function kohidex_private.require_reward_admin() returns uuid language plpgsql set search_path='' as $$
declare u uuid:=kohidex_private.require_member();begin if not exists(select 1 from kohidex_private.reward_admins where user_id=u) then raise exception 'Accès administrateur requis' using errcode='42501';end if;return u;end $$;
create function kohidex_private.create_event(p_title text,p_expires timestamptz,p_max integer) returns jsonb language plpgsql security definer set search_path='' as $$
declare u uuid:=kohidex_private.require_reward_admin(); code text:='KS-'||upper(replace(gen_random_uuid()::text,'-','')); eid uuid;
begin
 if p_title is null or length(btrim(p_title)) not between 1 and 100 or p_expires is null or p_expires<=now() or p_expires>now()+interval '1 year' or p_max is null or p_max not between 1 and 10000 then raise exception 'Paramètres événement invalides';end if;
 insert into kohidex_private.event_codes(title,code_hash,expires_at,max_uses,created_by) values(btrim(p_title),sha256(convert_to(code,'UTF8')),p_expires,p_max,u) returning id into eid;
 return jsonb_build_object('id',eid,'code',code);
end $$;
create function kohidex_private.list_events() returns jsonb language plpgsql security definer set search_path='' as $$
begin perform kohidex_private.require_reward_admin();return coalesce((select jsonb_agg(jsonb_build_object('id',id,'title',title,'expires_at',expires_at,'active',active,'max_uses',max_uses,'uses',uses) order by created_at desc) from kohidex_private.event_codes),'[]'::jsonb);end $$;
create function kohidex_private.disable_event(p_id uuid) returns void language plpgsql security definer set search_path='' as $$
begin perform kohidex_private.require_reward_admin();update kohidex_private.event_codes set active=false where id=p_id;if not found then raise exception 'Événement introuvable';end if;end $$;
create function public.ks_kohidex_rewards() returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.reward_state()$$;
revoke all on function kohidex_private.reward_state(),public.ks_kohidex_rewards() from public,anon,authenticated;
grant execute on function kohidex_private.reward_state(),public.ks_kohidex_rewards() to authenticated;
create function public.ks_kohidex_submit_mission(p_kind text,p_key text,p_answers integer[]) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.submit_mission(p_kind,p_key,p_answers)$$;
revoke all on function kohidex_private.submit_mission(text,text,integer[]),public.ks_kohidex_submit_mission(text,text,integer[]) from public,anon,authenticated;
grant execute on function kohidex_private.submit_mission(text,text,integer[]),public.ks_kohidex_submit_mission(text,text,integer[]) to authenticated;
create function public.ks_kohidex_claim_achievement(p_id text) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.claim_achievement(p_id)$$;
revoke all on function kohidex_private.claim_achievement(text),public.ks_kohidex_claim_achievement(text) from public,anon,authenticated;
grant execute on function kohidex_private.claim_achievement(text),public.ks_kohidex_claim_achievement(text) to authenticated;
create function public.ks_kohidex_redeem_code(p_code text) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.redeem_code(p_code)$$;
revoke all on function kohidex_private.redeem_code(text),public.ks_kohidex_redeem_code(text) from public,anon,authenticated;
grant execute on function kohidex_private.redeem_code(text),public.ks_kohidex_redeem_code(text) to authenticated;
create function public.ks_kohidex_create_event(p_title text,p_expires timestamptz,p_max integer) returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.create_event(p_title,p_expires,p_max)$$;
revoke all on function kohidex_private.create_event(text,timestamptz,integer),public.ks_kohidex_create_event(text,timestamptz,integer) from public,anon,authenticated;
grant execute on function kohidex_private.create_event(text,timestamptz,integer),public.ks_kohidex_create_event(text,timestamptz,integer) to authenticated;
create function public.ks_kohidex_list_events() returns jsonb language sql security invoker set search_path='' as $$select kohidex_private.list_events()$$;
revoke all on function kohidex_private.list_events(),public.ks_kohidex_list_events() from public,anon,authenticated;
grant execute on function kohidex_private.list_events(),public.ks_kohidex_list_events() to authenticated;
create function public.ks_kohidex_disable_event(p_id uuid) returns void language sql security invoker set search_path='' as $$select kohidex_private.disable_event(p_id)$$;
revoke all on function kohidex_private.disable_event(uuid),public.ks_kohidex_disable_event(uuid) from public,anon,authenticated;
grant execute on function kohidex_private.disable_event(uuid),public.ks_kohidex_disable_event(uuid) to authenticated;
revoke all on function kohidex_private.reward_week(),kohidex_private.current_mission(text),kohidex_private.achievement_state(uuid),kohidex_private.require_reward_admin() from public,anon,authenticated;
commit;
