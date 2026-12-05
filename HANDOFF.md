# Owner preview distribution

Game source https://github.com/GKoromilas01/Shattered-Crowns/tree/feat/v095-worker-harvest at1aecfba; implementation38ada67. Hub review PR https://github.com/GKoromilas01/Sand-Labs-Public/pull/92 .

This branch contains only the offline playable package. Music/video bytes match the verified standalone; models/scripts/portraits remain inline so local file loading requires no XHR. Original assets remain in the game repository. Packaging manifest records every media hash. Open index.html after extracting the entire folder.

No self-merge/live deployment claimed. Previous release-asset uploads returned Forbidden; the automatic GitHub branch ZIP is the delivery route. Future terrain/monastery placement,construction rebalance and additional portraits remain staged. See the game source docs/CONTINUATION_V099_FILMS_WISDOM.md and docs/PROVERB_SOURCES_V099.md for decisions,verification and next steps.

## 0.99.1 correction
Sourcea1c59b9 on fix/v0991-music-captions. file:// recordings bypass MediaElementSource and use native audio with existing preferences/fades; online WebAudio unchanged. Real MP3 native-output fixture captured nonzero PCM and passed mute/volume/track checks; online path passed. Opening chapter labels clarified,beginning “Before the kingdom fell to strife.” All46media bytes unchanged. No new film or gameplay change. Current download branch downloads/crowns-0.99.1-play. Prior0.99branch retained. Not merged/live.

## Latest0.99.2 candidate
Source e09d7c1, fix/v0992-cinematic-flow. Distribution downloads/crowns-0.99.2-play. Natural crossfades/3Dhandoff,work effects0.7,Sound panel,farm alignment,hunt/carry/spacing fixes. All21approved recordings before repeats; owner excludes Mystras. All46media hashes preserved. Real-city/flow/gameplay/Node checks passed. Remote CI and live merge not claimed. Optional King Lear theatre scene remains future,not implemented. Source continuation: docs/CONTINUATION_V0992_FLOW_AUDIO_WORK.md.

##0.99.3latest
Source7cc225d fix/v0993-music-loop. Owner requests fixed unified21-track order looping indefinitely,no shuffle/civilisation filter,Mystras excluded. Actual media position/ended drives transitions;native/WebAudio two-cycle tests and audible MP3 checks passed. All46media bytes preserved. No live merge. See source docs/CONTINUATION_V0993_MUSIC_LOOP.md.

##0.99.4latest
Source28834ad feat/v0994-opening-story. Ten-shot116.48second native-speed re-edit with explicit12subtitle cues;existing village before deathbed establishes ordinary life. Full opening and3Dcity/flow checks passed. All46prior media hashes preserved,one new deathbed film =>47files. Music/gameplay/proverbs unchanged. Source docs/CONTINUATION_V0994_OPENING.md. Distribution downloads/crowns-0.99.4-play,not live merge.
