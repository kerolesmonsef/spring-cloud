
/* Kafka learning path — shared behaviour.
   PAGES is the single list of lessons. To publish a new page: create the file, set ready: true. */
const PAGES = [
  { file: 'index.html',                n: '',   title: 'Start here',                   ready: true },
  { file: '01-why-kafka.html',         n: '1',  title: 'Why Kafka: the log',           ready: true },
  { file: '02-partitions-groups.html', n: '2',  title: 'Partitions, keys & groups',    ready: true },
  { file: '03-producer.html',          n: '3',  title: 'The producer',                 ready: false },
  { file: '04-consumer.html',          n: '4',  title: 'The consumer',                 ready: false },
  { file: '05-replication.html',       n: '5',  title: 'Replication & the cluster',    ready: false },
  { file: '06-storage.html',           n: '6',  title: 'Storage inside a partition',   ready: false },
  { file: '07-errors.html',            n: '7',  title: 'Errors, retries & DLQ',        ready: false },
  { file: '08-exactly-once.html',      n: '8',  title: 'Exactly-once & outbox',        ready: false },
  { file: '09-schemas.html',           n: '9',  title: 'Schemas & Schema Registry',    ready: false },
  { file: '10-connect-cdc.html',       n: '10', title: 'Kafka Connect & CDC',          ready: false },
  { file: '11-streams.html',           n: '11', title: 'Stream processing',            ready: false },
  { file: '12-queues-choosing.html',   n: '12', title: 'Queues & choosing a tool',     ready: false },
  { file: '13-patterns-design.html',   n: '13', title: 'Patterns & system design',     ready: false },
  { file: '14-production.html',        n: '14', title: 'Running it in production',     ready: false },
  { file: '15-capstone.html',          n: '15', title: 'Capstone & final exam',        ready: false },
  { file: 'glossary.html',             n: 'G',  title: 'Glossary',                     ready: false },
  { file: 'flashcards.html',           n: 'F',  title: 'Flashcards',                   ready: false },
];

const store = {
  get(k) { try { return localStorage.getItem('kafkalp:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('kafkalp:' + k, v); } catch (e) { /* storage blocked: page still works */ } },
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
  const crumb = idx > 0 ? `Lesson ${PAGES[idx].n} · ${PAGES[idx].title}` : 'Kafka learning path';
  top.innerHTML = `<a href="index.html">Kafka Learning Path</a><span class="crumb">${crumb}</span>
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
