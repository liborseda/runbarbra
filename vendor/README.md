# vendor/mespeak.js

The built-in robot voices. This is meSpeak 1.9.6 by Norbert Landsteiner (npm package `mespeak` 2.0.2), which is eSpeak compiled to JavaScript, bundled with its British English voice (`en-rp`) into one file for the browser.

- eSpeak and meSpeak are licensed under the GNU General Public License, version 3 (GPL-3.0). The full text is in `COPYING`.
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

## Changes made for RunBarbra (2026-12-18)

Two changes, each marked in the file with a `RunBarbra patch` comment. Re-apply them after a rebuild.

1. **Every `speak()` starts from clean memory.** meSpeak runs the eSpeak program once per `speak()`. Its memory allocator never frees, so each call used about 650 KB more of the fixed 50 MB, and the 78th call in one visit crashed with `RangeError: Invalid array length`. At the start of `run()`, the patch records where memory use started on the first run. On every later run it zeroes the memory used since then and the stack, and starts again from that point. Tested: the first 76 outputs are byte-identical to the unpatched engine's, and 3,000 calls in a row work.

   ```js
   var rbBase;
   function run(args) {
     if (rbBase === void 0) rbBase = STATICTOP;
     else {
       HEAPU8.fill(0, rbBase, Math.min(STATICTOP, TOTAL_MEMORY));
       HEAPU8.fill(0, STACK_ROOT, STACK_MAX);
       STATICTOP = rbBase;
     }
     STACKTOP = STACK_ROOT;
     // ...the original run() continues here
   ```

2. **No `unload` listener.** Current Chrome refuses `unload` listeners and logs a console error for each visitor. The listener only stopped sounds that meSpeak plays itself, and RunBarbra never asks it to play anything (it takes the raw audio with `rawdata`).

The file is not valid UTF-8 (it contains raw bytes in string data), so edit it as bytes, for example with Python using the `latin-1` encoding.
