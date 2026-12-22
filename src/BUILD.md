# Building Base+

Base+ ships as one file, `index.html`, plus `sw.js` (the offline cache). Both are **built** from the sources in this folder on top of commit `068c2ae` (the Quests build). Never hand-edit `index.html`: change the sources here and rebuild, so the next change starts from the same place.

Data and rules (tasks, logs, XP, ranks, White Room) live in the private data repo `xfluffysnowfox/baseplus-data`; read its README first.

## Build

```bash
bash src/build.sh          # writes index.html and sw.js at the repo root
```

Before every release, raise `CACHE` in `src/inject.py` (one number: it sets both the cache name in `sw.js` and the version shown in Settings) so phones pick up the new version. Then commit `index.html`, `sw.js` and the changed sources together, and push. GitHub Pages serves it within a minute or two; check `https://xfluffysnowfox.github.io/baseplus/sw.js?v=<commit>` shows the new cache name.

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
| `v5rust.js`, `v5.css` | Rust and penalties (Dec 12, 2026): the rust ledger replayed from the logs (pools, lecture memory, missed-Base costs, sun marks, rank hold, Hunter licence, sick days), Rank XP, the one-slip-a-week chain, Penalty Zone, the Rust report and every rust screen. Every number comes from `rust` in the data repo's `meta/settings.json`; the rules are in the data README, "Rust and penalties" |
| `v6social.js`, `v6.css` | Social skill map (Dec 15, 2026; v35 clean-up Dec 20: 20 skills, `who` tag on the card, like-locked skills left out of area scores via `socMixOn`, difficulty from levels only): per-skill ratings replayed from `soc` logs against `mind/social.json`, the Social Contribution grade (double weight in the OAA), the Social requirement in every Mind rank, the Social assignment card, the Dossier tree (v34: whole tree with six branches, sub-skill buds and the capstone at the crown; tap a branch for its sub-skills, abilities as leaves and their challenges as beads; `socTreeHTML`, `socBranchHTML`, `socBeads`), the reveal, the Entrance/Special Exam notice and the Student Council interview. Numbers come from `social` in `meta/settings.json`; rules in the data README, "Social skill map" |
| `v7queue.js`, `v7.css` | Next queue on Main (v36, Dec 20, 2026): one task at a time from every track (rungs, doses, Social, quests; the White Room has its own tile beside Quests since v37, `wrTile`, with Quests going half width via `mainQuestTile(half)` in `v3.js`), ordered by time-of-day slot then importance; Done reuses each panel's own tick, Later and steps are saved in the day's log as `qn`. `qnDebug()` lists today's queue for tests. Rules in the data README, "Next queue on Main" |
| `v8polish.js`, `v8.css` | Polish layer (v38, Dec 20, 2026): tab changes slide toward the tab you picked (View Transitions, `v8Swap`, hooked into `route()`); changing day on Main slides the page in from that side (`v8Slide`, from `v8After()` at the end of `render()`); Main's date bar tucks away scrolling down and returns scrolling up; tapping the tab you're on scrolls to the top; Progress gets the pinned HUD with jump chips and a Top button (`v8ProgHud`); every HUD shows a scroll-depth line; a ring and sparks in the track colour when a rung or dose is ticked (`v8Burst`); press feedback, `text-wrap` and the squashed Sound checkbox fix. All motion is off under reduced motion |
| `v9flow.js`, `v9.css` | White Room flow runs (v39, Dec 20, 2026): flow PDFs from `mind/psych.json` `flow` placed on the lightest days (theory: N lightest, ties to Fri, Thu…; retention: one lightest day left), locked for today in `panels/state.json` `wrSch`, the Social scheduler waiting or capping on flow-run days, the hidden Evaluation nudge to Social pick priority, and the PDF fetch. Numbers in settings `wr.sched`; rules in the data README, "White Room flow runs" |
| `v10diary.js`, `v10.css` | Diary and emergency quests (v40, Dec 20, 2026): tablet-only Diary (pairing behind his PIN in Sunday → Diary tablet; `diaMode()` makes the paired install show only the Diary via `dRender()` at the top of `render()` and `route()`), pen canvas with pressure, coalesced and predicted pointer events, palm rejection, eraser, pages, undo; draft in IndexedDB; "Done for today" commits `diary/<date>/` straight to the data repo (`diaCommit`); the side card (forecast, quest times, Claude's questions, yesterday's `read.md` with fixes). Emergency quests from `eq/<date>.json` in Main's Next queue (`eqItems`, `eqBody`), logged as `eq`, Mind XP via `eqXP`, and `eqSocToday` makes the Social scheduler skip that day. Rules in the data README, "Diary and emergency quests" |
| `v12eq.js`, `v12.css` | Emergency quest banner (v43, Dec 21, 2026, his "Build"): while a quest from `eq/<date>.json` is live (from `drop` to `until`, not done or skipped) Main shows it in its own all-red section at the very top, above the Arena (`#eqtopw`, filled by `eqTopHTML` in `renderToday`), with the countdown, minutes, XP, Social skill and the whole quest (where, who, what to say, easy exit, ticks, why, note, Done and Skip, the same `eq` log). A live quest leaves the Next queue while the banner shows it; a 30-second timer (`eqTopTick`) re-renders when one drops or closes and keeps the countdown current |
| `v13shell.js`, `v13.css` | The shell (v49, Dec 22, 2026, his "Build"): Main is a home screen for four apps. One dock with two states (`x13Dock`): on Main the apps, inside an app its four tabs (`X13A`), the round Main button in the middle. Tap = Main, hold 420 ms or Arrow Up = the app switcher (`x13Sw`). `route()` lives here: `#mind` opens the first tab, `#mind/study` a tab, `#quests/8` and `#quests/8/0` keep Lines lit, `#quests/pick` is Cast. Every history entry carries `{d,f,l,r}` (depth, steps back to the first tab, steps back to the list, where the app was entered), so Back goes tab, app, Main. `v13.css` holds the tokens (`--xg --xr --xl --xi --xj --xa --xoa --xc`, sizes `--t1..6`, spaces `--s1..6`) and one theme class per app, set on `<body>` and on the dock. A tapped tile's picture grows into the app's cover (`x-cover`, `v8Swap`) |
| `v13screens.js` | Screens in the new design: `renderToday` (Main), the Next card (`qnCard`, `qnHTML`), the four tiles (`mainTiles`), rows for other days (`x13Row`, `x13Track`), Titles. `x13Tabs` keeps only the open tab's parts of Mind, Shadow and Progress in the page. New markup uses `x-` classes only and keeps the old `data-` attributes, so the handlers and the logs are unchanged |
| `v13mind.js` | Mind (v50, Dec 22, 2026): `renderMind` builds only the open tab. Today: `x13Job` (the first open rung as the one job), `x13Row` lines, the Social line, `focusHTML`. Study: `examHTML`, `sylHTML` (`#msyl`), `heatHTML`. Social: `socAssignHTML` (`#msoa`), `socWeekRow`, `dosHTML` (`#mdos`, the tree itself stays in `v6social.js`). Room: `wrHTML` (`#mwr`), `wrTask`, `ladHTML`. Because only one tab is built, `renderMind` calls `socNow()` and `wfEnsure()` itself, so the day's Social pick and flow-run days are saved from every tab |

## Notification image

`eq-alert.jpg` (1024×512, original art, at the repo root) is the large picture on every quest alert (`image` in the service worker's `showNotification`; a payload `image` overrides it). Android shows it when the notification is expanded; iPhones don't show notification images. Since v45 the alert's `icon` is `eq-icon-192.png` (the Base+ bars in white on red) and its `badge` is `badge-96.png` (the bars in white on transparent: Android draws the status-bar icon from the badge's transparency only, so an opaque badge shows as a white square).

## Test

`src/tests/` holds Playwright checks. Set `APP` and `DATA` at the top of `tests/harness.py` to your clones of this repo and of `baseplus-data`, then run a test, for example `python3 src/tests/test_lad.py`. Each prints what it expected next to what it got, plus any console errors. The tests use fixed dates, so they keep working after those dates pass.

`test_soc_tree.py` drives the Social tree: branch and bud counts, leaf states against the rung rules, beads against the bank, hidden text on future challenges, cross-skill jumps, See on tree and keyboard. It reads `APP`, `DATA` and `CHROME` from the environment if set.

The rust tests: `test_rust_parity.py` replays 91 days through the app and through `rust_model.py` (the reference model from the Dec 12 simulation) and must report 0 mismatched days; `test_rust_rules.py` runs the rules one by one (grace, half-life, double-speed repayment, missed-Base costs, sun marks, chain, rank hold, licence, sick caps); `test_rust_ui.py` drives every rust screen on the live data. In tests, read app state through function declarations (`rust()`, `info(day).L`, `sylDone()`): top-level `const` helpers such as `$`, `logOf` and `todayKey` are not visible to `page.evaluate`.

`test_shell.py` checks the shell: dock, tabs, Back, old links, hold and switcher, openings, focus, scroll, theme classes. `go(pg, 'mind/room')` in the harness opens a tab.

`test_mind.py` drives the Mind tabs: job card, ticks, steps, the Social form, papers, Room.
