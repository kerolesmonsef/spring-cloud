# AGENTS.md

> **🚨 THE USER IS A LEARNER 🚨**
> The owner of this repo is **learning** — Spring Cloud, WSO2, microservices, everything here.
> Assume NO prior knowledge. Explain concepts like you're teaching, not like you're reviewing a colleague's code.
> Use plain language. Don't skip the "why". State what a feature does before assuming the user knows it.
> When the user asks "does X support Y?" — they genuinely don't know; verify before answering, don't guess.

> **Learning Reference Repository**
> This repo is a hands-on learning reference for Spring Cloud micro-services concepts.
> Each sub-module demonstrates one Spring Cloud feature in isolation (Config Server,
> Config Client, Load Balancer, etc.).  It is intentionally kept simple so that
> concepts are easy to follow.  Do **not** treat it as a production template.

---

## Scope and Current State
- Runnable modules: `ConfigServer/`, `ConfigClient/`, `LoadBalancer/` (with sub-services `LoadBalancerService1/` and `LoadBalancerService2/`), `OpenFeign/`.
- `LearnGodot/` is a learning module for the Godot game engine: a 7-lesson HTML course (`LearnGodot/learning/index.html`) and a small game that the labs build. No Gradle, no Spring, no port. Read `LearnGodot/AGENTS.md` before working there.
- Root `README.md` describes the full intended multi-module Spring Cloud sample.
- Intended flow: Config Clients fetch externalized config from Config Server over HTTP (`localhost:8888`).
- External config backend is expected to be Git (`spring.cloud.config.server.git.uri` in README examples), but that property is not committed in `application.properties` yet.

---

## Big-Picture Architecture
- Runtime entry point is `ConfigServer/src/main/java/com/keroles/configserver/ConfigServerApplication.java`.
- Build/dependency boundary is module-local (each module has its own `build.gradle`), not a root multi-project Gradle build.
- Intended flow (from `README.md`): Config Clients fetch externalized config from Config Server over HTTP (`localhost:8888`).

---

## How to Work in This Repo
- Never create Git commits. Leave all changes uncommitted for the user.
- Use Java 17 toolchain (declared in each module's `build.gradle`).
- Start a service from its module directory:
  - `cd ConfigServer && ./gradlew bootRun`
  - `cd ConfigClient && ./gradlew bootRun`
  - `cd LoadBalancer && ./gradlew bootRun`
  - `cd LoadBalancer/LoadBalancerService1 && ./gradlew bootRun`
  - `cd LoadBalancer/LoadBalancerService2 && ./gradlew bootRun`
  - `cd OpenFeign && ./gradlew bootRun`
  - `cd ServiceDescovery && ./gradlew bootRun`
  - `cd wso2-server && ./gradlew bootRun`
  - `cd Kafka && ./gradlew bootRun` (start the broker first: `docker compose -f Kafka/tools/docker-compose.single.yml up -d`)
- Run tests from a module directory:
  - `cd ConfigServer && ./gradlew test`
  - `cd OpenFeign && ./gradlew test`
  - `cd ServiceDescovery && ./gradlew test`
  - `cd wso2-server && ./gradlew test`
  - `cd Kafka && ./gradlew test` (no broker needed)
- Committed tests are Spring context smoke tests in `ConfigServer/src/test/java/com/keroles/configserver/ConfigServerApplicationTests.java` and `OpenFeign/src/test/java/com/keroles/openfeign/OpenFeignApplicationTests.java`.

---

## Project-Specific Conventions
- Keep Java code under package `com.keroles.<modulename>` (mirroring existing packages).
- Keep runtime config in each module's `src/main/resources/application.properties` (properties format, not YAML).
- Spring Cloud dependency versions are centralized via BOM import:
  - `springCloudVersion` ext property + `dependencyManagement` block in each module's `build.gradle`.
- Preserve wrapper-based workflows (`./gradlew`), since wrapper files are committed per module.

---

## Used Ports

> **⚠️ Port Allocation Rules for Agents**
> - **Never reuse** a port that is already listed in the table below.
> - **Always assign a new, unique port** for every new service/module you create.
> - After assigning a port, add it to the table below and set `server.port=<port>` in the
>   corresponding `application.properties` file before committing.
> - Ports are first-come-first-served; if two PRs race, the one merged last must re-assign.

| Port | Module / Service                 | `application.properties` path (from repo root)                                              |
|------|----------------------------------|----------------------------------------------------------------------------------------------|
| 8888 | ConfigServer                     | [`ConfigServer/src/main/resources/application.properties`](ConfigServer/src/main/resources/application.properties) |
| 8090 | ConfigClient                     | [`ConfigClient/src/main/resources/application.properties`](ConfigClient/src/main/resources/application.properties) |
| 8080 | LoadBalancer (gateway)           | [`LoadBalancer/src/main/resources/application.properties`](LoadBalancer/src/main/resources/application.properties) |
| 8001 | LoadBalancerService1             | [`LoadBalancer/LoadBalancerService1/src/main/resources/application.properties`](LoadBalancer/LoadBalancerService1/src/main/resources/application.properties) |
| 8002 | LoadBalancerService2             | [`LoadBalancer/LoadBalancerService2/src/main/resources/application.properties`](LoadBalancer/LoadBalancerService2/src/main/resources/application.properties) |
| 8091 | OpenFeign                        | [`OpenFeign/src/main/resources/application.properties`](OpenFeign/src/main/resources/application.properties) |
| 8761 | ServiceDescovery (Eureka Server) | [`ServiceDescovery/src/main/resources/application.properties`](ServiceDescovery/src/main/resources/application.properties) |
| 8003 | SSO                              | [`SSO/src/main/resources/application.properties`](SSO/src/main/resources/application.properties) |
| 8092 | wso2 (backend fronted by WSO2 AM) | [`wso2/src/main/resources/application.properties`](wso2-client/src/main/resources/application.properties) |
| 8093 | wso2-server (JWT/SQLite demo backend) | [`wso2-server/src/main/resources/application.properties`](wso2-server/src/main/resources/application.properties) |
| 8094 | soap-server (SOAP/SQLite user CRUD demo) | [`soap-server/src/main/resources/application.properties`](soap-server/src/main/resources/application.properties) |
| 8096 | Kafka (learning module, see `Kafka/TODO.md`) | [`Kafka/src/main/resources/application.properties`](Kafka/src/main/resources/application.properties) |
| 9092 | Kafka broker – single node (Docker, host port) | [`Kafka/tools/docker-compose.single.yml`](Kafka/tools/docker-compose.single.yml) |
| 19092, 29092, 39092 | Kafka brokers 1–3 – cluster (Docker, host ports) | [`Kafka/tools/docker-compose.cluster.yml`](Kafka/tools/docker-compose.cluster.yml) |

> **Next available port suggestion:** `8097+` (8095 is reserved by `spring-dokcer/TODO.md`).

---

## Integration Points and Gotchas
- Config Server capability depends on `org.springframework.cloud:spring-cloud-config-server` in `ConfigServer/build.gradle`.
- If you add a Config Client module, follow README patterns (`spring-cloud-starter-config`, `spring.config.import=optional:configserver:http://localhost:8888`) and register a new port in the **Used Ports** table above.
- README mentions `/actuator/health`, but `build.gradle` currently does not include an actuator starter; verify endpoint availability before relying on it.
- Do not hardcode private Git config repo URLs or credentials in committed properties; prefer env/local overrides.

---

## When Editing
- Reference `README.md` as the source of intended cross-module direction.
- Treat unimplemented modules/features in README as planned, not already present behaviour.
- If adding modules, update this file with: new module boundaries, run/test commands, inter-module contracts, **and** a new row in the Used Ports table.
