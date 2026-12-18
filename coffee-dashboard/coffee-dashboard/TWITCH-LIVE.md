# Direct Twitch · Kissa Soko

Chaîne : https://www.twitch.tv/gaufregentille

## Configuration (Netlify, projet Kissa Soko)
1. Créer une application sur https://dev.twitch.tv/console/apps (catégorie site web, client confidentiel si le choix existe). Utiliser une URL de redirection HTTPS du site si requise ; le flux client_credentials ne l'utilise pas.
2. Copier le Client ID et générer un Client Secret. Les ajouter dans les variables d'environnement Netlify, scope Functions, contexte production et Deploy Previews pour les essais : `TWITCH_CLIENT_ID` et `TWITCH_CLIENT_SECRET`. Ne jamais les mettre dans GitHub, dans VITE_* ni dans une conversation.
3. Redéployer la preview. GET /.netlify/functions/twitch-live doit renvoyer configured:true et live:true/false. Aucun secret ne doit figurer dans la réponse.
4. Tester un vrai début/fin de stream : délai nominal de détection jusqu'à environ 105 s (cache 45 s + poll 60 s). Onglet masqué : pas de poll ; reprise à la visibilité.
5. Contrôler desktop et mobile, refus/activation/retrait du lecteur, déplacement entre les rubriques, fin de direct, mode hors ligne, panne Twitch. Pour les écrans de moins de 440 px : lien externe, pas de lecteur sous le minimum de Twitch.

Le lecteur n'est chargé qu'après activation explicite. Pas d'autoplay ; le dock reste ouvert lors du changement de rubrique SPA. Replier décharge le lecteur, déplier nécessite de relancer la lecture. Fermer retire l'activation ; une fin de live ferme le dock. Le livre HTML autonome et le Studio privé ne sont pas modifiés. Le statut public ne nécessite aucun accès Supabase.

Tests unitaires : `node --test tests/twitch-live.test.mjs`, depuis ce dossier. `npm run build` avant mise en production.

Références : https://dev.twitch.tv/docs/api/reference/streams/ ; https://dev.twitch.tv/docs/authentication/getting-tokens-oauth/ ; https://dev.twitch.tv/docs/embed/video-and-clips/ ; https://docs.netlify.com/build/caching/caching-overview/
