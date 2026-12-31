
/* Godot learning path — shared behaviour.
   PAGES is the single list of lessons. To publish a new page: create the file, set ready: true. */
const PAGES = [
  { file: 'index.html', n: '', title: 'Start here', ready: true },
  { file: '01-how-godot-runs.html', n: '1', title: 'How Godot runs', ready: true },
  { file: '02-nodes-scenes.html', n: '2', title: 'Nodes & scenes', ready: true },
  { file: '03-scripts-signals.html', n: '3', title: 'Scripts & signals', ready: true },
  { file: '04-input-physics.html', n: '4', title: 'Input, movement & collisions', ready: true },
  { file: '05-look-ui-sound.html', n: '5', title: 'Look, UI & sound', ready: true },
  { file: '06-ai-agents.html', n: '6', title: 'Working with AI agents', ready: true },
  { file: '07-finish-the-game.html', n: '7', title: 'Finish the game', ready: true },
  { file: 'prompts.html', n: 'P', title: 'Prompt pack', ready: true },
];

const store = {
  get(k) { try { return localStorage.getItem('godotlp:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('godotlp:' + k, v); } catch (e) { /* storage blocked: page still works */ } },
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
  const crumb = idx > 0 ? (/\d/.test(PAGES[idx].n) ? `Lesson ${PAGES[idx].n} · ` : '') + PAGES[idx].title : 'Godot learning path';
  top.innerHTML = `<a href="index.html">Godot Learning Path</a><span class="crumb">${crumb}</span>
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
