# RunBarbra: history, decisions and how to carry on

Written 2026-12-28 so that the project doesn't depend on any one tool or chat. Everything needed to understand, test, rebuild and publish RunBarbra is in this repository.

## Where everything lives

| What | Where |
|---|---|
| The site | `index.html`, `404.html`, `og.png`, `favicon.svg`, `apple-touch-icon.png`, `fonts/` |
| Speech engine, its licence, sources and patches | `vendor/` (see `vendor/README.md`) |
| Rebuilding the engine from npm | `tools/engine/` (`./build.sh`; the result is byte-identical to `vendor/mespeak.js`) |
| Tests | `tests/` (`./run.sh`, see `tests/README.md`) |
| Licences | `LICENSE` (MIT, own files), `vendor/COPYING` (GPL-3.0), `fonts/OFL-*.txt` |
| This history | `docs/HISTORY.md` |

Hosting: GitHub Pages, deployed from branch `main`, folder `/` (root), at https://liborseda.github.io/runbarbra/. Every push to `main` is live within about a minute; files are cached for 10 minutes.

## The idea

Around 2010–2013 there was a site, GoBarbra: you typed a name and the Duck Sauce song "Barbra Streisand" played with a robot voice shouting the name where the title is sung. RunBarbra brings it back, as a tribute ("A tribute to GoBarbra (2010)" on the page). Nothing from the original site was copied; the pixel duck with sunglasses and the rainbow trail is original.

Requirements from the start:
- The real song must play. Bundling the song isn't legal, so the page plays a YouTube clip in YouTube's own player. No audio of the song is, or may be, in this repository.
- An independent page, usable by friends on any device: iPhone, Android, Windows, Linux.
- Everything on the page in English.

## Decisions, in order (2026-12-18 unless noted)

1. **Name.** Candidates included "Barbra Reborn"; the name had to refer to the original GoBarbra and to bringing it back. Chosen: **RunBarbra**.
2. **The clip.** The first clip didn't play when embedded. Switched to `9VQdVA2hjsA` ("Duck Sauce - Barbra Streisand (Radio Edit)", channel Scorpio Music), confirmed by ear. The old ID `uu_zwdmz0hE` is ignored if found in saved settings.
3. **Shout times.** Marked by ear in that clip: 0:16, 0:31, 0:53, 1:53, 2:08, 2:23, 2:38. Tuned by ear: 0.5 s earlier was too aggressive; 0.2 s earlier than marked was right. Then the song's tempo (128 BPM) was used to put all shouts on the bar grid: bars **0, 8, 20, 52, 60, 68, 76** counted from the first shout, which is at **15.75 s**. The user confirmed the first and third land perfectly. Only the first shout is stored; the rest follow from the tempo.
4. **Ducking.** When a name is shouted the clip's volume dips to **5 %** of the listener's own volume, for **0.9 s** (first 1.4 s, then shortened by ear). The dip starts 0.05 s before the voice.
5. **Voices.** First the Apple voices Rocko, Reed, Grandpa and Eddy (British English kept: Reed, Grandpa, Eddy). Because friends also use Windows, Linux and Android, built-in eSpeak voices were added that sound the same everywhere: **Bot**, **Gramps**, **Tin**. The user liked Bot best; all voices were kept. The Apple voices are offered on Apple devices only.
6. **Removed** (2026-12-18): the playback speed, offset and mute sliders, the MP3 upload and the shout-marking tools. Kept: "Change the video" (another YouTube link plus the second of the first shout, with TEST FIRST SHOUT and RESET), in case the clip disappears.
7. **Sharing.** Link previews (title, description, `og.png` with the duck), icons, and **name links**: `/runbarbra/matej-kourilek` opens with "Matej Kourilek" filled in (served through `404.html`). A big PLAY button. Feedback from friends comes as replies in chat, so the page has no feedback form.
8. **Review and hardening** (commit `15c78e4`), most serious first:
   - The voice went silent after 77 names in one visit (engine memory leak, patched in `vendor/`).
   - Corrupted saved data stopped the page; a bad saved video left "Loading the clip" forever.
   - A crafted link with hundreds of names froze the page; names are now cleaned, capped at 200 characters and only 7 rendered.
   - A quick STOP then PLAY could leave the song at 5 % volume.
   - YouTube's own play and pause buttons now drive the shouts.
   - Content Security Policy, explicit referrer policy, fonts served locally, `?v=` links apply to one visit only.
   - Works on iOS 12/13 (no newer JavaScript); audio unlocks on any tap.
   - PLAY visible without scrolling on 360×640 and 375×667 phones; decimal comma accepted for the first shout.
9. **Lower case** (2026-12-19, commit `5a0d4c7`): names are spoken in lower case, because capitals changed how some names sounded ("McDonald" became "Mc Donald"; Apple voices react to case too). The screen keeps the name as typed.
10. **Licences** (2026-12-19, commit `08ee822`): MIT for RunBarbra's own files, GPL-3.0 for the engine. The engine's copyright notice, lost in bundling, was restored.

Verified on real devices by the user: playback of the clip in a browser, the shout timing by ear, Android (2026-12-19: "works like charm").

## Known limits and open items

- On a 320×568 phone PLAY needs a short scroll; phones held sideways scroll too.
- YouTube's player receives the full page address, so names in a link reach YouTube. That is how every embedded YouTube player works.
- If the clip becomes unavailable or blocked in a country, the page says so and opens "Change the video".
- iPhone: the voice is silent while the silent switch is on; worth telling friends.
- Not tried: `youtube-nocookie.com` as the player host.
- The engine's upstream sources are hosted by others (npm, GitHub, SourceForge). If they ever disappear, keep a copy of them to meet the GPL.

## Carrying on without the original chat

- **Change the page:** edit `index.html`, run `tests/run.sh`, push to `main`. Read "Notes for editing" in `README.md` first (keep the referrer meta tag; keep the CSP in step with anything added from other sites).
- **Rebuild the engine:** `tools/engine/build.sh`, then `tests/run.sh --all`.
- **If the clip dies:** use "Change the video" on the page to find a new clip and its first-shout second, then put the new ID and second into `DEFAULT` in `index.html`.
- **Live checks with the real YouTube player:** `tests/live/` (needs internet access to the live site and YouTube).

## Message for friends (draft from 2026-12-18)

> Remember GoBarbra? I brought it back 🦆 Type your names, hit PLAY, and a robot yells them over Barbra Streisand: https://liborseda.github.io/runbarbra/
> Tell me: 1) Does it work on your phone or computer? 2) Which voice is best: Bot, Gramps or Tin? 3) Does the name land right on the beat?
