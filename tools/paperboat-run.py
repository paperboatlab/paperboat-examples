#!/usr/bin/env python3
"""tools/paperboat-run.py <what `paperboat run` takes>: run an example as a person does, with the released Paperboat
and apps, and print what the station sent as bare JSON lines, which a check reads (`output = "simplicial"`): `paperboat
run` starts each of the station's lines with its name in brackets."""

import re
import subprocess
import sys

proc = subprocess.run(["paperboat", "run", *sys.argv[1:]], capture_output=True, text=True)
for line in proc.stdout.splitlines():
    print(re.sub(r"^\[[^\]]*\] (?=\{)", "", line))
sys.stderr.write(proc.stderr)
sys.exit(proc.returncode)
