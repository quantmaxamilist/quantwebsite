"""Builds src/data/*.json from the harvest of the old quantweb.co.uk (saved 7 Dec 2026).
Copy is verbatim from the old site except the owner-approved changes in CHANGES below.
Usage: python3 scripts/make-data.py <study-folder> [out-folder]"""
import json, re, sys, os, html, math
study = sys.argv[1]; out = sys.argv[2] if len(sys.argv) > 2 else os.path.join(os.path.dirname(__file__), '..', 'src', 'data'); os.makedirs(out, exist_ok=True)
P = json.load(open(f'{study}/pages.json'))

# Owner-approved copy changes (Jack, 7 Dec 2026): price from £550 to £650; "before our first call" -> "before you commit";
# "the person" -> "the people".
CHANGES = [
  ('We design and build your site in advance of our first call, so you see your new website before you commit.', 'We design your site before you commit, so you see your new website first.'),
  ('We design and build your site before our first call, so you see it before you commit.', 'We design your site before you commit, so you see it first.'),
  ('We design your site before our first call, so you see it before you commit.', 'We design your site before you commit, so you see it first.'),
  ('We design your site before our first call.', 'We design your site before you commit.'),
  ('Every site is designed before our first call,', 'Every site is designed before you commit,'),
  ('the person designing and building your site', 'the people designing and building your site'),
  ('the person building your site', 'the people building your site'),
  ('£550', '£650'), ('"price":"550"', '"price":"650"'),
]
# No prices anywhere (Jack, 8 Dec 2026: "we dont need to mention our prices at all"). Each rule cuts the price out of
# one of the old site's sentence patterns and keeps the rest of the sentence; the "How much does a website cost" questions
# are dropped whole (see is_cost), and the price is taken out of every Offer. The build stops if a £ sign survives.
NOPRICE = [
  (r'From £650, no monthly retainers', 'No monthly retainers'),
  (r'From £650, no retainers', 'No retainers'),
  (r', from £650\. No monthly retainers', '. No monthly retainers'),
  (r'and more\. From £650\.', 'and more.'),
  (r' from £650 — no monthly retainers,', ' with no monthly retainers,'),
  (r' — from £650, with no monthly retainers\.', ', with no monthly retainers.'),
  (r', from £650 with no monthly retainers\.', ', with no monthly retainers.'),
  (r' businesses from £650\.', ' businesses.'),
]
def fix(s):
    for a, b in CHANGES: s = s.replace(a, b)
    for a, b in NOPRICE: s = re.sub(a, b, s)
    return s
def is_cost(q): return bool(re.search(r'\bcosts?\b', q, re.I))
def noprice_ld(j):
    def walk(x):
        if isinstance(x, dict):
            x.pop('priceRange', None)
            if x.get('@type') == 'Offer':
                for k in ('price', 'priceCurrency'): x.pop(k, None)
                if '£' in x.get('description', ''): x.pop('description')
            if x.get('@type') == 'FAQPage': x['mainEntity'] = [q for q in x['mainEntity'] if not is_cost(q.get('name', ''))]
            for v in list(x.values()): walk(v)
            if x.get('offers') == {'@type': 'Offer'}: x.pop('offers')
        elif isinstance(x, list):
            for v in x: walk(v)
        return x
    return json.dumps(walk(json.loads(j)), ensure_ascii=False, separators=(',', ':'))
def plain(s): return html.unescape(re.sub(r'<[^>]+>', '', s))

def clients_of(slug):
    f = f"{study}/old-pages/{slug.replace('/', '__')}.html"
    h = open(f, encoding='utf-8', errors='ignore').read()
    m = re.search(r'<div class="eyebrow">(Local work[^<]*)</div><div class="client-list"[^>]*>(.*?)</div></div></div>', h, re.S)
    if not m: return None
    items = re.findall(r'<div class="client"><strong>(.*?)</strong><span>(.*?)</span>', m.group(2), re.S)
    return {'eyebrow': html.unescape(m.group(1)), 'items': [{'name': html.unescape(a), 'meta': html.unescape(re.sub(r'<!--.*?-->', '', b))} for a, b in items]}

areas = {}
for slug, d in P.items():
    if not slug.startswith('web-design'): continue
    secs = d['sections']; hero = secs[0]
    eb = hero.get('eyebrow', '')
    kind = 'index' if slug == 'web-design' else 'region' if 'Region' in eb else 'county' if 'County' in eb else 'town'
    hb = hero['blocks']
    page = {'slug': slug, 'kind': kind, 'title': d['title'], 'description': fix(d['description']), 'eyebrow': eb,
            'crumbs': hero.get('crumbs', []), 'crumbTail': (hero.get('crumb_tail') or [''])[-1],
            'h1': plain(next(b['html'] for b in hb if b['t'] == 'h1')),
            'lede': [fix(b['html']) for b in hb if b['t'] == 'p'],
            'heroLinks': [{'href': b['href'], 'text': b['text'].replace('→', '').strip()} for b in hb if b['t'] == 'a'],
            'blocks': [], 'jsonld': [noprice_ld(fix(j)) for j in d['jsonld'][1:]]}
    for s in secs[1:]:
        cls = s['class']; B = s['blocks']; e = s.get('eyebrow', '')
        h2 = next((plain(b['html']) for b in B if b['t'] == 'h2'), '')
        ps = [fix(b['html']) for b in B if b['t'] == 'p']
        links = [{'href': b['href'], 'label': (b['parts'][0] if b['parts'] and b['parts'][0] != '→' else b['text']).replace('→', '').strip(),
                  'sub': (b['parts'][1] if len(b['parts']) > 1 and b['parts'][1] != '→' else '')} for b in B if b['t'] == 'a']
        pairs = []
        hs = [i for i, b in enumerate(B) if b['t'] == 'h3']
        for i in hs:
            nxt = B[i + 1] if i + 1 < len(B) else None
            pairs.append({'q': plain(B[i]['html']), 'a': fix(nxt['html']) if nxt and nxt['t'] == 'p' else ''})
        if cls == 'services': page['blocks'].append({'type': 'services', 'eyebrow': e, 'h2': h2, 'items': pairs})
        elif cls == 'reviews': page['blocks'].append({'type': 'reviews', 'eyebrow': e, 'h2': h2, 'p': ps, 'links': links})
        elif cls == 'faq': page['blocks'].append({'type': 'faq', 'eyebrow': e, 'h2': h2, 'items': [x for x in pairs if not is_cost(x['q'])]})
        elif cls == 'cta': page['blocks'].append({'type': 'cta', 'eyebrow': e, 'h2': h2, 'p': ps, 'links': links})
        elif cls.startswith('county region-head'): page['blocks'].append({'type': 'region-head', 'eyebrow': e, 'h2': h2, 'href': next((b['href'] for b in B if b['t'] == 'a'), '')})
        elif cls == 'county' and (h2 or any(b['t'] == 'h3' for b in B)):
            hd = h2 or next(plain(b['html']) for b in B if b['t'] == 'h3')
            sub = next((b['text'] for b in B if b['t'] == 'span'), '')
            page['blocks'].append({'type': 'county', 'h2': hd, 'level': 2 if h2 else 3, 'sub': sub, 'p': ps, 'links': links})
        elif cls == 'county': page['blocks'].append({'type': 'links', 'eyebrow': e, 'links': links})
        else:
            blk = {'type': 'prose', 'eyebrow': e, 'h2': h2, 'p': ps}
            c = clients_of(slug)
            if c: blk['clients'] = c
            page['blocks'].append(blk)
    areas[slug] = page

# town geo from the old site's own structured data
T = json.load(open(f'{study}/towns-geo.json'))
coast = json.load(open(f'{study}/../geo/coast.json'))
def rdp(pts, eps):
    if len(pts) < 3: return pts
    (x1, y1), (x2, y2) = pts[0], pts[-1]; dmax = 0; idx = 0
    L = math.hypot(x2 - x1, y2 - y1) or 1e-9
    for i in range(1, len(pts) - 1):
        x0, y0 = pts[i]; dd = abs((y2 - y1) * x0 - (x2 - x1) * y0 + x2 * y1 - y2 * x1) / L
        if dd > dmax: dmax = dd; idx = i
    if dmax > eps: return rdp(pts[:idx + 1], eps)[:-1] + rdp(pts[idx:], eps)
    return [pts[0], pts[-1]]
def simplify(v, eps, minarea, clipw, cliph):
    sys.setrecursionlimit(20000); dout = ''; n = 0
    for ring in v['d'].split('Z'):
        if not ring: continue
        pts = [tuple(map(float, p.split(','))) for p in ring.lstrip('M').split('L')]
        xs = [p[0] for p in pts]; ys = [p[1] for p in pts]
        if max(xs) < -40 or min(xs) > clipw + 40 or max(ys) < -40 or min(ys) > cliph + 40: continue
        if (max(xs) - min(xs)) * (max(ys) - min(ys)) < minarea: continue
        # split a closed ring in two so rdp has distinct ends
        mid = len(pts) // 2
        s = rdp(pts[:mid + 1], eps)[:-1] + rdp(pts[mid:], eps)
        # clamp far-off points to keep the path short
        s = [(max(-60, min(clipw + 60, x)), max(-60, min(cliph + 60, y))) for x, y in s]
        dedup = [s[0]] + [p for i, p in enumerate(s[1:]) if p != s[i]]
        dout += 'M' + 'L'.join(f'{x:.1f},{y:.1f}'.replace('.0,', ',').rstrip('0').rstrip('.') if False else f'{round(x,1):g},{round(y,1):g}' for x, y in dedup) + 'Z'; n += len(dedup)
    return dout, n
w = coast['wales']; u = coast['uk']
wd, wn = simplify(w, 0.55, 30, w['width'], w['height']); ud, un = simplify(u, 0.7, 60, u['width'], u['height'])
def proj(v, lon, lat):
    lon0, lat0, lon1, lat1 = v['bbox']; return [round((lon - lon0) * v['k'] * v['sx'], 1), round((lat1 - lat) * v['sx'], 1)]
towns = []
for slug, t in T.items():
    if t.get('geo'):
        x, y = proj(w, t['geo']['longitude'], t['geo']['latitude'])
        towns.append({'slug': slug.split('/')[-1], 'name': t['name'], 'county': t['in'], 'x': x, 'y': y})
# business locations as stated on each client's own site / the old case studies (town or county level only)
clients_ll = {'goldtrop': ('Pembrokeshire', -4.97, 51.80), 'jaggerz': ('Narberth', -4.7436, 51.7989), 'voyager': ('Wrexham', -2.993, 53.046), 'dreamhome': ('Wakefield', -1.497, 53.683),
  'vector': ('London', -0.128, 51.507), 'rs1': ('London', -0.20, 51.50), 'scarlatt': ('Cheshire', -2.52, 53.19), 'ecoheat': ('Lancashire', -2.6, 53.85), 'loughside': ('Fermanagh', -7.632, 54.344)}
ukpts = [{'slug': k, 'place': v[0], 'xy': proj(u, v[1], v[2])} for k, v in clients_ll.items()]
geo = {'wales': {'w': w['width'], 'h': w['height'], 'd': wd}, 'uk': {'w': u['width'], 'h': u['height'], 'd': ud}, 'towns': towns, 'clients': ukpts}

# map highlights per page
county_towns = {}
for t in towns: county_towns.setdefault(t['county'], []).append(t['slug'])
for slug, pg in areas.items():
    if pg['kind'] == 'town': pg['highlight'] = [slug.split('/')[-1]]
    elif pg['kind'] == 'index': pg['highlight'] = [t['slug'] for t in towns]
    else:
        hs = []
        for b in pg['blocks']:
            if b['type'] == 'county':
                for l in b['links']:
                    s = l['href'].split('/')[-1]
                    if any(t['slug'] == s for t in towns): hs.append(s)
        pg['highlight'] = sorted(set(hs))

left = [k for k, v in areas.items() if '£' in json.dumps(v, ensure_ascii=False)]
assert not left, ('price left on', left[:5])
json.dump(areas, open(f'{out}/areas.json', 'w'), ensure_ascii=False)
json.dump(geo, open(f'{out}/geo.json', 'w'), ensure_ascii=False)
# business graph: UK added to areaServed (Jack, 8 Dec 2026); the FAQPage node is dropped because the homepage
# now writes its own FAQ schema from the questions it actually shows (src/pages/index.astro)
biz = json.loads(noprice_ld(fix(P['index']['jsonld'][0])))
biz['@graph'] = [n for n in biz['@graph'] if n.get('@type') != 'FAQPage']
for n in biz['@graph']:
    if isinstance(n.get('areaServed'), list): n['areaServed'].insert(0, {'@type': 'Country', 'name': 'United Kingdom'})
json.dump({'business': json.dumps(biz, ensure_ascii=False, separators=(',', ':'))}, open(f'{out}/schema.json', 'w'), ensure_ascii=False)
# privacy page, verbatim
pv = P['privacy']; blocks = []
h = open(f'{study}/old-pages/privacy.html', encoding='utf-8', errors='ignore').read()
main = re.search(r'<main.*?</main>', h, re.S).group(0)
for m in re.finditer(r'<(h1|h2|h3|p|li)\b[^>]*>(.*?)</\1>', main, re.S):
    t = re.sub(r'<!--.*?-->', '', m.group(2)); t = re.sub(r'<(?!/?(a|strong|em)\b)[^>]+>', '', t); t = re.sub(r'<a\b[^>]*?href="([^"]*)"[^>]*>', r'<a href="\1">', t)
    if t.strip(): blocks.append({'t': m.group(1), 'html': t.strip()})
json.dump({'title': pv['title'], 'description': pv['description'], 'blocks': blocks}, open(f'{out}/privacy.json', 'w'), ensure_ascii=False)
# measured Lighthouse (mobile), best of two runs, 7 Dec 2026
lh = {}
for line in open(f'{study}/lh/summary.jsonl'):
    if not line.startswith('{'): continue
    r = json.loads(line); runs = [x for x in r['runs'] if 'perf' in x]
    if runs:
        b = max(runs, key=lambda x: x['perf']); lh[r['name']] = {k: b[k] for k in ('perf', 'a11y', 'bp', 'seo', 'lcp', 'cls', 'bytes')}; lh[r['name']]['date'] = b['when'][:10]; lh[r['name']]['url'] = b['url']
json.dump(lh, open(f'{out}/lighthouse.json', 'w'), indent=1)
print('areas', len(areas), '| towns', len(towns), '| coast pts', wn, len(wd), '| uk pts', un, len(ud), '| privacy blocks', len(blocks))
print({k: (v['perf'], v['a11y'], v['bp'], v['seo']) for k, v in lh.items()})
a = areas['web-design/tenby']; print(a['h1'], '|', a['lede'][0][-120:], '|', [b['type'] for b in a['blocks']], a['blocks'][0].get('clients'))
