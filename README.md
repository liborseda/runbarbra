# RunBarbra

Type your friends' names, hit PLAY, and a retro robot voice shouts them over the song wherever "Barbra Streisand" is sung.

A tribute to GoBarbra (2010).

**Live:** https://liborseda.github.io/runbarbra/

## How it works

- One static page, `index.html`, with no build step.
- The music is the official YouTube clip, played in YouTube's own player. When a name is shouted, the clip's volume dips for 0.9 s.
- The voices (Bot, Gramps, Tin) are generated in the browser by eSpeak (`vendor/mespeak.js`), so they sound the same on every device. Apple devices also offer their Reed, Grandpa and Eddy voices.
- The song is 128 BPM. The shouts sit on bars 0, 8, 20, 52, 60, 68 and 76, counted from the first shout (15.75 s in the default clip).

## Name links

`https://liborseda.github.io/runbarbra/matej-kourilek` opens the page with "Matej Kourilek" filled in. Separate several names with commas: `/runbarbra/anna,tom`. SHARE LINK under the PLAY button makes such a link for the typed names, and the address bar follows the names after PLAY.

GitHub Pages has no real page at those addresses, so it serves `404.html`, which is an exact copy of `index.html`. After changing `index.html`, run `cp index.html 404.html`.

## If the clip stops working

Open "Change the video" at the bottom of the page. Paste another YouTube link of the song, set the second of the first "Barbra Streisand", and use TEST FIRST SHOUT to check it. The setting is saved in the browser and in the address (`?v=VIDEO_ID&first=SECONDS`), so the link can be shared.

## Files

- `index.html`: the page
- `404.html`: copy of the page, serves the name links
- `vendor/mespeak.js`: the speech engine (GPL-3.0, see `vendor/README.md`)
- `og.png`: link preview image
- `favicon.svg`, `apple-touch-icon.png`: icons
