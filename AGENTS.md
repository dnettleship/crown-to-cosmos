# Agents

Crown to Cosmos is built by several AI coding assistants working in the same repository. This file sets out who owns what and the rules everyone follows. The README describes the game itself and its files.

## Areas of work

| Agent | Focus |
| --- | --- |
| **Claude** (Claude Code) | AI opponents (`planTurn`, war planning, `selfplay.js`), game rules and balance in `engine.js`, `governments.js`, `modern.js` and `worlds.js`, code quality, performance, tests and tooling. |
| **Grok Build** | Artwork and general game expansion: new scenarios, eras, buildings, units and other content. |
| **ChatGPT** | Artwork and general game expansion: new scenarios, eras, buildings, units and other content. |

Stay in your own area. If a change you need touches another agent's area, keep it as small as possible and say so in the commit message. For example, new content may need a small rules hook in `engine.js`, and an AI fix may need a new sprite.

## Project rules

* **No build step and no dependencies.** The game is plain HTML, CSS and JavaScript, and `index.html` must keep working when opened directly from disk. `server.js` uses only Node.js built-in modules.
* **Original work only.** Artwork, names, music and designs must be original. Do not recreate another game's characters, art, maps or look. The nation roster uses invented names drawn from four cultures.
* **Artwork.** Sprite sheets live in `assets/`. After changing a sheet that `bundle.js` embeds, run `node bundle.js` to regenerate `assets/pieces.js`. `map.js` draws the board and pieces.
* **Saves must keep loading.** Existing saves and network games store the game state as JSON. New state fields need defaults (see `upgrade` in `engine.js`), not a new save format.
* **Determinism.** Map and scenario generation is seeded: the same seed must give the same world. Use the seeded random streams, not `Math.random`, in generation code.
* **Keep the guide current.** When a rule changes, update the in-game guide pages in `app.js` and the README in the same commit.

## Before you commit

Run the tests that cover your change:

```bash
node government-tests.js   # governments, 1940 and 2030 scenarios, saves
node world-tests.js        # map expansions, spaceflight, colonies, AI invasion
node tests.js              # full campaigns on every map type (slow)
```

For AI changes, measure the effect before and after with `node selfplay.js` (see the README for options such as `--ab`).

## Commits and deployment

* Commit to `main` with a short message that says what changed in the game.
* Never commit secrets, AWS keys or `.env` files. Deployment uses GitHub's OIDC login and needs no keys.
* Every push to `main` deploys to CloudFront through `.github/workflows/deploy.yml`. Only push work that passes the tests.
