/* WSO2 learning path — shared behaviour.
   PAGES is the single list of lessons. To publish a new page: create the file, set ready: true. */
const PAGES = [
  { file: 'index.html',               n: '',   title: 'Start here',                 ready: true },
  { file: '01-big-picture.html',      n: '1',  title: 'The big picture',            ready: true },
  { file: '02-building-blocks.html',  n: '2',  title: 'Building blocks',            ready: false },
  { file: '03-message-memory.html',   n: '3',  title: 'The message & its memory',   ready: false },
  { file: '04-check-translate.html',  n: '4',  title: 'Jobs 1–2: Check & Translate', ready: false },
  { file: '05-headers-call.html',     n: '5',  title: 'Jobs 3–4: Headers & Call',   ready: false },
  { file: '06-answer-log.html',       n: '6',  title: 'Jobs 5–6: Answer & Log',     ready: false },
  { file: '07-errors-auth.html',      n: '7',  title: 'Errors & auth',              ready: false },
  { file: '08-config-reuse.html',     n: '8',  title: 'Config & reuse',             ready: false },
  { file: '09-loops-parallel.html',   n: '9',  title: 'Loops & parallel',           ready: false },
  { file: '10-beyond-http.html',      n: '10', title: 'Beyond HTTP',                ready: false },
  { file: '11-ship-run.html',         n: '11', title: 'Ship, test & run',           ready: false },
  { file: '12-api-manager.html',      n: '12', title: 'API Manager & IS',           ready: false },
  { file: '13-agent-capstone.html',   n: '13', title: 'Agent & capstone',           ready: false },
  { file: 'glossary.html',            n: 'G',  title: 'Glossary',                   ready: false },
  { file: 'flashcards.html',          n: 'F',  title: 'Flashcards',                 ready: false },
];

const store = {
  get(k) { try { return localStorage.getItem('wso2lp:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('wso2lp:' + k, v); } catch (e) { /* storage blocked: page still works */ } },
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
function savePageProgress() {
  const boxes = document.querySelectorAll('label.got input');
  if (!boxes.length || idx < 0) return;
  const done = [...boxes].filter(b => b.checked).length;
  store.set('progress:' + here, JSON.stringify({ done, total: boxes.length }));
  const bar = document.querySelector('.bar > i');
  if (bar) bar.style.width = Math.round(done / boxes.length * 100) + '%';
}

document.addEventListener('DOMContentLoaded', () => {
  /* top bar */
  const top = document.createElement('div');
  top.className = 'topbar';
  const crumb = idx > 0 ? `Lesson ${PAGES[idx].n} · ${PAGES[idx].title}` : 'WSO2 learning path';
  top.innerHTML = `<a href="index.html">WSO2 Learning Path</a><span class="crumb">${crumb}</span>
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
    const pr = pageProgress(p.file);
    const pct = pr && pr.total ? `<span class="pct">${Math.round(pr.done / pr.total * 100)}%</span>` : '';
    const label = `<span class="n">${p.n}</span><span>${p.title}</span>${pct}`;
    if (!p.ready) { html += `<span class="off" title="Not written yet">${label}</span>`; return; }
    html += `<a href="${p.file}" class="${i === idx ? 'on' : ''}">${label}</a>`;
    if (i === idx) {
      const topics = document.querySelectorAll('section.topic[id], section.anchor[id]');
      if (topics.length) {
        html += '<div class="sub">';
        topics.forEach(t => {
          const h = t.querySelector('h2');
          html += `<a href="#${t.id}">${h ? h.textContent.replace(/\s+/g, ' ').trim() : t.id}</a>`;
        });
        html += '</div>';
      }
    }
  });
  side.innerHTML = html;
  document.body.appendChild(side);

  /* "I understood this topic" checkboxes */
  document.querySelectorAll('label.got input[data-key]').forEach(cb => {
    const k = 'got:' + cb.dataset.key;
    cb.checked = store.get(k) === '1';
    cb.closest('label').classList.toggle('yes', cb.checked);
    cb.addEventListener('change', () => {
      store.set(k, cb.checked ? '1' : '0');
      cb.closest('label').classList.toggle('yes', cb.checked);
      savePageProgress();
    });
  });
  savePageProgress();

  /* pager */
  const main = document.querySelector('main');
  if (main && idx >= 0 && !document.querySelector('.pager')) {
    const prev = PAGES[idx - 1], next = PAGES[idx + 1];
    const link = (p, cls, word) => !p ? '<span></span>'
      : p.ready ? `<a class="${cls}" href="${p.file}"><small>${word}</small>${p.n ? p.n + ' · ' : ''}${p.title}</a>`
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
    if (!p.ready) { card.classList.add('off'); card.removeAttribute('href'); if (s) { s.textContent = 'Planned'; s.className = 's s-plan'; } return; }
    if (s) {
      s.className = 's s-ready';
      s.textContent = pr && pr.total ? `Ready · ${pr.done}/${pr.total} topics understood` : 'Ready · not started';
    }
  });
});
