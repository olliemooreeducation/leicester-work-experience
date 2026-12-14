/* Pitch template links. Paste Canva TEMPLATE links here (Share > See all > Template link),
   never the edit link, or students will edit the master copy. Empty = "coming soon" message. */
window.TF_TEMPLATES = {
  l2: 'https://canva.link/ttv2fivspurmly7',
  l3: 'https://canva.link/slif8itln8zqjmn'
};

/* Shared header, footer and helpers for every page.
   Each page sets <body data-page="..."> so the right nav item is highlighted. */
(function () {
  var NAV = [
    ['index.html', 'All resources', 'hub'],
    ['explorer.html', 'Employers', 'explorer'],
    ['createai.html', 'CreateAI', 'createai'],
    ['copilot.html', 'Copilot', 'copilot'],
    ['slide-helper.html', 'Slide helper', 'helper'],
    ['brand-kits.html', 'Brand kits', 'brand'],
    ['risk-check.html', 'Risk Check', 'risk'],
    ['checklist.html', 'Checklist', 'checklist']
  ];
  var page = document.body.getAttribute('data-page') || '';

  var top = document.createElement('header');
  top.className = 'top';
  top.innerHTML = '<div class="in"><a href="index.html" aria-label="All resources"><img class="logo" src="assets/techfirst-white.png" alt="TechFirst. Funded by UK Government"></a>' +
    '<nav aria-label="Pages">' + NAV.map(function (n) {
      return '<a class="pill' + (n[2] === page ? ' on' : '') + '" href="' + n[0] + '">' + n[1] + '</a>';
    }).join('') + '</nav></div>';
  document.body.insertBefore(top, document.body.firstChild);

  var foot = document.createElement('footer');
  foot.className = 'foot';
  foot.innerHTML = '<div class="in"><span>TechFirst AI Apprenticeship Pathway · Work Experience Week</span>' +
    '<span class="logos"><img src="assets/in4-purple.svg" alt="IN4 Group"><img src="assets/mega-colour.png" alt="MEGA"></span>' +
    '<a class="staff-link" href="staff.html">Staff</a></div>';
  document.body.appendChild(foot);
})();

window.TF = {
  load: function (key, fallback) {
    try { var v = localStorage.getItem(key); return v ? JSON.parse(v) : fallback; } catch (e) { return fallback; }
  },
  save: function (key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {}
  },
  esc: function (s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  },
  copy: function (text, btn) {
    var done = function () {
      var old = btn.textContent; btn.textContent = 'Copied'; setTimeout(function () { btn.textContent = old; }, 1600);
    };
    try {
      navigator.clipboard.writeText(text).then(done, function () { fallback(); });
    } catch (e) { fallback(); }
    function fallback() {
      var ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {} document.body.removeChild(ta);
    }
  },
  /* L2 / L3 switch: any .seg[data-level] toggles class lvl-l3 on <body>, remembered per device. Default is Level 3 (Week 2); the key was renamed so laptops that chose Level 2 last week start on Level 3. */
  /* Fills any [data-template="l2|l3"] element: a link button if the URL is set, otherwise a holding message */
  templates: function () {
    document.querySelectorAll('[data-template]').forEach(function (el) {
      var url = (window.TF_TEMPLATES || {})[el.dataset.template];
      el.innerHTML = url
        ? '<a class="btn" href="' + TF.esc(url) + '" target="_blank" rel="noopener">' + TF.esc(el.dataset.label || 'Open the template') + ' ↗</a>'
        : '<span class="tag grey">Link coming soon. Ask your teacher.</span>';
    });
  },
  levels: function () {
    var segs = document.querySelectorAll('.seg[data-level]');
    var lvl = TF.load('tf-level-l3week', 'l3');
    function apply() {
      document.body.classList.toggle('lvl-l3', lvl === 'l3');
      segs.forEach(function (s) {
        s.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.l === lvl); });
      });
    }
    segs.forEach(function (s) {
      s.addEventListener('click', function (e) {
        var b = e.target.closest('button'); if (!b) return;
        lvl = b.dataset.l; TF.save('tf-level-l3week', lvl); apply();
      });
    });
    apply();
  }
};

TF.templates();
