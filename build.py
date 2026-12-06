# Baut die ausgelieferte index.html aus app.html.
#   Pages:  python3 build.py ../app.html                       -> index.html (mit Firebase-Skripten)
#   Server: python3 build.py ../app.html --server -o ../server/public/index.html
# In beiden Fällen: Manifest-/Icon-Tags einfügen und Google Fonts durch fonts/fonts.css ersetzen.
# app.html selbst bleibt unverändert (die claude.ai-Version lädt die Schriften weiter von Google).
import sys, re, argparse
ap = argparse.ArgumentParser()
ap.add_argument('src', nargs='?', default='../app.html')
ap.add_argument('--server', action='store_true', help='Server-Version (ohne Firebase)')
ap.add_argument('-o', '--out', default='index.html')
a = ap.parse_args()

s = open(a.src, encoding='utf-8').read()

if not a.server:
    tags = '<script src="js/firebase-config.js"></script>\n<script src="js/net.js"></script>\n'
    i = s.rfind('<script>')
    assert i > 0, 'kein <script>-Block gefunden'
    s = s[:i] + tags + s[i:]

head = ('<link rel="manifest" href="manifest.webmanifest"><link rel="apple-touch-icon" href="icons/icon-180.png">'
        '<meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Mordsdinner">\n'
        '<link rel="stylesheet" href="fonts/fonts.css">\n')
fonts = re.compile(r'(?:<link rel="preconnect"[^>]*>\s*)+<link href="https://fonts\.googleapis\.com/css2\?family=DM\+Serif[^>]*>\n?')
s, n = fonts.subn(lambda m: head, s, count=1)
assert n == 1, 'Google-Fonts-Link im <head> nicht gefunden – hat sich app.html geändert?'
assert 'fonts.googleapis.com/css2?family=DM+Serif' not in s

open(a.out, 'w', encoding='utf-8', newline='').write(s)
print(a.out, 'gebaut', '(Server)' if a.server else '(Pages)')
