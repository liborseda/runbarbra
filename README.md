# RunBarbra

Type your friends' names, hit PLAY, and a retro robot voice shouts them over the song wherever "Barbra Streisand" is sung.

A tribute to GoBarbra (2010).

**Live:** https://liborseda.github.io/runbarbra/

## How it works

- One static page, `index.html`, with no build step.
- The music is a YouTube clip of the song, played in YouTube's own player. When a name is shouted, the clip's volume dips to 5% of the listener's own volume for 0.9 s.
- The voices (Bot, Gramps, Tin) are generated in the browser by eSpeak (`vendor/mespeak.js`), so they sound the same on every device. Apple devices also offer their Reed, Grandpa and Eddy voices.
- Names are spoken in lower case, so "Tom", "TOM" and "tom" sound the same. The screen shows them as typed.
- The song is 128 BPM. The shouts sit on bars 0, 8, 20, 52, 60, 68 and 76, counted from the first shout (15.75 s in the default clip). That makes 7 shouts, so only the first 7 names are used.
- The shouts follow the player: pausing, seeking or starting the clip with YouTube's own buttons works too.

## Name links

`https://liborseda.github.io/runbarbra/matej-kourilek` opens the page with "Matej Kourilek" filled in. Separate several names with commas: `/runbarbra/anna,tom`. SHARE LINK under the PLAY button makes such a link for the typed names, and the address bar follows the names after PLAY.

GitHub Pages has no file at those addresses, so it serves `404.html`. That small page forwards the visitor to `/runbarbra/#matej-kourilek`, and the app puts the address back to `/runbarbra/matej-kourilek`. Nothing needs copying when `index.html` changes.

## If the clip stops working

Open "Change the video" at the bottom of the page. Paste another YouTube link of the song, set the second of the first "Barbra Streisand", and use TEST FIRST SHOUT to check it. LOAD saves the setting in this browser and puts it in the address (`?v=VIDEO_ID&first=SECONDS`), so the link can be shared. A `?v=` link only applies to that visit, and the page then says it isn't the original video, with a button to go back.

## Security and privacy

- Nothing is sent anywhere except to YouTube, for the player. The fonts are served from this site, not from Google.
- Names, the voice and a changed video are kept in the browser's local storage only.
- Names, links and stored settings are treated as untrusted text: they are cleaned, capped at 200 characters and only ever shown as plain text.
- A Content Security Policy in `index.html` allows scripts only from this site and YouTube, and frames only from YouTube.

## Notes for editing

- Keep the `referrer` meta tag. YouTube refuses to play embeds that don't receive the page's address (error 153).
- The script is inline, and the Content Security Policy allows that. If you add something from another site, add its address to the policy, or the browser will block it.
- `vendor/mespeak.js` carries two small fixes (see `vendor/README.md`). The most important: without it, the voice stops working after 77 names in one visit.

## Licence

Free to share, fork and remix.

- **RunBarbra's own code and artwork** (`index.html`, `404.html`, the duck, `og.png`, `favicon.svg`, `apple-touch-icon.png`, this README): MIT licence, see `LICENSE`. Reuse them anywhere, also in closed projects; keep the copyright notice.
- **The speech engine** (`vendor/`): GNU General Public License, version 3 (GPL-3.0), see `vendor/COPYING`. Where its source code is, and what was changed, is in `vendor/README.md`. The MIT licence doesn't cover it.
- **The fonts** (`fonts/`): SIL Open Font License 1.1, see `fonts/OFL-*.txt`.
- **The song and the video are not part of RunBarbra.** The page only plays a clip in YouTube's own player, under YouTube's terms. The song belongs to its rights holders. RunBarbra isn't affiliated with or endorsed by Duck Sauce, Barbra Streisand, the original GoBarbra or YouTube.

If you host or share the whole site, the engine's GPL-3.0 terms apply to that copy as a whole: keep `vendor/COPYING` and `vendor/README.md` with it and the source easy to find. The MIT licence allows that combination. The MIT files on their own carry no such condition.

## Files

- `LICENSE`: MIT licence for RunBarbra's own files
- `index.html`: the page
- `404.html`: forwards name links to the page
- `vendor/mespeak.js`: the speech engine (GPL-3.0, see `vendor/README.md` and `vendor/COPYING`)
- `fonts/`: Press Start 2P and Pixelify Sans (SIL Open Font License, texts in `fonts/OFL-*.txt`)
- `og.png`: link preview image
- `tests/`: browser tests (`tests/run.sh`, see `tests/README.md`)
- `tools/engine/`: rebuilds `vendor/mespeak.js` from npm and applies the patches
- `docs/HISTORY.md`: how the project came about, every decision and its numbers, how to carry on
- `favicon.svg`, `apple-touch-icon.png`: icons
