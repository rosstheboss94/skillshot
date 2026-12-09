"""Copy the Skillshot skill set into a native skill directory."""

import argparse
import shutil
import tempfile
from pathlib import Path

SOURCE = Path(__file__).resolve().parents[1] / "skills"
PLATFORMS = {
    "codex": Path(".agents/skills"),
    "cursor": Path(".cursor/skills"),
    "claude": Path(".claude/skills"),
}


def manifest(root):
    files = {}
    for path in root.rglob("*"):
        if "__pycache__" in path.parts or path.suffix == ".pyc":
            continue
        if path.is_symlink() or path.is_junction():
            raise ValueError(f"linked package content: {path}")
        if path.is_file():
            files[path.relative_to(root)] = path.read_bytes()
    return files


def install(platform, scope_root):
    root = scope_root.resolve()
    if not root.is_dir():
        raise ValueError(f"scope root must be an existing directory: {root}")
    destination = root
    for part in PLATFORMS[platform].parts:
        destination = destination / part
        if destination.is_symlink() or destination.is_junction():
            raise ValueError(f"refusing linked install directory: {destination}")

    pending = {}
    for source in sorted(SOURCE.iterdir()):
        if not (source / "SKILL.md").is_file():
            continue
        if source.is_symlink() or source.is_junction():
            raise ValueError(f"linked package directory: {source}")
        target = destination / source.name
        if target.is_symlink() or target.is_junction():
            raise ValueError(f"refusing linked skill: {target}")
        files = manifest(source)
        if target.exists():
            if not target.is_dir() or manifest(target) != files:
                raise ValueError(f"skill differs at {target}; review it before replacing")
        else:
            pending[source.name] = files
    if not pending:
        return []

    destination.mkdir(parents=True, exist_ok=True)
    installed = []
    # Stage outside the discovery directory, on the same volume.
    with tempfile.TemporaryDirectory(prefix="skillshot-", dir=destination.parent) as tmp:
        staging = Path(tmp)
        for name, files in pending.items():
            for relative, content in files.items():
                path = staging / name / relative
                path.parent.mkdir(parents=True, exist_ok=True)
                path.write_bytes(content)
        for name in pending:
            target = destination / name
            if target.exists() or target.is_symlink() or target.is_junction():
                raise ValueError(f"concurrent installation at {target}; inspect and rerun")
            (staging / name).rename(target)
            installed.append(name)
    return installed


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("platform", choices=PLATFORMS)
    scope = parser.add_mutually_exclusive_group(required=True)
    scope.add_argument("scope_root", type=Path, nargs="?", help="Existing project directory")
    scope.add_argument("--user", action="store_true", help="Install for the current user")
    args = parser.parse_args()
    try:
        installed = install(args.platform, Path.home() if args.user else args.scope_root)
    except (OSError, RuntimeError, ValueError) as error:
        parser.exit(2, f"Installation stopped: {error}\n")
    print(f"Installed {len(installed)} skills" if installed else "Skillshot is already installed")


if __name__ == "__main__":
    main()
