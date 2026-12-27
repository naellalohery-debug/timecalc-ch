"""Régénère les pages HTML : python3 build.py (à lancer après avoir changé SITE ou un texte)."""
import json, pathlib
SITE = "https://time-calc-ch.pages.dev"   # adresse réelle du site
EMAIL = "[VOTRE ADRESSE E-MAIL]"
EDITOR = "[VOTRE NOM ET ADRESSE POSTALE]"
P = pathlib.Path("public")
CALCS = [("calculateur-journalier","Journalier"),("calculateur-hebdomadaire","Hebdomadaire"),
         ("calculateur-mensuel","Mensuel"),("calculateur-heures-supplementaires","Heures supplémentaires")]
NOTE = "<p class=msg>Résultats indicatifs, sans valeur de conseil juridique. Votre contrat, la convention collective et le droit du travail font foi.</p>"
def field(l, i, t, extra=""): return f"<label>{l}<input id={i} type={t} {extra}></label>"
PDF = f"<div class=fields>{field('Nom sur la feuille (facultatif)','name','text')}</div><p><button id=pdf type=button>Exporter en PDF</button></p><p class=msg>Dans la fenêtre d’impression, choisissez « Enregistrer en PDF ».</p>"
def total(t): return f"<p class=big aria-live=polite>{t}<span id=sum>0 h 00</span></p>"
def calc(inputs, result, text):
    return f"<noscript><p>Activez JavaScript pour utiliser le calculateur.</p></noscript>{inputs}{result}{PDF}{NOTE}{text}<div id=sheet></div>"
def related(cur):
    return "<h2>Autres calculateurs</h2><p>" + " | ".join(f'<a href="/{s}">{n}</a>' for s,n in CALCS if s!=cur) + "</p>"
def page(slug, title, desc, h1, body, key="", ld=None):
    url = SITE + "/" + slug
    nav = "".join(f'<a href="/{s}"{" aria-current=page" if s==slug else ""}>{n}</a>' for s,n in CALCS)
    data = f'<script type="application/ld+json">{json.dumps(ld,ensure_ascii=False)}</script>' if ld else ""
    js = '<script src="/js/calc.js" defer></script><script src="/js/app.js" defer></script>' if key else ""
    html = f'''<!doctype html><html lang="fr-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}"><link rel="canonical" href="{url}">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}"><meta property="og:url" content="{url}">
<link rel="stylesheet" href="/css/style.css">{data}{js}</head><body data-page="{key}">
<header><nav class="wrap" aria-label="Principale"><a class="logo" href="/">TIME CALC CH</a>{nav}</nav></header>
<main class="wrap"><h1>{h1}</h1>{body}</main>
<footer><div class="wrap"><a href="/a-propos">À propos</a><a href="/contact">Contact</a><a href="/confidentialite">Confidentialité</a><a href="/mentions-legales">Mentions légales</a></div></footer></body></html>'''
    (P/((slug or "index")+".html")).write_text(html, encoding="utf-8")
def app(name, slug):
    return {"@context":"https://schema.org","@type":"WebApplication","name":name,"url":SITE+"/"+slug,"applicationCategory":"BusinessApplication","operatingSystem":"Web","inLanguage":"fr-CH","offers":{"@type":"Offer","price":"0","priceCurrency":"CHF"}}

tools = [("calculateur-journalier","Calculer une journée : plusieurs plages, pauses, service de nuit."),
 ("calculateur-hebdomadaire","Remplir les 7 jours et obtenir le total de la semaine."),
 ("calculateur-mensuel","Retrouver l’historique et le total du mois."),
 ("calculateur-heures-supplementaires","Comparer votre semaine à votre objectif.")]
names = dict(CALCS)
page("","Calcul des heures de travail gratuit en Suisse romande | TIME CALC CH",
 "Calculez gratuitement vos heures de travail par jour, semaine et mois. Pour salariés et apprentis de Suisse romande, sans compte.",
 "Vos heures de travail, comptées juste.",
 "<p>Un outil gratuit pour les salariés et apprentis de Suisse romande. Sans compte, et vos horaires restent sur votre appareil.</p><p><a class=btn href=/calculateur-journalier>Calculer ma journée</a></p><ul class=tools>"
 + "".join(f'<li><a href="/{s}">{names[s]}</a><span>{t}</span></li>' for s,t in tools) + "</ul>" + NOTE,
 ld={"@context":"https://schema.org","@type":"WebSite","name":"TIME CALC CH","url":SITE+"/","inLanguage":"fr-CH"})
pages = [
 ("calculateur-journalier","jour","Calculateur d’heures journalier avec pauses | TIME CALC CH","Calculez vos heures du jour avec plusieurs plages, pauses et horaires de nuit passant minuit.","Calculateur journalier",
  calc(field("Date","date","date"),"<div id=app></div>","<h2>Horaires de nuit</h2><p>De 22:00 à 06:00, le calcul donne 8 heures. La durée est attribuée à la date de début. Le changement d’heure d’été ou d’hiver n’est pas pris en compte.</p>")),
 ("calculateur-hebdomadaire","semaine","Calculateur d’heures par semaine | TIME CALC CH","Additionnez les heures de vos 7 jours, avec plages multiples et pauses, et exportez votre semaine en PDF.","Calculateur hebdomadaire",
  calc(field("Un jour de la semaine voulue","date","date"),"<div id=app></div>"+total("Total de la semaine"),"<p>Apprentis : saisissez aussi vos jours de cours s’ils doivent figurer dans votre total.</p>")),
 ("calculateur-mensuel","mois","Calcul des heures de travail par mois | TIME CALC CH","Consultez l’historique de vos journées, le total mensuel et exportez votre feuille de temps.","Calculateur mensuel",
  calc(field("Mois","month","month","placeholder=AAAA-MM"),total("Total du mois")+"<div id=app></div>","<p>Le total reprend les journées saisies dans les calculateurs journalier et hebdomadaire.</p>")),
 ("calculateur-heures-supplementaires","sup","Calculateur d’heures supplémentaires en Suisse | TIME CALC CH","Comparez vos heures de la semaine à votre objectif hebdomadaire personnalisé et voyez l’écart.","Heures supplémentaires",
  calc("<div class=fields>"+field("Un jour de la semaine voulue","date","date")+field("Objectif hebdomadaire (heures, ex. 41.5)","goal","number","min=0 max=168 step=0.01")+field("Heures réalisées (ex. 43:30)","worked","text")+"</div>",total("Écart avec l’objectif")+"<p id=app></p>","<p>Les heures réalisées sont reprises de la semaine enregistrée ; vous pouvez les modifier. Un écart positif n’est pas forcément une heure supplémentaire au sens légal.</p>")),
]
for slug,key,title,desc,h1,body in pages:
    page(slug,title,desc,h1,body+related(slug),key,app(h1,slug))
page("a-propos","À propos | TIME CALC CH","Pourquoi TIME CALC CH : un calculateur d’heures gratuit et respectueux de la vie privée.","À propos",
 "<p>TIME CALC CH aide les salariés et apprentis de Suisse romande à tenir le compte de leurs heures, gratuitement et sans publicité. Commencez par le <a href=/calculateur-journalier>calculateur journalier</a>.</p>")
page("contact","Contact | TIME CALC CH","Signaler une erreur ou proposer une amélioration de TIME CALC CH.","Contact",
 f"<p>Une erreur ou une idée ? Écrivez à : {EMAIL}</p><p>N’envoyez pas de données personnelles inutiles.</p>")
page("confidentialite","Confidentialité | TIME CALC CH","Vos horaires restent dans votre navigateur. Détails sur les données et leur suppression.","Confidentialité",
 "<p>Vos horaires, votre objectif et le nom saisi sont enregistrés uniquement dans le stockage local de ce navigateur. Ils ne sont pas envoyés à un serveur. Le site n’utilise ni publicité ni outil de mesure d’audience ajouté par nos soins.</p><p>L’hébergeur, Cloudflare, traite des données techniques (comme l’adresse IP) pour fournir et protéger le site.</p><p>Sur un appareil partagé, d’autres personnes peuvent voir vos données. Effacer les données du navigateur les supprime aussi : exportez un PDF pour garder une trace.</p><p><button id=wipe type=button>Effacer toutes mes données</button></p>","confid")
page("mentions-legales","Mentions légales | TIME CALC CH","Éditeur, hébergeur et limites de responsabilité de TIME CALC CH.","Mentions légales",
 f"<p>Éditeur : {EDITOR}<br>Contact : {EMAIL}<br>Hébergement : Cloudflare, Inc.</p>"+NOTE+"<p>Vérifiez vos totaux avant tout usage officiel.</p>")
(P/"404.html").write_text('<!doctype html><html lang=fr><meta charset=utf-8><meta name=viewport content="width=device-width"><title>Page introuvable</title><link rel=stylesheet href=/css/style.css><main class=wrap><h1>Page introuvable</h1><p><a href=/>Retour à l’accueil</a></p></main>',encoding="utf-8")
slugs=[""]+[s for s,_ in CALCS]+["a-propos","contact","confidentialite","mentions-legales"]
(P/"sitemap.xml").write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+"".join(f"<url><loc>{SITE}/{s}</loc></url>\n" for s in slugs)+"</urlset>\n")
(P/"robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE}/sitemap.xml\n")
(P/"_headers").write_text("/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; frame-ancestors 'none'\n")
