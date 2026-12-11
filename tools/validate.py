#!/usr/bin/env python3
"""Check a Propillion day file (queue/NNNN.json or docs/daily.json) before it's published.

Usage:
    python3 tools/validate.py queue/0001.json [queue/0002.json ...]
    python3 tools/validate.py --previous docs/daily.json queue/0002.json

Exit code 0 = every file passed. The normalization and fuzzy-distance rules here must
stay identical to docs/assets/js/match.js (see design/gameplay.md section 3).
"""
import json
import re
import sys
import unicodedata

TIERS = ["vapor", "overexpanded", "nominal", "hotfire", "deepthrottle", "gem"]
ROUNDS = 7


# --- must match docs/assets/js/match.js -------------------------------------------
def normalize(text):
    s = unicodedata.normalize("NFKD", str(text))
    s = "".join(ch for ch in s if not unicodedata.combining(ch))
    s = s.lower().replace("&", " and ")
    s = re.sub(r"[^a-z0-9+* ]", " ", s)
    s = re.sub(r"\s+", " ", s).strip()
    m = re.match(r"^(the|a|an) (.+)$", s)
    return m.group(2) if m else s


def loose(text):
    """Rejection matching: also ignore '+' and the word 'and' so 'lox + ethanol' == 'lox ethanol'."""
    s = normalize(text).replace("+", " ")
    s = re.sub(r"\band\b", " ", s)
    return re.sub(r"\s+", " ", s).strip()


def fuzzy_limit(key):
    n = len(key)
    if n <= 4:
        return 0
    if n <= 8:
        return 1
    return 2


def osa_distance(a, b):
    """Optimal string alignment (restricted Damerau-Levenshtein) distance."""
    la, lb = len(a), len(b)
    d = [[0] * (lb + 1) for _ in range(la + 1)]
    for i in range(la + 1):
        d[i][0] = i
    for j in range(lb + 1):
        d[0][j] = j
    for i in range(1, la + 1):
        for j in range(1, lb + 1):
            cost = 0 if a[i - 1] == b[j - 1] else 1
            d[i][j] = min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost)
            if i > 1 and j > 1 and a[i - 1] == b[j - 2] and a[i - 2] == b[j - 1]:
                d[i][j] = min(d[i][j], d[i - 2][j - 2] + 1)
    return d[la][lb]
# ------------------------------------------------------------------------------------


def check_day(path, previous=None):
    errors, warnings = [], []
    try:
        with open(path, encoding="utf-8") as f:
            day = json.load(f)
    except (OSError, json.JSONDecodeError) as exc:
        return [f"can't read JSON: {exc}"], []

    if day.get("format") != 1:
        errors.append(f"format must be 1 (got {day.get('format')!r})")
    flight = day.get("flight")
    if not isinstance(flight, int) or flight < 1:
        errors.append("flight must be a positive integer")
    if previous is not None and isinstance(flight, int) and flight != previous + 1:
        errors.append(f"flight should be {previous + 1} (previous file is flight {previous}), got {flight}")
    if not re.fullmatch(r"\d{4}-\d{2}-\d{2}", str(day.get("date", ""))):
        errors.append("date must be YYYY-MM-DD")

    prompts = day.get("prompts")
    if not isinstance(prompts, list) or len(prompts) != ROUNDS:
        errors.append(f"need exactly {ROUNDS} prompts")
        return errors, warnings

    ids, cats = set(), set()
    for p_i, p in enumerate(prompts, 1):
        tag = f"prompt {p_i} ({p.get('id', '?')})"
        if p.get("id") in ids:
            errors.append(f"{tag}: duplicate id")
        ids.add(p.get("id"))
        if p.get("category") in cats:
            errors.append(f"{tag}: category {p.get('category')!r} already used today")
        cats.add(p.get("category"))
        if not str(p.get("text", "")).strip():
            errors.append(f"{tag}: empty text")
        kind = p.get("kind")
        if kind not in ("single", "pair"):
            errors.append(f"{tag}: kind must be 'single' or 'pair'")
            continue

        answers = p.get("answers") or []
        gems = [a for a in answers if a.get("tier") == "gem"]
        if len(gems) != 1:
            errors.append(f"{tag}: needs exactly one gem (has {len(gems)})")
        for a in answers:
            if a.get("tier") not in TIERS:
                errors.append(f"{tag}: {a.get('answer')!r} has unknown tier {a.get('tier')!r}")
            has_story = bool(str(a.get("story", "")).strip())
            if a.get("tier") == "gem" and not has_story:
                errors.append(f"{tag}: the gem {a.get('answer')!r} needs a story")
            if a.get("tier") != "gem" and "story" in a:
                errors.append(f"{tag}: only the gem may have a story ({a.get('answer')!r})")
        if len(answers) < 10:
            warnings.append(f"{tag}: only {len(answers)} answers (aim for 15+)")

        # key -> (answer index, tier)
        owner = {}
        if kind == "single":
            for idx, a in enumerate(answers):
                if not isinstance(a.get("answer"), str):
                    errors.append(f"{tag}: single-kind answers must be strings")
                    continue
                for raw in [a["answer"]] + list(a.get("aliases", [])):
                    key = normalize(raw)
                    if len(key) < 2:
                        errors.append(f"{tag}: {raw!r} normalizes to {key!r} (too short)")
                        continue
                    for k in {key, key.replace(" ", "")}:
                        if k in owner and owner[k][0] != idx:
                            errors.append(f"{tag}: {raw!r} collides with answer #{owner[k][0] + 1} after normalization ({k!r})")
                        owner.setdefault(k, (idx, a.get("tier")))
            # fuzzy ambiguity between different-tier answers
            keys = [k for k in owner if " " not in k or True]
            for i, k1 in enumerate(keys):
                for k2 in keys[i + 1:]:
                    (a1, t1), (a2, t2) = owner[k1], owner[k2]
                    if a1 == a2 or t1 == t2:
                        continue
                    lim = max(fuzzy_limit(k1), fuzzy_limit(k2))
                    if lim and osa_distance(k1, k2) <= lim:
                        errors.append(f"{tag}: {k1!r} ({t1}) and {k2!r} ({t2}) are within fuzzy distance; rename or re-tier")
        else:
            seen_pairs = {}
            for idx, a in enumerate(answers):
                parts = a.get("answer")
                al = a.get("aliases", [[], []])
                if not (isinstance(parts, list) and len(parts) == 2 and isinstance(al, list) and len(al) == 2):
                    errors.append(f"{tag}: pair answers need answer [a, b] and aliases [[...], [...]]")
                    continue
                for part in parts:
                    if part != "*" and len(normalize(part)) < 2:
                        errors.append(f"{tag}: pair part {part!r} is too short")
                pk = tuple(sorted(normalize(x) for x in parts))
                if pk in seen_pairs:
                    errors.append(f"{tag}: pair {parts} duplicates answer #{seen_pairs[pk] + 1}")
                seen_pairs[pk] = idx
                for k in [normalize(x) for x in [parts[0]] + al[0] + [parts[1]] + al[1] if x != "*"]:
                    owner.setdefault(k, (idx, a.get("tier")))

        for r in p.get("rejections", []) or []:
            if not r.get("message"):
                errors.append(f"{tag}: a rejection has no message")
            for m in r.get("match", []):
                if kind == "single" and (normalize(m) in owner or normalize(m).replace(" ", "") in owner):
                    errors.append(f"{tag}: rejection {m!r} is also an accepted answer")
    return errors, warnings


def main(argv):
    args = argv[1:]
    previous = None
    if args[:1] == ["--previous"]:
        with open(args[1], encoding="utf-8") as f:
            previous = json.load(f).get("flight")
        args = args[2:]
    if not args:
        print(__doc__)
        return 2
    failed = False
    for path in args:
        errors, warnings = check_day(path, previous)
        for w in warnings:
            print(f"  warn  {path}: {w}")
        for e in errors:
            print(f"  FAIL  {path}: {e}")
        print(f"{'FAIL' if errors else 'ok  '}  {path}")
        failed |= bool(errors)
    return 1 if failed else 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
