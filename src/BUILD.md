# Building Base+

Base+ ships as one file, `index.html`, plus `sw.js` (the offline cache). Both are **built** from the sources in this folder on top of commit `068c2ae` (the Quests build). Never hand-edit `index.html`: change the sources here and rebuild, so the next change starts from the same place.

Data and rules (tasks, logs, XP, ranks, White Room) live in the private data repo `xfluffysnowfox/baseplus-data`; read its README first.

## Build

```bash
bash src/build.sh          # writes index.html and sw.js at the repo root
```

Before every release, bump the cache name in `src/inject.py` (search for `baseplus-v`) so phones pick up the new version. Then commit `index.html`, `sw.js` and the changed sources together, and push. GitHub Pages serves it within a minute or two; check `https://xfluffysnowfox.github.io/baseplus/sw.js?v=<commit>` shows the new cache name.

## What each file is

| File | What it holds |
| --- | --- |
| `inject.py` | Takes `index.html` and `sw.js` from commit `068c2ae`, applies every text replacement (`rep(...)`), adds the CSS and JS below, sets the cache name |
| `build.sh` | Splices `v3panels.js` into `panels.js` (making `panels_v3.js`, not committed), then runs `inject.py` |
| `panels.js`, `panels.css` | Main, Mind and Shadow panels: openings, hero videos, Arena, scenes |
| `v3panels.js` | Mind and Shadow panel bodies (Hunter licence, Shadow Army, Gates, Mind cards) |
| `v3.js`, `v3.css` | Mind panel: exams with score boxes, syllabus path, White Room (reading, challenges with outcome notes, Trait ladder) |
| `v4mind.js`, `v4.css` | Mind rank (quests, bosses, coverage, trait levels), its link with the Hunter Rank, White Room and ladder styles |
| `v3q.js`, `v3prog.js` | Quests screens and the Progress screen |

## Test

`src/tests/` holds Playwright checks. Set `APP` and `DATA` at the top of `tests/harness.py` to your clones of this repo and of `baseplus-data`, then run a test, for example `python3 src/tests/test_lad.py`. Each prints what it expected next to what it got, plus any console errors. The tests use fixed dates, so they keep working after those dates pass.
