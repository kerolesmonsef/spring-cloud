# Kafka – AGENTS.md

> Module-level guide. The repo-wide rules in `../AGENTS.md` still apply
> (learner-first explanations, no commits, properties not YAML, Used Ports table).

## Read first: `learning.md`
`learning.md` holds the **permanent learning guidelines** for every lesson ("What to know", not "How to implement"). Read it before you write, review or change a lesson. It wins over any other file here.

## Goal
Go from Kafka beginner to master: how Kafka works inside (topics, partitions, log segments, indexes, replication), how to build with it (Java), advanced features (transactions, Streams, Connect), and how to run it in production.

## Learner profile (gathered 2026-11-12)
| Item | Answer |
|---|---|
| Kafka level | Started as a total beginner (2026-11); finished Week 1 by CLI. **Since 2026-12-18: fast, concept-first course** in `learning/` — 5–6 topics per lesson in plain words + analogy (the old "one new word per step" pace is retired) |
| Language | **Java** (17, Spring Boot background). No code in lessons since 2026-12-23 (`learning.md`). The learner directs AI agents to write code and reviews it |
| Pace | As fast as possible, **one lesson per session** (15 lessons). Hands-on = labs the agent runs + prompt writing |
| Focus areas | Internals + reliability · Streams/Connect/Schema · Patterns + **system design** · Ops & production. Modern Kafka 4.x |
| Teaching language | English in files; Egyptian Arabic is fine in chat |

## Where things live
| Path | What |
|---|---|
| `learning.md` | **Permanent learning guidelines** (7 rules + finish checklist). |
| `learning/` | **The course** (open `learning/index.html`). `learning/ROADMAP.md` = source of truth (decisions, page plan + status, verified facts, rules) — read it before building a lesson. `learning/research-2026.md` = sourced research. |
| `TODO.md` | **The progress tracker**: one line per lesson + master test + results log. |
| `workflows/` | Old 12-week material (superseded by `learning/ROADMAP.md`, kept for reference). |
| `workflows/study_session.md` | How one study session runs (explain → lab → quiz → notes). |
| `tools/docker-compose.single.yml` | 1 broker (KRaft), weeks 1–2, 4. Host port `9092`. Data bind-mounted from `Kafka/data/` (git-ignored, `.gitkeep` kept) to `/var/lib/kafka/data`. Wipe with `down` + `rm -rf data/*`. |
| `tools/docker-compose.cluster.yml` | 3 brokers (KRaft), weeks 3+. Host ports `19092`, `29092`, `39092`. No volumes (throwaway). |
| `src/main/java/com/keroles/kafka/weekNN/` | Java code for week NN (one package per week). |
| `labs/week_NN/` | Shell commands, lab write-ups, sample output for week NN. |
| `notes/week_NN.md` | Personal notes: what I learned, what confused me. |
| `kafka-notes.html` | Learner's quick-reference page (OneNote-friendly): words table, one section per tool with its params table, bookmark menu. |

## Build / run
- Single Gradle module (Spring Boot 4.1.1, Java 17), not Maven. Run everything from this directory.
- `./gradlew build` — compiles and runs the context smoke test (does **not** need a broker).
- `./gradlew bootRun` — starts the app (port `8096`, registered in `../AGENTS.md`).
- Run a single lab class from the IDE (each lab class has its own `main`), or via a Gradle task you add for that week.
- Kafka client: `org.apache.kafka:kafka-clients`, version managed by the Spring Boot BOM (4.2.1 at init). Broker image is pinned to `apache/kafka:4.3.1`. Newer brokers accept older clients, so this mismatch is fine.
- Spring Kafka and Kafka Streams are commented out in `build.gradle` — enable them when the roadmap reaches them, so weeks 2–6 use the raw client API.

## Verified facts (tested 2026-11-14 on `apache/kafka:4.3.1`)
- Both compose files start and work. Single node: topic create / keyed produce / consume OK. Cluster: RF=3 topic, stopping `kafka-2` moves leaders and shrinks ISR as expected.
- The image's default `log.dirs` is `/tmp/kraft-combined-logs`; the single-node compose overrides it with `KAFKA_LOG_DIRS=/var/lib/kafka/data` so data lands in the bind mount. Segment files appear under `/var/lib/kafka/data/<topic>-<partition>/` = host `Kafka/data/<topic>-<partition>/`.
- Container user is `appuser` uid/gid 1000 → host `data/` must be writable by uid 1000 (`chmod 755` if owned by uid 1000).
- CLI tools live at `/opt/kafka/bin/` inside the container (not on `PATH`).
- Kafka 4.x console tools use `--reader-property` (producer) and `--formatter-property` (consumer) instead of the old `--property`.
- Inside a cluster container, use the internal listener `kafka-N:9092`. `localhost:19092` etc. only work from the host.

## Tool usage
- Kafka changes between versions (4.x is KRaft-only, no ZooKeeper). Check the official docs for the pinned version before stating version-specific facts.

## Rules
- Teach with experiments that the **agent** runs: the learner predicts, then judges the result (see `learning.md`).
- Do not move to the next week until the checkpoint is passed.
- New host ports needed later (Schema Registry, Connect, ksqlDB, Prometheus, Grafana, Postgres…) must be checked against and added to the Used Ports table in `../AGENTS.md`.
- Summarize what was done after each task.
- `kafka-notes.html`: every CLI tool has its own **params table** (`Param | Description`, Required/Optional/Action marked) in its section. When a lesson uses a **new param** (or a new tool), add it to that tool's table (or create the table) in the same turn. List only params already taught — never pre-fill untaught ones.
- Test every command on the live broker before teaching it; show the real output.

## Phone / offline copy (short instruction)

When Keroles says "all in one", "download", "offline" or "عايزه على الموبايل", do this without asking:

1. From the repo root: `python3 scripts/build_offline.py Kafka/learning <scratchpad>/kafka-learning.html`. It packs every `ready: true` lesson, CSS and JS into **one** HTML file.
2. Check it in a phone-size browser with the network off: lessons open, **☰ Lessons** works, no console errors.
3. Send that file in the chat (never commit it). `kafka-notes.html` is already a single file: send it too if Keroles wants the notes.
4. Say how to open it: download → **Files** app → **Open with Chrome** (not HTML Viewer, which turns JavaScript off).

Do not send a zip of the folder for the phone. Android gives Chrome access to one file only (`content://…`), so `assets/` does not load.
If the script stops with "app.js changed", fix the script; do not edit the output by hand.
