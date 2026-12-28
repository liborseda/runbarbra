// Bundles meSpeak (eSpeak compiled to JavaScript) with British English for the browser.
const m = require('mespeak/src/index.js');
m.loadConfig(require('mespeak/src/mespeak_config.json'));
m.loadVoice(require('mespeak/voices/en/en-rp.json'));
window.meSpeak = m;
