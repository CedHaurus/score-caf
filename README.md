<p align="center">
  <a href="https://scorecaf.cblab.info"><img src=".github/banniere.png" alt="Score Caf : l'algorithme de la Caf calcule votre risque d'être contrôlé" width="100%"></a>
</p>

<p align="center">
  <a href="https://scorecaf.cblab.info"><b>scorecaf.cblab.info</b></a> ·
  <a href="https://scorecaf.cblab.info/algorithme/">Comprendre l'algorithme</a> ·
  <a href="https://scorecaf.cblab.info/confidentialite/">Confidentialité</a> ·
  <a href="https://fr.tipeee.com/christophe-boutry">Soutenir</a>
</p>

<p align="center">
  <a href="../../actions/workflows/verifier.yml"><img src="../../actions/workflows/verifier.yml/badge.svg" alt="Calcul vérifié"></a>
  <img src="https://img.shields.io/badge/donn%C3%A9es%20collect%C3%A9es-aucune-0b4a92" alt="Aucune donnée collectée">
  <img src="https://img.shields.io/badge/Mozilla%20Observatory-A%2B-0b4a92" alt="Mozilla Observatory A+">
  <img src="https://img.shields.io/badge/licence-AGPL--3.0%20%2F%20CC%20BY--SA-0b4a92" alt="Licences">
</p>

## L'algorithme de la Caf vous note

Chaque mois, la Caisse nationale des allocations familiales (Cnaf) donne une note de 0 à 100 % à chacun des 13,8 millions de foyers allocataires : le risque qu'ils aient un trop-perçu. Plus la note est haute, plus le foyer est en haut de la liste des contrôles.

Cette note ne dépend pas de ce que vous avez fait, mais de qui vous êtes. Le RSA, la prime d'activité, élever seul ses enfants ou avoir des revenus qui changent font monter le score. Gagner plus de deux Smic le fait baisser.

**Score Caf** refait ce calcul à partir du code que la Cnaf a publié début 2026 (modèle « DMDE 2025 »). Chacun peut y estimer son score, voir ce qui le fait monter ou baisser, et comprendre pourquoi cet algorithme cible les plus précaires.

## Ce que le code révèle

| | |
|---|---|
| Part des foyers au RSA parmi les 5 % de scores les plus élevés (13 % des allocataires) | **39 à 41 %** |
| Part des mères isolées parmi ces scores (14 % des allocataires) | **37 à 40 %** |
| Effet du fait de corriger à la baisse ses revenus pré-remplis par la Caf | **× 2,94** |
| Effet de plus de 1 417 € de prestations par mois | **× 2,97** |
| Effet de revenus supérieurs à 2 Smic | **÷ 2,8** |
| Contrôles déclenchés par l'algorithme en 2024 | **166 000** |
| Part de ces contrôles qui aboutissent à une fraude | **7 %** |

Sources : code et note explicative de la Cnaf ([caf.fr](https://caf.fr/professionnels/etudes-et-international/donnees-et-outils/modele-de-datamining-donnees-entrantes)) ; étude interne de la Cnaf citée par [La Quadrature du Net](https://www.laquadrature.net/2026/02/26/notation-des-allocataires-la-cnaf-publie-son-code-mais-omet-lessentiel/) (février 2026). Analyse complète sur [la page Algorithme](https://scorecaf.cblab.info/algorithme/).

## Un calcul vérifiable

- Les coefficients du simulateur sont ceux du code de la Cnaf, à toutes les décimales : 57 modalités pour l'ancien modèle, 32 pour le nouveau, plus les deux constantes.
- Le score final mélange les deux modèles selon le mois, avec la formule du Programme 4 de la Cnaf. Par défaut, le simulateur utilise le mois en cours, donc l'algorithme en vigueur.
- [`tests/verifier.mjs`](tests/verifier.mjs) compare chaque coefficient à la référence [`tests/coefficients-cnaf.json`](tests/coefficients-cnaf.json), vérifie la pondération et recalcule des profils de contrôle. Il tourne à chaque modification du dépôt.

```sh
node tests/verifier.mjs
```

Vous trouvez un écart avec le code de la Cnaf ? Ouvrez un ticket en citant la ligne concernée.

## Aucune donnée collectée

Le calcul se fait entièrement dans votre navigateur : aucune réponse n'est envoyée, aucun cookie, aucun stockage local, aucune mesure d'audience, aucune ressource chez un tiers (polices hébergées sur le site). La politique de sécurité des pages interdit à la page de contacter un autre serveur (`connect-src 'none'`). Le programme de calcul est lisible en clair : [`assets/sim.js`](assets/sim.js).

## Structure

```
src/            contenu des pages (accueil, algorithme, confidentialité, mentions légales)
assets/         style, police, logo, simulateur (sim.js)
construire.py   assemble les pages, le sitemap, robots.txt, llms.txt… dans public/
_headers        en-têtes de sécurité (CSP, HSTS…)
tests/          vérification du calcul contre le code de la Cnaf
outils/         sources de l'image de partage, des icônes et de la bannière
```

## Lancer en local

Python 3 suffit, sans dépendance.

```sh
python3 construire.py http://localhost:8796
cd public && python3 -m http.server 8796
```

## Mettre en ligne

Le site est un ensemble de fichiers statiques. Il est servi par Cloudflare Workers :

```sh
cp wrangler.example.jsonc wrangler.jsonc   # puis renseigner le compte et le domaine
python3 construire.py https://votre-domaine.example
npx wrangler@4 deploy
```

N'importe quel hébergeur statique convient, à condition d'appliquer les en-têtes de `_headers`.

## Licences

- Code : [GNU AGPL v3](LICENSE). Une version modifiée mise en ligne doit publier son code.
- Textes, logo et images : [CC BY-SA 4.0](LICENCE-CONTENU.md).

Score Caf est un outil indépendant, sans lien avec la Caf ni la Cnaf. Ses résultats sont des estimations sans valeur officielle.

## Soutenir

Score Caf est gratuit, sans publicité et sans financeur. Il est fait par [Christophe Boutry](https://christopheboutry.com). Si l'outil vous est utile, vous pouvez soutenir ce travail sur [Tipeee](https://fr.tipeee.com/christophe-boutry).

**Privacy is not a crime.**
