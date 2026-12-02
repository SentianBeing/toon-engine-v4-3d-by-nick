"""Email the user when something is ready for review (Resend API). Never prints the key.
usage: python tools/notify.py "Subject" "Body text (plain; newlines ok)" [image_or_file_to_attach ...]"""
import base64, json, os, sys, urllib.request, urllib.error
HERE = os.path.dirname(os.path.abspath(__file__))
# config is local + git-ignored: env RESEND_API_KEY / NOTIFY_TO, or engine/resend_key.txt + engine/notify_to.txt (Resend test mode only mails the account's own address)
_rd = lambda f: open(os.path.join(HERE, '..', f), encoding='utf-8').read().strip() if os.path.exists(os.path.join(HERE, '..', f)) else ''
KEY = os.environ.get('RESEND_API_KEY') or _rd('resend_key.txt')
TO = os.environ.get('NOTIFY_TO') or _rd('notify_to.txt')
if not (KEY and TO): sys.exit('notify: no Resend key / address configured (optional - see SETUP.md). Skipped.')
subj, body = sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else ''
att = []
for p in sys.argv[3:]:
    if os.path.getsize(p) < 20e6: att.append({'filename': os.path.basename(p), 'content': base64.b64encode(open(p, 'rb').read()).decode()})
msg = {'from': 'Toon Engine <onboarding@resend.dev>', 'to': [TO], 'subject': subj, 'text': body}
if att: msg['attachments'] = att
r = urllib.request.Request('https://api.resend.com/emails', data=json.dumps(msg).encode(),
                           headers={'Authorization': 'Bearer ' + KEY, 'Content-Type': 'application/json', 'User-Agent': 'toon-engine-notify/1.0'})
try: print('sent', json.load(urllib.request.urlopen(r, timeout=60)).get('id'))
except urllib.error.HTTPError as e: sys.exit(f'mail failed: HTTP {e.code} {e.read()[:300]}')
