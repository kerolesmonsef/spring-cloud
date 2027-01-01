# AGENTS.md — how to write a page in `learning/`

Read this file together with **`ROADMAP.md`**. They split the work like this:

| File | What it holds |
|------|---------------|
| `ROADMAP.md` | **What** to teach: the learner's decisions, the page plan and status, verified facts, sources. |
| `AGENTS.md` (this file) | **How** to build a page: the file layout, the components, the page skeleton, the checks. |
| `assets/app.js` | The components and the layout (top bar, sidebar, pager, progress, theme). Plain JS, no library. |
| `assets/style.css` | All styles and colour tokens, including dark mode. |
| `assets/favicon.svg` | The browser tab icon. Every page links it in `<head>`. |

## 0. The teaching rule: WHAT, not HOW (read this every time)

Keroles directs AI agents: writes prompts, follows the work, and judges the result. The agent writes the XML.
So every topic teaches **what exists, what it does, and when to ask for it**. It does not teach how it is written or how it works inside.

| Teach (what) | Leave out (how) |
|--------------|-----------------|
| "There is a thing called a **property**. It stores a value for later steps." | Its attributes, scope spelling, expression syntax |
| "There is a thing called a **log**. It prints a line and changes nothing." | How a log line is written |
| "**Enrich** moves one piece of the message; **Call** talks to a backend." | Source / target options, internal architecture |
| When to choose A over B | Listing every parameter |
| What can go wrong, and what to check in the result | Why the engine behaves that way inside |

For every page:

1. Each topic answers three questions: **What is it? When do I ask for it? What do I check afterwards?**
2. Each topic has a **"Say it to your agent"** box: `<x-tip title="Say it to your agent">` with one plain-language request.
3. **No XML by default.** Skip `<x-snip>`. Add one only if the learner cannot recognise the idea by its name.
4. Lab prompts describe **behaviour** (input, rules, expected answers), not tags or attributes. Name the building block when choosing it is the lesson.
5. Quizzes ask "which one would you use?" or "what is wrong with this result?". Never ask for syntax.
6. Test for each sentence: *does it help Keroles write a better prompt or review a result?* If not, delete it.

This rule wins over anything below, and over the style of lessons 1–3, which show more XML.

## 1. The build rule: reuse, never copy-paste

Every repeated piece (top bar, sidebar, pager, topic card, quiz, boxes, checkbox, recap, sources, hub cards)
is a **component** in `assets/app.js`. A page writes short `<x-…>` tags. At page load, `app.js` turns them
into the styled HTML. So:

- Do **not** copy markup from another page. Use the components below.
- Do **not** write the top bar, sidebar, pager, progress bar or "I understood" checkbox. They are generated.
- Do **not** add inline `<style>` or new colours. If something needs a new look, add a class to `style.css`
  (using the existing `--tokens`) and document it here.
- If a pattern repeats on two pages and has no component, **add a component** to `COMPONENTS` in `app.js`,
  then document it in §4.

### Why there is no React / jQuery / build step

The pages are opened straight from disk (`file://…/learning/01-big-picture.html`) and must work offline.
Loading partial HTML files (`jQuery.load`, `fetch`), JSX files or ES modules fails over `file://`.
A small plain-JS renderer does the same job as components with no download and no build.
Do not add a framework, CDN script or bundler.

## 2. Files

```
learning/
  AGENTS.md          ← this file (how)
  ROADMAP.md         ← plan, decisions, verified facts (what) — source of truth
  index.html         ← hub; cards come from PAGES via <x-lesson-cards>
  01-big-picture.html
  02-building-blocks.html
  …                  ← NN-short-name.html, names fixed in PAGES / ROADMAP §4
  assets/app.js      ← PAGES list + components + layout
  assets/style.css
```

## 3. Page skeleton (copy this, it is the only boilerplate)

```html
<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>N · Short title</title>
<link rel="icon" type="image/svg+xml" href="assets/favicon.svg">
<link rel="stylesheet" href="assets/style.css">
<script src="assets/app.js"></script>
</head>
<body>
<main>

<x-eyebrow>Sub-title</x-eyebrow>
<h1>Lesson heading</h1>
<p class="lede">One paragraph: what this lesson is about and why it matters.</p>

<x-goals time="about 60 minutes" topics="6 topics + 1 agent lab" extra="no XML needed">
  <ul><li>…one line per thing the learner can do afterwards…</li></ul>
</x-goals>

<x-topic id="t1" n="N.1" title="Topic title">
  <x-step>What it is</x-step>
  <p>Plain words…</p>
  <x-analogy>Everyday comparison…</x-analogy>
  <x-step>When to ask for it</x-step>
  <p>…</p>
  <x-atwork>How ni-vcn-wso2-integration does it… (mark guesses "(my reading)")</x-atwork>
  <x-tip title="Say it to your agent">“One plain-language request…”</x-tip>
  <x-step>What to check afterwards</x-step>
  <ul><li>…</li></ul>
  <x-remember>One memory sentence.</x-remember>
  <x-quiz>
    <x-q><x-ask>Question?</x-ask>Answer.</x-q>
  </x-quiz>
</x-topic>

… t2 … t6 …

<x-topic id="lab" n="🧪" title="Agent lab N: …"> … see §5 … </x-topic>

<x-recap next="<b>Next lesson:</b> … tell the agent: <i>“I finished lesson N. Read learning/ROADMAP.md and learning/AGENTS.md and build lesson N+1.”</i>">
  <x-row k="Word">one-line summary</x-row>
</x-recap>

<x-sources>
  <li>Doc name: <a href="https://…">link</a></li>
</x-sources>

</main>
</body>
</html>
```

The pager (previous / next) is added after the last element of `<main>` automatically.

## 4. Component reference

All tags are light-DOM custom tags expanded once at `DOMContentLoaded`. Children may contain any HTML,
including other components. An `id` or `class` on a tag is copied to the generated element.

| Tag | Attributes | Renders as | Use for |
|-----|-----------|------------|---------|
| `<x-eyebrow>Sub</x-eyebrow>` | — | `<p class="eyebrow">Lesson N of 13 · Sub</p>` | top line. Number and total come from `PAGES`. |
| `<x-goals>` | `title` (default "By the end of this lesson you can"), `time`, `topics`, `extra` | `.goals` box with ⏱ 🧩 📝 meta line | objectives under the lede |
| `<x-topic>` | **`id`** (`t1`…`t6`, `lab`), `n` ("2.1", "🧪"), `title` (HTML ok), `got` (checkbox text), `key`, `nogot` | `<section class="topic">` + h2 + "I understood this topic" checkbox | one topic card |
| `<x-step>` | — | `.step` small uppercase heading | "What it is", "When to ask for it", "What to check afterwards" |
| `<x-analogy>` | `title` (default "Analogy") | `.analogy` box (purple) | everyday comparison, mnemonic |
| `<x-atwork>` | `title` (default "At work") | `.atwork` box (blue) | how the company project does it |
| `<x-tip>` | `title` (default "Tip") | `.tip` box (teal) | side facts, name changes |
| `<x-warn>` | `title` (default "Watch out") | `.warn` box (rose) | gotchas, things that break |
| `<x-lab>` | `title` (default "Goal") | `.lab` box (green) | the goal line of an agent lab |
| `<x-remember>` | `title` (default "Memory sentence") | `.remember` box with big `p.mem` | the one sentence to keep. Also feeds the future flashcards page, so keep it to one line. |
| `<x-quiz>` | `title` (default "Quiz") | `.quiz` with numbered `details.q` | 2–3 questions per topic |
| `<x-q>` | `ask` (plain text) **or** a first child `<x-ask>…</x-ask>`; `kind="ref"` | `details.q` (summary + hidden `.a`) | a quiz question; alone, a collapsible answer (e.g. a lab's reference answer) |
| `<x-snip>` | `title` | `details.snip` (collapsed, `</>` marker) | rarely needed, see §0: recognize-only XML. Escape `<` as `&lt;`. Keep it under ~10 lines. |
| `<x-prompt>` | — | `pre.prompt` (purple) | the text the learner pastes into the agent |
| `<x-check>` | children are `<li>` | `ul.check`, each item starts with ☐ | the "verify" list of a lab |
| `<x-recap>` | `title`, `next` (HTML for the closing line); children `<x-row k="…">` | recap topic card with a 2-column table | end of lesson |
| `<x-sources>` | children are `<li>` | "📚 Sources" topic card | official docs used on the page |
| `<x-lesson-cards>` | — | hub grid of cards from `PAGES` (`kicker`, `card`, `desc`) | `index.html` only |

Plain HTML that is already styled and needs no component: `<figure class="fig"><svg>…</svg><figcaption>`
(SVG classes `bx bx-blue bx-green bx-amber tx ts ln ar`), `<div class="tablewrap"><table>`, `<pre>`,
`<pre class="diagram">`, `<p class="note">`, concept colours `w-api w-seq w-med w-ep w-payload w-fault`.

### Progress keys

`<x-topic id="t3">` on lesson 2 saves under `p02-t3`; `id="lab"` → `p02-lab` with text "I did the lab".
**Never rename a topic id on a published page**: the learner's saved ticks are keyed by it.
SVG marker ids (`<marker id="a1">`) must be unique per page.
Ticking any box updates the page live (one delegated `change` listener in `wireCheckboxes`):
the top bar, this lesson's % in the sidebar, and a ✓ beside that topic in the sidebar.
Do not add per-page click handlers for this; `savePageProgress()` is the one place that refreshes it.

## 5. Agent lab shape (ROADMAP Q7)

```html
<x-topic id="lab" n="🧪" title="Agent lab N: …">
  <x-lab>Goal in one or two sentences.</x-lab>
  <h3>Step 1: give this prompt to your agent</h3>
  <x-prompt>…behaviour: input, rules, expected answers (§0)…</x-prompt>
  <h3>Step 2: look at it in the diagram</h3>  <p>what should appear (idea, not exact button names unless verified)</p>
  <h3>Step 3: run it</h3>                      <pre>curl …</pre>
  <h3>Step 4: verify</h3>
  <x-check><li>…</li></x-check>
  <x-q kind="ref"><x-ask>Reference answer (open after you try)</x-ask>…</x-q>
</x-topic>
```

## 6. Adding a new page — checklist

1. Read `ROADMAP.md` §2–§8 and the previous page (tone, continuity).
2. Verify facts (ROADMAP §8 rules 2–3). Put new verified facts in ROADMAP §5, unverified ones in §6.
3. Create `NN-name.html` from the skeleton in §3.
4. In `assets/app.js`, set the page's `ready: true` in `PAGES` (and adjust `desc` if the content changed).
5. Update the status table in ROADMAP §4 (built ✅, next ⏳).
6. Check in a browser. Over `file://` works; or `python3 -m http.server 8765` in `learning/`.
   - every `<x-…>` tag was rendered (none left in the DOM): open the console and run
     `[...document.querySelectorAll('*')].filter(e => e.tagName.startsWith('X-')).length` → `0`
   - sidebar lists the topics, ticks persist after reload, ticking a box moves the progress bar + sidebar % and adds a sidebar ✓
   - quizzes open, dark mode (◐ Theme) looks right, prev / next links work
   - quick headless check: `google-chrome --headless=new --dump-dom file://$PWD/NN-name.html | grep -c '<x-'` → `0`
7. Do not commit unless Keroles asks. Never add a Claude co-author trailer.
8. Phone / offline copy and the Claude artifact: see §8.

## 7. Writing style (short version of ROADMAP §2)

- English, short and simple sentences, professor tone. One idea per paragraph.
- What it is → when to ask for it → what to check → "At work". No syntax lessons.
- What, not how (§0). XML is left out by default; if truly needed, recognize-only in `<x-snip>`.
- Legacy and new expressions were introduced in lesson 3. Do not repeat them unless the topic needs it.
- Version-specific claims need a source. Click-paths from the docs `main` branch are 4.7.x: say "per current docs".

## 8. Phone / offline copy (short instruction)

When Keroles says "all in one", "download", "offline" or "عايزه على الموبايل", do this without asking:

1. From the repo root: `python3 scripts/build_offline.py QuiskStartWso2/learning <scratchpad>/wso2-learning.html`. It packs every `ready: true` lesson, CSS and JS into **one** HTML file.
2. Check it in a phone-size browser with the network off: lessons open, **☰ Lessons** works, no console errors.
3. Send that file in the chat (never commit it). `wso2-notes.html` and `foo-wso2-notes.html` are already single files: send them too if Keroles wants the notes.
4. Say how to open it: download → **Files** app → **Open with Chrome** (not HTML Viewer, which turns JavaScript off).

Do not send a zip of the folder for the phone. Android gives Chrome access to one file only (`content://…`), so `assets/` does not load.
If the script stops with "app.js changed", fix the script; do not edit the output by hand.

**Claude artifact:** the same file is a **private** artifact (slug in ROADMAP Q17). Refresh it only when Keroles asks, to the same slug.
Never share it or put it on any other site (company names).
