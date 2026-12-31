# Coin Catcher: rules for the agent

A very small 2D game for learning. The owner is a **beginner in Godot**. They do not write the code: they predict, play and review.
The project itself does not exist yet. The lab of lesson 1 (`../learning/01-how-godot-runs.html`) creates it in this folder.

**The game:** you move, you collect all the coins, you do not touch the enemy. Win = all coins. Lose = no lives.

## Versions
- Godot **4.8** (standard build), **GDScript** with static types, 2D. Never use Godot 3 names. If you are not sure that a function exists, check https://docs.godotengine.org/en/stable/ first.

## Before you write
1. Say which files you will change.
2. Show the node tree and the signals (who sends, who listens). Wait for the OK.
3. Do only what was asked. No extra features.

## Design
- One scene, one job. Things that repeat (coin, enemy) are instances of one scene.
- **Call down, signal up.** A node does not reach up to its parent and does not know far nodes by path.
- Signals are named after what happened: `collected`, `lives_changed`.
- Autoload only for what lives in the whole game (`GameState`: score, settings). Reset it when a new game starts.
- Everything that is created during the game must also be deleted. Say who does it.

## Movement and touch
- Bodies move in the physics function. Use delta, but not on top of `move_and_slide()`, which already does it.
- Input **actions**, never fixed keys. Each action has a key and a gamepad button.
- Named collision layers. For each scene, be able to explain its layer and its mask.
- Change the size of a collision shape, never its scale.

## Files
- Commit `*.import` and `*.uid`. Ignore `.godot/` and `build/`. Move a script together with its `.uid` file.
- Save games go to `user://`, never to `res://`. A missing or broken save must not stop the game.
- Pictures and sounds: made by you, or with a free license written in `CREDITS.md`.
- Never put passwords or signing keys in the project.

## Proof
- After each change: start the game, read the errors, show the **real** output. Never say "should work".
- Rules (score, lives, touch): test without a window. Look (UI, pictures): screenshot from a **normal** window.
- Test also what must **not** happen (an enemy does not collect coins).
- If the same repair fails twice, stop. Give causes and small tests instead.
- Do not commit unless the owner asks.
