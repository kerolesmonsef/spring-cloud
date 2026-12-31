# Security Learning Guidelines

> **Permanent rules for every security lesson. Read this file before you write, review or change a lesson.**
> The same 8 rules as `Kafka/learning.md` (set by Keroles on 2026-12-23), plus the security rules at the end.
> If another file here (`learning/ROADMAP.md`, `AGENTS.md`) disagrees with this one, **this file wins**.

## Why

We work in the AI-agent era. The agent writes the code. The learner's job is to:

- write good prompts,
- follow what the agent does and judge the result,
- know what is needed, and which tools and concepts exist.

The learner does **not** need every internal detail, or how each thing is built.

**Focus on "What to know", not "How to implement".**

## The 8 rules

1. **Concepts first.** Teach what an idea means and what it is used for. Do not teach syntax to memorise.
2. **What and when.** For every component or feature, say what it does and when we need it.
3. **What to do, not how to do it.**
4. **No deep internals.** Skip implementation and internal architecture, unless the concept cannot be understood without it.
5. **One main idea per lesson.** Every topic must serve that idea. Side topics go to their own lesson, or out.
6. **Explain the important security terms** (key, hash, signature, vulnerability, sandbox, threat model, …): the role of each one, and when to use it.
7. **No memorising commands, configuration or code.** Know that the option exists, what it does, and when to ask the AI to use it.
8. **Show the flow in pictures.** The learner understands faster from a drawing. Every topic that has a flow (who sends what to whom, before / after, what fails) gets a simple SVG diagram: few boxes, arrows, short labels.

## What this means on a lesson page

| Put in | Leave out |
|---|---|
| The problem the concept solves, an analogy, simple SVG diagrams of the flow | Step-by-step implementation |
| What it does · when to use it · when not to | Protocol details, file formats, algorithms |
| What goes wrong, described by its **symptom** | Lists of config values to remember |
| "Know it exists" table: feature → what it does → when to ask the AI for it | Code in several languages, long CLI commands |
| Practice writing a prompt, and a checklist to review the agent's result | Labs where the learner types commands or code |
| A lab the **agent** runs; the learner predicts first, then compares | Quiz questions about syntax or names of flags |

A config name may appear when it helps the learner recognise it or ask for it. One short mention is enough.

## Check before a lesson is finished

- [ ] Can I say the lesson's main idea in one sentence? Does every topic serve it?
- [ ] Does every new term have: what it is, its role, when to use it?
- [ ] Could the learner pass the quiz without remembering any syntax?
- [ ] Is every internal detail on the page really needed to understand the concept?
- [ ] Can the learner follow every flow from the pictures alone?
- [ ] Does the learner leave with something to **ask** the agent and something to **check**?

## Extra rules for security lessons

1. **The learner starts from zero.** Explain every term the lecture takes from earlier lectures.
2. **Keep all the notes of the lecture**: stories, student questions, side remarks. Say them shorter and simpler.
3. **Say who says it.** Mark clearly what was checked or changed after the lecture.
4. **Labs are safe**: only fake data, only on the learner's own machine, never a real person, account or system.
