# WSO2 Learning Path — ROADMAP (source of truth)

> **For any AI agent continuing this work: read this whole file, then `AGENTS.md` (how to build a page with the shared components), before writing a page.**
> It records what the learner decided, what is already built, and what is still planned.
> Do not invent pages, topics or facts that are not here. When a page is built, update its status below.

## 1. Goal

Keroles wants to "finish WSO2" from the **AI-agent-director** angle:
know **what** each WSO2 piece does and **when to use it** (property, enrich, foreach, payload, call, …),
well enough to read a flow, follow it at any company, direct an agent (Claude Code / Codex / OpenCode) and review its result.
**Not** a syntax course. No memorising XML.

## 2. Decisions (from `../wso2-learning-path-questions.html` answers, 2026-12-13)

| # | Decision |
|---|----------|
| Q1 | The 20-module map is approved. Here it is grouped into ~13 pages (see §4). |
| Q2 | Scope: MI deep + API Manager (front door) + Identity Server mention only. Goal is portable knowledge for any future company. |
| Q3 | Language: **English**. Simple and short sentences, professor-style. |
| Q4 + notes | Instead of one big file: a **folder** `learning/` of pages, W3Schools / docs style, with prev/next. 5–6 topics per page. |
| Q5 | Every topic: generic concept first, then a "**At work**" box (how the company does it). |
| Q6 | XML: **recognize-only**. Tiny collapsed snippets so you can spot the thing in a diff. Focus on *what it does*. |
| Q7 | Labs = **agent labs**: goal → prompt to give the agent → what should appear in the VS Code low-code diagram → curl test → what to verify. |
| Q8 | Show legacy (`$ctx:`, `json-eval`, `get-property`) **and** new Synapse expressions (`${payload…}`, `${vars…}`) side by side. Company style marked "what you'll see at work". |
| Q9 | ~15–20 hours, about one page per session. |
| Q10 | Memory aids: analogy + one memory sentence per topic, quiz per topic (hidden answers), progress checkboxes (localStorage), SVG flow diagrams, review checkpoint every ~4 modules, flashcards page + searchable glossary at the end. |
| Q11 | Siblings: `wso2-client` (API Manager lab, page 12), `soap-server` (SOAP / proxy lab, page 10), `wso2-mi` (new-syntax comparison). |
| Q12 | Keep real company names. **Local files only — never publish as Artifact / online.** |
| Q13 | (a) API Manager **is** in front of MI at work — confirmed by Keroles. (b) Logs viewed in Grafana + Loki — **Keroles believes so ("I think")**, treat as unconfirmed. (c) Keroles touches AM/SDK directly. (d) Company MI version 4.5.0 comes from the repo; Keroles said "yes". |
| Q14 | Verify features and click-paths against the official docs and cite sources. |
| Q15 | Build **incrementally**: one page, then wait for Keroles to say "done" before the next. |
| Q16 | (2026-12-23) **What, not how.** Teach that a thing exists, what it does and when to ask for it; no syntax, no internals. Full rule: `AGENTS.md` §0. It tightens Q6–Q8: XML snippets are now the exception, and lab prompts describe behaviour. |
| Q17 | (2026-12-23) Q12 relaxed at Keroles's request: the lessons are also a **private** Claude artifact, slug `fdfc0733-688d-49bc-8c94-ffddc3062c37` (republish to the same slug), built with `scripts/build_offline.py` (how: `AGENTS.md` §8). The same file is the offline phone copy. `foo-wso2-notes.html` is not included. |

## 3. Page template (every lesson page follows this)

**How to build it lives in `AGENTS.md`** (page skeleton, `<x-…>` component reference, lab shape, checklist).
Pages are written with reusable components rendered by `assets/app.js` (plain JS, no library, works over `file://`).
Never copy-paste markup between pages. The content order of a lesson stays:

- Top: `<x-eyebrow>`, h1, one-paragraph lede, `<x-goals>` with time estimate.
- 5–6 **topics** (`<x-topic id="tN">`). Each topic:
  1. **What it is + analogy** (plain words, `<x-analogy>`).
  2. **When to ask for it** and **what to check afterwards**.
  3. **At work** box (`<x-atwork>`) — how `ni-vcn-wso2-integration` does it. Mark inferences "(my reading)".
  4. **Say it to your agent** (`<x-tip title="Say it to your agent">`) — one plain-language request. A `<x-snip>` only as an exception (Q16).
  5. **Memory sentence** (`<x-remember>`).
  6. **Quiz** (2–3 questions, `<x-quiz>`).
  7. "I understood this topic" checkbox — generated, key `pNN-tM`.
- Then an **Agent lab** (`<x-topic id="lab">`), a **recap** (`<x-recap>`) and **Sources** (`<x-sources>`).
- Top bar, sidebar, progress bar and prev / next pager are generated from the `PAGES` list in `assets/app.js`.

**To add a page:** follow the checklist in `AGENTS.md` §6 (create the HTML, flip `ready` in `PAGES`, update §4 here, check in a browser).

## 4. Pages and status

Legend: ✅ built · ⏳ next · ⬜ planned

| Page | File | Modules (from Q1 map) | Topics | Status |
|------|------|-----------------------|--------|--------|
| Hub | `index.html` | — | roadmap, progress, how to study, links to old notes | ✅ |
| 1 | `01-big-picture.html` | 0 orientation, 1 big picture | integration problem · WSO2 family (MI / APIM / IS) · the road of a request · the six jobs · what WSO2 saves you · how you work (VS Code + agent) | ✅ |
| 2 | `02-building-blocks.html` | 2 building blocks | project folders · API + resource · sequence (in / fault, named) · mediator (catalog by category) · endpoint · CAR + runtime | ✅ |
| 3 | `03-message-memory.html` | 3 memory / properties / expressions | message context (payload / headers / properties) · property vs variable + scopes · legacy vs `${}` expressions · log to peek · respond / drop · **Review checkpoint A** (pages 1–3) | ✅ |
| 4 | `04-check-translate.html` | 4 Job 1 Check, 5 Job 2 Translate request | validate · If Else (filter) · switch · payload (payloadFactory) · enrich · data mapper / JSON transform / XSLT / script | ✅ |
| 5 | `05-headers-call.html` | 6 Job 3 Headers, 7 Job 4 Call | header mediator · transport / HTTP properties · call vs send vs callout · endpoint types + timeout / retry / suspend · HTTP connector (4.4+) · respond | ⏳ |
| 6 | `06-answer-log.html` | 8 Job 5 Translate answer, 9 Job 6 Log | read the backend answer · map status codes · log mediator (levels / categories) · correlation id · masking · where logs go (Grafana/Loki unconfirmed) · **Review checkpoint B** (the six jobs) | ⬜ |
| 7 | `07-errors-auth.html` | 10 Errors, 11 Auth | fault sequence · ERROR_CODE / ERROR_MESSAGE · throwError (4.4+) · 400 vs 500 design · tokens to backends · OAuth mediator / JWT handler (4.6) | ⬜ |
| 8 | `08-config-reuse.html` | 12 Config, 13 Reuse | deployment.toml + env vars · local entries / registry / config files · named sequences · templates (sequence / endpoint) + call template · connectors · versioned artifacts (4.5) | ⬜ |
| 9 | `09-loops-parallel.html` | 14 Loops / parallel | ForEach (new 4.4 vs legacy) · iterate + aggregate · clone · scatter-gather (4.4+) · cache · throttle · **Review checkpoint C** | ⬜ |
| 10 | `10-beyond-http.html` | 15 Beyond HTTP | proxy services + SOAP (soap-server lab) · inbound endpoints · message store + processor · scheduled tasks · data services · Kafka / File connectors | ⬜ |
| 11 | `11-ship-run.html` | 16 Packaging / deploy, 18 Testing / debugging | CAR + Maven build · company deploy cycle (carbon-apps webhook) · what the CAR does NOT carry (truststore, axis2.xml) · unit tests + debugger · Management API / ICP · observability (OpenTelemetry) | ⬜ |
| 12 | `12-api-manager.html` | 17 API Manager (+ IS mention) | why a front door · Publisher / DevPortal / Gateway · subscriptions, keys, throttling policies · APIM → MI · company `apim-api-definition` + SDK · Identity Server in one topic · **Review checkpoint D** | ⬜ |
| 13 | `13-agent-capstone.html` | 19 Directing an agent, ★ capstone | briefing an agent · reviewing a diff (red flags) · "change X touches Y" · capstone: trace `NI_CardStatusChange` end to end · final exam | ⬜ |
| Ref | `glossary.html` | — | searchable glossary of every term on all pages | ⬜ |
| Ref | `flashcards.html` | — | flip cards, one per memory sentence | ⬜ |

## 5. Verified facts (with sources) — reuse these, don't re-guess

- Product is now named **"WSO2 Integrator: MI"** (formerly Micro Integrator). VS Code extension: **"WSO2 Integrator: MI"**, marketplace id `WSO2.micro-integrator`. Source: docs-mi `develop/mi-for-vscode/install-wso2-mi-for-vscode.md`.
- **MI 4.4.0** added: Synapse Expressions (`${…}`), new **Variable**, **ForEach**, **Scatter-Gather** mediators, simplified mediator UI, **HTTP connector**, OpenAPI→connector generator. ThrowError mediator docs first appear in the 4.4.0 docs branch (4.3.0 branch has 46 mediator docs, none for ThrowError / Variable / Scatter-Gather). Source: `wso2/docs-mi` branch `4.4.0`, `get-started/about-this-release.md` + `reference/mediators/` listing.
- **MI 4.5.0** added: versioned artifacts, per-API CORS, enable/disable inbound endpoints, multi-project + dependency management, MI Copilot improvements, unit-test UI, K8s config generation. (Company runs 4.5.0.)
- **MI 4.6.0** added: JDK 25, OAuth 2.0 (JWT) auth handler for REST APIs, mediator ID in logs, OpenTelemetry traces + logs, remote debugging, unit-test coverage, WSO2 Integrator Copilot (Ask / Edit / Plan). (`QuiskStartWso2` and `wso2-mi` are on 4.6.0.)
- MI HTTP port **8290** is what the local setup uses (24 `localhost:8290` curls in `../wso2-notes.html` / TODO / guide; company notes also say :8290).
- **Latest docs = 4.7.0** (mi.docs.wso2.com now redirects to mi.docs.choreolabs.com).
- Mediator catalog (current docs), by category:
  - Generic: Call, Variable, Property, Log, Respond, Sequence, Call Template, Drop, Property Group, Cache, Throttle, Store
  - Flow control: If Else (= filter), Switch, Scatter Gather, ForEach, Validate
  - Transformation: Enrich, Header, XSLT, JSON Transform, Fault, Payload (= payloadFactory), Data Mapper
  - Extension: Script, Class
  - Security: OAuth, Entitlement, NTLM
  - Database: Data Service Call, DBLookup, DB Report
  - Other: Send, Clone, Iterate, Aggregate, ThrowError, Callout, Smooks, Transaction, Builder, Loopback, FastXSLT, URLRewrite, XQuery, EJB
  - Source: `wso2/docs-mi` main `reference/mediators/about-mediators.md`.

- API rules (docs-mi main `develop/creating-artifacts/creating-an-api.md`): the API **context must be unique**; `/service` is reserved for proxy services; an API has **at most one default resource** (unmatched requests go there); creating an API generates a Swagger file in `src/main/wso2mi/resources/api-definitions/`. APIs need only `inSequence` + `faultSequence` (no out sequence) — `creating-artifacts-overview.md`.
- Named sequences live in `artifacts/sequences/`; per current docs they appear in the palette as **Call Sequence** under Generic (`creating-reusable-sequences.md`). XML: `<sequence key="…"/>`.
- Endpoint types: Address, HTTP, Failover, Load balance, WSDL; docs note the **HTTP connector** as the alternative for HTTP (`creating-endpoints.md`).
- The `.car` is now called **Composite Application** in docs. Project Overview has **Build and Run**, **Build**, **Export** (+ Docker image); deploy by copying to `<MI_HOME>/repository/deployment/server/carbonapps/` (`develop/deploy-artifacts.md`). Click-paths are from the 4.7.x docs: say "per current docs".
- Company project facts (checked 2026-12-18): 37 APIs, all one `POST /` resource, contexts `/ni/…`; 15 sequences; 1 named endpoint `NI_Transactions_EP` (used only by `NI_TransactionAuthorization`); 33 APIs use an **inline** `<http>` endpoint in their call; the 3 GetToken APIs call inside a `*_GetToken_Seq`. Sequence call counts: `NI_OutboundLog_Seq` 72, `NI_InboundLog_Seq` 37, `NI_LogBackendResponse_Seq` 34, `NI_ValidateGatewayRequest_Seq` 33, `NI_BuildHeader_Seq` 20, `NI_UnwrapAndMapErrors_Seq` 20. Mediator kinds used: property, sequence, respond, payloadFactory, call, header, filter, log, 1 switch, 2 script. `pom.xml`: artifact `ni-vcn` 1.0.0, runtime 4.5.0. Dockerfile copies `CompositeApps/*.car` into `carbonapps/`. README: the `.car` does not carry the truststore certs (or server config).
- Practice project `QuiskStartWso2`: runtime 4.6.0, 5 named endpoints, `artifacts/sequences/` empty before lab 2, built CAR `target/QuiskStartWso2_1.0.0.car`.
- Message memory facts (checked 2026-12-20, docs-mi `main`):
  - Scopes: `default` (whole mediation flow), `transport` (HTTP headers), `axis2` (request/response protocol layer), `operation`, `registry`, `system`, `environment`/`env`, `file` (`property-mediator.md`, `scopes.md`). `default` is also called synapse; new expression prefix is `props.synapse.NAME` / `properties.synapse.NAME`, legacy is `$ctx:NAME` / `get-property('NAME')` (`expressions.md`, `synapse-expressions-syntax.md`).
  - Synapse Expression access prefixes: `payload`/`$`, `vars`, `headers`, `props`/`properties` (`synapse` or `axis2`), `params` (`queryParams`, `pathParams`, `functionParams`), `configs`. Legacy uses `$trp:` for transport headers and `json-eval($.x)` for JSON (`synapse-expressions-syntax.md`, `expressions.md`).
  - Log mediator: categories INFO/TRACE/DEBUG/WARN/ERROR/FATAL; `logMessageID` default false; `logFullPayload` default false; custom `<property>` fields and `<message>` template (`log-mediator.md`). Respond stops and sends current message; Drop stops and drops (docs example says HTTP 202 Accepted); steps after either are ignored (`respond-mediator.md`, `drop-mediator.md`).
  - Company project counts (37 APIs + 15 sequences): property tags `default` 275, `axis2` 66, `transport` 32, no-scope 65; top names `HTTP_SC`, `ni.envProfile`, `msgType`, `msgFunction`, `CORRELATION_ID`; **no `<variable>` and no `${…}` expressions**; **no `<drop/>`**; 12 `level="custom"` INFO logs (e.g. `NI_InboundLog_Seq`, `NI_ValidateGatewayRequest_Seq`). Practice project uses `${…}` and `<property>`/`<variable>` in `learn-property.xml`, `learn-enrich.xml`, `foreach.xml`, `mbank-auth.xml`.
- Check & translate facts (checked 2026-12-23, docs-mi `main` `reference/mediators/`):
  - Validate: XML or JSON against a schema; with no source set, JSON is checked as the whole body; the steps in its on-fail part run when validation fails (`validate-mediator.md`).
  - If Else = `filter`, true / false branches (`filter-mediator.md`). Switch: cases are regex patterns tried in order, only the first match runs, otherwise the default (`switch-mediator.md`).
  - Payload (= `payloadFactory`) transforms or **replaces** the content; JSON, XML or text; `default` or FreeMarker template, FreeMarker can loop over lists (`payloadfactory-mediator.md`).
  - Enrich: takes from custom / envelope / body / property / inline; actions replace, child, sibling, and (JSON only) remove; can rename a JSON key (`enrich-mediator.md`).
  - Data Mapper: graphical mapping in VS Code, XML / JSON / CSV, mapping stored as TypeScript, runtime files generated at build (`data-mapper-mediator.md`).
  - JSON Transform controls **XML → JSON** conversion, optionally fixed by a JSON schema (`json-transform-mediator.md`). XSLT applies a stylesheet to XML (`xslt-mediator.md`). Script runs JavaScript, Groovy or Ruby (`script-mediator.md`).
  - A schema file must also be registered in `resources/artifact.xml` (practice project: `user.json`).

## 6. Unverified — do NOT state as fact on a page

- Exact VS Code low-code click-paths (button names change between extension versions). Describe the *idea* ("add a mediator with the + on the canvas") unless verified.
- Company log viewer = Grafana + Loki (Keroles: "I think").
- How `apim-api-definition/NI_VCN.yaml` and `ni-vcn-wso2-sdk/api/openapi.yaml` are kept in sync.
- Default ports HTTPS 8253 / Management API 9164 — re-check on page 11.

## 7. Local reference material

- `../foo-wso2-notes.html` — company deep dive (sections 0–22). Pages link into it by anchor, e.g. `../foo-wso2-notes.html#road`.
- `../wso2-notes.html` — older basics notes (mediators one by one, labs).
- `../TODO.md`, `../WSO2_MI_BEGINNER_GUIDE.md` — earlier curriculum.
- Lab project: `QuiskStartWso2/src/main/wso2mi/artifacts/` — APIs `/hello2` (HelloWorld2, incl. `POST /hello2/if-else`), `/foreach`, `/learn-datamapper`, `/learn-enrich`, `/learn-property`, `/learnswich/swich`, `/mbank-auth`, `/validation`. Endpoints point at `../wso2-server` (Spring, port 8093: `/auth/login`, `/data` (JWT), `/not-auth-data`, `/users`).
- Company repo: `/mnt/2427cce8-dbbb-44b3-bd3b-87c263acaf9e/java_projects/fooProjects/ni-vcn-wso2-integration/src/main/wso2mi/artifacts/` (37 `NI_*` APIs, 15 sequences, 1 endpoint, MI 4.5.0).
- Siblings: `../../wso2-mi` (4.6.0, new syntax), `../../wso2-client` (API Manager 4.4.0), `../../soap-server` (Spring-WS SOAP), `../../wso2-server` (backend).

## 8. Rules for the agent writing the next page

1. Read §2–§6, then `AGENTS.md` (components + checklist), then the previous page (to keep tone and continuity).
2. Verify every version-specific claim against `wso2/docs-mi` (raw GitHub works with curl; the docs site blocks curl). Add new verified facts to §5.
3. Company facts: read the real files in the company repo or `../foo-wso2-notes.html`. Never invent file names.
4. Do not edit `../foo-wso2-notes.html` or `../wso2-notes.html` (they have uncommitted user edits). Link to them only.
5. Do not commit unless Keroles asks. Never add a Claude co-author trailer.
6. After building: flip `ready: true` in `assets/app.js`, update the status table here, check the page in a browser (render, quizzes, checkboxes persist, dark mode, prev/next).
