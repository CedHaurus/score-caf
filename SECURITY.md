# Sécurité

Score Caf ne collecte aucune donnée : le calcul se fait dans le navigateur, sans envoi, sans cookie, sans stockage local. Les pages sont servies avec une politique de sécurité stricte (CSP sans script en ligne, `connect-src 'none'`, HSTS, `frame-ancestors 'none'`), voir [`_headers`](_headers).

## Signaler une faille

Utilisez le **signalement privé** de GitHub : onglet *Security*, puis *Report a vulnerability*. Merci de ne pas ouvrir de ticket public pour une faille.

## Signaler une erreur de calcul

Une erreur dans le calcul n'est pas une faille : ouvrez un ticket, avec la ligne du code de la Cnaf concernée. Le test `node tests/verifier.mjs` compare chaque coefficient du simulateur à ceux du code publié.
