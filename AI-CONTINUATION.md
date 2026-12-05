> Latest: Sand Labs4.55/Crowns0.99.4 [opening continuation](docs/shattered-crowns/CONTINUATION_V0994_OPENING.md). Source28834ad;review candidate,not live merge.

> Latest: Sand Labs4.54 / Crowns0.99.3 [music-loop continuation](docs/shattered-crowns/CONTINUATION_V0993_MUSIC_LOOP.md). Source7cc225d;review candidate,not live merge.

> Latest candidate: Sand Labs4.53 / Shattered Crowns0.99.2. [Continuation](docs/shattered-crowns/CONTINUATION_V0992_FLOW_AUDIO_WORK.md). Source e09d7c1; offline branch downloads/crowns-0.99.2-play. Review upload,not live merge.

> Latest correction: Sand Labs4.52 / Shattered Crowns0.99.1. Read [music/caption handoff](docs/shattered-crowns/CONTINUATION_V0991_MUSIC_CAPTIONS.md). Fix brancha1c59b9; offline ZIP route updated,online music path retained. Review candidate,not live merge.

# Latest review candidate: Sand Labs4.51 / Shattered Crowns0.99
Owner approved new films,coherent poetic captions and two-author illustrated proverb pilot. Game implementation38ada67; final verification/source publication status in docs/shattered-crowns/CONTINUATION_V099_FILMS_WISDOM.md. All other11projects and schedules unchanged; single Play route retained. No self-merge or live publication claimed. Full owner ZIP uses the isolated downloads/crowns-0.99-play branch automatic archive after release uploads returned Forbidden; no old music/films removed.

# Latest Shattered Crowns candidate: 0.98, 4 December 2026
Source checkpoint 62039aa is committed locally, not pushed while previous source CI runs. Public review branch packages the tested owner ZIP and updates the existing single Play route. No merge or live release claimed. See docs/shattered-crowns/v098-opening.md and CONTINUATION_V098_OPENING.md. Opening readability/first-paint cover only; approved sound retained. Further films/proverb busts remain future work. Other applications and schedules unchanged.

# Sand Labs4.50 candidate now targets Shattered Crowns0.97
Source4a27368 on gamePR98: work hits30%quieter plus camera-distance attenuation, reliable first order, resumed entry, obsolete2Dcamera yields and no pause overlay beneath cinematic fades. Seven focused patch/camera/audio checks and actual Chromium first-click/save/controls/film/near-far audio regressions passed. Narration/music/motions/renderer/media retained. Source pushed only after prior run completed/cancelled; new sourceCI pending, no selfmerge/deploy. Prepared publicPR92 remains not live until review/Pages.

Owner gave a large future backlog; see docs/shattered-crowns/PLAYTEST_ROADMAP_2026-12-04.md. Implement gradually, not all in0.97. Future10/20minute illustrated proverbs,calendar,roads/wallblueprints,finiteKeepupgrades,services,anniversaries,caravanfilms,military andintrigue are NOTclaimed built. Lens filmmaking/Academy direction is a separate private handoff; do not rebuild Lens now. Owner mandates clear handoff for every app. No other11apps/schedules changed.

# Sand Labs4.50 candidate now targets Shattered Crowns0.96
Owner explicitly approved The Oath of the Homeless narrative and requested durable AI handoff: docs/shattered-crowns/NARRATIVE_DIRECTION.md is authoritative. All old17videos/22music payloads retained; one received funeral added. Local Chromium18film/city/camera/timer/control checks and focused tests passed. Complete ZIP includes narrative handoff. Source0.96 is committed locally; previous game sourceCI still running at last observation, so standing no-push-during-CI rule retained. No game push/cancellation/selfmerge. Public PR92 remains a prepared update, not live until owner/Claude merge and Pages verification. Other apps/schedules unchanged.

# Sand Labs4.50 candidate — Shattered Crowns0.95
Owner requested the complete ZIP and the same game playable from Sand Labs. Source game e1ea888cc2ab6111e000e5ba525eb5e4d97a6940, game PR98. Updated only current game payload in its existing preview route, wrapper cache version and catalogue. One Play button retained;12apps alphabetical. Includes owner-tested0.94 performance fixes and new colored worker/three harvest variants. Local game tests passed; full game GitHub CI still pending at preparation. Not claimed live until public merge and Pages verification. Other apps/schedules unchanged. Complete offline ZIP under downloads/ for direct download, no extra hub card button.

# Sand Labs 4.49 — Shattered Crowns 0.92.0 and Pitch Lab once a day at 03:00 GMT+2
Owner decisions 2026-12-03: (1) publish Shattered Crowns 0.92.0 (previews/shattered-crowns-0.83/ is a straight copy of the game repo web build from branch release/v0.83.17-web, PR 97, commit 82a4640; hub iframe uses ?v=0.92.0; the folder name is kept so old links work). 0.92.0 = smaller fields and pens, no building inside fields/pens, crop choice before building a farm, smaller houses, farm gate, event card pauses while open; details in the game repo docs/V074_HANDOFF.md. Not fully verified in real play: pre-build flow end to end, seasons over time, event pause. (2) Pitch Lab collection now runs ONCE a day: cron 0 1 * * * (03:00 GMT+2 in Greek winter; 04:00 in Greek summer because GitHub cron is UTC). pitchlab-daily.cjs selects the day's matches at the first run after 03:00 Athens time (was 07:00) and every daily run also checks results. If GitHub skips the run, start "Collect Pitch Lab provider data" manually (Actions tab, Run workflow).

# Sand Labs 4.48b — Pitch Lab second automatic source: ClubElo
New step in the "Collect Pitch Lab provider data" workflow runs scripts/pitchlab-sources.cjs (plain program, no AI): it reads the ClubElo fixtures table (api.clubelo.com/Fixtures, published goal-difference probabilities) and adds one frozen "ClubElo model" forecast per not-yet-started recorded match to sourceForecasts (home/draw/away %, pick, no score). Matching needs both team names to map to exactly one ClubElo fixture on that date; unclear ones are skipped and logged. Written before it could be tested against the live feed (shell has no network): check the next run log line "ClubElo: N fixtures read, M added, K skipped". BBC pundit predictions remain manual (BBC pages could not be inspected from here). Sources tab now has: Market favourite (DraftKings via ESPN), ClubElo model, and the manual BBC rows.

# Sand Labs 4.48 / Pitch Lab 0.14.3 — no lost days, market source added
Why the page showed 33 matches and missed days: the shared SQL service only records a day when someone signs in, and GitHub's scheduled workflow ran only a few times a day (none on 2026-12-03 before the fix). Fixes: (1) the 10 matches of 2026-11-29 and their EUR10 paper ticket (kept only on the owner's device) were recovered into apps/pitchlab/daily.json unchanged (frozen forecasts, odds, results; guard + validate passed, pure additions), so the shared ledger now holds 44 matches over 6 dates; (2) daily.js now merges the published ledger into whatever the SQL service returns, so the page never shows less history than the published record; (3) Sources tab gains a computed "Market favourite" row (lowest DraftKings odds, first pre-match observation, via ESPN) for every recorded match (15/34 correct so far); human forecasters (BBC) are still transcribed by hand because scraping their text without AI is unreliable. Cap stays 10 matches/day; no AI, no real wagers.
Open: if GitHub skips the scheduled runs, start the workflow "Collect Pitch Lab provider data" manually (Actions tab, Run workflow); a dated entry can only be created before kickoff, so a missed day cannot be rebuilt afterwards.

# Sand Labs 4.43 — Bios first screen like the other apps
The Bios artwork is now the background of the first-screen card (like Chess/Go), with a headline, one-line description, three feature points (Write, Remember, Make a book), and the Sign in / Sign up / Continue as guest buttons. On phones the artwork is a banner above the text. Files: apps/bios/index.html, style.css, simple-ui.js. Tests: tests/bios-start-browser.py updated.

# Sand Labs 4.42 — Pitch Lab opens faster
The Pitch Lab first screen is now revealed right after the saved/shared record renders instead of waiting for the shared-history and source checks (which can take several seconds); daily.json is fetched from the first moment of page load (window.__plDaily). Live updates still continue in the background.

# Sand Labs 4.41 — Bios and Pavlos no longer flash
Bios and Pavlos pages stay hidden (html.pv-pre, visibility only, no layout change) until load, so the early art-only Bios frame and Pavlos' Greek title no longer show. Regression test: tests/no-flash-browser.py (private repo). CoinIntel has the same fix in its own repo (coinintel-beta PR 11, class ci-pre).

# Sand Labs 4.40 — no more screen flash on open
Fixed in every app with the gear menu: the normal header (and Bios start card) no longer flashes for a fraction of a second before moving into the gear menu. Cause: apps/shared/focus-ui.js is deferred and moved the header after first paint; pages now hide it from the first frame (html.sf-pre) until focus-ui runs (4 s fallback). Regression test: tests/no-flash-browser.py in the private repo.

# Sand Labs 4.39 / Pitch Lab 0.14.2 — account dialog looks the same in every app
The account dialog styling now lives in apps/shared/account-ui.js (cache key auth-7), so Zoetica, Pavlos and the other apps match Go: centred dark panel, serif title, styled buttons. Pitch Lab 0.14.2: the retired Refresh button no longer shows inside Options. Source: Sand-Labs-Applications, branch fix/account-dialog-style.


## Sand Labs 4.45 — Shattered Crowns 0.73.1 (30 Nov 2026)
Game source 50a33d87c08bee575d50af95b5a9bfbc27b90595 (branch work/v073-3d, draft PR 96, not merged). Owner Meshy models for keep, longhouse and market join the real-3D layer. Opening/film captions share one italic serif style without a dark box; music pauses when the tab is hidden and continues from the same second. Pending: more building models, 6 new songs, v0.74 worlds and cultures.

## Sand Labs 4.46 — Shattered Crowns 0.83.17 (3 Dec 2026)
Owner asked to publish the latest game. apps/shattered-crowns/index.html wraps previews/shattered-crowns-0.83/ (a web build split from the single-file game: small index.html + data/glb.txt, people.txt, media.json, each <100 MB for GitHub). Split script: scripts/split-web.py in the Shattered-Crowns repo; owner ZIP stays single-file. Older game previews/zip removed from the tree (kept in Git history). Development build; saves are per browser. Hub keeps one Play button.
