import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
"""Recompute lip-sync quote spans in an episode's timing.json so dialogue that is split across several narration lines
(e.g. '"Okay.' / 'How?"') still counts as spoken. Word-level state machine over all lines in order.
usage: python tools/fix_quotes.py <episode>"""
import json, os, sys
E = os.path.join(epd(sys.argv[1]), 'timing.json')
d = json.load(open(E, encoding='utf-8'))
inq, changed = False, []
for l in d['lines']:
    spans, s0 = [], (l['words'][0]['s'] if inq and l['words'] else None)
    for w in l['words']:
        for ch in w['w']:
            if ch in '"“”':
                if not inq: inq, s0 = True, w['s']
                else: inq = False; spans.append([s0, w['e']]); s0 = None
    if inq and s0 is not None and l['words']: spans.append([s0, l['words'][-1]['e']])
    if spans != l.get('quotes'):
        changed.append(l['id']); l['quotes'] = spans; l['zoe'] = bool(spans) or l.get('zoe', False)
json.dump(d, open(E, 'w', encoding='utf-8'), ensure_ascii=False)
print('updated', len(changed), 'lines:', ' '.join(changed))
