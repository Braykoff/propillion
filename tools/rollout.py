#!/usr/bin/env python3
"""Roll out the next day: validate queue/<next>.json and copy it to docs/daily.json.

Usage:
    python3 tools/rollout.py            # next flight after the current docs/daily.json
    python3 tools/rollout.py --flight 1 # a specific flight (e.g. the very first one)

Run it at the planned time (00:00 America/Los_Angeles) by hand or from a scheduled job,
then deploy the docs/ folder. The queue/ folder itself is never deployed.
"""
import json
import os
import shutil
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from validate import check_day  # noqa: E402

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DAILY = os.path.join(ROOT, "docs", "daily.json")
QUEUE = os.path.join(ROOT, "queue")


def main(argv):
    previous = None
    if os.path.exists(DAILY):
        with open(DAILY, encoding="utf-8") as f:
            previous = json.load(f).get("flight")

    if "--flight" in argv:
        flight = int(argv[argv.index("--flight") + 1])
    elif previous is not None:
        flight = previous + 1
    else:
        flight = 1

    src = os.path.join(QUEUE, f"{flight:04d}.json")
    if not os.path.exists(src):
        print(f"no queue file for flight {flight}: {src}")
        return 1

    expected_prev = previous if (previous is not None and flight == previous + 1) else None
    errors, warnings = check_day(src, expected_prev)
    for w in warnings:
        print(f"  warn  {w}")
    if errors:
        for e in errors:
            print(f"  FAIL  {e}")
        print("not rolled out.")
        return 1

    tmp = DAILY + ".tmp"
    shutil.copyfile(src, tmp)
    os.replace(tmp, DAILY)
    print(f"rolled out flight {flight}: {os.path.relpath(src, ROOT)} -> docs/daily.json")
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
