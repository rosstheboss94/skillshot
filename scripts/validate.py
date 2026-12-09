"""Check Skillshot's source packaging, references, playbooks and scenario coverage."""

import importlib.util
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODE = ROOT / "skills/skillshot-mode/references"
LINK = re.compile(r"(?<!!)\[[^\]\n]+\]\(([^)\s]+)\)")
METADATA = re.compile(r"---\nname: ([a-z0-9-]+)\ndescription: (.+)\n---\n")
NAME = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def validate():
    errors = []
    routing = load("routing", "skills/skillshot-setup/scripts/routing.py")
    evaluate = load("evaluate", "skills/eval/scripts/evaluate.py")
    skills = sorted((ROOT / "skills").glob("*/SKILL.md"))
    principles = sorted(path for path in (MODE / "principles").glob("*.md") if path.stem != "INDEX")
    playbooks = sorted(path for path in (MODE / "playbooks").glob("*.md") if path.stem != "INDEX")
    markdown = [*ROOT.glob("*.md"), *(ROOT / "docs").rglob("*.md"),
                *(ROOT / "skills").rglob("*.md")]
    try:
        routing.merge(project=routing.DEFAULTS.with_name("models.example.toml"))
        cases = evaluate.scenarios()
    except (ValueError, OSError, KeyError, TypeError) as error:
        errors.append(str(error))
        cases = []

    paragraphs = {}
    descriptions = {}
    lengths = {}
    for path in skills:
        source = path.read_text(encoding="utf-8")
        match = METADATA.match(source)
        try:
            name, raw = match.groups() if match else ("", '""')
            description = json.loads(raw)
            if (not NAME.fullmatch(name) or len(name) > 64 or name != path.parent.name
                    or not isinstance(description, str) or not 1 <= len(description) <= 1024):
                raise ValueError("invalid name or description")
            if description in descriptions:
                raise ValueError(f"duplicate description with {descriptions[description]}")
            descriptions[description] = name
        except ValueError as error:
            errors.append(f"{path.relative_to(ROOT)}: {error}")
        lengths[path.parent.name] = len(source.splitlines())
        if lengths[path.parent.name] > 100:
            errors.append(f"{path.relative_to(ROOT)}: skill exceeds local 100-line budget")
        if match:
            for paragraph in source[match.end():].split("\n\n"):
                block = paragraph.strip()
                if len(block) >= 120 and block in paragraphs and paragraphs[block] != path:
                    errors.append(f"{path.relative_to(ROOT)}: duplicated instruction block")
                paragraphs[block] = path

    for path in markdown:
        for dest in LINK.findall(path.read_text(encoding="utf-8")):
            if dest.startswith(("https://", "http://", "mailto:", "#")):
                continue
            resolved = (path.parent / dest.split("#", 1)[0]).resolve()
            if not resolved.is_relative_to(ROOT) or not resolved.exists():
                errors.append(f"{path.relative_to(ROOT)}: unresolved link {dest}")
            if path.is_relative_to(ROOT / "skills") and not resolved.is_relative_to(ROOT / "skills"):
                errors.append(f"{path.relative_to(ROOT)}: skill references unpackaged resource {dest}")

    units = {
        "skill": {path.parent.name for path in skills},
        "principle": {path.stem for path in principles},
        "playbook": {path.stem for path in playbooks},
    }
    for kind, catalog, links, unit_paths in (
        ("skill", MODE / "catalog.md", "../../{}/SKILL.md", skills),
        ("principle", MODE / "principles/INDEX.md", "{}.md", principles),
        ("playbook", MODE / "playbooks/INDEX.md", "{}.md", playbooks),
    ):
        discovered = {path.parent.name if kind == "skill" else path.stem for path in unit_paths}
        found = set(LINK.findall(catalog.read_text(encoding="utf-8")))
        expected = {links.format(name) for name in discovered}
        if expected - found or {link for link in found if link.startswith("../../") or not link.startswith("../")} - expected:
            errors.append(f"{catalog.relative_to(ROOT)}: catalog differs from discovered {kind} inventory")

    coverage = {}
    for case in cases:
        coverage.setdefault(case["target"], set()).add(case["polarity"])
    valid_targets = {f"{kind}:{name}" for kind, names in units.items() for name in names}
    if set(coverage) != valid_targets:
        errors.append("scenario targets mismatch: " + ", ".join(sorted(set(coverage) ^ valid_targets)))
    for path in playbooks:
        previous = set()
        rows = re.findall(r"^\| ([a-z-]+) \| ([A-Za-z]+) \| ([^|]+?) \| .+ \|$",
                          path.read_text(encoding="utf-8"), re.M)
        for step, role, needs in rows:
            dependencies = set(needs.split(", ")) if needs != "—" else set()
            if step in previous or role.lower() not in routing.ROLES or dependencies - previous:
                errors.append(f"{path.relative_to(ROOT)}: invalid step {step}")
            previous.add(step)
        if not rows or coverage.get(f"playbook:{path.stem}") != {"positive", "negative"}:
            errors.append(f"{path.relative_to(ROOT)}: missing steps or success/recovery cases")
    return {"mode": "static", "counts": {kind: len(names) for kind, names in units.items()},
            "scenarios": len(cases), "max_skill_lines": max(lengths.values(), default=0),
            "errors": errors}


if __name__ == "__main__":
    report = validate()
    print(json.dumps(report, indent=2))
    raise SystemExit(bool(report["errors"]))
