# Kafka research for a 2026 "direct-the-AI-agent" Kafka course

Researched 2026-12-18. Every claim carries a source URL. Primary sources (kafka.apache.org, KIP wiki, official library docs, GitHub/npm/PyPI/Maven registries) were preferred. Where only blogs or vendor pages were available, the claim is marked **(secondary)**.

---

## 1. Current state of Apache Kafka (late 2026)

### 1.1 Release timeline (verified on the official blog index, https://kafka.apache.org/blog/)

| Version | Date | Type |
|---|---|---|
| 4.0.0 | 2025-03-18 | major |
| 4.1.0 | 2025-09-04 | minor |
| 4.1.1 | 2025-11-12 | bugfix |
| 4.2.0 | 2026-02-17 | minor |
| 4.3.0 | 2026-05-22 | minor |
| 4.2.1 / 4.3.1 | 2026-05-30 / 2026-06-25 | bugfix |
| 4.2.2 | 2026-09-29 | bugfix |
| **4.4.0** | **2026-10-22** | **latest feature release** |
| 4.3.2 | 2026-10-23 | bugfix (most recent announcement) |

- Maven Central lists `org.apache.kafka:kafka-clients` latest = **4.4.0** (https://repo1.maven.org/maven2/org/apache/kafka/kafka-clients/maven-metadata.xml).
- No 5.0 release exists yet. 5.0 is the announced target for several removals and default changes (see below).
- Security: an October 2026 batch of CVEs was fixed in 4.2.2 / 4.3.2 / 4.4.0. Official guidance is "Upgrade to Apache Kafka 4.2.2, 4.3.2, or 4.4.0" (https://kafka.apache.org/community/cve-list/). A secondary writeup says 4.1.x and older are end-of-life (https://corgea.com/research/cve-2026-110985-110952-112375-111108-114349-apache-kafka-october-2026/).
- **JDK "Java4Shell" CVE-2026-114938 (Kafka blog, 2026-11-19).** This is a JDK bug in the AVX-512 VBMI Base64 intrinsic on x86-64. "Kafka itself needs no upgrade or code change." Affected: Java 17.0.6–17.0.21, 21–21.0.13, 25–25.0.5, 27–27.0.1, plus the unmaintained 18–20, 22–24 and 26. Fixed in 17.0.21.1, 21.0.13.1, 25.0.5.1 and 27.0.1.1. Workaround: `-XX:-UseBASE64Intrinsics` via `KAFKA_OPTS`, and in client JVM options too. **All published `apache/kafka` Docker tags bundle an affected Temurin JRE**; `apache/kafka-native` is not affected (https://kafka.apache.org/blog/2026/11/19/mitigating-cve-2026-114938-java4shell-in-apache-kafka-deployments/). This is relevant to anyone running `apache/kafka:4.x` locally.
- An April 2026 issue, CVE-2026-33557 (OAUTHBEARER JWT validation bypass), was fixed in 4.1.2 / 4.2.0+ (https://nvd.nist.gov/vuln/detail/cve-2026-33557).

### 1.2 Kafka 4.0 (2025-03-18): the big break
Source: https://kafka.apache.org/blog/2025/03/18/apache-kafka-4.0.0-release-announcement/
- **ZooKeeper removed.** 4.0 is "the first major release to operate entirely without Apache ZooKeeper". KRaft is the only mode. To migrate a ZK cluster you go through 3.9 first. 3.9 was the bridge release that also made tiered storage production-ready (https://kafka.apache.org/blog/2024/11/06/apache-kafka-3.9.0-release-announcement/).
- **KIP-848 (new consumer rebalance protocol) is GA** but **opt-in on the client**: the protocol is enabled on the broker by default, while consumers must set `group.protocol=consumer`.
- **KIP-932 Queues for Kafka (share groups): early access** in 4.0.
- **KIP-890 (transactions server-side defense) phase 2 complete.** This reduces zombie or hanging transactions. Per the upgrade notes, the new transactional protocol "is enabled when the upgrade to 4.0 is finalized" (https://kafka.apache.org/44/getting-started/upgrade/).
- **KIP-966 Eligible Leader Replicas (ELR): preview** in 4.0.
- **Java:** clients and Kafka Streams need Java 11+. Brokers, Connect and tools need Java 17+ (KIP-750 / KIP-1013).
- **Removals:** old protocol API versions (KIP-896; clients and brokers must be at least 2.1), message formats v0/v1 (KIP-724), and the `tasks-config` Connect endpoint (KIP-970). Logging moved to Log4j2 (KIP-653). Some defaults changed (KIP-1030).
- The producer `linger.ms` default changed from 0 to 5 in 4.0 (https://kafka.apache.org/44/configuration/producer-configs/).

### 1.3 Kafka 4.1 (2025-09-04)
Source: https://kafka.apache.org/blog/2025/09/04/apache-kafka-4.1.0-release-announcement/
- Share groups were in **preview**: "still not ready for production but you can start evaluating". Enable with `kafka-features.sh` by upgrading to `share.version=1` (upgrade notes).
- **KIP-1071 Streams rebalance protocol** (server-side, built on KIP-848): **early access**.
- **ELR enabled by default on new clusters**: "The KIP-966 part 1: Eligible Leader Replicas(ELR) will be enabled by default on the new clusters." (https://kafka.apache.org/44/getting-started/upgrade/)
- Other changes: KIP-1092 `Consumer.close(CloseOptions)`; KIP-1118 makes `flush()` inside a send callback throw instead of deadlocking; KIP-1139 adds the OAuth jwt-bearer grant.

### 1.4 Kafka 4.2 (2026-02-17): queues go production-ready
Source: https://kafka.apache.org/blog/2026/02/17/apache-kafka-4.2.0-release-announcement/
- **"Kafka Queues (Share Groups) is now production-ready"**. The upgrade notes say: "Queues for Kafka (KIP-932) is production-ready in Apache Kafka 4.2."
- New share-group features: the RENEW ack type for long processing (KIP-1222), soft/strict fetch limits (KIP-1206), adaptive batching (KIP-1224) and share-partition lag metrics (KIP-1226).
- **Streams rebalance protocol (KIP-1071) reached GA "with a limited feature set".**
- Streams exception handlers gained **DLQ support (KIP-1034)**.
- Several items are deprecated for removal in 5.0 (KIP-1136, KIP-1193, KIP-1195). CLI arguments were standardized (KIP-1147).
- Caveat: exactly-once is not available with share groups yet. KIP-1289 (transactional acks) is only proposed (secondary: https://developers.redhat.com/blog/2026/03/03/kafka-monthly-digest-february-2026). Clusters with fewer than 3 brokers must lower the share-coordinator replication settings (https://kafka.apache.org/42/getting-started/upgrade/).

### 1.5 Kafka 4.3 (2026-05-22)
Source: https://kafka.apache.org/blog/2026/05/22/apache-kafka-4.3.0-release-announcement/
- 25 KIPs. **KIP-1274: a consumer that starts with the classic protocol now logs a message recommending the new protocol.**
- KIP-1251: member-epoch validation now fences consumers less often.
- KIP-1240: share-group configs.
- Tiered storage additions: KIP-1023, KIP-1208, KIP-1235.
- Streams changes: KIP-1035, KIP-1271/1285 (headers in state stores).
- Deprecated for 5.0: `streams-scala` (KIP-1244) and `group.coordinator.rebalance.protocols` (KIP-1237).
- 4.3.1 fixed a Streams RocksDB native memory leak (https://kafka.apache.org/blog/2026/06/25/apache-kafka-4.3.1-release-announcement/).

### 1.6 Kafka 4.4 (2026-10-22): latest
Source: https://kafka.apache.org/blog/2026/10/22/apache-kafka-4.4.0-release-announcement/
- **Share groups get native DLQ support (KIP-1191)** when `share.version` is upgraded to 2. KIP-1323 lets you initialize share-group offsets from a file, including from a consumer group's committed offsets.
- **KIP-892 transactional state stores for Streams EOS.** When enabled, state stores are no longer wiped and rebuilt on error. Opt-in with `enable.transactional.statestores`, default false.
- Streams broker-side custom assignors (KIP-1357). TxnOffsetCommit v6 (KIP-1319).
- Tiered storage delayed upload (KIP-1241). KIP-909 rebootstrap on DNS failure, labelled "evolving".
- Deprecations: `broker.id` (KIP-1232) and `kafka-broker-api-versions.sh` (KIP-1220).
- Spring for Apache Kafka 4.2.x requires kafka-clients 4.4.0 (https://docs.spring.io/spring-kafka/reference/whats-new.html).

### 1.7 KIP-848 default status (important for code review)
- In 4.4 the **client default is still `group.protocol=classic`**. Valid values are `CONSUMER` and `CLASSIC` (https://kafka.apache.org/44/configuration/consumer-configs/).
- KIP-1274 roadmap: 4.3 logs a recommendation, **5.0 changes the default to `consumer` and deprecates classic**, and 6.0 makes `consumer` the only client protocol (https://cwiki.apache.org/confluence/display/KAFKA/KIP-1274:+Deprecate+and+remove+support+for+Classic+rebalance+protocol+in+KafkaConsumer ; https://kafka.apache.org/44/operations/consumer-rebalance-protocol/).
- With the new protocol, `session.timeout.ms`, `heartbeat.interval.ms`, `partition.assignment.strategy` and `enforceRebalance()` are not used on the client. The broker controls them (`group.consumer.*`). The server-side assignors are `uniform` (the default) and `range`. Client-side assignors are not supported. Online migration from classic is possible only when the classic assignor embeds no custom metadata (https://kafka.apache.org/44/operations/consumer-rebalance-protocol/).
- In librdkafka-based clients (Python, Go, .NET, JS), KIP-848 is GA. You turn it on the same way, with `group.protocol=consumer` (https://www.confluent.io/blog/kafka-client-updates-kip-848-oauth/, Dec 2025; Python 2.12.0 changelog: https://docs.confluent.io/kafka-clients/python/current/changelog.html).

### 1.8 Share group semantics (for teaching)
Source: https://cwiki.apache.org/confluence/display/KAFKA/KIP-932%3A+Queues+for+Kafka
- Records are acquired under a time-limited lock (`share.record.lock.duration.ms`, default 30 s).
- Ack types are ACCEPT, RELEASE (retry), REJECT (unprocessable), and RENEW (added in 4.2, KIP-1222).
- A delivery count is tracked per record. After `group.share.delivery.attempt.limit` attempts (default 5) the record is archived. Delivery is at-least-once.
- **There are no ordering guarantees across batches, and redeliveries can arrive out of order.** More consumers than partitions is allowed, which is the whole point of share groups.
- Spring Kafka has `ShareKafkaMessageListenerContainer` / `ShareKafkaListenerContainerFactory`, `ShareAckMode.EXPLICIT`, and automatic lock renewal in 4.2 (https://docs.spring.io/spring-kafka/reference/whats-new.html).

### 1.9 Tiered storage (KIP-405)
- Production-ready since **3.9** (https://kafka.apache.org/blog/2024/11/06/apache-kafka-3.9.0-release-announcement/). Before that it was early access, from 3.6 to 3.8 (https://cwiki.apache.org/confluence/display/KAFKA/Kafka+Tiered+Storage+Early+Access+Release+Notes).
- Development continues through 4.3 and 4.4: KIP-1023, KIP-1241, and `local.retention.ms` semantics (https://kafka.apache.org/44/getting-started/upgrade/).

### 1.10 Current producer and consumer defaults (Kafka 4.4 docs)
- Producer: `acks=all`, `enable.idempotence=true`, `max.in.flight.requests.per.connection=5`, `retries=MAX_INT`, `delivery.timeout.ms=120000`, `linger.ms=5`, `batch.size=16384`, `compression.type=none`. Sticky partitioning is used for keyless records (https://kafka.apache.org/44/configuration/producer-configs/). The `acks=all` and idempotence defaults date from 3.0 (KIP-679: https://cwiki.apache.org/confluence/display/KAFKA/KIP-679%3A+Producer+will+enable+the+strongest+delivery+guarantee+by+default).
- Consumer: `max.poll.interval.ms=300000`, `max.poll.records=500`, `session.timeout.ms=45000`, `heartbeat.interval.ms=3000`, `enable.auto.commit=true`, `auto.commit.interval.ms=5000`, `auto.offset.reset=latest`, `isolation.level=read_uncommitted`, `partition.assignment.strategy=[RangeAssignor, CooperativeStickyAssignor]` (https://kafka.apache.org/44/configuration/consumer-configs/).
- Review point: librdkafka-based clients have their own defaults and config names, which can differ from the Java client. Check them per client, for example in the Confluent Python/Go docs.

---

## 2. What the market and interviews expect (2025–2026), ranked

The ranking is a synthesis across sources (secondary). Frequency in interview guides and design deep-dives was used as a proxy for importance.

1. **Partitioning and keys → ordering and parallelism.** Ordering holds only within a partition. Partition count caps consumer-group parallelism. Choosing the key is "the main scaling decision". Hello Interview says to "start with the partitioning strategy and hot-partition handling" (https://www.hellointerview.com/learn/system-design/deep-dives/kafka ; https://www.techinterview.org/post/3233476148/kafka-partitions-consumer-groups-delivery-guarantees-interview/).
2. **Delivery semantics.** Covers at-least-once by default, the idempotent producer, transactions and EOS, and **why EOS stops at the Kafka boundary**. Side effects need idempotent consumers, for example dedupe by event ID or upserts (https://www.datacamp.com/blog/kafka-interview-questions ; https://mentorcruise.com/questions/kafka/ ; Hello Interview).
3. **Consumer groups, offsets, commits and rebalancing.** Covers commit timing, eager vs cooperative rebalancing, and static membership. Expect KIP-848 to come up in 2026 (https://nitinkc.github.io/Kafka-Learning/interview-guide/01-core-concepts-qa ; https://www.techinterview.org/post/3233477380/kafka-interview-questions/?format=md).
4. **Durability configuration.** RF=3, `min.insync.replicas=2`, `acks=all`, unclean leader election off (https://www.hellointerview.com/learn/system-design/deep-dives/kafka ; https://conduktor.io/blog/kafka-production-pitfalls).
5. **Error handling.** Kafka has no built-in consumer retries, so you need retry topics and a DLQ. Covers poison pills (Hello Interview "Handling Retries and Errors").
6. **Hot partitions and consumer lag diagnosis.** Remedies: salting or compound keys, dropping the key, backpressure (Hello Interview ; https://hackernoon.com/kafka-beyond-the-basics-surviving-hot-partitions-rebalance-storms-and-consumer-lag).
7. **When to use Kafka vs a queue.** Kafka fits fan-out, replay and streams. A queue fits work distribution. **Share groups now blur this line** (KIP-932, section 1.8).
8. **Sizing and limits.** Keep messages small (about 1 MB or less; use pointers to object storage for large payloads). Covers retention and rough broker capacity (Hello Interview).
9. **Integration patterns.** Transactional outbox, CDC with Debezium, Schema Registry and schema evolution (Confluent "Designing Event-Driven Microservices" course: https://developer.confluent.io/courses/).
10. **Stream processing awareness.** Kafka Streams vs Flink: what to pick and why (section 5).
11. **KRaft and controller basics.** Needed at senior and ops level. "Design Kafka" appears as a system-design prompt at L5, e.g. Uber (https://leetcode.com/discuss/post/7548356/).

Certifications that signal competence are CCDAK (developer) and CCAAK (administrator). Both are 90-minute proctored exams that expire after 2 years (https://www.confluent.io/certification/).

---

## 3. Learning paths and resources

### Official / primary
- Apache Kafka docs, versioned per release. Start with Design, Operations, Consumer Rebalance Protocol, the Queues/share-groups docs and Upgrade notes (https://kafka.apache.org/44/getting-started/upgrade/ ; https://kafka.apache.org/44/operations/consumer-rebalance-protocol/).
- KIP pages for "why" reasoning: KIP-848, KIP-932, KIP-890, KIP-966, KIP-405, KIP-1274.
- **Confluent Developer courses** (free) (https://developer.confluent.io/courses/):
  - Fundamentals: Kafka 101, Kafka Streams 101, Schema Registry 101, Kafka Connect 101, Flink 101, Flink SQL, ksqlDB 101
  - Intermediate: "Mastering Production Data Streaming Systems with Apache Kafka", **"Spring Framework and Apache Kafka"**, "Kafka for Python Developers", **"Designing Event-Driven Microservices"**, "Event Sourcing and Event Storage", "Designing Events and Event Streams", "Kafka Security"
  - Advanced: **"Apache Kafka Internal Architecture"**, "Streaming Data Governance"
- Spring for Apache Kafka reference, current version 4.2.1 (https://docs.spring.io/spring-kafka/reference/).

### Books
- *Designing Data-Intensive Applications*, **2nd edition** by Kleppmann and Riccomini, O'Reilly, Feb/Mar 2026 (https://martin.kleppmann.com/2026/03/24/designing-data-intensive-applications-2e.html ; https://www.oreilly.com/library/view/designing-data-intensive-applications/9781098119058/). It is the best concept-first companion for logs, replication, stream processing and exactly-once.
- *Kafka: The Definitive Guide*, 2nd ed. (O'Reilly, 2021). Still the canonical Kafka book, but it predates KRaft-only, KIP-848 and share groups. **(not re-verified this session)**

### System-design prep
- Hello Interview Kafka deep dive and video (https://www.hellointerview.com/learn/system-design/deep-dives/kafka).
- AlgoMaster Kafka (partly paywalled) (https://algomaster.io/learn/system-design-interviews/kafka).

### Learning in the AI-agent era (concept-first, review-the-agent)
- Unmesh Joshi, author of *Patterns of Distributed Systems*, on martinfowler.com argues that AI cannot do your learning for you. You still need the "learning loop" of building things yourself (https://www.martinfowler.com/articles/llm-learning-loop.html).
- Tessl "Learning the Craft": systems thinking, debugging and judgment matter more as syntax matters less. Treat agent output "like an inexperienced intern: verify everything" (Addy Osmani, quoted) (https://tessl.io/patterns/changing-roles/learning-the-craft/).
- Antithesis BugBash podcast (Apr 2026): build miniature versions of systems like Kafka to grasp the basics; deterministic simulation testing (https://antithesis.com/bugbash/podcast/programming-as-an-act-of-building-vocabulary/).
- Brilliant: verifying AI output and reasoning across abstraction levels are core skills (https://brilliant.org/resources/coding/coding-skills-that-matter-in-the-age-of-ai/).
- Daniel Jackson (MIT, Jan 2026) on legible, modular software for AI coders (slides only) (https://people.csail.mit.edu/dnj/talks/ai-coding-26/ai-coding-26.pdf).
- Implication for the course (my synthesis): teach invariants and failure modes plus a review checklist per client library, then have the learner prompt an agent and review its output against that checklist.

---

## 4. Error handling patterns and per-client support

### 4.1 Patterns
- **Blocking retry in place.** Retry the same record before committing. This preserves partition order but stalls the partition. In Spring this is `DefaultErrorHandler` with a `BackOff`.
- **Non-blocking retry topics.** Failed records go to `topic-retry-N` with a delay, then to a DLT. **This breaks ordering.** Spring's docs say: "By using this strategy you lose Kafka's ordering guarantees for that topic." (https://docs.spring.io/spring-kafka/reference/retrytopic/how-the-pattern-works.html)
- **DLT/DLQ.** Park records that cannot be processed, along with headers carrying the original topic, partition, offset and exception (Spring `KafkaHeaders.DLT_*`: https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html). Native DLQ support now also exists for Streams (KIP-1034, 4.2), share groups (KIP-1191, 4.4), and Kafka Connect sink errors via `errors.tolerance` plus `errors.deadletterqueue.topic.name` (KIP-298, long-standing; **not re-verified this session**).
- **Poison pills.** These are records that can never be deserialized or processed. Classify them as non-retryable and send them straight to the DLT. In Spring, `ErrorHandlingDeserializer` stops deserialization failures from blocking consumption. `DeserializationException`, `MessageConversionException`, `ClassCastException` and similar are fatal by default (https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html). In share groups, the delivery-attempt limit plus REJECT is the built-in poison-pill guard (KIP-932).
- **Idempotent consumers.** Dedupe by event ID or business key, or use upserts. This is required because delivery is at-least-once by default (Hello Interview; https://www.datacamp.com/blog/kafka-interview-questions).
- **Transactional outbox plus CDC.** Write the business row and an outbox row in one DB transaction. Debezium tails the DB log and publishes to Kafka through the Outbox Event Router SMT (`io.debezium.transforms.outbox.EventRouter`). Debezium 3.4.x is current, 3.4.3 was released 2026-04, and 3.5 is in development. Connectors need Java 17+ (https://debezium.io/releases/3.4 ; https://groups.google.com/g/debezium/c/AaCNHwsU6js ; https://docs.redhat.com/en/documentation/red_hat_build_of_debezium/3.4.3/html-single/release_notes_for_red_hat_build_of_debezium_3.4.3/index).
- **Exactly-once limits.** Kafka EOS covers the read-process-write loop when every input and output is a Kafka topic: idempotent producer, transactions, `isolation.level=read_committed`. It does not cover external side effects such as DB writes or HTTP calls; those need idempotency or the outbox pattern. EOS is not yet available for share groups (KIP-1289 proposed, secondary source above). Spring non-blocking retries "cannot combine with Container Transactions" (https://docs.spring.io/spring-kafka/reference/retrytopic.html).
- **Producer ordering under retries.** With idempotence on, which is the default, ordering is preserved with up to 5 in-flight requests. If idempotence is disabled and in-flight is greater than 1, retries can reorder records (https://kafka.apache.org/44/configuration/producer-configs/). A code-review red flag is `enable.idempotence=false` combined with `acks=1` in agent-written code.

### 4.2 Spring for Apache Kafka (Java). Current version: 4.2.1, requires kafka-clients 4.4.0
- `@KafkaListener`: the container handles polling. The error handler is `DefaultErrorHandler`.
- **`DefaultErrorHandler` defaults:** `FixedBackOff(0L, 9)`, meaning 10 attempts with no delay. After that the default recoverer **only logs and skips the record**. A common bug is silent data loss when no DLT recoverer is configured.
- `DeadLetterPublishingRecoverer` publishes by default to **`<originalTopic>-dlt` on the same partition**, so the DLT needs at least as many partitions as the source. Note the current docs say `-dlt`; older Spring versions used `.DLT`, so code written by agents trained on older material may differ. Batch listeners must throw `BatchListenerFailedException(record or index)`. `Error` subclasses bypass the handler and kill the consumer. Source: https://docs.spring.io/spring-kafka/reference/kafka/annotation-error-handling.html
- **`@RetryableTopic`:** non-blocking retries. Topics are named `-retry` / `-dlt`. The retry consumer pauses the partition until the backoff time is due. Since 4.1 the default is to reuse one retry topic for the same delay intervals. Use `@DltHandler` for the DLT; without one, the default just logs. RECORD AckMode is suggested. It is **not supported with batch listeners**, does not combine with container transactions, and **loses ordering**. Sources: https://docs.spring.io/spring-kafka/reference/retrytopic.html ; https://docs.spring.io/spring-kafka/reference/retrytopic/how-the-pattern-works.html ; https://docs.spring.io/spring-kafka/reference/retrytopic/topic-naming.html ; https://docs.spring.io/spring-kafka/reference/retrytopic/retry-config.html
- 4.2 additions: `setMaxRecoveryFailures`; partition-scoped retry-state clearing, which fixes a bug where one partition's healthy batch reset another partition's backoff; share consumer containers (https://docs.spring.io/spring-kafka/reference/whats-new.html).
- `KafkaTemplate.send()` returns a `CompletableFuture`. Reviewers should check that the result or exception is actually handled (fire-and-forget hides failures). **(API detail from general knowledge, not re-verified this session.)**
- Maven Central latest spring-kafka = 4.2.1 (https://repo1.maven.org/maven2/org/springframework/kafka/spring-kafka/maven-metadata.xml).

### 4.3 Python
- **confluent-kafka-python** (librdkafka-based, Confluent-maintained) is the **recommended** client. The latest is 2.16.2 (PyPI, 2026-11-18). KIP-848 has been GA since 2.12.0, and **asyncio `AIOProducer`/`AIOConsumer` are GA since the 2.13 line**. Import them from `confluent_kafka.aio`; 2.16 added async context managers. Sources: https://docs.confluent.io/kafka-clients/python/current/changelog.html ; https://www.confluent.io/blog/confluent-kafka-clients-2-13-0-release-python-async/ ; https://pypi.org/project/confluent-kafka/
- **kafka-python** (pure Python, dpkp) is **revived and actively maintained**. It is not dead, contrary to older advice. 3.0.x is a major rework with a protocol layer generated from Kafka's JSON message definitions and dropped Python 2. The latest is 3.0.13 (2026-11-06). Sources: https://pypi.org/project/kafka-python/ ; https://kafka-python.readthedocs.io/en/master/upgrade_to_3_0.html ; GitHub API for dpkp/kafka-python (last push 2026-12).
- No Spring-style retry-topic framework exists in either Python client. Retry topics, DLQs and dedupe are hand-written, which is a good review target. **(synthesis)**

### 4.4 Node.js
- **KafkaJS is effectively unmaintained.** Its last release was v2.2.4 on 2023-02-27 and the last repo push was 2024-08-02 (npm registry and GitHub API for tulios/kafkajs). A "looking for maintainers" issue, tulios/kafkajs#1603, is referenced at https://www.github.com/moleculerjs/moleculer/issues/1200. Its README says it is maintained by "a small group of dedicated volunteers" (https://github.com/tulios/kafkajs).
- **@confluentinc/kafka-javascript** is the **recommended** Node client. It is Confluent-supported, GA, and wraps librdkafka. Its promisified API is KafkaJS-compatible, with config placed under a `kafkaJS: {}` block, and it also has a callback API derived from node-rdkafka. There are migration guides from both KafkaJS and node-rdkafka. The latest is 1.11.1 (npm, 2026-12-03). Sources: https://docs.confluent.io/kafka-clients/javascript/current/overview.html ; https://docs.confluent.io/kafka-clients/javascript/current/migration.html ; https://www.confluent.io/blog/introducing-confluent-kafka-javascript/ ; https://www.npmjs.com/package/@confluentinc/kafka-javascript

### 4.5 Go
- **franz-go (twmb)** is pure Go, feature-complete and very active; the latest is v1.22.4 (2026-12-02, proxy.golang.org). It is often recommended for cgo-free builds (https://github.com/twmb/franz-go ; secondary: https://docs.axonops.com/data-platforms/kafka/application-development/drivers).
- **confluent-kafka-go** is Confluent-maintained and uses librdkafka via cgo. The latest is v2.16.1 (2026-10-27). cgo complicates cross-compilation (https://docs.confluent.io/kafka-clients/go/current/changelog.html).
- **segmentio/kafka-go** is maintained but slow-moving: v0.4.51 on 2026-04-23 and still 0.x (GitHub API; https://tracker.debian.org/pkg/golang-github-segmentio-kafka-go).
- **IBM/sarama** (formerly Shopify) is active; v1.62.0 was released 2026-11-20 (GitHub API). It is common in older codebases.
- 2026 recommendation (synthesis): franz-go or confluent-kafka-go for new code. Expect sarama and kafka-go in legacy code. None of the Go clients provides a retry-topic framework.

---

## 5. Stream processing landscape (2026)

- **Kafka Streams** is a library embedded in your app with no cluster to run. It fits Kafka-to-Kafka pipelines (https://xebia.com/blog/making-right-choice-flink-or-kafka-streams/ ; https://conduktor.io/glossary/kafka-streams-vs-apache-flink). It is evolving fast in 4.x:
  - server-side rebalance protocol KIP-1071, GA with a limited feature set in 4.2
  - DLQ in exception handlers (KIP-1034)
  - headers in state stores (4.3)
  - transactional state stores (KIP-892, 4.4, opt-in)
  - `streams-scala` deprecated (4.3)
  - Sources: Kafka 4.2, 4.3 and 4.4 announcements above.
- **Apache Flink** is a cluster framework for multi-source and multi-sink work, complex windowing and CEP, and **Flink SQL**. Flink 2.0 shipped in Mar 2025 with disaggregated state and API cleanup, 2.1 in Jul 2025, 2.2 in Dec 2025, and **2.3 on 2026-06-25** (https://flink.apache.org/2026/06/25/apache-flink-2.3.0-release-announcement/ ; https://flink.apache.org/2025/12/04/apache-flink-2.2.0-advancing-real-time-data--ai-and-empowering-stream-processing-for-the-ai-era/). Some connectors lagged on 2.x compatibility (https://docs.aws.amazon.com/managed-flink/latest/java/flink-2-2.html). Confluent's strategic stream-processing bet is Flink: Confluent Cloud for Flink and Flink on Confluent Platform (https://docs.confluent.io/cloud/current/release-notes/ ; https://www.confluent.io/blog/introducing-confluent-platform-8-2/).
- **ksqlDB** is **still documented and shipped** in Confluent Platform 8.3/8.4, and is not on the deprecation list. However, Confluent's docs point to Flink for complex, stateful, low-latency apps, and commentary describes ksqlDB as "quietly de-emphasized" (https://docs.confluent.io/platform/8.4/ksqldb/developer-guide/overview.html ; https://docs.confluent.io/platform/8.3/deprecations.html ; secondary: https://textql.com/wiki/ksqldb). **Recommendation: don't make ksqlDB a core learning target in 2026; learn Flink SQL concepts instead.**
- **Kafka Connect** remains the standard integration runtime.
  - 4.x changes: multiple plugin versions (KIP-891 in 4.1); a `ConnectPlugin` interface (KIP-1273 in 4.3); the option to disable automatic internal topic creation (KIP-1209 in 4.4).
  - Debezium is the CDC standard on top of Connect (section 4.1).
  - The Connect 101 course is on Confluent Developer.
- **Schema Registry** supports **Avro, Protobuf and JSON Schema**, with compatibility modes BACKWARD (the default), FORWARD, FULL and their TRANSITIVE variants. **(Format list and modes come from general knowledge of the Confluent Schema Registry docs and were not re-fetched this session. Verify at https://docs.confluent.io/platform/current/schema-registry/fundamentals/schema-evolution.html.)** The Confluent JS client GA includes a Schema Registry client and client-side field-level encryption (https://www.confluent.io/blog/introducing-confluent-kafka-javascript/).

---

## 6. Common production problems and gotchas

| Problem | Cause / mechanism | Mitigation | Source |
|---|---|---|---|
| Rebalance storms | Processing exceeds `max.poll.interval.ms` (default 5 min). The consumer is kicked out, rejoins, and times out again. GC pauses and deploys make it worse. | Lower `max.poll.records` before raising the interval; use static membership (`group.instance.id`) or cooperative-sticky; **KIP-848** (incremental, broker-driven) | https://hackernoon.com/kafka-beyond-the-basics-surviving-hot-partitions-rebalance-storms-and-consumer-lag ; https://www.ibm.com/think/topics/kafka-scalability ; consumer configs |
| Consumer lag | Consumers are slower than producers, or there is skew | Monitor lag per partition. Scaling consumers only helps up to the partition count. Share groups lift that cap for queue-style work. | Hello Interview ; KIP-932 ; KIP-1226 |
| Hot partitions | Skewed keys, e.g. one huge tenant | Salted or compound keys (costs ordering or aggregation), drop the key, backpressure | Hello Interview ; https://www.ibm.com/think/topics/kafka-scalability |
| Ordering broken by retries | Non-blocking retry topics; async processing; producer with idempotence off and in-flight >1 | Blocking retry for order-critical flows; keep idempotence on | Spring retrytopic docs ; producer configs |
| Silent skipping of failed records | Spring `DefaultErrorHandler` default recoverer just logs after 10 attempts | Configure `DeadLetterPublishingRecoverer` and alert on the DLT | Spring error-handling docs |
| Data loss configs | `acks=0/1`, RF=1, `min.insync.replicas=1`, unclean leader election on; RF=1 silently caps min ISR | RF=3, `min.insync.replicas=2`, `acks=all`, `unclean.leader.election.enable=false` | https://conduktor.io/blog/kafka-production-pitfalls ; https://dev.to/shyam_btm_cd923edadc18440/the-lie-of-kafka-is-up-operational-realities-at-scale-2m5m |
| Auto-commit loss or duplication | `enable.auto.commit=true` (default) commits on poll regardless of processing outcome | Commit after processing (manual or container-managed); make processing idempotent | consumer configs (defaults) ; Hello Interview |
| `auto.offset.reset=latest` surprise | A new group skips existing data | Set `earliest` deliberately where needed | consumer configs |
| Too many partitions | Metadata, recovery and memory overhead; you cannot reduce the partition count later | Size partitions for target throughput and parallelism | https://www.confluent.io/learn/kafka-issues-production/ (secondary) ; https://www.ibm.com/think/topics/kafka-scalability |
| Adding partitions remaps keys | Key-to-partition hashing changes, which breaks per-key ordering during the transition | Over-provision up front or plan a migration | **general knowledge, not re-verified** |
| Large messages | Default limits around 1 MB | Use claim-check pattern (pointer to S3) | Hello Interview |
| DLT partition mismatch | Spring default DLT routes to the same partition number | DLT partitions ≥ source partitions | Spring error-handling docs |
| Zombie / hanging transactions | Producer failures during transactions | Kafka 4.0+ KIP-890 server-side defense | 4.0 announcement |
| ISR shrink without alarms | Cluster stays "up" while durability degrades | Monitor ISR churn and under-min-ISR | dev.to source above |
| Classic-protocol consumers on 4.3+ | Logs a warning; 5.0 will flip the default | Plan migration to `group.protocol=consumer`; remove client-side assignor and session configs | KIP-1274 ; rebalance protocol docs |
| Share groups on small clusters | Share-coordinator replication defaults assume at least 3 brokers | Lower the settings on dev clusters | 4.2 upgrade notes |

Further curated lists: Conduktor "11 pitfalls" (https://www.conduktor.io/blog/kafka-production-pitfalls), Confluent "5 common pitfalls" (https://www.confluent.io/blog/5-common-pitfalls-when-using-apache-kafka/), RTInsights "7 surprises" (https://www.rtinsights.com/7-surprises-running-kafka-in-production-and-how-to-prepare-for-them/).

---

## Unverified / conflicting

- **Kafka 4.2.0 date:** The Apache blog says 2026-02-17. A Confluent newsletter mentions 2026-03-26, probably the Confluent announcement date. Use 2026-02-17.
- **Python asyncio GA version:** Confluent's Dec 2025 blog says asyncio was still pre-release (2.13.0b1). A later Confluent post says GA arrived with 2.13.0. The exact patch version was not confirmed.
- **Spring DLT suffix:** The current (4.2) docs say `<topic>-dlt`. Older docs and much existing code use `.DLT`. I did not confirm which Spring version made the change.
- **KafkaJS status:** There is no official "deprecated" notice. "Unmaintained" is inferred from no release since Feb 2023, no push since Aug 2024, and the "looking for maintainers" issue (#1603, which I did not open directly).
- **ksqlDB:** There is no official deprecation; its "de-emphasized" status comes from secondary commentary.
- **KIP-1289 (EOS for share groups):** Only a secondary source (Red Hat digest) says it is proposed; the KIP page was not checked.
- **Debezium latest version:** 3.4.3 (Red Hat build, Apr 2026) is confirmed, and 3.5 was in development in Jan 2026. The current upstream latest was not confirmed.
- **CVE details:** CVE IDs vary between sources; trust https://kafka.apache.org/community/cve-list/.
- **Job postings:** No job-posting data was collected. The section 2 ranking uses interview-question lists and system-design prep material as a proxy for market expectations.
- **Schema Registry formats and compatibility modes, Connect DLQ (KIP-298), the KafkaTemplate CompletableFuture return type, and *Kafka: The Definitive Guide* 2nd ed:** stated from established knowledge, not re-fetched this session.
- **Go client "recommendation":** No official recommendation exists. It is a synthesis of release activity plus secondary comparisons.
- **Hello Interview's "about 1 TB / 1M msgs/sec per broker":** a rough heuristic from that page, not an official Kafka figure.
- **ELR in 4.0:** The 4.0 blog says preview. The 4.1 upgrade notes say enabled by default on new clusters. Existing clusters may need an explicit feature upgrade; this was not confirmed.
