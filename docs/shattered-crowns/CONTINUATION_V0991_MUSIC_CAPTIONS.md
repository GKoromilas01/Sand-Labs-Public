# 0.99.1 correction — 4 December 2026

Owner reported silent music in the offline0.99 ZIP and confusing archaic opening label. Sourcea1c59b9 on fix/v0991-music-captions; separate correction review targets feat/v095-worker-harvest without cancelling the existing CI run.

file:// recordings now bypass MediaElementSource and use native audio with existing preferences/fades/visibility. HTTP online output unchanged. Opening labels clarify chronology,beginning “Before the kingdom fell to strife.” All original poetic verses and46media values retained; no additional film needed for this correction.

Real recorded MP3 fixture captured nonzero PCM in local-output mode and passed mute/volume/track checks; online path passed. Managed file:// navigation itself blocked,so fixture explicitly exercises the same local-output branch over HTTP. Three relevant Node files and artifact comparison passed; only music output logic and opening labels changed.

ZIP: https://codeload.github.com/GKoromilas01/Sand-Labs-Public/zip/refs/heads/downloads/crowns-0.99.1-play . Distribution11dd7b5; extract full folder and open index.html with media alongside. No source/hub merge or live deployment claimed. Prior0.99 retained. Next owner playtest music and story flow,then review; no new generation needed now.
