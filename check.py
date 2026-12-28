"""Run after build.py. Export SEO.csv as a reviewable index of the public pages."""
import csv,json,re,urllib.parse as url
from html import unescape
from catalog import tag
from pathlib import Path
from xml.etree import ElementTree
from collections import Counter
base='https://www.bestmint.com'
d=Path('dist')
assert tag=='bestmint-20'
amazon=json.loads(Path('amazon.json').read_text())
asins=set()
for model,record in amazon.items():
 if record is None:continue
 asin=record['asin']
 assert re.fullmatch('[A-Z0-9]{10}',asin) and asin not in asins,model
 assert record['source'].startswith('https://') and url.urlparse(record['source']).hostname,model
 asins.add(asin)

docs={('/'+str(p.relative_to(d))).removesuffix('index.html'):p.read_text() for p in sorted(d.rglob('*.html'))}
def one(regex,s):
 hits=re.findall(regex,s,re.S)
 assert len(hits)==1 and hits[0].strip(),(regex,len(hits))
 return unescape(hits[0])
sitemap=[n.text for n in ElementTree.parse(d/'sitemap.xml').findall('./{*}url/{*}loc')]
assert sorted(sitemap)==sorted(base+k for k in docs)
assert 'Sitemap: '+base+'/sitemap.xml' in (d/'robots.txt').read_text()
titles,descs,heads=set(),set(),set()
rows=[]
models=set()
inbound=Counter()
all_links={}
for path,s in docs.items():
 main=one('<main>(.*?)</main>',s)
 assert 'chatgpt.site' not in s and 'noindex' not in s.lower()
 assert one('<link rel="canonical" href="(.*?)"',s)==base+path==one('property="og:url" content="(.*?)"',s)
 assert (d/one('property="og:image" content="(.*?)"',s).removeprefix(base+'/')).is_file()
 assert 'data-key=' not in s and 'src="/search.js"' not in s
 assert 'href="/buying-guides/"' in s
 assert not re.search(r'<(?:path|circle) ',s)
 title=one('<title>(.*?)</title>',s)
 description=one('name="description" content="(.*?)"',s)
 h1=one('<h1>(.*?)</h1>',s).strip()
 for val,seen in [(title,titles),(description,descs),(h1,heads)]:
  assert val not in seen,(path,val)
  seen.add(val)
 levels=list(map(int,re.findall('<h([1-6])(?: |>)',main)))
 assert levels[0]==1 and 2 in levels and all(b<=a+1 for a,b in zip(levels,levels[1:])),path
 ids=re.findall(' id="([^"]+)"',s)
 assert len(ids)==len(set(ids)),path
 imgs=re.findall('<img [^>]*>',s)
 assert all('alt="' in img for img in imgs)
 graph=json.loads(one('<script type="application/ld\\+json">(.*?)</script>',s))['@graph']
 schema={g['@type']:g for g in graph}
 assert any(g.get('url')==base+path and g.get('name')==title for g in graph)
 if path!='/':
  crumbs=schema['BreadcrumbList']['itemListElement']
  assert crumbs[-1]['item']==base+path and all(c['item'] in sitemap for c in crumbs)
 for l in re.findall('(?:href|src)="([^"]+)"',s):
  if l.startswith('https:'):continue
  a,_,b=l.partition('#')
  a=a or path
  if a.endswith('/'):
   assert a in docs,(path,a)
   if b:assert f'id="{b}"' in docs[a],(path,l)
  else:assert (d/a[1:]).is_file(),(path,l)
 links={l.split('#')[0] for l in re.findall('<a [^>]*href="(/[^"]*)"',main)}-{path}
 inbound.update(links)
 all_links[path]=links
 focus={'/':'product reviews and buying guides','/buying-guides/':'buying guides by use case','/categories/':'product reviews by category','/how-we-review/':'how BestMint reviews products'}.get(path,re.sub(r'^[45] ', '', h1).lower())
 if 'class="picks"' in s:
  entries=schema['ItemList']['itemListElement']
  names=[x['name'] for x in entries]
  models.update(names)
  assert all(x['position']==j and x['url']==base+path+'#item'+str(j) for j,x in enumerate(entries,1))
  destinations = re.findall(r'href="(https://www\.amazon\.com/[^"]+)"',s)
  count=4 if path in ('/adjustable-dumbbells/','/walking-pads/') else 5
  assert len(set(names))==len(names)==count and schema['ItemList']['numberOfItems']==count,path
  assert len(destinations)==count*2 and s.count('rel="sponsored noopener"')==count*2,path
  if path=='/adjustable-dumbbells/':
   assert h1.startswith('4 Best ') and 'id="recall"' in main,path
   assert 'B001ARYU58' not in s and 'Bowflex SelectTech 552' not in names,path
   assert 'https://www.bowflex.com/pages/dumbbell-recalls' in main and 'https://www.cpsc.gov/Recalls/2025/Johnson-Health-Tech-Trading-Recalls-BowFlex-Adjustable-Dumbbells' in main,path
   assert all('bowflex' not in name.lower() for name in names),path

  if path=='/walking-pads/':
   assert h1.startswith('4 Best ') and 'id="model-verification"' in main,path
   assert 'B0BMM58PM1' not in s and 'LifeSpan TR1200-DT3' not in names,path
   assert all('lifespan' not in n.lower() for n in names),path
   assert '242 lb' not in main and '242 pounds' not in main and '5-degree' not in main,path
   assert 'roll it upright' not in main and 'upright storage against an office wall' not in main,path
   for evidence in ('walkingpad.gorgias.help/en-US/can-i-store-the-c2-model-vertically-571693','Urevo_URTM024_spacewalk_3s','egofitwalker.com/products/m1-under-desk-treadmill'):
    assert evidence in main,(path,evidence)
   assert '220 lb maximum user weight' in main and 'prohibits standing the treadmill on its end or side' in main,path
  for name,link in zip(names*2,destinations,strict=True):
   record=amazon[name]
   expected=('/dp/'+record['asin']+'?' if record is not None else '/s?k='+url.quote_plus(name)+'&')
   assert unescape(link)=='https://www.amazon.com'+expected+'tag='+tag,(path,name,link)
  assert s.count('class="test"')==count+(1 if path in ('/adjustable-dumbbells/','/walking-pads/') else 0) and s.count('Check Current Price')==count*2 and s.count('class="thumb"')==count
  assert len(re.findall('data-url="[^"]+"',main))==3
 rows.append([base+path,focus,title,description,h1,levels.count(2),levels.count(3),', '.join(sorted(links)),', '.join(schema)])
assert set(amazon)==models,set(amazon)^models
print(len(asins),'models with Amazon product links,',len(models)-len(asins),'pending (search links).')
index=json.loads((d/'search.js').read_text().removeprefix('export default ').strip().removesuffix(';'))
reviews={key for key,s in docs.items() if 'class="picks"' in s}
assert {r['url'] for r in index}==reviews and len(index)==len(reviews)
assert all((d/r['image'][1:]).is_file() for r in index)
assert reviews <= all_links['/buying-guides/']
assert len(re.findall('<article ',docs['/']))<=12
assert all(len(re.findall('<article ',docs[p]))==3 for p in reviews)
assert set(inbound)==set(docs)
reachable={'/'}
for _ in range(2): reachable.update(set.union(*(all_links[p] for p in reachable)))
assert reachable==set(docs)
with open('SEO.csv','w',encoding='utf-8-sig',newline='') as f:
 w=csv.writer(f,lineterminator='\n')
 w.writerow(['URL / canonical','Search intent','Title','Meta description','H1','H2 count','H3 count','Main content links','Schema types','Inbound pages (main content)'])
 for r in rows:w.writerow(r+[inbound[r[0][len(base):]]])
print('Verified',len(docs),'pages,',len(models),'models,',sum(inbound.values()),'distinct page-to-page links in main content.')
