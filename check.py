import re,json,urllib.parse as url
from pathlib import Path
import xml.etree.ElementTree as et
d=Path('dist')
docs={('/'+str(p.relative_to(d))).removesuffix('index.html'):p.read_text() for p in d.rglob('*.html')}
assert len(docs)==len(et.parse(d/'sitemap.xml').getroot())
n=0
models=set()
for path,s in docs.items():
 for l in re.findall('(?:href|src)="([^"]+)"',s):
  if l.startswith('https:'): continue
  a,_,b=l.partition('#')
  a=a or path
  if a.endswith('/'):
   assert a in docs,(path,a)
   if b:assert f'id="{b}"' in docs[a],(path,l)
  else: assert (d/a[1:]).is_file(),(path,l)
 if 'class="picks"' in s:
  n+=1
  schema=json.loads(s.split('application/ld+json">')[1].split('</script>')[0])
  names=[x['name'] for x in schema['itemListElement']]
  models.update(names)
  links=[url.parse_qs(url.urlparse(x).query)['k'][0] for x in re.findall('href="(https://www.amazon.com/[^"]+)"',s)]
  assert len(set(names))==5 and links==names*2
  assert s.count('class="test"')==5 and s.count('Check Current Price')==10
  assert 'View on Amazon' not in s and 'Source ·' not in s
  assert s.count('class="thumb"')==5
assert len(re.findall('<img ',docs['/categories/'].split('<main>')[1].split('</main>')[0]))==28
print(len(docs),n,len(models))
