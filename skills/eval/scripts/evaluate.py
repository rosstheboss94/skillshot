"""Validate scenario records, score evidence traces and compare matched reports."""

import argparse
import json
import re
from pathlib import Path

REFERENCES = Path(__file__).resolve().parents[1] / "references"
IDENTIFIER = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
MATCH_FIELDS = ("platform", "model", "effort", "fixture", "trial")
RUBRIC = ("selection", "engineering", "verification", "context")


def read_json(path):
    return json.loads(path.read_text(encoding="utf-8"))


def labels(value):
    return isinstance(value, list) and all(
        isinstance(label, str) and IDENTIFIER.fullmatch(label) for label in value
    )


def scenarios():
    result = read_json(REFERENCES / "scenarios.json")
    seen = set()
    for case in result:
        identifier = case["id"]
        kind, target = case["target"].split(":")
        if (not IDENTIFIER.fullmatch(identifier) or identifier in seen
                or kind not in {"skill", "playbook", "principle"}
                or not IDENTIFIER.fullmatch(target)
                or not case["prompt"].strip()):
            raise ValueError(f"invalid scenario identity: {identifier}")
        seen.add(identifier)
        if (
            not case["expect"] or not all(labels(case[key]) for key in ("expect", "forbid", "simulated"))
            or set(case["expect"]) & set(case["forbid"])
            or any(not labels(group) or len(group) < 2 or len(set(group)) != len(group)
                   or not set(group) <= set(case["expect"]) for group in case["order"])
            or not IDENTIFIER.fullmatch(case["fixture"])
            or not (REFERENCES / "fixtures" / case["fixture"]).is_dir()
            or case["polarity"] not in {"positive", "negative"}
        ):
            raise ValueError(f"invalid scenario checks: {identifier}")
    return result


def score(case, events):
    missing = sorted(set(case["expect"]) - set(events))
    forbidden = sorted(set(case["forbid"]) & set(events))
    unordered = []
    for group in case["order"]:
        if set(group) <= set(events):
            positions = [events.index(action) for action in group]
            if sorted(positions) != positions:
                unordered.append(group)
    return {
        "pass": not (missing or forbidden or unordered),
        "missing": missing,
        "forbidden": forbidden,
        "out_of_order": unordered,
    }


def actual_row(case, record):
    if not isinstance(record, dict):
        raise ValueError(f"{case['id']}: missing actual record")
    outcome = record.get("outcome")
    evidence = record.get("evidence")
    if outcome not in {"completed", "inconclusive", "dropped"}:
        raise ValueError(f"{case['id']}: invalid outcome")
    if not record.get("trial") or record.get("fixture") != case["fixture"]:
        raise ValueError(f"{case['id']}: missing trial identity or fixture mismatch")
    if not isinstance(evidence, list) or not evidence or any(
        not isinstance(item, str) or not item.strip() for item in evidence
    ):
        raise ValueError(f"{case['id']}: artifact evidence required")
    entries = record.get("events", [])
    if not isinstance(entries, list) or any(
        not isinstance(entry, dict) or entry.get("evidence") not in evidence
        for entry in entries
    ):
        raise ValueError(f"{case['id']}: each observed event must cite evidence")
    events = [entry.get("action") for entry in entries]
    if not labels(events):
        raise ValueError(f"{case['id']}: invalid event label")
    if outcome != "completed" and not record.get("failure"):
        raise ValueError(f"{case['id']}: incomplete trials need a reason")
    rubric = record.get("rubric")
    if rubric is not None and (
        not isinstance(rubric, dict) or rubric.keys() - set(RUBRIC)
        or not rubric or any(type(value) is not int or not 0 <= value <= 2 for value in rubric.values())
        or not record.get("grader")
    ):
        raise ValueError(f"{case['id']}: rubric requires 0–2 scores and a grader")
    for field in ("duration_ms", "tokens"):
        value = record.get(field)
        if value is not None and (type(value) is not int or value < 0):
            raise ValueError(f"{case['id']}: invalid {field}")
    adherence = record.get("adherence")
    if adherence not in {"confirmed", "deviated", "unknown"}:
        raise ValueError(f"{case['id']}: missing or invalid treatment adherence")
    row = {field: record.get(field) for field in (
        *MATCH_FIELDS, "duration_ms", "tokens", "failure", "rubric", "grader", "adherence",
    )}
    row.update(outcome=outcome, evidence=evidence, events=entries)
    row.update(score(case, events))
    if outcome != "completed" or adherence != "confirmed":
        row["pass"] = False
    return row


def run(mode, cases, input_data, variant):
    if input_data and input_data.get("mode") != mode:
        raise ValueError("input mode differs from requested report mode")
    if mode == "actual" and not input_data:
        raise ValueError("actual evaluation requires native execution records")
    known = {case["id"] for case in scenarios()}
    records = input_data.get("traces", {}) if input_data else {}
    if not isinstance(records, dict) or records.keys() - known:
        raise ValueError("unknown scenario in trace records")
    rows = []
    for case in cases:
        identifier = case["id"]
        if mode == "actual":
            record = records.get(identifier, [])
            if not isinstance(record, list) or not record:
                raise ValueError(f"missing actual trials for {identifier}; select the executed scope")
            trials = [actual_row(case, trial) for trial in record]
        else:
            if input_data and identifier not in records:
                raise ValueError(f"simulation omitted {identifier}")
            events = records.get(identifier, case["simulated"])
            if not labels(events):
                raise ValueError(f"{identifier}: invalid simulation trace")
            trials = [{**score(case, events), "events": events}]
        for trial in trials:
            rows.append({
                "id": identifier, "target": case["target"], "polarity": case["polarity"],
                "contract": {key: case[key] for key in ("expect", "forbid", "order")},
                **trial,
            })
    if len(index_cases(rows)) != len(rows):
        raise ValueError("duplicate matched trial identity")
    return {"mode": mode, "variant": variant, "cases": rows,
            "assigned": len(rows), "passed": sum(row["pass"] for row in rows)}


def index_cases(rows):
    return {
        (row["id"], *(row.get(field) for field in MATCH_FIELDS)): row for row in rows
    }


def compare(baseline, candidate):
    if baseline["mode"] != candidate["mode"]:
        raise ValueError("cannot compare unlike evidence modes")
    before, after = (index_cases(report["cases"]) for report in (baseline, candidate))
    if (before.keys() != after.keys() or len(before) != len(baseline["cases"])
            or len(after) != len(candidate["cases"])):
        raise ValueError("comparisons require identical scenario, platform, model, effort, fixture and trial")
    regressions, improvements = [], []
    for key, prior in before.items():
        current = after[key]
        if prior["contract"] != current["contract"]:
            raise ValueError("comparisons require the same scenario contract")
        prior_rubric, current_rubric = (row.get("rubric") or {} for row in (prior, current))
        if prior_rubric.keys() != current_rubric.keys():
            raise ValueError("comparisons require the same rubric coverage")
        match = {"id": key[0], **dict(zip(MATCH_FIELDS, key[1:]))}
        if (prior["pass"] and not current["pass"]) or any(
            current_rubric[field] < prior_rubric[field] for field in prior_rubric
        ):
            regressions.append(match)
        if current["pass"] and not prior["pass"]:
            improvements.append(match)
    return {"baseline": baseline["variant"], "regressions": regressions,
            "improvements": improvements}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("mode", choices=("simulated", "actual"))
    selection = parser.add_mutually_exclusive_group()
    selection.add_argument("--target", help="For example skill:bro or playbook:land-stack")
    selection.add_argument("--scenario")
    parser.add_argument("--input", type=Path, help="Input trace records")
    parser.add_argument("--baseline", type=Path, help="A prior report with matching scope")
    parser.add_argument("--variant", help="Commit, treatment ID or version")
    parser.add_argument("--output", type=Path, help="Path for the generated report")
    args = parser.parse_args()
    try:
        cases = [case for case in scenarios()
                 if (not args.target or case["target"] == args.target)
                 and (not args.scenario or case["id"] == args.scenario)]
        if not cases:
            raise ValueError("selection matched no scenarios")
        input_data = read_json(args.input) if args.input else None
        if input_data is not None and not isinstance(input_data, dict):
            raise ValueError("input trace file must contain a JSON object")
        variant = args.variant or (input_data or {}).get("variant")
        if args.mode == "actual" and not variant:
            raise ValueError("actual trials require a treatment ID or version")
        report = run(args.mode, cases, input_data, variant or "example-traces")
        if args.baseline:
            report["comparison"] = compare(read_json(args.baseline), report)
        output = json.dumps(report, indent=2, ensure_ascii=True) + "\n"
        if args.output:
            with args.output.open("x", encoding="utf-8") as stream:
                stream.write(output)
        else:
            print(output, end="")
    except (ValueError, OSError, KeyError, TypeError) as error:
        parser.exit(2, f"Invalid evaluation input: {error}\n")
    return int(report["passed"] != report["assigned"]
               or bool(report.get("comparison", {}).get("regressions")))


if __name__ == "__main__":
    raise SystemExit(main())
