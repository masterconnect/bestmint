from catalog import *
from html import escape
BASE="https://www.bestmint.com"
import json,re,pathlib,urllib.parse
D=pathlib.Path('dist')
amazon=json.loads(pathlib.Path('amazon.json').read_text())

def amazon_link(name):
 record=amazon[name]
 if record is None:
  return 'https://www.amazon.com/s?k='+urllib.parse.quote_plus(name)+'&amp;tag='+tag
 asin=record['asin']
 assert re.fullmatch('[A-Z0-9]{10}',asin),name
 return f'https://www.amazon.com/dp/{asin}?tag={tag}'

slug=lambda s:re.sub('[^a-z0-9]+','-',s.lower())
def icon(name,width=22,height=22):
 return f'<svg width="{width}" height="{height}" aria-hidden="true"><use href="/icons.svg#{name}"></use></svg>'
search=icon('search')
book=icon('save')
logo=f'<a class="logo" href="/">{icon("mint",37,36)}Best<span>Mint</span></a>'
def lines(file):
 return [row.split('|') for row in pathlib.Path(file+'.txt').read_text().splitlines()]
topics,insights,special=map(lines,['topics','insights','special'])
tails=topics[len(data):]
topics=topics[:len(data)]
additions=json.loads(pathlib.Path('expansion.json').read_text())
recall_notices={}
withdrawal_notices={}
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
 if 'recall_notice' in group:
  assert short=='Adjustable Dumbbells' and len(names)==4
  recall_notices['/'+slug(short)+'/']=group['recall_notice']
 if 'withdrawal_notice' in group:
  assert short=='Walking Pads' and len(names)==4
  withdrawal_notices['/'+slug(short)+'/']=group['withdrawal_notice']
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
nav=f'''<header><div class="wrap bar">{logo}<nav><button class="menu-toggle" aria-controls="menu" aria-expanded="false">Categories ⌄</button><a href="/buying-guides/">Buying Guides</a><a href="/how-we-review/">How We Review</a></nav><div class="tools"><button id="show-search" aria-label="Search">{search}</button><button aria-label="Saved guides" id="show-saved">{book}<span>Saved</span></button><button class="mobile menu-toggle" aria-label="Menu" aria-controls="menu" aria-expanded="false">☰</button></div></div><div id="menu" hidden><div class="wrap"><div class="departments">{grouped(False)}</div><a href="/categories/">All {len(data)} categories</a> · <a href="/buying-guides/">Buying Guides</a> · <a href="/how-we-review/">How We Review</a></div></div></header>'''
def guide_record(g):
 i,t,url,_,items=g
 return dict(url=url,title=f'{len(items)} Best '+search_copy[url][0],dept=data[i][1],
             image=f'/g{i}.webp' if i<4 else thumb(i),photo=i<4,
             terms=' '.join([topics[guides.index(g)][0],data[i][2]]+[a[0]+' '+a[1] for a in items]))
records={g[2]:guide_record(g) for g in guides}
def card(g):
 r=records[g[2]]
 title=escape(r['title'])
 return f"""<article data-url="{r['url']}">
<a href="{r['url']}"><div class="cover x{g[0]}"><img loading="lazy" src="{r['image']}" alt=""></div>
<small>{r['dept']}</small><h3>{title}</h3></a>
<button class="save" aria-label="Save {title}">{book}</button>
</article>"""
(D/'search.js').write_text('export default '+json.dumps(list(records.values()),ensure_ascii=False,indent=2)+';\n')
foot=f"""<footer><div class="wrap" data-nosnippet>{logo}
<p><a href="/categories/">Browse all categories</a> · <a href="/buying-guides/">All buying guides</a></p>
<p>As an Amazon Associate I earn from qualifying purchases.</p>
<a href="/how-we-review/">How we review &amp; affiliate disclosure</a> · © 2026 BestMint</div></footer>
<dialog aria-labelledby="heading">
<button class="close" aria-label="Close">×</button>
<strong id="heading">Search guides</strong>
<input id="query" placeholder="Search guides and products…" aria-label="Search guides">
<div id="results" class="grid"></div><p id="empty" role="status"></p>
<a class="cross" href="/buying-guides/">Browse all buying guides</a>
</dialog>
<script defer src="/main.js"></script>"""
def format_page(html):
 # Preserve inline text and spaces. Only split layout elements and adjacent links.
 tags='html|head|body|header|nav|main|section|article|aside|footer|form|dialog|div|button|details'
 html=re.sub(r'(<(?:'+tags+r')(?: [^>]*)?>|</(?:'+tags+r')>)',r'\n\1\n',html)
 html=re.sub(r'(?<=>)(?=<(?:meta |link |script |title>|h[123][ >]|p[ >]|a href=|summary>))','\n',html)
 result=[]
 depth=0
 for raw in html.splitlines():
  line=raw.strip()
  if raw.startswith('  ') and raw.lstrip().startswith(('"','{','}',']','[')):
   line=raw.rstrip()
  if not line:continue
  if re.fullmatch(r'</(?:'+tags+r')>',line):depth-=1
  result.append('  '*depth+line)
  if re.fullmatch(r'<(?:'+tags+r')(?: [^>]*)?>',line):depth+=1
 assert depth==0
 return '\n'.join(result)+'\n'
paths=[]
def page(url,title,desc,body,schema={}):
 paths.append(url)
 p=D/url.strip('/')
 p.mkdir(exist_ok=True,parents=True)
 full=BASE+url
 title=title+' | BestMint'
 graph=[{'@type':'WebSite','@id':BASE+'/#site','name':'BestMint','url':BASE+'/'}]
 kind={'/':'WebPage','/buying-guides/':'CollectionPage','/categories/':'CollectionPage','/how-we-review/':'AboutPage'}.get(url,'WebPage')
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
 markup=json.dumps({'@context':'https://schema.org','@graph':graph},ensure_ascii=False,indent=2)
 preload='<link rel="preload" as="image" href="/hero.webp" fetchpriority="high">' if url=='/' else ''
 title,desc=escape(title),escape(desc)
 (p/'index.html').write_text(format_page(f"""<!doctype html><html lang="en-US"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title><meta name="description" content="{desc}">
<link rel="canonical" href="{full}"><meta name="robots" content="max-image-preview:large">
<meta property="og:site_name" content="BestMint"><meta property="og:type" content="website">
<meta property="og:title" content="{title}"><meta property="og:description" content="{desc}">
<meta property="og:url" content="{full}"><meta property="og:image" content="{BASE+image}">
<meta name="twitter:card" content="summary_large_image">{preload}
<link rel="stylesheet" href="/style.css"><script type="application/ld+json">
{markup}
</script></head>
<body>{nav}<main>{body}</main>{foot}</body></html>"""))
featured=''.join(map(card,guides[:6]))
latest=''.join(map(card,reversed(guides[len(data)-3:len(data)])))
page('/','Best Product Reviews & Buying Guides',
 'Compare up to five picks per guide for your home, kitchen, office and workouts. Explore product features, practical trade-offs and buying advice from BestMint.',f"""
<section class="hero"><div class="wrap">
<div class="photo"></div>
<div class="copy">
<h1>Product Reviews &amp; Buying Guides</h1>
<p class="tagline">Find the best.<br><em>Skip the rest.</em></p>
<p>Compare up to five picks per guide for your home, kitchen, workspace and more. See what each does well and where it falls short.</p>
<form action="/buying-guides/" role="search">{search}
<input type="search" placeholder="What are you looking for?" aria-label="Search products"><button>Search</button>
</form></div></div></section>
<div class="wrap home">
<div class="row"><h2>Shop by category</h2><a class="directory" href="/categories/">View all {len(data)} categories</a></div>
<div class="cats">{cats}</div>
<section id="guides"><div class="row"><h2>Featured buying guides</h2><a class="directory" href="/buying-guides/">View all guides</a></div>
<div class="grid">{featured}</div></section>
<section class="latest"><h2>Latest buying guides</h2><div class="grid">{latest}</div></section>
<section class="method">
<div><h2>How we choose our top five</h2>
<p>We start with a decision you need to make. For a <a href="/treadmills/foldable/">folding treadmill in a small room</a>, a deck that fits under a bed can matter more than top speed. For a <a href="/treadmills/for-home/">shared home treadmill</a>, we look at stride length and controls for different runners.</p></div>
<div><h2>What goes into a BestMint review?</h2>
<p>We compare published specifications and product documentation. Each pick includes a limitation and an alternative. Our rankings are editorial judgments. We have not tested these products hands-on. <a href="/how-we-review/">Read our review process</a>.</p></div>
</section>
<section class="questions"><h2>Frequently asked questions</h2>
<details><summary>How do I decide between two picks?</summary><p>Start with the one constraint you cannot change. For example, measure the counter before choosing an <a href="/espresso-machines/">espresso machine</a>. If the machine needs a separate <a href="/coffee-grinders/">grinder</a>, include its width and cost in the comparison.</p></details>
<details><summary>Where can I check the price of a specific model?</summary><p>Use Check Current Price to open the product page or, when a listing is unconfirmed, Amazon search results for that model. Match the model number, generation and included accessories before comparing offers. We may earn a commission on qualifying purchases.</p></details>
<details><summary>Why can the same product appear in different guides?</summary><p>Each guide answers a different question. A runner looking for <a href="/treadmills/">interval controls</a> may choose a different model from a walker who needs compact storage. Browse <a href="/buying-guides/">all buying guides</a> to find the comparison closest to your needs.</p></details>
</section></div>""")
directory=''
for dept in departments:
 entries=sorted([g for g in guides if data[g[0]][1]==dept],key=lambda g:search_copy[g[2]][0])
 directory+=f'<section id="{dept}"><h2>{dept}</h2><div class="grid">'+''.join(map(card,entries))+'</div></section>'
filters=''.join(f'<a href="#{d}">{d}</a>' for d in departments)
page('/buying-guides/','All Buying Guides and Top 5 Product Comparisons',
 'Browse BestMint buying guides by use case, from treadmills for small apartments to monitors for a home office. Compare up to five options in each guide.',
 f"""<div class="wrap catalog"><a href="/">Home</a> / Buying guides
 <h1>All buying guides</h1>
 <p>Explore {len(guides)} comparisons by use case, or <a class="cross" href="/categories/">browse by product category</a>.</p>
 <div class="filters">{filters}</div>{directory}</div>""")
page('/how-we-review/','How We Compare Products and Choose Our Top Five','See how BestMint weighs features and trade-offs, distinguishes research from hands-on tests and uses AI illustrations and Amazon affiliate links.','''<div class="wrap read"><h1>How we review products</h1><p>Explore our <a class="cross" href="/buying-guides/">buying guides</a> to see the criteria and alternatives for each shortlist.</p><h2>Five picks for a specific need</h2><p>Our shortlists are editorial recommendations based on product features and intended use. We prioritize fit for the guide, everyday convenience and practical trade-offs. The first pick is our starting point for that particular use case. The remaining picks offer different strengths. We may temporarily feature fewer than five picks when a model is withdrawn for safety or exact-model verification.</p><h2>How a recommendation changes with the question</h2><p>For <a class="cross" href="/treadmills/">walking and running</a>, we look at belt length and control placement. For <a class="cross" href="/treadmills/foldable/">a treadmill in a small apartment</a>, we give more weight to the folded shape and the route to storage. That is why the same model can appear in different positions.</p><h2>What the rankings mean</h2><p>Ranks are editorial judgments, not lab scores, sales charts or Amazon customer ratings. These guides do not represent hands-on testing. Product illustrations are AI-generated and may differ from the actual model. Verify model variants, dimensions, prices and availability on Amazon.</p><h2>Affiliate disclosure</h2><p>As an Amazon Associate I earn from qualifying purchases. Some links may earn us a commission at no extra cost to you.</p></div>''')
links=''.join(f'<a href="#{d}">{d}</a>' for d in departments)
page('/categories/','Product Reviews by Category and Buying Guides','Explore every BestMint category and compare up to five picks per guide for your home, desk, kitchen and more.',f'<div class="wrap catalog"><a href="/">Home</a> / Categories<h1>All {len(data)} product categories</h1><p>Choose a product to compare up to five picks, or find <a class="cross" href="/buying-guides/">buying guides by use case</a>.</p><div class="filters">{links}</div>{grouped(True)}<section><h2>More treadmill guides</h2><p><a class="cross" href="/treadmills/foldable/">Folding treadmills for small spaces</a> · <a class="cross" href="/treadmills/for-home/">Home treadmills for multiple users</a></p></section></div>')
assert len(topics)==len(guides)
for idx,(i,t,u,tip,items) in enumerate(guides):
 count=len(items)
 assert count==(4 if u in recall_notices or u in withdrawal_notices else 5),u
 count_word={4:'four',5:'five'}[count]
 notice=recall_notices.get(u)
 safety=''
 if notice:
  safety=f'<section id="recall" class="test"><h2>{escape(notice["title"])}</h2><p>{escape(notice["text"])}</p><p><a class="cross" href="{escape(notice["cpsc"],quote=True)}">CPSC recall notice</a> · <a class="cross" href="{escape(notice["manufacturer"],quote=True)}">BowFlex recall and remedy instructions</a></p></section>'
 withdrawal=withdrawal_notices.get(u)
 if withdrawal:
  safety=f'<section id="model-verification" class="test"><h2>{escape(withdrawal["title"])}</h2><p>{escape(withdrawal["text"])}</p><p>Model-specific manufacturer guidance: <a class="cross" href="{escape(withdrawal["c2"],quote=True)}">WalkingPad C2 storage</a> · <a class="cross" href="{escape(withdrawal["urevo"],quote=True)}">UREVO URTM024 manual</a> · <a class="cross" href="{escape(withdrawal["egofit"],quote=True)}">Egofit M1 specifications</a></p></section>'
 title,lead,criteria,q1,a1,q2,a2=topics[idx]
 rows=detail=''
 for j,(name,use,pro,con) in enumerate(items,1):
  k=sum(len(g[4]) for g in guides[:i])+guides[i][4].index([name,use,pro,con])
  fact,analysis,alternative=insights[k] if idx<len(data) else special[5*(idx-len(data))+j-1]
  pic=f'/products/{slug(name)}.webp'
  link=amazon_link(name)
  cta=f'<a class="cta" target="_blank" rel="sponsored noopener" aria-label="Check current price for {name} on Amazon" href="{link}">Check Current Price</a>'
  rows+=f'<div class="pick"><b>{j}</b><a class="thumb" href="#item{j}" aria-label="Read {name} review"><img width="92" height="86" src="{pic}" alt=""></a><div><small>{use}</small><strong class="pickname"><a href="#item{j}">{name}</a></strong><a class="jump" aria-label="Read the {name} review" href="#item{j}">Read review</a></div><div class="pro">{pro}</div>{cta}</div>'
  detail+=f"""<section class="test" id="item{j}"><div class="visual"><img loading="lazy" width="200" height="181" src="{pic}" alt="{name} product illustration"><div><small>#{j} &nbsp; / &nbsp; {use}</small><h3>{name}</h3><div class="fact">{fact}</div></div></div><p>{analysis}</p><div class="pros"><div><strong>Why we picked it</strong>{pro}</div><div><strong>What to watch for</strong>{con}</div></div><p>{alternative}</p><div class="row"><a class="jump" href="#compare">Compare all {count_word}</a>{cta}</div></section>"""
 short,summary,question,answer,links=search_copy[u]
 related=''.join(card(by_path['/'+key+'/']) for key in links.split(','))
 parent='<a href="/treadmills/">Treadmills</a> / ' if idx>=len(data) else ''
 jump=''.join(f'<a href="#item{j}">{j}. {x[0]}</a>' for j,x in enumerate(items,1))
 body=f"""<div class="wrap review"><a href="/">Home</a> / <a href="/categories/">All categories</a> / {parent}<span>{short}</span><h1>{count} Best {title}</h1><p class="lead">{lead}</p><div class="meta" data-nosnippet>Research-based picks · AI product illustrations · <a href="/how-we-review/">How we review</a> · As an Amazon Associate I earn from qualifying purchases.</div>
 {safety}<h2 class="quick" id="compare">Quick comparison</h2><div class="picks">{rows}</div>
 <div class="layout"><aside><strong>In this guide</strong><a href="#compare">Quick comparison</a>{jump}<a href="#buy">Buying advice</a><a href="#faq">Common questions</a></aside>
 <div class="long"><h2>{title} compared</h2><p>We compared {criteria}. These rankings reflect our reading of published specifications and reference materials. We have not tested these models hands-on.</p>{detail}
 <section id="buy"><h2>{question}</h2><p>{answer}</p><h2>What to check before buying</h2><p>{tip}</p></section><section id="faq"><h2>Frequently asked questions</h2><h3>{q1}</h3><p>{a1}</p><h3>{q2}</h3><p>{a2}</p></section></div></div>
 <div class="row"><h2>More buying guides</h2><a class="directory" href="/buying-guides/#{data[i][1]}">All {data[i][1].lower()} guides</a></div><div class="grid">{related or ''.join(map(card,guides[:3]))}</div></div>"""
 page(u,f'{count} Best '+short,summary,body,{'@type':'ItemList','name':f'{count} Best '+title,'numberOfItems':len(items),'itemListElement':[{'@type':'ListItem','position':j,'name':a[0],'url':BASE+u+'#item'+str(j)} for j,a in enumerate(items,1)]})
(D/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+BASE+u+'</loc></url>' for u in paths)+'</urlset>')
(D/'robots.txt').write_text('User-agent: *\nAllow: /\nSitemap: '+BASE+'/sitemap.xml\n')
