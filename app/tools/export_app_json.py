#!/usr/bin/env python3
"""Builds app.json from the site's own source: its palette and metrics out of style.css,
its content out of the copy the app already ships (assets/content.json, exported from App.tsx).

Run this after the site changes, then publish app.json next to the APK. The app fetches it at
launch and shows it from the next launch on, with no new APK.
"""
import json, re, sys, os, collections, datetime

SITE = os.environ.get('TFZ_SITE', '/home/sandbox/tfzsite/src')
APP = os.path.expanduser('~/native')
css = open(os.path.join(SITE, 'style.css'), encoding='utf-8').read()

# ---- palette: the seven blues, ordered dark to light, taken from the site's own usage
hexes = collections.Counter(h.upper() for h in re.findall(r'#([0-9a-fA-F]{6})\b', css))
palette = [h for h in hexes if h in ('223A5E','355982','4D79A8','6E9ECC','9FC0E3','D0E1F2','F3F8FD')]
order = ['223A5E','355982','4D79A8','6E9ECC','9FC0E3','D0E1F2','F3F8FD']
names = ['navy','mid','blue','light','pale','soft','paper']
colors = {}
for name, hx in zip(names, order):
    colors[name] = '#' + hx if hx in hexes else None

def rule(selector):
    m = re.search(re.escape(selector) + r'\s*\{([^}]*)\}', css)
    return m.group(1) if m else ''

def px(body, prop):
    m = re.search(prop + r':\s*([0-9.]+)px', body)
    return int(round(float(m.group(1)))) if m else None

root = rule('.root')
card = rule('.card')
chip = rule('.chip')
metrics = {
    'page': (px(root, 'padding-inline') or (re.search(r'padding:\s*0\s+([0-9]+)px', root) and int(re.search(r'padding:\s*0\s+([0-9]+)px', root).group(1)))),
    'gap': px(root, 'gap'),
    'cardRadius': px(card, 'border-radius'),
    'cardPad': px(card, 'padding'),
    'pillRadius': px(chip, 'border-radius'),
}
metrics = {k: v for k, v in metrics.items() if v}

content = json.load(open(os.path.join(APP, 'assets', 'content.json'), encoding='utf-8'))
doc = {
    'version': 1,
    'generated': datetime.datetime.utcnow().strftime('%Y-%m-%dT%H:%M:%SZ'),
    'source': 'style.css + App.tsx',
    'theme': {'colors': {k: v for k, v in colors.items() if v}, 'metrics': metrics},
    'content': content,
}
out = sys.argv[1] if len(sys.argv) > 1 else '/tmp/pubsite/app.json'
open(out, 'w', encoding='utf-8').write(json.dumps(doc, ensure_ascii=False, separators=(',', ':')))
print('wrote', out, os.path.getsize(out), 'bytes')
print('colors', doc['theme']['colors'])
print('metrics', metrics)
