#!/usr/bin/env python3
"""Pack every ready lesson of a course into ONE self-contained HTML file (phone / offline / Claude artifact).

    python3 scripts/build_offline.py QuiskStartWso2/learning OUTPUT.html
    python3 scripts/build_offline.py Kafka/learning OUTPUT.html

Works for any folder shaped like those two: index.html, lesson pages, assets/app.js (PAGES list), assets/style.css.
WebP pictures from assets/ are packed inside the file too.
The lesson pages and assets/ stay the source of truth; never edit the output by hand.
Links to files outside the folder (../kafka-notes.html …) become plain text: those files are not packed.
"""
import base64
import re
import sys
from pathlib import Path

if len(sys.argv) != 3:
    sys.exit(__doc__)
HERE = Path(sys.argv[1])
OUT = Path(sys.argv[2])


def swap(text, old, new):
    if text.count(old) != 1:
        sys.exit(f"app.js changed: expected exactly one {old!r}. Update build_offline.py.")
    return text.replace(old, new)


js = (HERE / "assets/app.js").read_text(encoding="utf-8")
files = re.findall(r"\{ file: '([^']+)'.*?ready: true", js)

# app.js handles one page per load. Here the current page changes without a reload.
js = swap(js, "const here = (location.pathname.split('/').pop() || 'index.html');", "let here = 'index.html';")
js = swap(js, "const idx = PAGES.findIndex", "let idx = PAGES.findIndex")
js = js.replace("const page = PAGES[idx]", "let page = PAGES[idx]").replace("const pagePrefix = ", "let pagePrefix = ")  # WSO2 only
js = swap(js, "document.addEventListener('change', e => {", "document.onchange = (e => {")
js = swap(js, "document.addEventListener('DOMContentLoaded', () => {", "const renderPage = (() => {")
if "const pagePrefix" not in js and "let pagePrefix" not in js:
    js += "\nlet page, pagePrefix;\n"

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
    const main = document.createElement('main');
    main.appendChild(document.querySelector(`template[data-file="${p.file}"]`).content.cloneNode(true));
    document.body.appendChild(main);
    renderPage();
    const menu = document.createElement('button');
    menu.type = 'button'; menu.id = 'menuBtn'; menu.textContent = '☰ Lessons';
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


def embed(m):
    """src="assets/x.webp" becomes the picture itself, so the one file works without the folder."""
    return 'src="data:image/webp;base64,' + base64.b64encode((HERE / m.group(1)).read_bytes()).decode() + '"'


templates = []
for f in files:
    html = (HERE / f).read_text(encoding="utf-8")
    main = re.search(r"<main>(.*)</main>", html, re.S).group(1)
    main = re.sub(r'<a [^>]*?href="\.\./[^"]*"[^>]*>(.*?)</a>', r"\1", main, flags=re.S)
    main = main.replace('<a href="http', '<a target="_blank" rel="noopener" href="http')
    main = re.sub(r'src="(assets/[^"]+\.webp)"', embed, main)
    templates.append(f'<template data-file="{f}">{main}</template>')

title = re.search(r"<title>(.*?)</title>", (HERE / "index.html").read_text(encoding="utf-8"), re.S).group(1).strip()

icon = ""
if (HERE / "assets/favicon.svg").exists():
    icon = ('<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,'
            + base64.b64encode((HERE / "assets/favicon.svg").read_bytes()).decode() + '">\n')

out = f"""<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>{title}</title>
{icon}<meta name="claude:search" content="{title}: a course in short lessons, with analogies, quizzes, memory sentences, progress ticks and agent labs. Read it like an online tutorial site: pick a lesson, scroll the topics, open the quiz answers. Light and dark theme.">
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
OUT.write_text(out, encoding="utf-8")
print(f"{OUT}: {len(files)} pages, {len(out) // 1024} KB")
