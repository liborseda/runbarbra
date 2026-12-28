# Tests

Browser tests with Playwright against `srv.js`, a local stand-in for GitHub Pages (unknown paths get `404.html` with status 404, like Pages). YouTube's player is replaced by a mock (`mock.js`), so the tests need no internet and check timing exactly.

```bash
cd tests
npm install
npx playwright install chromium
./run.sh          # syntax check, the regression suite (84 checks), lower-case speech
./run.sh --all    # also the engine check (3,000 renders) and the layout table
```

- `suite.js`: timing of shouts and dips, volume, PLAY/STOP and YouTube's own buttons, errors, saved data, `?v=` links, name links and forwarding, names from links, voices, layouts, fonts, the no-JavaScript message. Also fails on any CSP violation, page error or request to another site. `node suite.js <pattern>` runs only matching checks (needs `node srv.js` running).
- `speech-case.js`: names reach both voices in lower case.
- `engine.js`: the patched `vendor/mespeak.js` gives byte-identical output to the unpatched engine (from git commit `bd8b5bf`) for the first 76 renders, and keeps working for 3,000.
- `layout.js`: where PLAY lands on common screen sizes.
- `live/`: checks with the real YouTube player and the live site (need internet): `live.js` (name links, CSP, player events), `control.js` (the same player on a plain page, to tell YouTube's own refusals from RunBarbra's).

YouTube may refuse to play the clip in headless browsers on servers (error 150), also on a plain page; that is YouTube, not the site.
