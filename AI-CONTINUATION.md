# Sand Labs 4.37 / Pitch Lab 0.14.1 — no header flash when opened from the hub
While loading, Pitch Lab now hides its header, banner, content and footer and shows only 'Loading your record…', also with the hub parameters (?account=1&focus=1). Everything else as in 4.36. Source: Sand-Labs-Applications, branch fix/pitchlab-0.14.1-boot-header.

# Sand Labs 4.36 / Pitch Lab 0.14.0 — daily 12:00 GMT+2 run and history database
A plain GitHub Actions job (no AI, no credits) in .github/workflows/pitchlab-provider.yml now also updates the shared ledger apps/pitchlab/daily.json and rebuilds apps/pitchlab/history/pitchlab.sqlite. At 12:00 GMT+2 (Greek local time) once per day it selects the day's matches, freezes forecasts and records the EUR10 paper ticket; hourly runs only settle finished results. The Refresh button is hidden; the page shows an English notice and reads the record when opened. The page no longer shows placeholder content before the first load finishes. Hub cards show a small "Version x" tag. Limits: BBC/tipster picks are manual captures; the first live scheduled run must be checked in GitHub Actions. Source: Sand-Labs-Applications PR 88 and the GMT wording follow-up; start with AGENTS.md there.

# Sand Labs 4.35 / Bios 0.7 — start screen and menu
Bios opens on its landing picture with Sign in, Sign up, Continue as guest and three how-it-works steps. After signing in or choosing guest, a menu offers Write a memory, Add photos, Answer guided questions, My book and chapters, Restore a backup and (when a draft exists) Continue where I left off; each opens the existing page with Back to menu. Shared account dialog now shows one sign-up button in every app (account-ui v=auth-5). Saving, keys, backups and account saves unchanged. Source: Sand-Labs-Applications PR 87, docs in apps/bios/CLAUDE.md. Tests: tests/bios-start-browser.py plus updated account tests; see source for known pre-existing failures. No generated media, credits or paid API.

# Focused apps release4.34 —source4c29435
See source docs/focused-apps-handoff.md. One options gear in all11 hosted apps; standalone identical gear also released separately to CoinIntel, backend untouched. Bios simple-first writing and explicit Save/keep/discard preserved; optional faithful chapter/reflection after save. Chess music in game options, PGN export hidden. Shattered outer header removed, native film gear/top titles hidden, unified italic22px Georgia subtitles, one resource-gated Connect to town via authoritative native API. Native game/media unchanged. Full browser fullscreen requires user click. Larger HUD/camera/graphics redesign is a future proposal, not implemented by this release.

Browser tests pass all11 focus menus, native movie presentation, real road cost/no camera movement, Bios save/reopen/photo/new-device and keep/discard, music toggles, data isolation/races/offline resume and six native game Continue. Auth transport is mocked; old owner missing notebook not recovered or proven deleted. No SQL/OAuth setup or paid AI calls. Central catalogue retains12 alphabetical single launches; focus=1 query refreshes app entries.

# Bios keep/discard and save-resume update —source a0086c3
User explicitly chose saving only when choosing to keep changes. Signed-in Bios edits remain in memory until Finish writing / Save → Save and keep. Discard reloads previous kept device copy without cloud changes. Signout asks to keep/discard; confirmed work returns on next sign-in. Photos use existing private asset transport. Guest mode unchanged. No new SQL/OAuth setup, no microphone feature (user clarified simple writing test). Other shared automatic-mode apps checkpoint current work before upload/navigation and resume pending local uploads when cloud has not advanced.

See source docs/bios-keep-and-resume.md for evidence/limits. Explicit keep/reopen/discard/signout-No/signin/photo-new-device test passes; transport mocked.31 focused Node tests plus private isolation/IT/Lens/game Continue and shared autosave/offline/pending-write regressions passed. Old missing owner notebook is not recovered and deletion is not established. Do not claim production recovery or zero possible data loss.

# Google sign-in addition — source247d7cd
Shared Google entry is published; Google OAuth provider setup is still required by owner. See https://github.com/GKoromilas01/Sand-Labs-Applications/blob/main/docs/google-signin-setup.md . Public settings preflight reports disabled provider honestly, no password needed for Google flow, PKCE exact-app return and Remember me retained. No SQL changes. CoinIntel backend separate and unchanged.24 focused auth tests and Chromium button/disabled-provider/redirect test passed with mocked transport; live Google OAuth not verified.

# Private account saving release — 29 November 2026

Source: Sand-Labs-Applications commit5d750a3, docs/account-saves-progress.md and HANDOFF.md. Optional Remember me, per-user native browser namespaces, CAS cloud snapshots/private photo and checkpoint assets, central saved-app list. Games remain usable as guests.

OWNER ACTION REQUIRED: open account-setup.html, copy setup, run once in existing Supabase SQL Editor. New cloud storage is not active until that migration succeeds. No new key or Edge Function. Tests use mocked transport, not live SQL/RLS. Verify two real accounts/new browser after setup. CoinIntel native account system remains separate and unchanged. Pitch shared canonical history and hourly non-AI collector untouched. Shattered0.70 game/media unchanged; only hosted wrapper binds private storage.

Verification:28 focused account/auth Node checks;35 native model/rules/save checks; actual Chromium private draft/photo/game Continue, stale revision, account switch, pending edit, deletion, and hub navigation scenarios. See source regression tests. Do not claim production SQL verified until owner migration and real two-account check.

## FINAL owner decision — hourly collection ON, manual app Refresh
Owner explicitly approved hourly collection after clarification that this plain Node program has NO AI calls/credits. Latest confirmation: hourly provider data plus manual app Refresh using the latest snapshot is acceptable. Workflow .github/workflows/pitchlab-provider.yml runs at minute17each hour and manual dispatch; standard public GitHub runner, public ESPN data, no paid AI/data API keys. App Refresh reads latest snapshot and saves canonical results; it does NOT dispatch a fresh collection per click. No extra owner secret/function/SQL changes needed: owner already deployed relay and verified20matches/16finals. Historical manual-only sections below are superseded. Do not add AI jobs, recurring chat messages, or a paid service. Give direct links/exact buttons for any owner action.

## Latest owner instruction — automatic schedule DISABLED
Owner subsequently requested no hourly execution or recurring messages/AI charges. Active workflow is workflow_dispatch ONLY, no schedule or push trigger. Earlier approval and hourly text below are historical and superseded. Run only explicitly authorized manual collection. This is a plain Node program, not an AI agent. Provider snapshots expire after two hours; without scheduling they must be refreshed manually when new data is required. Do not claim background updates are active. Existing Supabase function still requires owner Code update once.

## Hourly provider collection explicitly approved —28 November2026
Owner explicitly approved automatic hourly data updates. Active workflow .github/workflows/pitchlab-provider.yml uses standard runner, updates only apps/pitchlab/provider-cache.json, no SQL/forecast/code writes and no AI/API credentials. Runs at minute17hourly plus manual dispatch; GitHub scheduling may be delayed. Earlier INACTIVE sections below are historical and superseded. Owner must still replace Code of existing Supabase pitchlab-data with updated copy from apps/pitchlab/sql-setup.html and Deploy, keeping name/secrets/JWT setting. No new SQL. Check first actual workflow result before claiming successful collection and owner Refresh before claiming live Supabase repair.

## Provider403repair — automation INACTIVE pending owner approval
Manual initial provider snapshot collected and tested outside Supabase. Existing function replacement reads fixed trusted raw-GitHub JSON, validates age/URL/size and preserves actual odds times. Proposed hourly workflow is docs/pitchlab-provider-workflow-proposed.yml, intentionally OUTSIDE .github/workflows: automatic approval rejected contents:write/default-branch pushes without explicit owner approval. Do not activate it until approved. Snapshot expires after two hours; no recurring collection currently active. JSON provider observations are dynamic data, excluded from static release hashes. No SQL or bright-processor changes. Owner updates Code of existing pitchlab-data once after activation approval; do not claim live repair before that update/Refresh confirmation. Source handoff: Applications/docs/pitchlab-provider-relay.md.

## Sand Labs4.32 / Pitch Lab0.13.2 — preserve device evidence
Owner confirmed successful real Supabase save after SQL grants repair. Fixed successful sync replacing richer local records: server ledger remains the displayed official statistics; merged device evidence stays in IndexedDB/export, with explicit pending-verification count. Recovers up to5recent own-user private audit payloads using existing authenticated RLS, only into device evidence. Source check details now show actual errors. Chromium reproduced15-to10loss before patch and confirms preservation/export/repeated Refresh/reload/recovery. No SQL/function redeploy required. All8ESPNscoreboard URLs returned200here but workspace cannot read Supabase; do not claim its provider errors fixed or import browser claims into canonical stats. Source handoff: Sand-Labs-Applications/docs/pitchlab-history-debug.md. Shattered quick/live-smoke pass; full run46179702771 still pending at checkpoint. One latest launch per app,12alphabetical, no extra trial buttons.

## Account placement and Pages publication follow-up
Zoetica title card now exposes account controls; account-dialog typing cannot reach game shortcuts. Chromium verifies visibility and key isolation. Repository Pages is configured for main/root branch builds (API build_type legacy); the normal pages build and deployment succeeded for 5d39120. Removed the redundant custom push/deploy workflow: it attempted a second deployment and failed to find its artifact while the configured branch deployment succeeded. Keep one normal publication route; do not change Pages source without coordinating it.

## Sand Labs 4.31 — accounts and Pitch refresh repair
Plain Sign in / Sign up / My account across hub and local active apps. Same-origin remembered session; explicit email return URLs and resend, verified callback identity, used-link recovery. Shattered game bytes stay unchanged in an account host frame. Pitch0.13.1 fixes lastAuditStatus getter invocation; failed sync retains local data. No live SQL row counts or production email delivery verified. Owner must allow root hub URL and apps/** in Supabase Authentication redirects. CoinIntel has separate native accounts and deployment. Full private handoff: docs/account-confirmation-handoff.md. Never claim all local app data is synced because someone signed in. One latest launch each,12 alphabetical projects, version-free button labels; experimental builds ZIP only.

## Standing owner rule — latest version, one button only (28 November2026)
Every Sand Labs app card has exactly one Play/Open button, with no version number in its label. It launches that app’s latest version; Shattered Crowns now launches0.70 directly. No extra preview/test/old-version/ZIP buttons on the hub. Future experimental builds are delivered to owner as ZIPs only; do not add public testing buttons or unsolicited trials. Keep12projects alphabetical. Preserve historical source in Git, not as visible alternate launches.

## Sand Labs4.29 — owner media0.70 and direct ZIP
Source f7a70e0f57bf1d98a782c58d382590a12f1c7387 on feat/owner-cinematics. Four supplied real films and three MP3s integrated, Menu replay/listening, actual durations120/120/170s. Explicit labelled playtest, stable game0.66 unchanged. Exact artifact build/verify and targeted scene/media/road20tests +22pipeline tests passed; full sourceCI and broad exact packaged smoke pending. No new generation/credits. Narration and major graphics/gameplay changes remain future work. ZIP includes START-HERE-CLAUDE.md. Owner requested immediate deliverable due credit limit; do not spend more time on unrelated apps.

## Sand Labs4.28 — Settlement Cinema0.69 playtest
Owner approved the Shattered Crowns next-version scope. Dedicated test link for game source f48eec9f701121886aec7afc57dec8cbd1e0a782 / PR93; protected game production remains v0.66, PR92/93 remain unmerged. Uniform italic transparent video captions, inspector road preview/confirm, current Needs and Keep readiness. New three clips and two-minute anthem are prompts only: no generated media or credits. Full source CI remains pending, never label this a production release. All12 projects remain alphabetical; other applications unchanged. Source handoff and Leonardo briefs live in Shattered-Crowns PR93 docs/MILESTONE69.md and docs/LEONARDO_V069.md.

## Sand Labs4.20 — three first game versions
Chess0.1 and Go0.1 local two-player games plus Ninth Door0.1 noncanonical mechanics preview. Original SVG logos/landing/scenes and chess pieces included; six owner Leonardo prompts recorded privately. No generated media/services. Ninth Door name approved, scenario remains for joint development. Chess uses pinned chess.js1.4.0 BSD-2-Clause with full licence. All Sand Labs cards and feedback choices alphabetical; desktop is current priority. No AI/online opponents, clocks or final Ninth Door story claimed. Other apps unchanged; Chronoscope retired and Crowns/Prism Break/survival paused.
For rules/save formats, limitations and continuation read private apps/{chess,go,ninth-door}/CLAUDE.md and corresponding docs/projects notes. Ninth Door scenario must be agreed before narrative expansion.

## Sand Labs4.19
Lens catalogue card uses owner-approved vibrant hero, not the logo. CSS frames photographic content. Lens app version0.2 and its logo unchanged.

## Sand Labs4.18 / new Lens0.2
New Lens photography app:0.1 working studio followed by0.2 ordered collections, photo removal and challenge history. Owner-approved logo/vibrant hero imported, all supplied alternatives retained unchanged. Private device galleries/critiques, lessons, gear/phone notes, discussion drafts, monthly candidate preparation, personal digital-book HTML download/print-PDF, local profile/sharing preference and IndexedDB/validated JSON backup. Initial service free. Public accounts/galleries, other-user comments, voting, moderated competitions and later print sales are NOT connected; these require secure shared backend. No fake reviews/winners/rankings or new media generation. Working name remains provisional.
Latest source/decisions: private Sand-Labs-Applications/apps/lens/CLAUDE.md and docs/projects/lens.md. No API keys or account credentials are needed for this client prototype. Lens source data format1 and IndexedDB lens-studio-v1 are separate from all other apps.

## Sand Labs4.17 — The Chronoscope removed
The owner cancelled The Chronoscope and requested removal from Sand Labs. Removed its catalogue/search/feedback entry and public hosted app files; retain private source/backlog only as an archive. Do not restore, develop, generate media or upload anything for it unless the owner explicitly requests it again. No action on the separately owned YouTube channel. Other app versions unchanged.
Eight active catalogue entries remain.

## Sand Labs4.16 / Pavlos0.4
Pavlos0.4: The Festival That Nobody Organized. Five freely reachable locations including new original SVG community hall/backstage; tools/cable microphone repair, rope/curtain programme recovery, hall lectern, captain supply delivery and festival finale. Original café and permit endings/debt preserved and can run in parallel. Three-step hints, current-location label, full-height subtitles, validated format1 local autosave/Continue, JSON export and reviewed in-game/title restore. Corrupt saved bytes can be downloaded unchanged; storage failure stays playable. Original music retained, no YouTube radio, no new generated media or paid voice service. New dialogue uses existing optional speech fallback where available, not newly recorded natural voices.
Authoritative source and verification are in private Sand-Labs-Applications, apps/pavlos/CLAUDE.md and docs/plans/2026-11-28-pavlos-festival.md. Backups remain private to the user/device. All other app versions unchanged.

## Sand Labs4.15 / Zoetica0.9
Zoetica0.9 adds player-only Scout/Guardian/Hunter adaptation paths with explicit benefits/tradeoffs and legacy Balanced default. Each change costs12DNA with no refund, preserves health percentage, never grants missing attacks, records an explanation in the evolution history and carries to land. Optional validated adaptationFocus in format1 saves defaults Balanced for old backups. Evolution0.30 rate, automatic ≤10sec highlights/Skip, existing items and audio unchanged; no new generated media or paid API.
Authoritative source and exact verification records are in the private Sand-Labs-Applications repository, apps/zoetica/CLAUDE.md and docs/plans/2026-11-28-zoetica-adaptations.md. Other app versions unchanged.

## Sand Labs4.14 / Bios0.6 / Agora0.6
Sand Labs4.14: Bios0.6 chapter workspace, explicit chapter/memory ordering in preview/exports, editable photo captions/chapter assignment, illustrated preview, last-save/unfinished-draft continuation, reviewed deeper answers and preserved damaged-save recovery. Agora0.6 topic-based headline browsing, independent reading list, story-linked local discussion/poll drafts and reviewed reader backup restore; refreshed BBC snapshot with capture timestamp and no fabricated article dates. Central hub adds Bios/Agora entry paths and per-app reviewed feedback composer, never automatically sends mail or attaches user data. Existing saves remain compatible. No connected AI, shared public accounts/forums, generated media, paid API or unrelated app changes; Shattered Crowns remains paused.
Authoritative source/verification and per-app handoffs are in the private Sand-Labs-Applications repository. Local data is never automatically shared between visitors or services. Agora headlines use explicit manual refresh with honest source/snapshot fallback.

## Sand Labs4.13 / Pavlos0.3.6
Pavlos0.3.6 removes the owner-selected YouTube radio recording/player and restores the existing original game soundtrack throughout play. Selecting Radio now only performs its puzzle action; it never loads a player, changes music preference or overrides silent start. Music/mute/volume remain available, and no new audio was generated. Optional unrelated Video corner is unchanged. Subtitle viewport correction preserved. Owner rejected radio advertisements; do not restore hRM_0Ys0cgI without a new request.

## Sand Labs4.12 / Pitch Lab0.12.0
Pitch Lab0.12.0 reconciles records by provider fixture ID plus competition/date and exact teams/kickoff, not only internal record ID. Matching aliases count once; original snapshots retained in duplicateRecords for device export. Earliest frozen forecast preserved, completed result retained, conflicting finals held for review. Different-day fixtures remain separate. Refresh also fetches eligible provider pre-match headlines and flags availability-keyword uncertainty beside the prediction. It does not perform AI news interpretation, verify injuries, or change numerical probabilities from keywords; forecasts stay frozen. No paid API, schedule or real bet.
Owner: press Refresh on the updated app; no deletion/reset required. Shattered Crowns and unrelated apps unchanged.

## Sand Labs 4.11 / Pavlos 0.3.5
Pavlos 0.3.5 sizes scene artwork from the measured viewport space, header and caption height so subtitles are visible immediately without scrolling. Start focus no longer scrolls the page. Radio behavior unchanged: YouTube advertisements have variable duration and cannot be removed by skipping recording seconds. No new media or paid API; all other apps and Shattered Crowns remain paused.
Live app: https://gkoromilas01.github.io/Sand-Labs-Public/apps/pavlos/?v=0.3.5

## Pavlos0.3.4 — radio-only update
Owner chose the minimal behaviour: keep Play with music and original soundtrack. Selecting Radio in the first café scene switches to original YouTube hRM_0Ys0cgI, requesting start0/end120/loop1/playlist same ID. Stop/close/travel restores original game music; source never used in other apps or uploaded to any channel. Original visible provider iframe, no recording copied or generated, no Leonardo/provider-credit call. Provider embedding/actual120-second loop not observed here; test verifies configuration/lifecycle only. Standalone voice-audition prototype files remain local/unpublished; owner prioritised radio and paused all other work. Shattered Crowns and Chronoscope paused.
Next: owner tests actual radio playback in their browser.

## Latest Sand Labs 4.9 changes
Pavlos separates artwork/subtitles/controls, hides floating hotspot labels until hover/focus, and adds optional official YouTube references loaded only on selecting a clip. No copied recordings, new generated voices or verified media reuse rights; original3-character auditions still require provider/cost/owner approval. Pitch Lab defaults to All dates with shown-of-total counts; cards visibly compare frozen prediction/final/status, Statistics supports day/week/month/all-time and excludes pending/unverified results from success. IT Consultant has9 main categories, with AI/People under Business plan, Finance under Statistics, Goals under Projects;13 stable note IDs retained. Zoetica adds a view-only progress guide, retains0.30 evolution rate and existing skippable highlights. Chronoscope reference sMH8WchxQR8 is a later20-second animation study only, no production now. Crowns remains paused.

**Owner-approved hub-only exception:** the supplied medieval settlement image now illustrates the Shattered Crowns card. This does not resume game development, media generation or a game release. Existing crown icon remains; no separate bespoke game logo has been created.

# Continue Sand Labs development

## Latest integration: Sand Labs 4.9 — 28 November 2026

This file is a public, non-sensitive continuation index for Claude and other AI assistants. Repository source and approved merged commits are authoritative; private chats are not synchronised. Check GitHub Pages deployment for the exact commit before asserting publication.

| Application | Version | Source | Current behaviour / next action |
|---|---|---|---|
| Pavlos O Ellinaras | 0.3.3 | apps/pavlos | Connected café, square and harbour, cross-location items, original café puzzle; Greek/English, included synthetic narration with optional browser voices. Owner-supplied harbour welcome image. Preserve free beta. |
| Coin Intel | 10.83.5 | Separate GKoromilas01/CoinIntel-Beta repository | Supplied collector artwork; original startup gating preserved. Existing Railway app, not a copied static preview. Inspect PR6/provider deployment. |
| Bios | 0.5 | apps/bios | Searchable memory timeline, chapter/date view filters and chapter-only draft protection; notebook/book/export order preserved. Device notebook create/continue, chapter reader, photos/manual source links, deeper questions, optional reviewed reflection and writing directions. Preserve existing local storage and JSON backups. Real account/cloud/social OAuth/live AI not built. |
| Zoetica | 0.8.6 | apps/zoetica | Evolution progression and NPC evolution timers at 30% prior rate, responsive movement unchanged. New pickups; newly unlocked milestone highlights automatically reuse existing canvas scenes, Skip and maximum ten seconds. Longer library films remain optional. No newly generated video/audio. Preserve save format 1. |
| Agora | 0.5 | apps/isegoria | News-first with headline/saved-perspective search, local poll topic/answer filters and searchable saved discussions; saved local opinions/polls/interests and source/resource links. No shared public vote counts or forum backend. Refresh sources honestly, retain timestamped fallback. |
| IT Consultant | 0.5 | apps/softone-advisor | Thirteen active company areas; archived notes from five removed categories remain accessible. Do not restore retired categories in navigation. No connected ERP or accounting backend. |
| The Chronoscope | 0.5.1 | apps/chronoscope | Sixteen topics; Science/Famous scientists retired without deleting previous plans. Two external reference videos remain links/official embeds. Production paused; channel link is not OAuth/upload access. |
| Pitch Lab | 0.11.0 | apps/pitchlab | Automatic on-open/button fixtures, forecasts and final scores, local IndexedDB record and graphs. No video intro or Manual desk. Legacy manual records export-only. No schedule, live wagers or guaranteed profitability. Do not replace missing data with invented scores. |
| Shattered Crowns | Unchanged | Separate GKoromilas01/Shattered-Crowns repository | OWNER PAUSED ALL WORK. Do not develop, generate media, integrate assets or publish another game version until asked. |

## Media and publication rules

- Latest approved supplied ZIP images override chat previews. Coin Intel collector desk and IT Consultant technology illustration were verified visually despite misleading filenames. One Agora alternative retained privately.
- All current illustrations were supplied by the owner; no Leonardo credits were spent by this integration. No new anthem exists.
- Ask explicit owner approval BEFORE EACH future image, logo, sprite, video, music or voiceover generation. Supply complete prompt/settings and actual displayed cost when available. Do not fabricate prices or treat the account balance as spending permission. Leonardo Private Mode ON.
- Private mode in a creation provider does not make published website assets private. Keep unused originals and private continuation data outside this public repository.
- English UI throughout; Pavlos offers Greek and English. Preserve user-authored content in its original language. No automatic owner-funded AI calls.
- Root projects.json plus its embedded offline snapshot must agree. Main launch buttons open actual applications. Do not restore removed previews, technical card/version text or retired applications. Catalogue refresh only on open.
- Every future update: inspect source/approved main; record changes, tests, limitations, exact next step and actual release evidence. Update the app, registry, continuation notes and hashes together. Never claim a candidate is released.

Full private working records: GKoromilas01/Sand-Labs-Applications, root CLAUDE.md and docs/CONTINUE-HERE.md (requires separately authorised repository access). Public index: https://gkoromilas01.github.io/Sand-Labs-Public/


## Owner artwork update — 2026-11-28
Chess, Go and Ninth Door 0.1.1 use the six owner-uploaded Leonardo JPEGs: square logos in headers and wide landing artwork in both opening screens and Sand Labs cards. Originals preserved byte-for-byte; SVG fallbacks retained. No generation credits spent. Sand Labs 4.21 remains alphabetical and desktop first. Ninth Door scenario remains undecided; preview is noncanonical. Save formats unchanged.


Shattered Crowns First Winter0.68 candidate: PR92 in its own repository. Live launch/version remains approved0.66; hub4.22 adds a review link only. No candidate game copied or deployed. Native charter, economic choices and schema18 backup; existing media reused. Owner/Claude release workflow and exact-head CI remain the gates.


## First Winter browser playtest — 28 November2026
Owner could not use GitHub review/download and requested continuation toward a simple browser link. Hub4.23 adds Try First Winter under the Shattered Crowns card, pointing to previews/shattered-crowns-0.68/index.html. This is an explicitly labelled playtest of exact locally verified game commit05bdc0bf5741e62fb1b71bc53845b3e012a685f1, SHA256521ba8cfbbfb2c109ce670c74d1876fe44b882ae0c15f13321770f3ca101d5e2. No self-merge of game PR92, no change to its protected production workflow, stable launch or release designation. Full game CI remains pending; local52 feature/pipeline/package checks passed. No new assets, credits or paid hosting. Saves made in this preview origin/path may share origin-level storage with Sand Labs; export a city backup before switching between game versions.


## Simple gallery restored —28 November2026
Owner requested the earlier simple project gallery with all12 projects. Removed the extra personal-path promotional cards and large feedback composer; kept search, category filters, alphabetical artwork cards, explicit playtest button, About/contact and working email links. No app versions changed by this hub-only update. Supabase exact Project URL and owner backend setup remain pending.


Hub4.25 adds only the owner-facing board setup guide at apps/shared/online-setup.html with copyable SQL/function sources. Existing12-project simple gallery and live app versions retained. Confirmed owner Supabase URL/public key stored in private source handoff; no live database/function or Google setup has been verified. No new Leonardo assets/credits.


Sand Labs4.26 publishes Chess/Go0.2.0 client improvements and confirmed Supabase public configuration. Owner reports SQL success and bright-processor deployed, legacyJWT off, originsecret saved. All mutation calls use that configured functionName. Google remainsdisabled pendingprovider setup. Authredirect/email and two-user remote matchmaking still need ownerlive test; do notclaimtested. Built-in computer/3levels/local play, original lessons/replays,3D-style view, optional local ambience and guest profiles work without externalAI. Preserve simple12-project gallery; handoffs in private main. No newLeonardo credits.


## Pitch Lab paper experiment —28 November2026
Manual shared ledger refresh adds10 upcoming fixtures with frozen forecasts/observed ESPN DraftKings odds and eligible news metadata. Settles all10 yesterday fixtures; yesterday independent paperA/B tickets each return0 on10stake, net−10each. New10EUR paper ticket is two5EUR singles: Brentfordaway2.90, Ipswichhome3.40. Evidence docs/projects/PITCH-LAB-PAPER-2026-11-28.json. Uncalibrated price-disagreement hypothesis; no verifiedteamabsence claim, no positive-expectation promise or realwager. Priorfrozen predictions/tickets preserved; privateSQLite reconciled. Shared ledger20matches spans2dates, not duplicate20same-day. Existing browserrefresh stillruns on eachopen/press (daily-once guard remainsunimplemented); no schedules added. Boardapps arealready0.2 onhub4.26; nextownerstepauthURLconfig pending.


Sand Labs4.27 / Pitch Lab0.13: daily10EUR paper trials onopen/Refresh, frozenpicks andnumbered/datedfilters, cachedhistory, SQLclient/owner setupguide at apps/pitchlab/sql-setup.html. New pitchlab-data Supabase migration/function NOTyetdeployed: do notclaimremoteSQLsaves; devicefallback andsavependingstatus remain. CanonicalserverusesverifiedAuth+server sources/clock, append-only indexedrecords, stableSQLexperimentnumbers; privateunverifieddeviceaudit neveraffectsROI. Chess/Go0.2.1 getdistinctoriginalproceduralmusic, ChessclarifiesYourturn/lastAIreply. Existingart/noLeonardocredits/noactualwagers/noschedules. Privatehandoff PITCHLAB-DAILY-SQL-HANDOFF.md.
