# print mid-times of lines (comma list) for --stills: python tools/mids.py <ep> M001 M042 [skip...]
import json, sys
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from eppath import epd, ROOT as EP_ROOT
t = json.load(open(os.path.join(epd(sys.argv[1]), 'timing.json'))); a, b = sys.argv[2], sys.argv[3]; skip = set(sys.argv[4:])
print(','.join(f"{l['start'] + (l['end'] - l['start']) * 0.55:.2f}" for l in t['lines'] if a <= l['id'] <= b and l['id'] not in skip))
