#!/bin/bash
# Usage: tools/test/run.sh testN.js [query]  -> builds page with fake db + test, prints RESULT title
cd "$(dirname "$0")"; T="$1"; Q="${2:-}"
python3 -c "
import sys; s=open('../../world-order.html').read(); f=open('fake.js').read(); t=open(sys.argv[1]).read()
i=s.index('\n<script>\n'); open('page.html','w').write(s[:i]+'\n'+f+s[i:]+'\n'+t)" "$T"
"/Applications/Google Chrome.app/Contents/MacOS/Google Chrome" --headless=new --disable-gpu --virtual-time-budget=15000 --dump-dom "file://$PWD/page.html$Q" 2>/dev/null | grep -o "<title>RESULT[^<]*" | sed 's/ ; /\n/g'
