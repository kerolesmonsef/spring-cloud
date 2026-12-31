# Godot Learning Path: ROADMAP

> First read `../learning.md`. This file holds the decisions, the pages and the facts.

## 1. Decisions (chat 2026-12-31)
| # | Decision |
|---|---|
| D1 | Same style as `Kafka/learning/`: pages, pictures, quizzes, labs, prompts, progress, dark mode |
| D2 | **Basics only**, 7 short lessons, all built at once (Kafka builds one per session) |
| D3 | Main theme: how it works, what it does, **in which order** |
| D4 | AI agents and prompts are part of the course: a box in each topic, lesson 6, `prompts.html`, `game/AGENTS.md` |
| D5 | Godot 4.8, 2D, GDScript (C# has no web export in Godot 4) |
| D6 | One game in all labs: Coin Catcher, in `../game/`, built by the agent |

## 2. Pages
| Page | Main idea | Status |
|---|---|---|
| `index.html` | Hub | ✅ |
| `01-how-godot-runs.html` | A game is a loop that never stops | ✅ |
| `02-nodes-scenes.html` | A game is a tree of nodes; a scene is a saved piece of it | ✅ |
| `03-scripts-signals.html` | Scripts give behaviour, signals tell news | ✅ |
| `04-input-physics.html` | From the key to the touch | ✅ |
| `05-look-ui-sound.html` | The look is separate from the rules | ✅ |
| `06-ai-agents.html` | An agent works well when it can check its own work | ✅ |
| `07-finish-the-game.html` | Small and finished | ✅ |
| `prompts.html` | Prompt pack | ✅ |

Page template: goals → topics (what it is, picture, analogy, when, what goes wrong, directing the agent, memory sentence, quiz, checkbox) → know it exists → lab → practice → recap → sources.
To add a page: create the HTML, add it to `PAGES` in `assets/app.js` on **one line** (the offline script reads it), add a card in `index.html`.

## 3. Facts checked in the official docs (stable = 4.8, 2026-12-31)
- Enter tree: parent first. Ready: children first, once. Process: tree order. Exit tree: children first. (scene_tree, class_node)
- Physics: 60 ticks per second by default. Process runs after the physics ticks and before drawing. (idle_and_physics_processing, class_node)
- Input order: `_input` → UI → shortcut → unhandled key → `_unhandled_input` → object picking. Inside a step: from the bottom of the tree up. (inputevent) The lesson shows only 3 stations.
- `move_and_slide()` already uses delta; gravity still needs it. Do not scale collision shapes. (physics_introduction)
- Autoloads load before the main scene and survive a scene change. (singletons_autoload)
- Resources are loaded once and shared. (resources) `.import` in Git, `.godot/` not. (import_process) `.uid` in Git. (Godot blog, 4.4)
- Lower in the tree is drawn in front; canvas layers go by number. (canvas_layers)
- `user://` is writable in an exported game, `res://` likely read only. (data_paths)
- C# projects cannot be exported to the web in Godot 4. (exporting_for_web)
- Export needs a template and a preset. (exporting_projects) Godot 4.8 has an Android SDK manager. (release page)
- `godot-ai` (community MCP): MIT, new installs need Godot 4.7+, runs project code with the user's permissions, telemetry on by default. (its README)

## 4. Measured on Godot 4.8 (2026-12-31, headless Linux, small throw-away test)
- Tree Main > Player (Picture, Shape), Score. Enter: Main, Player, Picture, Shape, Score. Then the autoload is ready, then: Picture, Shape, Player, Score, Main.
- One second at 30 pictures/s: 30 frames, 60 ticks. At 120: 121 frames, 60 ticks. The first 3 frames had no physics tick.
- Speed 200 for one second: with delta 200.0 (30/s) and 202.0 (120/s). Fixed step of 200/60: 100.0 and 403.3.
- A normal signal runs its listeners in connection order, before the next line of the sender. After queue free, the node is still valid in the same function.

## 5. Not verified: check when you can
- The labs were not run from start to end, and the game does not exist yet. Labs 2, 4, 5, 6 and 7 show expected results from the docs. Correct them after the first real run.
- From general knowledge: input is read at the start of the frame, before physics; an area can report a touch one tick later.
