#!/usr/bin/env python3
"""Assemble le site Score Caf : src/*.html (contenu) + gabarit commun -> public/.
Usage : python3 construire.py [URL_DU_SITE]   (défaut : http://localhost:8796)
Aucun script en ligne dans les pages : la CSP peut interdire 'unsafe-inline'."""
import json, pathlib, re, shutil, sys, datetime

ICI = pathlib.Path(__file__).resolve().parent
SRC, OUT = ICI / "src", ICI / "public"
SITE = (sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8796").rstrip("/")
AUJ = datetime.date.today().isoformat()
VER = datetime.datetime.now().strftime("%Y%m%d%H%M")
NOM = "Score Caf"

PAGES = [  # fichier, chemin public, titre, description, entrée du menu
    ("index.html", "/", "Score Caf : votre risque d'être contrôlé par la Caf", "L'algorithme de la Caf calcule votre risque d'avoir un trop-perçu et d'être contrôlé. Simulez votre score avec le code publié par la Cnaf, sans rien envoyer.", "Simulateur"),
    ("algorithme.html", "/algorithme/", "Comment l'algorithme de la Caf désigne qui contrôler", "Les critères de l'algorithme de contrôle de la Caf (DMDE 2025), leur poids, et pourquoi il cible les plus précaires : RSA, mères isolées, travailleurs pauvres.", "Comprendre l'algorithme"),
    ("confidentialite.html", "/confidentialite/", "Confidentialité", "Score Caf ne collecte aucune donnée : le calcul se fait entièrement dans votre navigateur, sans cookie, sans mesure d'audience, sans envoi.", None),
    ("mentions-legales.html", "/mentions-legales/", "Mentions légales", "Éditeur, hébergeur et directeur de la publication du site Score Caf.", None),
]

TIPEEE = (ICI / "assets" / "tipeee.svg").read_text()
TIPEEE = TIPEEE.replace("<svg ", '<svg aria-hidden="true" ', 1)
LOGO = (ICI / "assets" / "logo.svg").read_text().replace('role="img" aria-label="Score Caf"', 'aria-hidden="true"')

def gabarit(fichier, chemin, titre, desc, corps, classe):
    url = SITE + chemin
    menu = "".join(
        f'<a href="{c}"{" aria-current=\"page\"" if c == chemin else ""}>{m}</a>'
        for f, c, t, d, m in PAGES if m)
    ld = {"@context": "https://schema.org", "@type": "WebApplication" if chemin == "/" else "WebPage",
          "name": titre, "url": url, "description": desc, "inLanguage": "fr-FR",
          "isAccessibleForFree": True,
          "author": {"@type": "Person", "name": "Christophe Boutry", "url": "https://christopheboutry.com"},
          "publisher": {"@type": "Person", "name": "Christophe Boutry", "url": "https://christopheboutry.com"},
          "dateModified": AUJ}
    if chemin == "/":
        ld.update({"applicationCategory": "UtilitiesApplication", "operatingSystem": "Navigateur web",
                   "offers": {"@type": "Offer", "price": "0", "priceCurrency": "EUR"}})
    titre_doc = titre if chemin == "/" else f"{titre} | {NOM}"
    return f"""<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{titre_doc}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{url}">
<meta name="robots" content="index, follow, max-image-preview:large">
<meta name="author" content="Christophe Boutry">
<meta name="theme-color" content="#0b4a92">
<meta name="referrer" content="strict-origin-when-cross-origin">
<meta property="og:type" content="website">
<meta property="og:locale" content="fr_FR">
<meta property="og:site_name" content="{NOM}">
<meta property="og:title" content="{titre}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE}/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Score Caf : simulateur indépendant du score de risque des allocataires">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{titre}">
<meta name="twitter:description" content="{desc}">
<meta name="twitter:image" content="{SITE}/og.png">
<link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="/apple-touch-icon.png">
<link rel="manifest" href="/site.webmanifest">
<link rel="preload" href="/assets/fonts/source-sans-3-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/style.css?v={VER}">
<script type="application/ld+json">{json.dumps(ld, ensure_ascii=False)}</script>
</head>
<body class="{classe}">
<a class="skip" href="#contenu">Aller au contenu</a>
<header class="top"><div class="wrap">
<a class="brand" href="/">{LOGO}<span><b>Score Caf</b><span>Simulateur indépendant, sans lien avec la Caf</span></span></a>
<a class="tip" href="https://fr.tipeee.com/christophe-boutry" target="_blank" rel="noopener">Soutenir sur {TIPEEE}</a>
</div></header>
<nav class="menu" aria-label="Menu principal"><div class="wrap">{menu}</div></nav>
<main id="contenu">
{corps}
</main>
<section class="band support" aria-labelledby="soutien"><div class="wrap">
<div><h2 id="soutien">Un outil indépendant, financé par ceux qui l'utilisent</h2>
<p>Score Caf est fait par Christophe Boutry, qui se bat contre la surveillance et pour la transparence des algorithmes publics. Pas de pub, pas de financeur, aucune donnée collectée.</p>
<p>Si l'outil vous a servi, vous pouvez soutenir ce travail sur Tipeee, une fois ou chaque mois.</p></div>
<div class="acts"><a class="tip big-tip" href="https://fr.tipeee.com/christophe-boutry" target="_blank" rel="noopener">Me soutenir sur {TIPEEE}</a>
<a class="btn ghost" href="https://christopheboutry.com" target="_blank" rel="noopener">Découvrir mon travail sur christopheboutry.com</a></div>
</div></section>
<footer class="band"><div class="wrap">
<p><b>Score Caf</b> est un outil indépendant. Il n'est ni édité, ni validé, ni financé par la Caf ou la Cnaf. Le résultat est une estimation, pas votre score réel, et n'a aucune valeur officielle.</p>
<nav aria-label="Pied de page"><a href="/algorithme/">L'algorithme</a><a href="/confidentialite/">Confidentialité</a><a href="/mentions-legales/">Mentions légales</a><a href="https://github.com/CedHaurus/score-caf" rel="noopener">Code source sur GitHub</a><a href="https://christopheboutry.com" rel="noopener">christopheboutry.com</a></nav>
</div></footer>
{'<script src="/assets/sim.js?v={VER}" defer></script>' if chemin == "/" else ''}
<script src="/assets/site.js?v={VER}" defer></script>
</body>
</html>
"""

def main():
    if OUT.exists():
        shutil.rmtree(OUT)
    OUT.mkdir()
    shutil.copytree(ICI / "assets", OUT / "assets", ignore=shutil.ignore_patterns("tipeee.svg"))
    for f in ("favicon.svg", "og.png", "apple-touch-icon.png", "icon-512.png", "_headers"):
        if (ICI / f).exists():
            shutil.copy(ICI / f, OUT / f)
    for fichier, chemin, titre, desc, _ in PAGES:
        corps = (SRC / fichier).read_text()
        classe = "sim" if chemin == "/" else "page"
        dest = OUT / chemin.strip("/") / "index.html" if chemin != "/" else OUT / "index.html"
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_text(gabarit(fichier, chemin, titre, desc, corps, classe))
    (OUT / "404.html").write_text(gabarit("404", "/404", "Page introuvable", "Cette page n'existe pas.",
        '<section class="band"><div class="wrap doc"><h1>Page introuvable</h1><p>Cette adresse ne mène nulle part. <a href="/">Retour au simulateur</a>.</p></div></section>', "page").replace('<meta name="robots" content="index, follow, max-image-preview:large">', '<meta name="robots" content="noindex">'))
    (OUT / "robots.txt").write_text(f"# Score Caf : moteurs de recherche et IA bienvenus (indexation, réponses, entraînement).\nUser-agent: *\nContent-Signal: search=yes, ai-input=yes, ai-train=yes\nAllow: /\n\nSitemap: {SITE}/sitemap.xml\n")
    (OUT / "sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
        + "".join(f"  <url><loc>{SITE}{c}</loc><lastmod>{AUJ}</lastmod></url>\n" for f, c, *_ in PAGES) + "</urlset>\n")
    (OUT / "site.webmanifest").write_text(json.dumps({"name": "Score Caf", "short_name": "Score Caf", "lang": "fr",
        "start_url": "/", "display": "standalone", "background_color": "#ffffff", "theme_color": "#0b4a92",
        "icons": [{"src": "/favicon.svg", "sizes": "any", "type": "image/svg+xml"},
                  {"src": "/icon-512.png", "sizes": "512x512", "type": "image/png"}]}, ensure_ascii=False, indent=1))
    (OUT / "llms.txt").write_text(f"# Score Caf\n\n> Simulateur indépendant du score de risque DMDE 2025 que la Cnaf utilise pour cibler les contrôles des allocataires. Calcul côté navigateur, à partir du code publié par la Cnaf sur caf.fr. Sans lien avec la Caf.\n\n- [Simulateur]({SITE}/)\n- [Comprendre l'algorithme]({SITE}/algorithme/)\n- [Confidentialité]({SITE}/confidentialite/)\n- [Mentions légales]({SITE}/mentions-legales/)\n")
    (OUT / ".well-known").mkdir()
    (OUT / ".well-known" / "security.txt").write_text(f"Contact: https://christopheboutry.com/\nExpires: {datetime.date.today().replace(year=datetime.date.today().year + 1).isoformat()}T00:00:00Z\nPreferred-Languages: fr, en\nCanonical: {SITE}/.well-known/security.txt\n")
    print("ok ->", OUT, "| site :", SITE)

main()
