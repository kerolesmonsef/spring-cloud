/* Security (Berkeley CS 161) learning path: shared behaviour. Copied from Kafka/learning.
   PAGES is the single list of lessons. To publish a new page: create the file, set ready: true. */
const PAGES = [
  { file: 'index.html', n: '', title: 'Start here', ready: true },
  { file: '01-phone-security.html', n: '1', title: 'Phone security', ready: true },
  { file: '02-security-principles.html', n: '2', title: 'Security principles', ready: true },
  { file: '03-program-memory.html', n: '3', title: 'How a program uses memory', ready: true },
  { file: '04-memory-bugs.html', n: '4', title: 'Memory safety bugs', ready: true },
  { file: '05-memory-bugs-2.html', n: '5', title: 'More memory bugs', ready: false },
  { file: '06-memory-defences.html', n: '6', title: 'Defences for memory bugs', ready: false },
  { file: '07-intro-crypto.html', n: '7', title: 'Introduction to cryptography', ready: false },
  { file: '08-block-ciphers.html', n: '8', title: 'One-time pads & block ciphers', ready: false },
  { file: '09-cipher-modes.html', n: '9', title: 'Block cipher modes', ready: false },
  { file: '10-hashes-macs.html', n: '10', title: 'Hashes & MACs', ready: false },
  { file: '11-key-exchange.html', n: '11', title: 'Randomness & key exchange', ready: false },
  { file: '12-public-key.html', n: '12', title: 'Public keys & signatures', ready: false },
  { file: '13-certificates-passwords.html', n: '13', title: 'Certificates & passwords', ready: false },
  { file: '14-web-intro.html', n: '14', title: 'Introduction to the web', ready: false },
  { file: '15-cookies-csrf.html', n: '15', title: 'Cookies & CSRF', ready: false },
  { file: '16-xss.html', n: '16', title: 'XSS & UI attacks', ready: false },
  { file: '17-sql-injection.html', n: '17', title: 'SQL injection & CAPTCHAs', ready: false },
  { file: '18-networking-intro.html', n: '18', title: 'Introduction to networking', ready: false },
  { file: '19-low-level-attacks.html', n: '19', title: 'Low-level network attacks', ready: false },
  { file: '20-tcp-udp.html', n: '20', title: 'BGP, TCP & UDP', ready: false },
  { file: '21-tls.html', n: '21', title: 'TLS', ready: false },
  { file: '22-dns.html', n: '22', title: 'DNS', ready: false },
  { file: '23-dnssec.html', n: '23', title: 'DNSSEC', ready: false },
  { file: '24-dos-firewalls.html', n: '24', title: 'Denial of service & firewalls', ready: false },
  { file: '25-intrusion-detection.html', n: '25', title: 'Intrusion detection', ready: false },
  { file: '26-ai-security.html', n: '26', title: 'ML / AI security', ready: false },
  { file: '27-anonymity-tor.html', n: '27', title: 'Anonymity & Tor', ready: false },
];

const store = {
  get(k) { try { return localStorage.getItem('cs161lp:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('cs161lp:' + k, v); } catch (e) { /* storage blocked: page still works */ } },
};

const here = (location.pathname.split('/').pop() || 'index.html');
const idx = PAGES.findIndex(p => p.file === here);

/* ---------- theme ---------- */
(function () {
  const saved = store.get('theme');
  if (saved) document.documentElement.setAttribute('data-theme', saved);
})();
function toggleTheme() {
  const cur = document.documentElement.getAttribute('data-theme')
      || (matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light');
  const next = cur === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', next);
  store.set('theme', next);
}

/* ---------- progress (per page = checked topics / total topics) ---------- */
function pageProgress(file) {
  const raw = store.get('progress:' + file);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}
const pctText = pr => pr && pr.total ? Math.round(pr.done / pr.total * 100) + '%' : '';

/* The one place that refreshes progress UI: top bar, this lesson's % in the sidebar, ✓ beside each topic. */
function savePageProgress() {
  const boxes = document.querySelectorAll('label.got input[data-key]');
  if (!boxes.length || idx < 0) return;
  const pr = { done: [...boxes].filter(b => b.checked).length, total: boxes.length };
  store.set('progress:' + here, JSON.stringify(pr));
  const bar = document.querySelector('.bar > i');
  if (bar) bar.style.width = pctText(pr) || '0%';
  const pct = document.querySelector(`.side [data-file="${here}"] .pct`);
  if (pct) pct.textContent = pctText(pr);
  document.querySelectorAll('.side .sub a[data-topic]').forEach(a => {
    const sec = document.getElementById(a.dataset.topic);
    const cb = sec && sec.querySelector('label.got input[data-key]');
    a.classList.toggle('ok', !!(cb && cb.checked));
  });
}

document.addEventListener('DOMContentLoaded', () => {
  /* top bar */
  const top = document.createElement('div');
  top.className = 'topbar';
  const crumb = idx > 0 ? `Lesson ${PAGES[idx].n} · ${PAGES[idx].title}` : 'Security learning path';
  top.innerHTML = `<a href="index.html">Security · Berkeley CS 161</a><span class="crumb">${crumb}</span>
    <span class="sp"></span><button type="button" id="themeBtn" title="Switch light / dark">◐ Theme</button>`;
  document.body.prepend(top);
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  const bar = document.createElement('div');
  bar.className = 'bar'; bar.innerHTML = '<i></i>';
  top.after(bar);

  /* sidebar: all pages + this page's topics */
  const side = document.createElement('nav');
  side.className = 'side'; side.setAttribute('aria-label', 'Lessons');
  let html = '<div class="t">Lessons</div>';
  PAGES.forEach((p, i) => {
    const label = `<span class="n">${p.n}</span><span>${p.title}</span><span class="pct">${pctText(pageProgress(p.file))}</span>`;
    if (!p.ready) {
      html += `<span class="off" title="Not written yet">${label}</span>`;
      return;
    }
    html += `<a href="${p.file}" data-file="${p.file}" class="${i === idx ? 'on' : ''}">${label}</a>`;
    if (i === idx) {
      const topics = document.querySelectorAll('section.topic[id], section.anchor[id]');
      if (topics.length) {
        html += '<div class="sub">';
        topics.forEach(t => {
          const h = t.querySelector('h2');
          const num = h && h.querySelector('.num')
              ? h.querySelector('.num').textContent.trim() + ' '
              : '';
          const rest = h
              ? [...h.childNodes]
                  .filter(n => !(n.classList && n.classList.contains('num')))
                  .map(n => n.textContent)
                  .join('')
                  .replace(/\s+/g, ' ')
                  .trim()
              : t.id;
          html += `<a href="#${t.id}" data-topic="${t.id}">${num}${rest}</a>`;
        });
        html += '</div>';
      }
    }
  });
  side.innerHTML = html;
  document.body.appendChild(side);

  /* code tabs */
  document.querySelectorAll('.tabs').forEach((box, bi) => {
    const panes = [...box.querySelectorAll(':scope > .pane')];
    if (!panes.length) return;
    const bar = document.createElement('div');
    bar.className = 'tl';
    bar.setAttribute('role', 'tablist');
    const saved = store.get('lang');
    let start = Math.max(0, panes.findIndex(p => p.dataset.lang === saved));
    const btns = panes.map((p, i) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.textContent = p.dataset.lang || ('Tab ' + (i + 1));
      b.id = `tab-${bi}-${i}`;
      p.setAttribute('role', 'tabpanel');
      p.setAttribute('aria-labelledby', b.id);
      b.addEventListener('click', () => {
        show(i);
        store.set('lang', p.dataset.lang);
        syncAll(p.dataset.lang);
      });
      b.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const j = (i + (e.key === 'ArrowRight' ? 1 : panes.length - 1)) % panes.length;
        btns[j].focus();
        btns[j].click();
      });
      bar.appendChild(b);
      return b;
    });
    function show(i) {
      panes.forEach((p, k) => {
        p.hidden = k !== i;
        btns[k].setAttribute('aria-selected', k === i ? 'true' : 'false');
        btns[k].tabIndex = k === i ? 0 : -1;
      });
    }
    box._show = lang => {
      const k = panes.findIndex(p => p.dataset.lang === lang);
      if (k >= 0) show(k);
    };
    box.prepend(bar);
    show(start);
  });
  function syncAll(lang) {
    document.querySelectorAll('.tabs').forEach(b => b._show && b._show(lang));
  }

  /* "I understood this topic" checkboxes */
  document.querySelectorAll('label.got input[data-key]').forEach(cb => {
    cb.checked = store.get('got:' + cb.dataset.key) === '1';
    cb.closest('label').classList.toggle('yes', cb.checked);
  });
  document.addEventListener('change', e => {
    const cb = e.target.closest && e.target.closest('label.got input[data-key]');
    if (!cb) return;
    store.set('got:' + cb.dataset.key, cb.checked ? '1' : '0');
    cb.closest('label').classList.toggle('yes', cb.checked);
    savePageProgress();
  });
  savePageProgress();

  /* pager */
  const main = document.querySelector('main');
  if (main && idx >= 0 && !document.querySelector('.pager')) {
    const prev = PAGES[idx - 1], next = PAGES[idx + 1];
    const link = (p, cls, word) => !p ? '<span></span>'
        : p.ready
            ? `<a class="${cls}" href="${p.file}"><small>${word}</small>${p.n ? p.n + ' · ' : ''}${p.title}</a>`
            : `<span class="${cls}"><small>${word} (not written yet)</small>${p.n ? p.n + ' · ' : ''}${p.title}</span>`;
    const pager = document.createElement('div');
    pager.className = 'pager';
    pager.innerHTML = link(prev, 'pv', '← Previous') + link(next, 'nx', 'Next →');
    main.appendChild(pager);
  }

  /* hub: fill the lesson cards with status + progress */
  document.querySelectorAll('[data-page]').forEach(card => {
    const p = PAGES.find(x => x.file === card.dataset.page);
    if (!p) return;
    const s = card.querySelector('.s');
    const pr = pageProgress(p.file);
    if (!p.ready) {
      card.classList.add('off');
      card.removeAttribute('href');
      if (s) {
        s.textContent = 'Planned';
        s.className = 's s-plan';
      }
      return;
    }
    if (s) {
      s.className = 's s-ready';
      s.textContent = pr && pr.total
          ? `Ready · ${pr.done}/${pr.total} topics understood`
          : 'Ready · not started';
    }
  });
});

/* official slides: tap to make bigger (scroll sideways on a phone), tap again to go back */
document.addEventListener('click', e => {
  const b = e.target.closest('.slide-zoom');
  if (b) b.classList.toggle('big');
});
