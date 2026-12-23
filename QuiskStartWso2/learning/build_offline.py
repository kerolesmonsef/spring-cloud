#!/usr/bin/env python3
"""Pack every ready lesson into ONE self-contained HTML file (phone / offline / Claude artifact).

    python3 build_offline.py OUTPUT.html

The lesson pages and assets/ stay the source of truth; never edit the output by hand.
Links to files outside learning/ (../foo-wso2-notes.html …) become plain text: those files are not packed.
"""
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent


def swap(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"app.js changed: expected exactly one {old!r}. Update build_offline.py.")
    return text.replace(old, new)


js = (HERE / "assets/app.js").read_text(encoding="utf-8")
files = re.findall(r"\{ file: '([^']+)'.*?ready: true", js)

# app.js handles one page per load. Here the current page changes without a reload.
js = swap(js, "const here = (location.pathname.split('/').pop() || 'index.html');", "let here = 'index.html';")
js = swap(js, "const idx = PAGES.findIndex", "let idx = PAGES.findIndex")
js = swap(js, "const page = PAGES[idx]", "let page = PAGES[idx]")
js = swap(js, "const pagePrefix = ", "let pagePrefix = ")
js = swap(js, "document.addEventListener('change', e => {", "document.onchange = (e => {")
js = js[: js.index("document.addEventListener('DOMContentLoaded'")]

js += r"""
/* ================================================================== OFFLINE ROUTER (build_offline.py) */
/* #04-check-translate opens a lesson, #04-check-translate--t3 opens it at a topic. */
let shown = null;
function route() {
  const [name, topic] = location.hash.slice(1).split('--');
  const p = PAGES.find(x => x.ready && x.file === name + '.html') || PAGES[0];
  if (shown !== p.file) {
    shown = here = p.file;
    idx = PAGES.indexOf(p); page = p;
    pagePrefix = /^\d+$/.test(p.n) ? 'p' + p.n.padStart(2, '0') : 'p00';
    document.querySelectorAll('.topbar, .bar, .side, main').forEach(e => e.remove());
    const main = el('main');
    main.appendChild(document.querySelector(`template[data-file="${p.file}"]`).content.cloneNode(true));
    document.body.appendChild(main);
    renderComponents(document.body);
    renderTopbar(); renderSidebar(); wireCheckboxes(); renderPager(); fillHubCards();
    const menu = el('button', { type: 'button', id: 'menuBtn', 'aria-label': 'Lessons menu' }, '☰ Lessons');
    menu.onclick = () => document.querySelector('.side').classList.toggle('open');
    document.querySelector('.topbar').prepend(menu);
  }
  document.querySelector('.side').classList.remove('open');
  const target = topic && document.getElementById(topic);
  if (target) target.scrollIntoView({ behavior: 'instant' }); else scrollTo({ top: 0, behavior: 'instant' });
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a) return;
  const [file, topic] = a.getAttribute('href').split('#');
  if (file && !PAGES.some(p => p.file === file)) return;   /* web link */
  e.preventDefault();
  const hash = '#' + (file || here).replace('.html', '') + (topic ? '--' + topic : '');
  if (location.hash === hash) route(); else location.hash = hash;
});
addEventListener('hashchange', route);
route();
"""

css = (HERE / "assets/style.css").read_text(encoding="utf-8") + """
/* phone menu (build_offline.py) */
#menuBtn { display: none; white-space: nowrap; min-height: 36px; }
html { scroll-padding-top: 64px; }
@media (max-width: 1199px) {
  #menuBtn { display: block; }
  .side.open { display: block; z-index: 30; right: 16px; width: auto; max-width: 420px; }
  .side a, .side span.off { padding-top: 10px; padding-bottom: 10px; }
}
"""

templates = []
for f in files:
    html = (HERE / f).read_text(encoding="utf-8")
    main = re.search(r"<main>(.*)</main>", html, re.S).group(1)
    main = re.sub(r'<a href="\.\./[^"]*">(.*?)</a>', r"\1", main, flags=re.S)
    main = main.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
    templates.append(f'<template data-file="{f}">{main}</template>')

out = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>WSO2 Learning Path</title>
<meta name="claude:search" content="A WSO2 Micro Integrator course in short lessons, with analogies, quizzes, memory sentences, progress ticks and agent labs. Read it like an online tutorial site: pick a lesson, scroll the topics, open the quiz answers. Light and dark theme.">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>
{css}</style>
</head>
<body>
<noscript><p style="padding:20px">This viewer has JavaScript turned off. Open the file with <b>Chrome</b> instead.</p></noscript>
{chr(10).join(templates)}
<script>
{js.replace('</script', '<' + chr(92) + '/script')}</script>
</body>
</html>
"""
Path(sys.argv[1]).write_text(out, encoding="utf-8")
print(f"{sys.argv[1]}: {len(files)} pages, {len(out) // 1024} KB")
