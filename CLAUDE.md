> **AI READ FIRST:** the verified quick map (latest versions, where every file lives, owner rules) is `docs/MASTER-HANDOFF.md` section 0 in the PRIVATE repo GKoromilas01/Sand-Labs-Applications. It overrides older notes in this file. Shattered Crowns is on Cloudflare R2 only. Never ask the owner for files listed there.

## Shattered Crowns moved — 1 January 2027
The game is hosted on Cloudflare R2 and the hub card opens it directly (https://pub-a21bf2b5da6a4be78257bb419ab7ab1a.r2.dev/index.html). Owner decision: no game files or game staging on GitHub. Removed previews/, apps/shattered-crowns/, sc-online-release.json, scripts/stage-sc-online.py and the private-release download step of the publish workflow (which also used to overwrite the card link). Do not restore. Details: Sand-Labs-Applications docs/SHATTERED-CROWNS-HOSTING.md.

## Standing owner rule — latest version, one button only (28 November2026)
Every Sand Labs app card has exactly one Play/Open button, with no version number in its label. It launches that app’s latest version; Shattered Crowns now launches0.70 directly. No extra preview/test/old-version/ZIP buttons on the hub. Future experimental builds are delivered to owner as ZIPs only; do not add public testing buttons or unsolicited trials. Keep12projects alphabetical. Preserve historical source in Git, not as visible alternate launches.

## Sand Labs4.29 — owner media0.70 and direct ZIP
Source f7a70e0f57bf1d98a782c58d382590a12f1c7387 on feat/owner-cinematics. Four supplied real films and three MP3s integrated, Menu replay/listening, actual durations120/120/170s. Explicit labelled playtest, stable game0.66 unchanged. Exact artifact build/verify and targeted scene/media/road20tests +22pipeline tests passed; full sourceCI and broad exact packaged smoke pending. No new generation/credits. Narration and major graphics/gameplay changes remain future work. ZIP includes START-HERE-CLAUDE.md. Owner requested immediate deliverable due credit limit; do not spend more time on unrelated apps.

## Sand Labs4.28 — Settlement Cinema0.69 playtest
Owner approved the Shattered Crowns next-version scope. Dedicated test link for game source f48eec9f701121886aec7afc57dec8cbd1e0a782 / PR93; protected game production remains v0.66, PR92/93 remain unmerged. Uniform italic transparent video captions, inspector road preview/confirm, current Needs and Keep readiness. New three clips and two-minute anthem are prompts only: no generated media or credits. Full source CI remains pending, never label this a production release. All12 projects remain alphabetical; other applications unchanged. Source handoff and Leonardo briefs live in Shattered-Crowns PR93 docs/MILESTONE69.md and docs/LEONARDO_V069.md.

**Latest4.20:** Chess, Go and Ninth Door first versions. All current/future app cards alphabetical; desktop-first owner instruction. Ninth Door scenario undecided; do not invent approved plot. See AI-CONTINUATION.md.

**Latest publication candidate4.18:** new Lens0.2 private device studio. Read AI-CONTINUATION.md for implemented vs pending social/backend features. Chronoscope stays retired.

**Owner override —28 November2026:** The Chronoscope is cancelled and removed from the Sand Labs catalogue and hosted apps in4.17. Do not restore it from historical instructions below. See AI-CONTINUATION.md.

**Latest candidate: Sand Labs 4.9** — Pavlos0.3.3, Pitch Lab0.11.0, IT Consultant0.5, Zoetica0.8.6. Read the current AI continuation index and source handoffs; publication must be verified. No new voice/media generation, no paid API, no Shattered Crowns work.

**Current publication: Sand Labs 4.8, Bios 0.5 and Agora 0.5.** Read AI-CONTINUATION.md for latest behaviour, limitations and continuation instructions. Owner authorises these updates and final hub links; no new media generation. Shattered Crowns remains paused. Historical version entries below are superseded.

## Latest approved publication scope — Sand Labs 4.7
Read AI-CONTINUATION.md first. Owner authorised publication of the completed non-Crowns apps, supplied illustrations, improved hub and current version registry. Approved client paths: apps/{pavlos,bios,isegoria,zoetica,softone-advisor,chronoscope,pitchlab}/ including their referenced client JS/CSS and media, plus assets/, index.html, dashboard.css and projects.json. Pavlos includes previously generated synthetic Greek/English narration and its provenance README. No private app CLAUDE.md, private-assets/, scripts, user data, memoirs, keys or private handoffs may be copied here. Public AI-CONTINUATION.md and release hashes contain only non-sensitive navigation/verification information.

Shattered Crowns work is PAUSED by owner; preserve its existing launch target and do not change its game or integrate its supplied artwork. Catalogue refresh occurs only on open (historical 30-second polling below is superseded). English UI except bilingual Pavlos. Every new media generation needs individual owner approval; Private Mode ON in Leonardo. No new media generated or paid services enabled for this publication. Historical instructions below are superseded where they conflict.

# Public dashboard instructions

This repository is public. Never copy private memoirs, private handoffs, credentials, or unapproved application sources here. The owner-approved playable Pavlos beta is the explicit exception: only its four allowlisted client files belong in apps/pavlos/. Authoritative project records and agent handoffs live in the private GKoromilas01/Sand-Labs-Applications repository; obtain authorized access and read its CLAUDE.md and HANDOFF.md.

For page updates, synchronize the approved public subset of projects.json and the embedded project-data JSON in index.html. Use newest approved project names, retain stable ids, label earlier builds honestly, and verify links. Public registry updates are reflected on refresh or within 30 seconds. This page cannot discover changes in private chats. Do not publish unapproved project releases or enable charges. Pavlos beta remains free.

Pavlos beta 0.1.0 consists of original SVG/Web Audio and no external assets, account, payments or persistence. Editable source/tests and exact verification are in the private repository; read apps/pavlos/CLAUDE.md there before continuing. Public PR is a review candidate until the owner merges it. No release auto-publishing automation was added.

Owner requested initial SoftOne demo and actual playable Zoetica link. Public allowlist now also includes apps/zoetica/index.html + intro.mp4 and apps/softone-advisor/index.html + guide.js. Do not copy the private PDF or user documents. SoftOne is keyword source guidance/local text search, not AI/ERP or the unavailable156-manual corpus. Show unknown CoinIntel liveURL honestly and preserve previews as secondary links. Footer volleyball/old Sphinx removed at owner request.

Sand Labs2.4 corrects CoinIntel main URL to owner-confirmed https://coinintel-beta-production.up.railway.app/ . Claude artifact is a plan/screenshots, not the app. Pavlos0.1.2 uses persistent side controls and automatic inventory selection. Chapter plans remain private/shared notes and are not new released scenes.

## Latest Sand Labs naming —2.5
Owner requests Coin Intel (formerly CoinIntel), Bios (capital B only, formerly BIOS/Vios), and ERP Advisor (formerly SoftOne Advisor). Déjà Future is removed from the dashboard, not deleted from historical notes. Preserve stable ids coin/bio/sw and existing source paths/working URLs. ERP Advisor demo still concerns SoftOne sources; rename does not implement other ERP support. Do not restore old names from historical handoffs. Seven dashboard projects remain.

## Removed shared footer
Owner requested removal of the entire Shared across projects footer, including Decisions and Roadmap and main-site-design links. Do not restore this section. Keep actual private agent handoff files intact.

## Sand Labs2.9 allowlist
Approved public browser apps now include Isegoria(index/style/model/app) and Bios(index/style/model/app), plus Zoetica backup.js alongside its HTML/video. Do not copy private app CLAUDE files, personal memoir notes or imported user content. All new account/public-poll/AI features remain explicitly unimplemented; Bios has no credit-bearing AI calls. Actual source/testing/next steps are in each private apps/<app>/CLAUDE.md.

## Standing publication requirement
Every approved app update must include actual source files, current version/launch links on Sand Labs and shared continuation notes. First-click music is now explicit for Pavlos0.1.3 and Zoetica0.8.3. Keep silent/mute/volume paths; use only original or properly cleared audio. Do not publish private handoffs or personal memory notes.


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

## Removed apps — 12 December 2026
Owner asked to remove Agora (isegoria), Lens and Ninth Door from Sand Labs. Catalogue entries, hosted app files and manifest entries removed; 9 projects remain. Do not restore unless the owner asks. Source remains in Git history / private repo.

## Removed apps — 14 December 2026
Owner asked to remove Chess and Go from Sand Labs. Catalogue entries, hosted app files and manifest entries removed; 7 projects remain (Bios, Coin Intel, IT Consultant, Pavlos, Pitch Lab, Shattered Crowns, Zoetica). Do not restore unless the owner asks. Source remains in Git history.

## Coin Intel moved — 14 December 2026
Owner deleted the Railway account. Coin Intel now runs on Render (https://coinintel-beta.onrender.com/, free plan, sleeps when idle) with a Supabase Postgres project named coinintel; data restored from the Railway backup. The Railway URL in earlier notes above is obsolete.
