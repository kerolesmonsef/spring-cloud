# Kafka Mastery TODO — `Kafka`

Goal (reset 2026-12-18): master Kafka **fast**, in the AI-agent era. Understand what Kafka does inside and why,
read Kafka code in any language (Java/Spring, Python, Node, Go), ask the right questions, direct an agent to build,
and review its result. Plus: get good at **system design**. Understand, don't memorise.

How to use this file:
- The course lives in **`learning/`** (open `learning/index.html` in a browser). One lesson per session.
- This file is the **progress tracker**: tick a lesson when you finished its topics, quizzes and lab.
- `learning.md` holds the permanent learning guidelines. Every lesson follows them.
- `learning/ROADMAP.md` is the source of truth for the course (decisions, page plan, verified facts). Agents read it first.
- Next lesson: tell the agent *"I finished lesson N. Read Kafka/learning/ROADMAP.md and build lesson N+1."*
- Broker for labs: `docker compose -f tools/docker-compose.single.yml up -d` (3 brokers for lesson 5: `tools/docker-compose.cluster.yml`).
- Record lab numbers (throughput, lag, recovery time) in the [Results log](#results-log).

CLI pattern (tools are not on `PATH` inside the container):

```bash
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --list
#      │    │   │     │                              └ args go to the Kafka tool
#      │    │   │     └ full path to the script inside the container
#      │    │   └ container name
#      │    └ -i keep stdin open · -t terminal (drop -t when piping input in)
#      └ run a command inside a running container
```

---

## Done before the course (Phase 0 + old Week 1, 2026-11)

- [x] Module setup: Gradle, Spring Boot 4.1.1, Java 17, `kafka-clients`, port 8096, broker `apache/kafka:4.3.1` (KRaft)
- [x] Week 1 by CLI: record, broker, topic, producer, consumer, offset, partition, key, consumer group (notes in `kafka-notes.html`)
- [ ] Retention (now covered in lesson 1, topic 1.4)

---

## The course — `learning/`

### Part 1 · Core
- [ ] **Lesson 1 — Why Kafka: the log** (`01-why-kafka.html`) — problem · append-only log · four parts in 4 languages · retention · events vs commands · see/read/direct · Lab: dump the `.log` file + Spring agent lab
- [x] **Lesson 2 — Partitions, keys & groups** (`02-partitions-groups.html`) — partitions · the key · groups · how many consumers can work · choosing key + partition count · Lab: predict, the agent runs it · Practice: write the prompt
- [ ] **Lesson 3 — The producer** (`03-producer.html`) — journey of a record · acks · retries without duplicates · when it still fails · speed with batches · Lab: crash the broker, count the records · Practice: write the prompt
- [ ] **Lesson 4 — The consumer** — poll loop · commits · at-least-once · `auto.offset.reset` · lag · KIP-848 · static membership
- [ ] **Lesson 5 — Replication & the cluster** — leader / ISR · `min.insync.replicas` · high watermark · ELR · KRaft · data-loss scenario (3-broker lab)
- [ ] **Lesson 6 — Storage** — segments · sparse index · retention · compaction + tombstones · zero-copy · tiered storage
- [ ] **Lesson 7 — Errors, retries & DLQ** — retry topics vs blocking retry · DLT · poison pills · idempotent consumer · Spring traps · **Review A**

### Part 2 · Ecosystem
- [ ] **Lesson 8 — Exactly-once & outbox** — transactions · `read_committed` · where EOS stops · outbox
- [ ] **Lesson 9 — Schemas** — Avro / Protobuf / JSON Schema · Schema Registry · compatibility
- [ ] **Lesson 10 — Kafka Connect & CDC** — connectors · converters · SMTs · Connect DLQ · Debezium
- [ ] **Lesson 11 — Stream processing** — KStream / KTable · state · windows · joins · Streams vs Flink vs ksqlDB · **Review B**

### Part 3 · Design & run
- [ ] **Lesson 12 — Queues & choosing a tool** — share groups (KIP-932) · Kafka vs RabbitMQ / SQS / Pulsar
- [ ] **Lesson 13 — Patterns & system design** — event sourcing · CQRS · saga · claim-check · "design X with Kafka"
- [ ] **Lesson 14 — Production** — metrics · sizing · security · quotas · upgrades/CVEs · failure drills · **Review C**
- [ ] **Lesson 15 — Capstone & final exam** — design an order pipeline, brief the agent, review its code

### Reference pages
- [ ] Glossary · [ ] Flashcards

---

## ✅ Master test (pass without notes)

1. [ ] Whiteboard a write: producer → leader → followers → high watermark → ack
2. [ ] What's inside a partition directory, and how does an offset lookup work?
3. [ ] Choose and defend settings for "no data loss" and for "max throughput"
4. [ ] Explain a rebalance and how to avoid storms
5. [ ] Explain how exactly-once works and where it stops
6. [ ] Debug a lagging consumer from metrics alone
7. [ ] Design an event-driven order system with Kafka (topics, keys, partitions, errors, schemas) in 30 minutes
8. [ ] Review an agent's Kafka code and find the 3 most dangerous settings

---

## Results log

| Date | Lesson | Experiment | Setting(s) | Result |
|------|--------|------------|------------|--------|
|      |        |            |            |        |
