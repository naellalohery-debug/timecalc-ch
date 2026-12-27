# TIME CALC CH

`public/` = le site à publier. `build.py` régénère les pages HTML. `tests/` = tests.

## Avant de publier
Dans `build.py`, renseignez SITE, EMAIL et EDITOR, puis lancez `python3 build.py`.

## Déploiement sur Cloudflare Pages
**Sans Git :** tableau de bord Cloudflare > Workers & Pages > créer une application > Pages > envoi direct (Direct Upload), puis déposez le dossier `public`.

**Avec Git :** poussez le projet sur GitHub, connectez le dépôt, aucune commande de build, dossier de sortie : `public`.

**En ligne de commande :** `npx wrangler pages deploy public`

Les libellés du tableau de bord peuvent changer. Si l'adresse obtenue diffère de SITE, corrigez-la, relancez `build.py` et republiez.

## Tester
`node tests/calc.test.js`
En local : `npx wrangler pages dev public` (les liens sans « .html » fonctionnent ainsi).
