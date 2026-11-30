#!/usr/bin/env python3
"""Check portable page links, metadata, fragments and visible FAQ/schema parity."""
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit, unquote
import json, re, xml.etree.ElementTree as ET

ROOT=Path(__file__).resolve().parents[1]/'dist'
class Page(HTMLParser):
 def __init__(self,text):
  super().__init__();self.links=[];self.ids=[];self.h1=0;self.titles=0;self.canonical=[];self.description=[];self.ld=[];self._ld=False;self.buf='';self.feed(text)
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if 'id'in a:self.ids.append(a['id'])
  if tag=='h1':self.h1+=1
  if tag=='title':self.titles+=1
  if tag=='link'and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
  if tag=='meta'and a.get('name')=='description':self.description.append(a.get('content'))
  if tag=='script'and a.get('type')=='application/ld+json':self._ld=True;self.buf=''
  for k in ['href','src']:
   if a.get(k):self.links.append(a[k])
 def handle_data(self,data):
  if self._ld:self.buf+=data
 def handle_endtag(self,tag):
  if tag=='script'and self._ld:self.ld.append(json.loads(self.buf));self._ld=False

pages={p.name:Page(p.read_text())for p in ROOT.glob('*.html') if not p.name.startswith('_qa')}
checks=0
for name,p in pages.items():
 assert p.h1==1,(name,'H1',p.h1)
 assert p.titles==1,(name,'title')
 assert len(p.ids)==len(set(p.ids)),(name,'duplicate IDs')
 assert len(p.description)==1 and p.description[0],(name,'description')
 expected='https://darendeadopen.com/'+(''if name=='index.html'else name)
 assert p.canonical==[expected],(name,'canonical',p.canonical)
 assert p.ld and all(x['@context']=='https://schema.org'for x in p.ld)
 for href in p.links:
  u=urlsplit(href)
  if u.scheme or u.netloc:continue
  path=unquote(u.path)
  target=ROOT/(path or name)
  if path.endswith('/')or path=='.':target=ROOT/'index.html'
  assert target.is_file(),(name,'missing',href)
  if u.fragment and target.suffix=='.html':assert unquote(u.fragment)in pages[target.name].ids,(name,'fragment',href)
  checks+=1
 text=(ROOT/name).read_text()
 for g in p.ld[0]['@graph']:
  if g['@type']=='FAQPage':
   for q in g['mainEntity']:
    from html import escape
    assert escape(q['name'])in text and escape(q['acceptedAnswer']['text'])in text,(name,'FAQ/schema mismatch')
 assert 'aggregateRating'not in text and 'Review"'not in text,(name,'unverified review')

for css in [ROOT/'assets/styles.css',ROOT/'assets/fonts/font.css']:
 for raw in re.findall(r'url\([\'\"]?([^\)\'\"]+)',css.read_text()):
  if raw.startswith('data:'):continue
  assert (css.parent/raw).is_file(),('CSS asset',raw)
xml=ET.parse(ROOT/'sitemap.xml');urls=[x.text for x in xml.findall('.//{*}loc')]
assert len(urls)==11 and len(urls)==len(set(urls))
assert 'https://darendeadopen.com/'in urls
assert not any('gizlilik'in u or '404'in u for u in urls)
assert all(u.startswith('https://darendeadopen.com/')for u in urls)
print(f'PASS: {len(pages)} pages, {checks} local links/assets, canonical metadata, JSON-LD, FAQ parity and {len(urls)} sitemap URLs.')
