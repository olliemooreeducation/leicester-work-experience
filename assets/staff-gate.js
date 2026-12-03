/* Staff area lock.
   Staff pages are published encrypted (AES-GCM, key from the password via PBKDF2).
   Nothing readable is in the page until the right password is typed.
   The unlocked key is kept for this browser tab only (sessionStorage), so moving
   between staff pages doesn't ask again. Closing the tab locks it. */
(function () {
  var KEY_NAME = 'tf-staff-k';

  function b64ToBytes(b64) {
    var bin = atob(b64), out = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) out[i] = bin.charCodeAt(i);
    return out;
  }
  function bytesToB64(bytes) {
    var s = '', b = new Uint8Array(bytes);
    for (var i = 0; i < b.length; i++) s += String.fromCharCode(b[i]);
    return btoa(s);
  }

  function deriveKey(password, salt, iter) {
    var enc = new TextEncoder();
    return crypto.subtle.importKey('raw', enc.encode(password), 'PBKDF2', false, ['deriveKey'])
      .then(function (base) {
        return crypto.subtle.deriveKey(
          { name: 'PBKDF2', salt: b64ToBytes(salt), iterations: iter, hash: 'SHA-256' },
          base, { name: 'AES-GCM', length: 256 }, true, ['decrypt']);
      });
  }

  function savedKey() {
    var raw;
    try { raw = sessionStorage.getItem(KEY_NAME); } catch (e) { return Promise.resolve(null); }
    if (!raw) return Promise.resolve(null);
    var parts = raw.split(':'); // salt:key
    return crypto.subtle.importKey('raw', b64ToBytes(parts[1]), 'AES-GCM', true, ['decrypt'])
      .then(function (k) { return { salt: parts[0], key: k }; });
  }

  function remember(salt, key) {
    return crypto.subtle.exportKey('raw', key).then(function (raw) {
      try { sessionStorage.setItem(KEY_NAME, salt + ':' + bytesToB64(raw)); } catch (e) {}
    });
  }

  function decryptWith(key, box) {
    return crypto.subtle.decrypt({ name: 'AES-GCM', iv: b64ToBytes(box.iv) }, key, b64ToBytes(box.ct));
  }

  /* Decrypt a box using the saved key, or a password if given. Resolves to an ArrayBuffer. */
  function open(box, password) {
    var p = password
      ? deriveKey(password, box.salt, box.iter).then(function (k) { return { salt: box.salt, key: k }; })
      : savedKey();
    return p.then(function (s) {
      if (!s || s.salt !== box.salt) throw new Error('locked');
      return decryptWith(s.key, box).then(function (buf) {
        return (password ? remember(s.salt, s.key) : Promise.resolve()).then(function () { return buf; });
      });
    });
  }

  function lock() { try { sessionStorage.removeItem(KEY_NAME); } catch (e) {} }

  window.TFStaff = { open: open, lock: lock };

  /* Gate pages: <script type="application/json" id="staff-box"> holds the encrypted page. */
  var boxEl = document.getElementById('staff-box');
  if (!boxEl) return;
  var box = JSON.parse(boxEl.textContent);
  var form = document.getElementById('gate');
  var input = document.getElementById('pw');
  var msg = document.getElementById('gate-msg');

  /* Swap the unlocked page in, then run its scripts in order. */
  function show(buf) {
    var doc = new DOMParser().parseFromString(new TextDecoder().decode(buf), 'text/html');
    document.title = doc.title;
    document.head.innerHTML = doc.head.innerHTML;
    Array.prototype.forEach.call(doc.body.attributes, function (a) { document.body.setAttribute(a.name, a.value); });
    var scripts = Array.prototype.slice.call(doc.body.querySelectorAll('script'));
    scripts.forEach(function (s) { s.remove(); });
    document.body.innerHTML = doc.body.innerHTML;
    window.scrollTo(0, 0);
    (function next(i) {
      if (i >= scripts.length) return;
      var old = scripts[i], s = document.createElement('script');
      if (old.src) {
        s.src = old.getAttribute('src');
        s.onload = s.onerror = function () { next(i + 1); };
        document.body.appendChild(s);
      } else {
        s.textContent = old.textContent;
        document.body.appendChild(s);
        next(i + 1);
      }
    })(0);
  }

  open(box).then(show, function () {
    form.hidden = false;
    input.focus();
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    msg.textContent = 'Checking…';
    open(box, input.value).then(show, function () {
      msg.textContent = 'That password didn’t work. Check with Ollie or Matthew.';
      input.select();
    });
  });
})();
