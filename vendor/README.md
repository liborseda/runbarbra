# vendor/mespeak.js

The built-in robot voices. This is meSpeak 1.9.6 by Norbert Landsteiner (npm package `mespeak` 2.0.2), which is eSpeak compiled to JavaScript, bundled with its British English voice (`en-rp`) into one file for the browser.

- eSpeak and meSpeak are licensed under the GNU General Public License, version 3 (GPL-3.0).
- Source code: https://www.npmjs.com/package/mespeak and http://www.masswerk.at/mespeak/
- eSpeak: http://espeak.sourceforge.net/

How it was built, with esbuild 0.24.0:

```js
// entry.js
const m = require('mespeak/src/index.js');
m.loadConfig(require('mespeak/src/mespeak_config.json'));
m.loadVoice(require('mespeak/voices/en/en-rp.json'));
window.meSpeak = m;
```

```bash
npx esbuild@0.24.0 entry.js --bundle --format=iife --platform=browser --outfile=mespeak.js
```
