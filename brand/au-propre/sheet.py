import sys, re
B = sys.argv[1]
def inline(name, cls):
    s = open(f'{B}/{name}').read()
    s = re.sub(r' width="\d+" height="\d+"', '', s, count=1)
    return s.replace('<svg ', f'<svg class="{cls}" role="img" aria-label="Au propre" ', 1)
icon = inline('icone.svg', 'ic'); logo = inline('logotype.svg', 'logo')
icon2 = icon.replace('id="c"', 'id="c2"').replace('url(#c)', 'url(#c2)')
icon3 = icon.replace('id="c"', 'id="c3"').replace('url(#c)', 'url(#c3)')
pal = [('#ffffff','Papier','Le fond. Blanc comme une copie double, jamais crème.'),
       ('#c9c3ea','Ligne fine','Les interlignes du Seyès : la structure, discrète.'),
       ('#9d94d6','Ligne forte','La ligne où l\'écriture se pose.'),
       ('#2a4fa8','Encre','Les mots de la personne et la marque.'),
       ('#e8413c','Marge','Une seule chose la porte : le message à rendre.'),
       ('#c8102e','Stylo rouge','Les alertes : lien inconnu, montant, code demandé.')]
rules = ['La marge rouge ne sert qu\'à une chose : signaler le message prêt à rendre. Pas de décor rouge ailleurs.',
         'L\'écriture se pose sur la ligne : la hauteur des minuscules vaut une interligne, comme à l\'école.',
         'Fond blanc. Le crème a déjà servi au premier teaser, on n\'en fait pas une habitude.',
         'Pas de micro, pas d\'onde sonore, pas de bulle de dialogue : la voix est le moyen, la copie est le résultat.',
         'L\'écriture scolaire est réservée à la marque et aux titres courts. Le texte des messages reste dans une police de lecture.']
sw = ''.join(f'<li><span class="sw" style="background:{c}"></span><b>{n}</b><code>{c}</code><span class="d">{d}</span></li>' for c,n,d in pal)
rl = ''.join(f'<li>{r}</li>' for r in rules)
html = f'''<!DOCTYPE html>
<html lang="fr"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Au propre — identité visuelle</title>
<meta name="claude:search" content="Planche d'identité visuelle de l'appli Au propre : logotype en écriture scolaire française sur papier Seyès à grands carreaux, icône d'appli, palette de couleurs avec leur rôle, typographies et règles d'usage. Ressemble à une charte graphique ou un brand book d'une page.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&family=Playwrite+FR+Moderne&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#ffffff,#151722);--ink:light-dark(#1d2233,#e8e9f2);--soft:light-dark(#5a5f75,#a9acc0);--line:light-dark(#c9c3ea,#3a3760);--strong:light-dark(#9d94d6,#6a62a8);--blue:light-dark(#2a4fa8,#8fb0ff);--red:#e8413c;--pen:light-dark(#c8102e,#ff6b6b)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:17px/1.55 "Atkinson Hyperlegible",system-ui,sans-serif;overflow-x:clip}}
.hero{{background:#fff;color:#1d2233;padding:clamp(20px,4vw,48px) 16px 28px}}
.hero .in{{max-width:1240px;margin:auto;display:grid;grid-template-columns:minmax(0,1.6fr) minmax(0,1fr);gap:clamp(20px,4vw,56px);align-items:center}}
.logo{{width:100%;height:auto;display:block;border:1px solid #e6e3f5}}
h1{{font-size:clamp(32px,5vw,50px);line-height:1.05;margin:0 0 12px;font-weight:700}}
.hero p{{margin:0;color:#4a4f66;max-width:34em}}
main{{max-width:1240px;margin:auto;padding:0 16px 64px}}
section{{padding:44px 0 0}}
h2{{font-size:clamp(24px,3vw,32px);line-height:1.1;margin:0 0 18px}}
.icons{{display:flex;flex-wrap:wrap;align-items:flex-end;gap:28px}}
.ic{{display:block;filter:drop-shadow(0 6px 14px rgb(30 30 60/.18))}}
.i1{{width:180px}}.i2{{width:76px}}.i3{{width:40px}}
.icons figure{{margin:0;text-align:center;color:var(--soft);font-size:14px}}
.pal{{list-style:none;margin:0;padding:0;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,330px),1fr));gap:2px;background:var(--line);border:2px solid var(--line)}}
.pal li{{background:var(--bg);padding:16px;display:grid;grid-template-columns:44px minmax(0,1fr);column-gap:14px;row-gap:2px}}
.sw{{grid-row:span 3;width:44px;height:44px;border-radius:8px;border:1px solid var(--line)}}
.pal code{{color:var(--soft);font-size:14px}}.pal .d{{font-size:15px;color:var(--soft)}}
.type{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,360px),1fr));gap:24px}}
.type div{{border-top:3px solid var(--strong);padding-top:12px}}
.script{{font-family:"Playwrite FR Moderne",cursive;font-size:30px;color:var(--blue);line-height:1.6}}
.read{{font-size:26px;font-weight:700}}
.mock{{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:24px;align-items:start}}
.draft,.copy{{border-radius:16px;padding:18px 18px 18px 22px;background:var(--bg);border:1px solid var(--line)}}
.draft{{color:var(--soft);font-style:italic}}
.copy{{border-left:4px solid var(--red);position:relative}}
.copy .t{{color:var(--ink);line-height:1.6}}
.lab{{font-size:14px;color:var(--soft);margin:0 0 8px}}
.alert{{margin-top:14px;color:var(--pen);font-family:"Playwrite FR Moderne",cursive;font-size:15px;line-height:1.9}}
.btns{{display:flex;gap:10px;flex-wrap:wrap;margin-top:16px}}
.btns span{{border:1.5px solid var(--blue);color:var(--blue);border-radius:999px;padding:8px 16px;font-weight:700;font-size:15px}}
.rules{{margin:0;padding-left:1.3em;max-width:62em}}.rules li{{margin:0 0 10px}}
.note{{font-size:14px;color:var(--soft);margin-top:8px}}
@media(max-width:760px){{.hero .in{{grid-template-columns:minmax(0,1fr)}}}}
</style></head><body>
<header class="hero"><div class="in">{logo}<div><h1>Au propre</h1><p>Tu lui donnes ton brouillon, il te rend ta copie au propre. L'identité vient de là : le papier à grands carreaux, la marge rouge, l'écriture qu'on apprend à l'école.</p></div></div></header>
<main>
<section><h2>L'icône : une lettre posée sur sa ligne</h2>
<div class="icons"><figure>{icon.replace('class="ic"','class="ic i1"')}<figcaption>Écran d'accueil</figcaption></figure><figure>{icon2.replace('class="ic"','class="ic i2"')}<figcaption>Réglages</figcaption></figure><figure>{icon3.replace('class="ic"','class="ic i3"')}<figcaption>Notification</figcaption></figure></div>
<p class="note">Le « a » occupe exactement une interligne et se pose sur la ligne forte, à droite de la marge. Lisible jusqu'à 40 px.</p></section>
<section><h2>Chaque couleur a un rôle</h2><ul class="pal">{sw}</ul></section>
<section><h2>Deux écritures, deux usages</h2><div class="type">
<div><p class="lab">Marque et titres courts · Playwrite FR Moderne (Google Fonts, licence OFL), dessinée d'après le modèle d'écriture scolaire français</p><p class="script">au propre · ta copie est prête</p></div>
<div><p class="lab">Interface et messages · Atkinson Hyperlegible (Google Fonts, licence OFL), conçue pour les lecteurs malvoyants</p><p class="read">Bonsoir Madame Martin, le loyer partira vendredi.</p></div></div></section>
<section><h2>Dans l'appli : seule la copie porte la marge</h2><div class="mock">
<div class="draft"><p class="lab" style="font-style:normal">Ton brouillon</p>euh… le loyer, demain, non vendredi, désolé, et dis-lui pour la fuite sous l'évier</div>
<div class="copy"><p class="lab">Ta copie au propre</p><p class="t">Bonsoir Madame Martin,<br>le loyer partira vendredi, pas demain. Pardon pour le retard. Autre chose : il y a une fuite sous l'évier, quand pouvez-vous passer ?<br>Samir</p>
<p class="alert">Rien d'inquiétant dans ce message.</p>
<div class="btns"><span>Copier</span><span>Écouter</span></div></div></div>
<p class="note">Exemple fictif. Le stylo rouge écrit les alertes de sécurité ; ici il confirme qu'il n'y en a pas.</p></section>
<section><h2>Les règles</h2><ol class="rules">{rl}</ol></section>
</main></body></html>'''
open(f'{B}/index.html','w').write(html); print(len(html))
