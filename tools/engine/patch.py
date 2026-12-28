#!/usr/bin/env python3
"""Apply RunBarbra's changes to a fresh meSpeak bundle (see vendor/README.md).

    python3 patch.py mespeak.bundle.js ../../vendor/mespeak.js

The bundle is handled as bytes: it is not valid UTF-8 (a few bytes in comments).
"""
import sys

HEADER = b'/*\n * meSpeak 1.9.6 (npm package mespeak 2.0.2), bundled into one file for RunBarbra.\n *\n * meSpeak (Modular eSpeak) (c) 2011-2014 Norbert Landsteiner, www.masswerk.at/mespeak\n * based on speak.js by Alon Zakai, https://github.com/kripken/speak.js\n * a port of the eSpeak speech synthesizer by Jonathan Duddington, http://espeak.sourceforge.net\n * Upstream notice: "eSpeak and other code here are under the GNU GPL."\n *\n * This program is free software: you can redistribute it and/or modify it under the terms\n * of the GNU General Public License, version 3, as published by the Free Software\n * Foundation. It is distributed WITHOUT ANY WARRANTY; without even the implied warranty\n * of MERCHANTABILITY or FITNESS FOR A PARTICULAR PURPOSE. See COPYING in this folder.\n * Where to get the source code: README.md in this folder.\n *\n * Modified for RunBarbra on 2026-12-18: two changes, each marked "RunBarbra patch" below\n * and described in README.md. RunBarbra\'s MIT licence does not cover this file.\n */\n'

RUN_OLD = b"        function run(args) {\n"
RUN_NEW = b'        var rbBase;\n        function run(args) {\n          // RunBarbra patch, 2026-12-18: _malloc below never frees, so every run took about 650 KB more\n          // of the 50 MB heap and the 78th speak() call crashed. Every run now starts from the same\n          // clean memory as the first one.\n          if (rbBase === void 0) rbBase = STATICTOP;\n          else {\n            HEAPU8.fill(0, rbBase, Math.min(STATICTOP, TOTAL_MEMORY));\n            HEAPU8.fill(0, STACK_ROOT, STACK_MAX);\n            STATICTOP = rbBase;\n          }\n          STACKTOP = STACK_ROOT;\n'

UNLOAD_OLD = b'      if (typeof window !== "undefined") window.addEventListener("unload", unloadHandler, false);\n'
UNLOAD_NEW = b'      // RunBarbra patch, 2026-12-18: no "unload" listener. Chrome refuses it with a console error, and it only\n      // stopped sounds that meSpeak plays itself, which RunBarbra never asks it to do.\n'


def main(src, dst):
    b = open(src, "rb").read()
    if b"RunBarbra patch" in b:
        sys.exit("already patched: " + src)
    for old, new in ((RUN_OLD, RUN_NEW), (UNLOAD_OLD, UNLOAD_NEW)):
        if b.count(old) != 1:
            sys.exit("patch point not found exactly once, the bundle changed: %r" % old[:60])
        b = b.replace(old, new)
    open(dst, "wb").write(HEADER + b)
    print("patched", dst)


if __name__ == "__main__":
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    main(sys.argv[1], sys.argv[2])
