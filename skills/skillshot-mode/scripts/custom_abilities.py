"""Save and discover custom abilities for one project checkout."""

import argparse
import hashlib
import json
import os
import re
import tempfile
from pathlib import Path


SECTIONS = ("Preconditions", "Steps", "Recovery and boundaries", "Completion")
TABLE_HEADER = ("| Step | Role | Needs | Action |", "|---|---|---|---|")
ROLES = {"orchestrator", "architect", "implementer", "reviewer", "verifier", "researcher", "utility"}
IDENTIFIER = re.compile(r"[a-z0-9]+(?:-[a-z0-9]+)*")
RESERVED = re.compile(r"help|setup|levelup|con|prn|aux|nul|(?:com|lpt)[1-9]")


def project_key(project):
    root = project.resolve(strict=True)
    if not root.is_dir():
        raise ValueError(f"expected a project directory: {root}")
    name = re.sub(r"[^a-z0-9]+", "-", root.name.lower())[:48].strip("-") or "project"
    identity = hashlib.sha256(os.fsencode(os.path.normcase(root))).hexdigest()[:12]
    return f"{name}-{identity}"


def directories(mode, project):
    mode = mode.absolute()
    if not (mode / "SKILL.md").is_file():
        raise ValueError(f"expected an installed skillshot-mode directory: {mode}")
    references = mode / "references"
    abilities = references / "abilities"
    project_directory = abilities / "custom" / project_key(project)
    for directory in (mode, references, abilities, project_directory.parent, project_directory):
        if directory.is_symlink() or directory.is_junction():
            raise ValueError(f"linked ability directory: {directory}")
    if not (abilities / "INDEX.md").is_file():
        raise ValueError(f"missing bundled ability index: {abilities}")
    return abilities, project_directory


def inspect_ability(source):
    heading, _, body = source.strip().partition("\n")
    parts = re.split(r"^## (.+)$", body, flags=re.M)
    if (not heading.startswith("# ") or not heading[2:].strip()
            or tuple(parts[1::2]) != SECTIONS or not all(part.strip() for part in parts[::2])):
        raise ValueError("expected a title, objective, and sections for " + ", ".join(SECTIONS))

    table = parts[4].strip().splitlines()
    if tuple(table[:2]) != TABLE_HEADER or len(table) < 3:
        raise ValueError("expected a Step, Role, Needs, Action table")
    steps = set()
    for line in table[2:]:
        row = re.fullmatch(r"\| ([a-z-]+) \| ([A-Za-z]+) \| ([^|]+?) \| (.+) \|", line)
        if not row:
            raise ValueError(f"invalid step row: {line}")
        step, role, needs, action = row.groups()
        dependencies = set() if needs == "—" else set(needs.split(", "))
        if (not IDENTIFIER.fullmatch(step) or step in steps or role.lower() not in ROLES
                or dependencies - steps or not action.strip()):
            raise ValueError(f"invalid step, role, or dependency: {step}")
        steps.add(step)
    return {"title": heading[2:].strip(), "objective": parts[0].strip()}


def allowed_id(identifier, bundled):
    if (not IDENTIFIER.fullmatch(identifier) or len(identifier) > 64
            or RESERVED.fullmatch(identifier) or identifier in bundled):
        raise ValueError(f"invalid or reserved custom ability ID: {identifier}")


def list_abilities(directory, bundled):
    entries, errors = [], []
    for path in sorted(directory.glob("*.md")):
        try:
            allowed_id(path.stem, bundled)
            if path.is_symlink() or path.is_junction() or not path.is_file():
                raise ValueError("expected a regular ability file")
            info = inspect_ability(path.read_text(encoding="utf-8"))
            entries.append({"id": path.stem, "path": str(path), **info})
        except (OSError, ValueError) as error:
            errors.append({"path": str(path), "error": str(error)})
    return {"directory": str(directory), "abilities": entries, "errors": errors}


def save_ability(directory, identifier, source):
    directory.mkdir(parents=True, exist_ok=True)
    destination = directory / f"{identifier}.md"
    with tempfile.TemporaryDirectory(prefix=".draft-", dir=directory) as temporary:
        staged = Path(temporary) / destination.name
        staged.write_text(source.strip() + "\n", encoding="utf-8", newline="\n")
        os.link(staged, destination)
    return destination


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", type=Path, required=True, help="Installed skillshot-mode skill directory")
    parser.add_argument("--project", type=Path, required=True, help="Trusted project root")
    commands = parser.add_subparsers(dest="command", required=True)
    commands.add_parser("list", help="List valid custom abilities and any invalid files for this project")
    save = commands.add_parser("save", help="Validate and save a Markdown draft under a new ID")
    save.add_argument("id")
    save.add_argument("draft", type=Path)
    args = parser.parse_args()
    try:
        abilities, directory = directories(args.mode, args.project)
        bundled = {path.stem.casefold() for path in abilities.glob("*.md")}
        if args.command == "list":
            result = list_abilities(directory, bundled)
        else:
            allowed_id(args.id, bundled)
            source = args.draft.read_text(encoding="utf-8")
            info = inspect_ability(source)
            destination = save_ability(directory, args.id, source)
            result = {"id": args.id, "path": str(destination), **info}
    except (OSError, ValueError) as error:
        parser.exit(2, f"Custom ability error: {error}\n")
    print(json.dumps(result))


if __name__ == "__main__":
    main()
