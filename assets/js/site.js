(function () {
  'use strict';

  var header = document.querySelector('.site-header');
  var progress = document.querySelector('.read-progress span');
  var prose = document.querySelector('.layout-post .prose');

  function onScroll() {
    var y = window.scrollY || window.pageYOffset;
    if (header) header.classList.toggle('is-scrolled', y > 4);
    if (progress && prose) {
      var rect = prose.getBoundingClientRect();
      var total = prose.offsetHeight - window.innerHeight * 0.6;
      var done = Math.min(Math.max(-rect.top + 80, 0), Math.max(total, 1));
      progress.style.transform = 'scaleX(' + (done / Math.max(total, 1)).toFixed(4) + ')';
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('resize', onScroll);
  onScroll();

  var LANG_NAMES = { c: 'C', cpp: 'C++', diff: 'diff', sh: 'shell', bash: 'bash', shell: 'shell', console: 'console',
    plaintext: 'text', text: 'text', py: 'python', python: 'python', js: 'javascript', asm: 'asm', nasm: 'asm' };

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy') ? resolve() : reject(); } catch (e) { reject(e); }
      document.body.removeChild(ta);
    });
  }

  var COPY_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><rect x="5.5" y="5.5" width="8" height="8" rx="1.6" fill="none" stroke="currentColor" stroke-width="1.3"/><path d="M10.5 3.5v-.4A1.6 1.6 0 0 0 8.9 1.5H3.1A1.6 1.6 0 0 0 1.5 3.1v5.8a1.6 1.6 0 0 0 1.6 1.6h.4" fill="none" stroke="currentColor" stroke-width="1.3"/></svg>';
  var CHECK_ICON = '<svg viewBox="0 0 16 16" width="13" height="13" aria-hidden="true"><path d="M3 8.5l3 3 7-7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';

  function renderDiff(code) {
    var lines = code.textContent.replace(/\n$/, '').split('\n');
    var frag = document.createDocumentFragment();
    lines.forEach(function (line) {
      var el = document.createElement('span');
      var c = line.charAt(0);
      el.className = 'dline' +
        (/^(\+\+\+|---) /.test(line) || /^(diff|index) /.test(line) ? ' dline-meta' :
         /^@@/.test(line) ? ' dline-hunk' : c === '+' ? ' dline-add' : c === '-' ? ' dline-del' : '');
      el.textContent = line + '\n';
      frag.appendChild(el);
    });
    code.textContent = '';
    code.appendChild(frag);
    code.classList.add('diff-lines');
  }

  document.querySelectorAll('.prose div.highlighter-rouge, .prose figure.highlight').forEach(function (block) {
    var pre = block.querySelector('pre');
    if (!pre || block.classList.contains('code-card')) return;

    var lang = 'text';
    var m = (block.className.match(/language-([\w+-]+)/) || pre.className.match(/language-([\w+-]+)/));
    if (m) lang = m[1];
    var label = LANG_NAMES[lang] || lang;

    if (lang === 'diff') renderDiff(pre.querySelector('code') || pre);

    block.classList.add('code-card');
    var head = document.createElement('div');
    head.className = 'code-head';
    head.innerHTML = '<span class="code-lang"></span><button type="button" class="copy-btn" aria-label="Copy code">' + COPY_ICON + '<span>Copy</span></button>';
    head.querySelector('.code-lang').textContent = label;
    block.insertBefore(head, block.firstChild);

    var btn = head.querySelector('.copy-btn');
    var timer;
    btn.addEventListener('click', function () {
      var code = pre.querySelector('code') || pre;
      copyText(code.innerText.replace(/\n$/, '')).then(function () {
        btn.classList.add('is-copied');
        btn.innerHTML = CHECK_ICON + '<span>Copied</span>';
        clearTimeout(timer);
        timer = setTimeout(function () {
          btn.classList.remove('is-copied');
          btn.innerHTML = COPY_ICON + '<span>Copy</span>';
        }, 1600);
      }, function () {});
    });
  });

  if (!prose) return;

  var headings = Array.prototype.slice.call(prose.querySelectorAll('h1[id], h2[id]'))
    .filter(function (h) { return !h.closest('details'); });

  headings.concat(Array.prototype.slice.call(prose.querySelectorAll('h3[id]'))).forEach(function (h) {
    var a = document.createElement('a');
    a.className = 'heading-anchor';
    a.href = '#' + h.id;
    a.setAttribute('aria-label', 'Link to this section');
    a.textContent = '#';
    h.insertBefore(a, h.firstChild);
  });

  if (headings.length < 3) return;

  var top = headings[0].tagName;
  var hasMixed = headings.some(function (h) { return h.tagName !== top; });

  function buildList() {
    var ol = document.createElement('ol');
    headings.forEach(function (h) {
      var li = document.createElement('li');
      var a = document.createElement('a');
      a.href = '#' + h.id;
      a.textContent = h.textContent.replace(/^#/, '').trim();
      a.dataset.target = h.id;
      if (hasMixed && h.tagName !== top) a.className = 'lvl-2';
      li.appendChild(a);
      ol.appendChild(li);
    });
    return ol;
  }

  var grid = document.querySelector('.post-grid');
  var side = document.querySelector('.toc-side');
  var inline = document.querySelector('.toc-inline');
  if (side) { side.querySelector('.toc-list').appendChild(buildList()); side.hidden = false; }
  if (inline) { inline.querySelector('.toc-list').appendChild(buildList()); inline.hidden = false; }
  if (grid) grid.classList.add('has-toc');

  var links = Array.prototype.slice.call(document.querySelectorAll('.toc-list a'));
  var sideList = side && side.querySelector('.toc-side-inner');
  var currentId = null;

  function setCurrent(id) {
    if (id === currentId) return;
    currentId = id;
    links.forEach(function (a) {
      var on = a.dataset.target === id;
      a.classList.toggle('is-current', on);
      if (on && sideList && sideList.contains(a)) {
        var r = a.getBoundingClientRect(), box = sideList.getBoundingClientRect();
        if (r.top < box.top + 20 || r.bottom > box.bottom - 20) {
          sideList.scrollTop += r.top - box.top - box.height / 3;
        }
      }
    });
  }

  function spy() {
    var line = 120, id = headings[0].id;
    for (var i = 0; i < headings.length; i++) {
      if (headings[i].getBoundingClientRect().top - line <= 0) id = headings[i].id; else break;
    }
    setCurrent(id);
  }

  var ticking = false;
  window.addEventListener('scroll', function () {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { spy(); ticking = false; });
  }, { passive: true });
  spy();

  if (inline) {
    inline.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', function () { inline.open = false; });
    });
  }
})();
