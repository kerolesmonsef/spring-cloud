# LearnGodot – AGENTS.md

> Module guide. The repo-wide rules in `../AGENTS.md` still apply (learner first, no commits unless asked).
> This module has no Gradle, no Spring and no port. It is a Godot course + one small game.

## Read first
1. `learning.md`: the permanent rules for lessons. It wins over the other files here.
2. `learning/ROADMAP.md`: decisions, pages, verified facts, what was never tested.
3. For work on the game: `game/AGENTS.md`.

## Goal
Understand the **basics** of the Godot game engine: how it works, what it does, in which order, and how to build with an AI agent. Not mastery.

## Learner
| Item | Answer |
|---|---|
| Godot level | Total beginner (2026-12) |
| Background | Java 17, Spring Boot. Knows events from the Kafka course |
| Role | Predicts, plays, reviews. The agent writes the code |
| Language | Simple English in files, Egyptian Arabic in chat |

## Where things live
| Path | What |
|---|---|
| `learning/index.html` | **The course**: open it in a browser |
| `learning/prompts.html` | Prompt pack: ready prompts to copy |
| `learning/assets/` | Shared CSS and JS (from `../Kafka/learning/assets/`) |
| `TODO.md` | Progress tracker |
| `game/` | The game of the labs, **Coin Catcher**. Lab 1 creates the project. Until then: only the rules file |

## How to run a lab
1. Open the lesson page and use its lab prompt. The learner writes predictions **first**; ask for them if they are missing.
2. Check the engine: `godot --version` must show 4.8. The name of the program can be different. If it is missing, explain how to install it. Do not install another version.
3. Run it for real and show real output. If the result is different from the "Expected" table of the lesson, say so, find out why, and correct the page.
4. Write the result in the Results log of `TODO.md`.

Useful commands for the agent (the learner does not need them):

```bash
godot --headless --path LearnGodot/game --import            # prepare assets once after a clone
godot --headless --path LearnGodot/game --quit-after 120    # run 120 iterations, read the errors
godot --headless --path LearnGodot/game --check-only --script res://player/player.gd   # check one script
godot --path LearnGodot/game --debug-collisions             # show the collision shapes
```

## Phone / offline copy
From the repo root: `python3 scripts/build_offline.py LearnGodot/learning <scratchpad>/godot-learning.html`, then send that one file (never commit it). Open it with **Chrome**. More details: `../Kafka/AGENTS.md`.
