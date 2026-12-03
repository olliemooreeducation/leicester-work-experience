#!/usr/bin/env python3
"""Lock (encrypt) the staff pages for the public site, or unlock them again.

The readable sources live in staff-src/, which is never committed.
Only the encrypted versions are published.

  Lock:    STAFF_PASSWORD='...' python3 tools/build_staff.py
  Unlock:  STAFF_PASSWORD='...' python3 tools/build_staff.py --unlock
           (rebuilds staff-src/ from the published files, e.g. on a new computer)

Needs: pip install cryptography
"""
import base64, html, json, os, re, sys
from pathlib import Path
from cryptography.hazmat.primitives.ciphers.aead import AESGCM
from cryptography.hazmat.primitives.kdf.pbkdf2 import PBKDF2HMAC
from cryptography.hazmat.primitives import hashes

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / 'staff-src'
PAGES = ['staff.html', 'staff-run-sheet.html', 'staff-risk-answers.html', 'staff-timekeeper.html']
FILES = {}  # extra non-HTML files to encrypt, e.g. {'notes.pdf': 'notes.json'}
ITER = 310000

GATE = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="robots" content="noindex">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Staff area · TechFirst</title>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap" rel="stylesheet">
<link rel="stylesheet" href="assets/site.css">
<style>
.gate{max-width:460px;margin:8vh auto 0;background:var(--card);border:2px solid var(--line);border-radius:20px;padding:30px}
.gate h1{font-size:30px;margin:0 0 6px}
.gate input{width:100%;font:inherit;border:2px solid var(--line);border-radius:10px;padding:12px 14px;margin:14px 0 12px}
.gate input:focus{outline:3px solid var(--c);border-color:var(--p)}
.gate .btn{width:100%}
#gate-msg{min-height:1.5em;color:var(--sub);margin:12px 0 0}
</style>
</head>
<body data-page="staff">
<main>
  <form class="gate" id="gate" hidden>
    <p class="kicker">Staff area</p>
    <h1>For college staff</h1>
    <p>Enter the staff password to continue.</p>
    <label for="pw" class="sr-only" style="position:absolute;left:-9999px">Password</label>
    <input id="pw" type="password" autocomplete="current-password" required>
    <button class="btn" type="submit">Unlock</button>
    <p id="gate-msg" role="status"></p>
    <p style="margin:6px 0 0"><a href="index.html">← Back to the student site</a></p>
  </form>
  <noscript><p>This page needs JavaScript turned on.</p></noscript>
</main>
<script type="application/json" id="staff-box">__BOX__</script>
<script src="assets/common.js"></script>
<script src="assets/staff-gate.js"></script>
</body>
</html>
"""


def b64(b): return base64.b64encode(b).decode()


def key_for(password, salt):
    kdf = PBKDF2HMAC(algorithm=hashes.SHA256(), length=32, salt=salt, iterations=ITER)
    return kdf.derive(password.encode())


def seal(data, key, salt):
    iv = os.urandom(12)
    return {'v': 1, 'iter': ITER, 'salt': b64(salt), 'iv': b64(iv), 'ct': b64(AESGCM(key).encrypt(iv, data, None))}


def unseal(box, password):
    key = key_for(password, base64.b64decode(box['salt']))
    return AESGCM(key).decrypt(base64.b64decode(box['iv']), base64.b64decode(box['ct']), None)


def main():
    password = os.environ.get('STAFF_PASSWORD')
    if not password:
        sys.exit('Set STAFF_PASSWORD first.')
    if '--unlock' in sys.argv:
        SRC.mkdir(exist_ok=True)
        for name in PAGES:
            m = re.search(r'id="staff-box">(.*?)</script>', (ROOT / name).read_text(), re.S)
            (SRC / name).write_bytes(unseal(json.loads(m.group(1)), password))
        for src, out in FILES.items():
            (SRC / src).write_bytes(unseal(json.loads((ROOT / out).read_text()), password))
        print('Unlocked into', SRC)
        return
    salt = os.urandom(16)  # one salt per build, shared by every staff file, so one unlock opens them all
    key = key_for(password, salt)
    for name in PAGES:
        box = json.dumps(seal((SRC / name).read_bytes(), key, salt)).replace('</', '<\\/')
        (ROOT / name).write_text(GATE.replace('__BOX__', box))
    for src, out in FILES.items():
        (ROOT / out).write_text(json.dumps(seal((SRC / src).read_bytes(), key, salt)))
    print('Locked:', ', '.join(PAGES + list(FILES.values())))


if __name__ == '__main__':
    main()
