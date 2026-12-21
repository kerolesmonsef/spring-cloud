/* WSO2 learning path — shared behaviour + reusable components.
 *
 * Plain JavaScript, no library, no build step. Pages work when opened straight from disk (file://).
 * Read ../AGENTS.md for the component reference and how to write a page.
 *
 *  1. PAGES       — the one list of lessons. It feeds the sidebar, pager, top bar, eyebrow and hub cards.
 *  2. COMPONENTS  — <x-…> tags a page writes once; render() turns them into the styled HTML.
 *  3. LAYOUT      — top bar, progress bar, sidebar, pager, progress checkboxes, theme toggle.
 *
 * Everything runs once at DOMContentLoaded: components first, then layout (the layout reads the
 * rendered <section class="topic"> and <label class="got"> elements).
 */

/* ================================================================== 1. PAGES */
/* To publish a page: create the file, then set ready: true. `kicker` + `desc` fill the hub card. */
const PAGES = [
  { file: 'index.html',              n: '',   title: 'Start here',                  ready: true },
  { file: '01-big-picture.html',     n: '1',  title: 'The big picture',             ready: true,
    desc: 'Why integration exists, the WSO2 family, the road of a request, the six jobs, how you work with an agent.' },
  { file: '02-building-blocks.html', n: '2',  title: 'Building blocks',             ready: true,
    desc: 'API, resource, sequence, mediator, endpoint, CAR. The six words that make up every project.' },
  { file: '03-message-memory.html',  n: '3',  title: 'The message & its memory',    ready: true,
    desc: 'Payload, headers, property vs variable, old vs new expressions, log, respond vs drop. Review A.' },
  { file: '04-check-translate.html', n: '4',  title: 'Jobs 1–2: Check & Translate', ready: false, kicker: 'Lesson 4 · Jobs 1–2', card: 'Check & translate the request',
    desc: 'Validate, If Else, Switch, Payload, Enrich, Data Mapper and friends.' },
  { file: '05-headers-call.html',    n: '5',  title: 'Jobs 3–4: Headers & Call',    ready: false, kicker: 'Lesson 5 · Jobs 3–4', card: 'Headers & the call',
    desc: 'Header mediator, transport properties, Call vs Send, endpoints, timeouts, the HTTP connector.' },
  { file: '06-answer-log.html',      n: '6',  title: 'Jobs 5–6: Answer & Log',      ready: false, kicker: 'Lesson 6 · Jobs 5–6', card: 'The answer & the log',
    desc: 'Reading responses, mapping errors, log levels, correlation ids, masking. Review B.' },
  { file: '07-errors-auth.html',     n: '7',  title: 'Errors & auth',               ready: false,
    desc: 'Fault sequences, ThrowError, 400 vs 500, tokens, OAuth / JWT.' },
  { file: '08-config-reuse.html',    n: '8',  title: 'Config & reuse',              ready: false,
    desc: 'Environments, env variables, named sequences, templates, connectors, versioned artifacts.' },
  { file: '09-loops-parallel.html',  n: '9',  title: 'Loops & parallel',            ready: false,
    desc: 'ForEach, Iterate + Aggregate, Clone, Scatter-Gather, Cache, Throttle. Review C.' },
  { file: '10-beyond-http.html',     n: '10', title: 'Beyond HTTP',                 ready: false,
    desc: 'Proxy services & SOAP, inbound endpoints, message stores, scheduled tasks, data services.' },
  { file: '11-ship-run.html',        n: '11', title: 'Ship, test & run',            ready: false,
    desc: 'CAR build, the company deploy cycle, what the CAR does not carry, unit tests, monitoring.' },
  { file: '12-api-manager.html',     n: '12', title: 'API Manager & IS',            ready: false, card: 'API Manager & Identity Server',
    desc: 'The front door: Publisher, DevPortal, Gateway, keys, throttling. Review D.' },
  { file: '13-agent-capstone.html',  n: '13', title: 'Agent & capstone',            ready: false, card: 'Directing an agent + capstone',
    desc: 'Brief an agent, review its diff, trace <code>NI_CardStatusChange</code> end to end, final exam.' },
  { file: 'glossary.html',           n: 'G',  title: 'Glossary',                    ready: false, kicker: 'Reference',
    desc: 'Every term from every lesson, with search.' },
  { file: 'flashcards.html',         n: 'F',  title: 'Flashcards',                  ready: false, kicker: 'Reference',
    desc: 'One card per memory sentence, for quick revision.' },
];
const LESSON_COUNT = PAGES.filter(p => /^\d+$/.test(p.n)).length;

const store = {
  get(k) { try { return localStorage.getItem('wso2lp:' + k); } catch (e) { return null; } },
  set(k, v) { try { localStorage.setItem('wso2lp:' + k, v); } catch (e) { /* storage blocked: page still works */ } },
};

const here = (location.pathname.split('/').pop() || 'index.html');
const idx = PAGES.findIndex(p => p.file === here);
const page = PAGES[idx] || null;
/* key prefix for progress checkboxes: lesson 1 → "p01" */
const pagePrefix = page && /^\d+$/.test(page.n) ? 'p' + page.n.padStart(2, '0') : 'p00';

/* theme: apply the saved choice before the body paints */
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

/* ================================================================== 2. COMPONENTS */
/* small DOM helpers */
function el(tag, attrs, html) {
  const e = document.createElement(tag);
  Object.entries(attrs || {}).forEach(([k, v]) => { if (v !== null && v !== undefined && v !== '') e.setAttribute(k, v); });
  if (html !== undefined) e.innerHTML = html;
  return e;
}
function moveChildren(from, to) { while (from.firstChild) to.appendChild(from.firstChild); return to; }
function boxTitle(text, style) { return el('span', { class: 'box-t', style }, text); }
/* copy id / extra classes the author put on the custom tag */
function carry(src, dst) {
  if (src.id) dst.id = src.id;
  if (src.getAttribute('class')) dst.classList.add(...src.getAttribute('class').split(/\s+/).filter(Boolean));
  return dst;
}

/* A box = coloured panel with a small uppercase title. kind → [css class, default title] */
const BOXES = {
  'x-analogy': ['analogy', 'Analogy'],
  'x-atwork':  ['atwork',  'At work'],
  'x-tip':     ['tip',     'Tip'],
  'x-warn':    ['warn',    'Watch out'],
  'x-lab':     ['lab',     'Goal'],
};

const COMPONENTS = {
  /* <x-eyebrow>Orientation</x-eyebrow>  →  "Lesson 1 of 13 · Orientation" */
  'x-eyebrow'(src) {
    const tail = src.innerHTML.trim();
    const head = page && /^\d+$/.test(page.n) ? `Lesson ${page.n} of ${LESSON_COUNT}` : 'WSO2 · Learning path';
    return carry(src, el('p', { class: 'eyebrow' }, tail ? `${head} · ${tail}` : head));
  },

  /* <x-goals time="about 60 minutes" topics="6 topics + 1 agent lab" extra="no XML needed"> <ul>…</ul> </x-goals> */
  'x-goals'(src) {
    const box = el('div', { class: 'goals' });
    box.appendChild(boxTitle(src.getAttribute('title') || 'By the end of this lesson you can', 'color:var(--blue)'));
    moveChildren(src, box);
    const meta = [['⏱', 'time'], ['🧩', 'topics'], ['📝', 'extra']]
      .filter(([, a]) => src.hasAttribute(a))
      .map(([icon, a]) => `<span>${icon} ${src.getAttribute(a)}</span>`).join('');
    if (meta) box.appendChild(el('div', { class: 'meta' }, meta));
    return carry(src, box);
  },

  /* <x-topic id="t1" n="2.1" title="…"> … </x-topic>
     Adds the "I understood this topic" checkbox with key pNN-<id>.
     Attributes: got="custom checkbox text" · key="custom-key" · nogot (no checkbox). */
  'x-topic'(src) {
    const sec = el('section', { class: 'topic' });
    const h2 = el('h2');
    h2.appendChild(el('span', { class: 'num' }, src.getAttribute('n') || ''));
    h2.insertAdjacentHTML('beforeend', src.getAttribute('title') || '');
    sec.appendChild(h2);
    moveChildren(src, sec);
    if (!src.hasAttribute('nogot') && src.id) {
      const key = src.getAttribute('key') || `${pagePrefix}-${src.id}`;
      const text = src.getAttribute('got') || (src.id === 'lab' ? 'I did the lab' : 'I understood this topic');
      const label = el('label', { class: 'got' });
      label.appendChild(el('input', { type: 'checkbox', 'data-key': key }));
      label.appendChild(document.createTextNode(' ' + text));
      sec.appendChild(label);
    }
    return carry(src, sec);
  },

  /* <x-step>The idea</x-step>  — small uppercase sub-heading inside a topic */
  'x-step'(src) { return carry(src, el('span', { class: 'step' }, src.innerHTML)); },

  /* <x-remember>One sentence to keep.</x-remember> */
  'x-remember'(src) {
    const box = el('div', { class: 'remember' });
    box.appendChild(boxTitle(src.getAttribute('title') || 'Memory sentence'));
    box.appendChild(el('p', { class: 'mem' }, src.innerHTML.trim()));
    return carry(src, box);
  },

  /* <x-quiz>
       <x-q><x-ask>Question?</x-ask> Answer (any HTML).</x-q>
       <x-q ask="Plain-text question?">Answer.</x-q>
     </x-quiz>
     Questions are numbered Q1, Q2… automatically. Use <x-q> alone (outside a quiz) for one collapsible answer;
     there, give the summary text with ask="…" or <x-ask> and no number is added. */
  'x-quiz'(src) {
    const box = el('div', { class: 'quiz' });
    box.appendChild(boxTitle(src.getAttribute('title') || 'Quiz'));
    let i = 0;
    [...src.children].forEach(c => {
      if (c.tagName.toLowerCase() === 'x-q') { i += 1; box.appendChild(renderQ(c, `Q${i}. `)); }
      else box.appendChild(c);
    });
    return carry(src, box);
  },
  'x-q'(src) { return renderQ(src, ''); },

  /* <x-snip title="Recognize-only: …"> <pre>…</pre> </x-snip>  — collapsed XML so you can spot it in a diff */
  'x-snip'(src) {
    const d = el('details', { class: 'snip' });
    d.appendChild(el('summary', {}, src.getAttribute('title') || 'Recognize-only XML (don\'t memorise)'));
    moveChildren(src, d);
    return carry(src, d);
  },

  /* <x-prompt>text for the agent</x-prompt>  — purple block you copy into Claude Code / Codex */
  'x-prompt'(src) { return carry(src, el('pre', { class: 'prompt' }, src.innerHTML.replace(/^\n/, ''))); },

  /* <x-check>
       <li>one thing to verify</li> …
     </x-check>  — the "verify" list of a lab, with ☐ in front of every item */
  'x-check'(src) {
    const ul = el('ul', { class: 'check' });
    [...src.querySelectorAll(':scope > li')].forEach(li => { li.insertAdjacentText('afterbegin', '☐ '); ul.appendChild(li); });
    return carry(src, ul);
  },

  /* <x-recap next="…html for the next-lesson line…">
       <x-row k="Why">Many systems → one translator.</x-row> …
     </x-recap> */
  'x-recap'(src) {
    const sec = el('section', { class: 'topic', id: src.id || 'recap' });
    sec.appendChild(el('h2', {}, `<span class="num">✔</span>${src.getAttribute('title') || (page && page.n ? `Lesson ${page.n} recap` : 'Recap')}`));
    const rows = [...src.querySelectorAll(':scope > x-row')]
      .map(r => `<tr><td class="k">${r.getAttribute('k')}</td><td>${r.innerHTML}</td></tr>`).join('');
    sec.appendChild(el('div', { class: 'tablewrap' }, `<table><tbody>${rows}</tbody></table>`));
    src.querySelectorAll(':scope > x-row').forEach(r => r.remove());
    moveChildren(src, sec);
    if (src.hasAttribute('next')) sec.appendChild(el('p', { style: 'margin-top:14px' }, src.getAttribute('next')));
    return sec;
  },

  /* <x-sources> <li>…</li> … </x-sources> */
  'x-sources'(src) {
    const sec = el('section', { class: 'topic', id: src.id || 'sources' });
    sec.appendChild(el('h2', {}, '<span class="num">📚</span>Sources'));
    const ul = el('ul');
    moveChildren(src, ul);
    sec.appendChild(ul);
    return sec;
  },

  /* <x-lesson-cards></x-lesson-cards>  — hub page: one card per page in PAGES (status filled by layout) */
  'x-lesson-cards'() {
    const wrap = el('div', { class: 'cards' });
    PAGES.filter(p => p.n).forEach(p => {
      const kicker = p.kicker || `Lesson ${p.n}`;
      wrap.appendChild(el('a', { class: 'pcard', 'data-page': p.file, href: p.file },
        `<div class="n">${kicker}</div><div class="h">${p.card || p.title}</div><div class="d">${p.desc || ''}</div><div class="s"></div>`));
    });
    return wrap;
  },
};
Object.entries(BOXES).forEach(([tag, [cls, def]]) => {
  /* <x-atwork>…</x-atwork> · <x-tip title="Name changes">…</x-tip> · <x-lab title="Goal">…</x-lab> … */
  COMPONENTS[tag] = src => {
    const box = el('div', { class: cls });
    box.appendChild(boxTitle(src.getAttribute('title') || def));
    moveChildren(src, box);
    return carry(src, box);
  };
});

function renderQ(src, prefix) {
  const d = el('details', { class: src.getAttribute('kind') === 'ref' ? 'q ref' : 'q' });
  const askEl = src.querySelector(':scope > x-ask');
  const ask = askEl ? askEl.innerHTML.trim() : (src.getAttribute('ask') || '');
  if (askEl) askEl.remove();
  d.appendChild(el('summary', {}, prefix + ask));
  const a = el('div', { class: 'a' });
  moveChildren(src, a);
  d.appendChild(a);
  return carry(src, d);
}

/* Expand every <x-…> tag. Outer tags first (document order); child nodes are moved, not copied,
   so nested components are still found and expanded afterwards. */
function renderComponents(root) {
  const tags = Object.keys(COMPONENTS).join(',');
  let guard = 0;
  let found;
  while ((found = root.querySelector(tags)) && guard++ < 5000) {
    const name = found.tagName.toLowerCase();
    found.replaceWith(COMPONENTS[name](found));
  }
}

/* ================================================================== 3. LAYOUT */
function pageProgress(file) {
  const raw = store.get('progress:' + file);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch (e) { return null; }
}
const pctText = pr => pr && pr.total ? Math.round(pr.done / pr.total * 100) + '%' : '';

/* Recount this page's "I understood" boxes, save the result, and refresh everything that shows it:
   the top progress bar, this lesson's % in the sidebar, and the ✓ next to each topic in the sidebar.
   Called once at load and again on every checkbox change (any box, anywhere on the page). */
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
    const cb = document.querySelector(`section[id="${a.dataset.topic}"] label.got input`);
    a.classList.toggle('ok', !!(cb && cb.checked));
  });
}

function renderTopbar() {
  const top = el('div', { class: 'topbar' });
  const crumb = idx > 0 ? `Lesson ${page.n} · ${page.title}` : 'WSO2 learning path';
  top.innerHTML = `<a href="index.html">WSO2 Learning Path</a><span class="crumb">${crumb}</span>
    <span class="sp"></span><button type="button" id="themeBtn" title="Switch light / dark">◐ Theme</button>`;
  document.body.prepend(top);
  document.getElementById('themeBtn').addEventListener('click', toggleTheme);
  const bar = el('div', { class: 'bar' }, '<i></i>');
  top.after(bar);
}

function renderSidebar() {
  const side = el('nav', { class: 'side', 'aria-label': 'Lessons' });
  let html = '<div class="t">Lessons</div>';
  PAGES.forEach((p, i) => {
    const pr = pageProgress(p.file);
    const label = `<span class="n">${p.n}</span><span>${p.title}</span><span class="pct">${pctText(pr)}</span>`;
    if (!p.ready) { html += `<span class="off" title="Not written yet">${label}</span>`; return; }
    html += `<a href="${p.file}" data-file="${p.file}" class="${i === idx ? 'on' : ''}">${label}</a>`;
    if (i === idx) {
      const topics = document.querySelectorAll('section.topic[id], section.anchor[id]');
      if (topics.length) {
        html += '<div class="sub">';
        topics.forEach(t => {
          const h = t.querySelector('h2');
          const num = h && h.querySelector('.num') ? h.querySelector('.num').textContent.trim() : '';
          const text = h ? [...h.childNodes].filter(n => !(n.classList && n.classList.contains('num'))).map(n => n.textContent).join('').replace(/\s+/g, ' ').trim() : t.id;
          html += `<a href="#${t.id}" data-topic="${t.id}">${num ? num + ' ' : ''}${text}</a>`;
        });
        html += '</div>';
      }
    }
  });
  side.innerHTML = html;
  document.body.appendChild(side);
}

/* Restore saved ticks, then listen once on the whole document (event delegation), so every
   "I understood this topic" box works — wherever it sits, and even if it is added later. */
function wireCheckboxes() {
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
}

function renderPager() {
  const main = document.querySelector('main');
  if (!main || idx < 0 || document.querySelector('.pager')) return;
  const prev = PAGES[idx - 1], next = PAGES[idx + 1];
  const link = (p, cls, word) => !p ? '<span></span>'
    : p.ready ? `<a class="${cls}" href="${p.file}"><small>${word}</small>${p.n ? p.n + ' · ' : ''}${p.title}</a>`
              : `<span class="${cls}"><small>${word} (not written yet)</small>${p.n ? p.n + ' · ' : ''}${p.title}</span>`;
  main.appendChild(el('div', { class: 'pager' }, link(prev, 'pv', '← Previous') + link(next, 'nx', 'Next →')));
}

function fillHubCards() {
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
}

document.addEventListener('DOMContentLoaded', () => {
  renderComponents(document.body);   /* must run first: the layout reads the rendered topics + checkboxes */
  renderTopbar();
  renderSidebar();
  wireCheckboxes();
  renderPager();
  fillHubCards();
});
