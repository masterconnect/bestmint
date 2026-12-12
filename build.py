from catalog import *
from html import escape
BASE="https://www.bestmint.com"
import json,re,pathlib,urllib.parse
D=pathlib.Path('dist')
slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower())
icon=lambda d:f'<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">{d}</svg>'
search=icon('<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>')
book=icon('<path d="M5 21V4Q5 2 7 2H17Q19 2 19 4V21L12 16Z"/>')
logo='<a class="logo" href="/"><svg width="37" height="36" viewBox="0 0 38 36"><path fill="#00ac78" d="M17 32C3 32 1 23 1 8q16 2 16 18Z"/><path fill="#006549" d="M19 32C16 12 21 5 37 1q2 30-18 31"/></svg>Best<span>Mint</span></a>'
def lines(file):
 return [row.split('|') for row in pathlib.Path(file+'.txt').read_text().splitlines()]
topics,insights,special=map(lines,['topics','insights','special'])
tails=topics[len(data):]
topics=topics[:len(data)]
additions=json.loads(pathlib.Path('expansion.json').read_text())
for group,block in zip(additions,pathlib.Path('reviews.txt').read_text().strip().split('\n\n'),strict=True):
 head,*reviews=[row.split('|') for row in block.splitlines()]
 dept,title,criteria,tip,q1,a1,q2,a2=head
 names=[x['name'] for x in group['products']]
 entries=[]
 for name,(use,fact,pro,con,analysis,alt) in zip(names,reviews,strict=True):
  entries.append('|'.join((name,use,pro,con)))
  alt=int(alt)-1
  insights.append([fact,analysis,f'Compare with <a class="cross" href="#item{alt+1}">{names[alt]}</a>. {reviews[alt][2]}'])
 short=group['category']
 data.append((short,dept,short,tip,'\n'.join(entries)))
 lead=f"Our first pick is the {names[0]}. {reviews[0][2]} Another option is the {names[1]}. {reviews[1][2]}"
 topics.append([title,lead,criteria,q1,a1,q2,a2])
topics.extend(tails)
guides=[]
for i,(title,dept,short,advice,items) in enumerate(data):
 guides.append((i,title,'/'+slug(short)+'/',advice,[x.split('|') for x in items.splitlines()]))
for title,path,order,tip in [('Foldable Treadmills','foldable',[4,3,1,0,2],'For storage under furniture, start with the R2 and check the gap beneath your sofa. The other four fold vertically, so measure the height and depth of the parked machine. Choose the T101 for walks or the 7.0 AT for faster intervals.'),('Treadmills for Home','for-home',[1,0,3,2,4],'For a household with different running speeds, the 7.0 AT makes quick changes easy. Choose the F80 for a dedicated running room or the R2 if the room doubles as an office. Remember to measure ceiling clearance with the deck raised.')]:
 guides.append((0,title,'/treadmills/'+path+'/',tip,[guides[0][4][k] for k in order]))
by_path={g[2]:g for g in guides}
search_copy={'/'+key+'/':row for key,*row in lines('search-guides')}
assert set(by_path)==set(search_copy)
def thumb(i):
 return f'/c{i}.webp' if i<8 else '/products/'+slug(guides[i][4][0][0])+'.webp'
def tile(i):
 return f'<a href="{guides[i][2]}"><img loading="lazy" src="{thumb(i)}" alt="">{data[i][2]}</a>'
cats=''.join(map(tile,range(8)))
departments=['Home','Kitchen','Electronics','Office','Fitness','Outdoors']
def grouped(full):
 out=''
 for dept in departments:
  ids=sorted([i for i,d in enumerate(data) if d[1]==dept],key=lambda i:data[i][2])
  if full:
   out+=f'<section id="{dept}"><h2>{dept}</h2><div class="cats">'+''.join(map(tile,ids))+'</div></section>'
  else:
   out+=f'<div><strong>{dept}</strong>'+''.join(f'<a href="{guides[i][2]}">{data[i][2]}</a>' for i in ids)+'</div>'
 return out
nav=f'''<header><div class="wrap bar">{logo}<nav><button onclick="toggleMenu()">Categories ⌄</button><a href="/#guides">Buying Guides</a><a href="/how-we-review/">How We Review</a></nav><div class="tools"><button onclick="openBox(1)" aria-label="Search">{search}</button><button onclick="openBox(0)">{book}<span>Saved</span></button><button class="mobile" onclick="toggleMenu()">☰</button></div></div><div id="menu" hidden><div class="wrap"><div class="departments">{grouped(False)}</div><a href="/categories/">All {len(data)} categories</a> · <a href="/#guides">Buying Guides</a> · <a href="/how-we-review/">How We Review</a></div></div></header>'''
def card(g):
 i,t,url,_,items=g
 return f'''<article data-url="{url}" data-key="{(' '.join(a[0] for a in items)+' '+data[i][1]+' '+topics[guides.index(g)][0]+' '+ ' '.join(a[1] for a in items)).lower()}"><a href="{url}"><div class="cover x{i}"><img loading="lazy" src="{('/g'+str(i)+'.webp') if i<4 else thumb(i)}" alt=""></div><small>{data[i][1]}</small><h3>5 Best {search_copy[url][0]}</h3></a><button class="save" aria-label="Save guide">{book}</button></article>'''
cards=''.join(map(card,guides))
foot=f'''<footer><div class="wrap">{logo}<p><a href="/categories/">Browse all categories</a></p><p>As an Amazon Associate I earn from qualifying purchases.</p><a href="/how-we-review/">How we review & affiliate disclosure</a> · © 2026 BestMint</div></footer><dialog><button class="close" onclick="this.parentNode.close()" aria-label="Close">×</button><h2 id="heading">Search guides</h2><input id="query" placeholder="Search guides and products…" aria-label="Search guides"><div id="results" class="grid"></div><p id="empty"></p></dialog><script src="/main.js"></script>'''
(D/'search.js').write_text('document.getElementById("results").innerHTML='+json.dumps(cards.replace('<h3>', '<strong class="result-title">').replace('</h3>','</strong>'))+';')
foot=foot.replace('<script src="/main.js">','<script src="/search.js"></script><script src="/main.js">')
paths=[]
def page(url,title,desc,body,schema={}):
 paths.append(url)
 p=D/url.strip('/')
 p.mkdir(exist_ok=True,parents=True)
 full=BASE+url
 title=title+' | BestMint'
 graph=[{'@type':'WebSite','@id':BASE+'/#site','name':'BestMint','url':BASE+'/'}]
 kind={'/':'WebPage','/categories/':'CollectionPage','/how-we-review/':'AboutPage'}.get(url,'WebPage')
 web={'@type':kind,'@id':full+'#page','url':full,'name':title,'description':desc,'inLanguage':'en-US','isPartOf':{'@id':BASE+'/#site'}}
 graph.append(web)
 image='/hero.webp'
 if url!='/':
  crumbs=[('Home','/')]
  if url in by_path:
   crumbs.append(('All categories','/categories/'))
   if url.startswith('/treadmills/') and url!='/treadmills/':
    crumbs.append(('Treadmills','/treadmills/'))
   i=by_path[url][0]
   image=f'/g{i}.webp' if i<4 else thumb(i)
  crumbs.append((title.split(' | ')[0],url))
  web['breadcrumb']={'@id':full+'#breadcrumb'}
  graph.append({'@type':'BreadcrumbList','@id':full+'#breadcrumb','itemListElement':[{'@type':'ListItem','position':n,'name':name,'item':BASE+loc} for n,(name,loc) in enumerate(crumbs,1)]})
 if schema:
  web['mainEntity']={'@id':full+'#compare'}
  graph.append({**schema,'@id':full+'#compare'})
 markup=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False)
 title,desc=escape(title),escape(desc)
 (p/'index.html').write_text(f"""<!doctype html><html lang="en-US"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{full}"><meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="BestMint"><meta property="og:type" content="website">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{full}"><meta property="og:image" content="{BASE+image}">
<meta name="twitter:card" content="summary_large_image">
<link rel="stylesheet" href="/style.css"><script type="application/ld+json">{markup}</script></head>
<body>{nav}<main>{body}</main>{foot}</body></html>""")
page('/','Product Reviews and Top 5 Buying Guides','Find five picks for each shopping decision, from folding treadmills to espresso machines. Compare strengths, trade-offs and Amazon listings.',f'''<section class="hero"><div class="wrap"><div class="photo"></div><div class="copy"><h1><span class="kicker">Product reviews and buying guides</span>Find the best.<br><em>Skip the rest.</em></h1><p>Compare five picks per guide for your home, kitchen, workspace and more. See what each does well and where it falls short.</p><form>{search}<input type="search" placeholder="What are you looking for?" aria-label="Search products"><button>Search</button></form></div></div></section><div class="wrap home"><div class="row"><h2>Shop by category</h2><a class="directory" href="/categories/">View all {len(data)} categories</a></div><div class="cats">{cats}</div><section id="guides"><div class="row"><h2>Featured buying guides</h2><button id="all">View all guides</button></div><div class="grid">{cards}</div></section></div>''')
page('/how-we-review/','How We Compare Products and Choose Our Top Five','See how BestMint weighs features and trade-offs, distinguishes research from hands-on tests and uses AI illustrations and Amazon affiliate links.','''<div class="wrap read"><h1>How we review products</h1><h2>Five picks for a specific need</h2><p>Our shortlists are editorial recommendations based on product features and intended use. We prioritize fit for the guide, everyday convenience and practical trade-offs. The first pick is our starting point for that particular use case. The remaining picks offer different strengths.</p><h2>How a recommendation changes with the question</h2><p>For <a class="cross" href="/treadmills/">walking and running</a>, we look at belt length and control placement. For <a class="cross" href="/treadmills/foldable/">a treadmill in a small apartment</a>, we give more weight to the folded shape and the route to storage. That is why the same model can appear in different positions.</p><h2>What the rankings mean</h2><p>Ranks are editorial judgments, not lab scores, sales charts or Amazon customer ratings. These guides do not represent hands-on testing. Product illustrations are AI-generated and may differ from the actual model. Verify model variants, dimensions, prices and availability on Amazon.</p><h2>Affiliate disclosure</h2><p>As an Amazon Associate I earn from qualifying purchases. Some links may earn us a commission at no extra cost to you.</p></div>''')
links=''.join(f'<a href="#{d}">{d}</a>' for d in departments)
page('/categories/','Product Reviews by Category and Buying Guides','Explore every BestMint category and compare five picks per guide for your home, desk, kitchen and more.',f'<div class="wrap catalog"><a href="/">Home</a> / Categories<h1>All {len(data)} product categories</h1><p>Choose a category for a five-product comparison, practical buying advice and answers to common questions.</p><div class="filters">{links}</div>{grouped(True)}<section><h2>More treadmill guides</h2><p><a class="cross" href="/treadmills/foldable/">Folding treadmills for small spaces</a> · <a class="cross" href="/treadmills/for-home/">Home treadmills for multiple users</a></p></section></div>')
assert len(topics)==len(guides)
for idx,(i,t,u,tip,items) in enumerate(guides):
 assert len(items)==5
 title,lead,criteria,q1,a1,q2,a2=topics[idx]
 rows=detail=''
 for j,(name,use,pro,con) in enumerate(items,1):
  k=i*5+guides[i][4].index([name,use,pro,con])
  fact,analysis,alternative=insights[k] if idx<len(data) else special[5*(idx-len(data))+j-1]
  pic=f'/products/{slug(name)}.webp'
  link='https://www.amazon.com/s?k='+urllib.parse.quote_plus(name)+('&amp;tag='+tag if tag else '')
  cta=f'<a class="cta" target="_blank" rel="sponsored noopener" aria-label="Check current price for {name} on Amazon" href="{link}">Check Current Price</a>'
  rows+=f'<div class="pick"><b>{j}</b><a class="thumb" href="#item{j}" aria-label="Read {name} review"><img width="92" height="86" src="{pic}" alt=""></a><div><small>{use}</small><strong class="pickname"><a href="#item{j}">{name}</a></strong><a class="jump" aria-label="Read the {name} review" href="#item{j}">Read review</a></div><div class="pro">{pro}</div>{cta}</div>'
  detail+=f"""<section class="test" id="item{j}"><div class="visual"><img loading="lazy" width="200" height="181" src="{pic}" alt="{name} product illustration"><div><small>#{j} &nbsp; / &nbsp; {use}</small><h3>{name}</h3><div class="fact">{fact}</div></div></div><p>{analysis}</p><div class="pros"><div><strong>Why we picked it</strong>{pro}</div><div><strong>What to watch for</strong>{con}</div></div><p>{alternative}</p><div class="row"><a class="jump" href="#compare">Compare all five</a>{cta}</div></section>"""
 short,summary,question,answer,links=search_copy[u]
 related=''.join(card(by_path['/'+key+'/']) for key in links.split(','))
 parent='<a href="/treadmills/">Treadmills</a> / ' if idx>=len(data) else ''
 jump=''.join(f'<a href="#item{j}">{j}. {x[0]}</a>' for j,x in enumerate(items,1))
 body=f"""<div class="wrap review"><a href="/">Home</a> / <a href="/categories/">All categories</a> / {parent}<span>{short}</span><h1>5 Best {title}</h1><p class="lead">{lead}</p><div class="meta">December 2026 · AI product illustrations · <a href="/how-we-review/">How we review</a> · As an Amazon Associate I earn from qualifying purchases.</div>
 <h2 class="quick" id="compare">Quick comparison</h2><div class="picks">{rows}</div>
 <div class="layout"><aside><strong>In this guide</strong><a href="#compare">Quick comparison</a>{jump}<a href="#buy">Buying advice</a><a href="#faq">Common questions</a></aside>
 <div class="long"><h2>Our five picks for {title.lower()}</h2><p>We compared {criteria}. These rankings reflect our reading of published specifications and reference materials. We have not tested these models hands-on.</p>{detail}
 <section id="buy"><h2>{question}</h2><p>{answer}</p><h2>What to check before buying</h2><p>{tip}</p></section><section id="faq"><h2>Frequently asked questions</h2><h3>{q1}</h3><p>{a1}</p><h3>{q2}</h3><p>{a2}</p></section></div></div>
 <h2>More buying guides</h2><div class="grid">{related or ''.join(map(card,guides[:3]))}</div></div>"""
 page(u,'5 Best '+short,summary,body,{'@type':'ItemList','name':'5 Best '+title,'numberOfItems':len(items),'itemListElement':[{'@type':'ListItem','position':j,'name':a[0],'url':BASE+u+'#item'+str(j)} for j,a in enumerate(items,1)]})
(D/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+BASE+u+'</loc></url>' for u in paths)+'</urlset>')
(D/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+BASE+'/sitemap.xml\n')
