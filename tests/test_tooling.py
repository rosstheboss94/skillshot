import json
import shutil
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


class CustomAbilityTests(unittest.TestCase):
    def test_installed_ability_lifecycle(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            mode = root / ".agents/skills/skillshot-mode"
            shutil.copytree(ROOT / "skills/skillshot-mode", mode)
            project = root / "first" / "ledger"
            other = root / "second" / "ledger"
            project.mkdir(parents=True)
            other.mkdir(parents=True)
            draft = root / "draft.md"
            content = (
                "# Check month-end ledger\n\nReconcile the ledger against the approved snapshot.\n\n"
                "## Preconditions\n\nAn approved snapshot is available.\n\n"
                "## Steps\n\n| Step | Role | Needs | Action |\n|---|---|---|---|\n"
                "| read | Researcher | — | Locate the approved snapshot. |\n"
                "| verify | Verifier | read | Compare totals and record discrepancies. |\n\n"
                "## Recovery and boundaries\n\nStop on missing approval.\n\n"
                "## Completion\n\nReturn the discrepancy report.\n"
            )
            draft.write_text(content, encoding="utf-8")

            def run(project_root, *args):
                return subprocess.run(
                    [sys.executable, str(mode / "scripts/custom_abilities.py"),
                     "--mode", str(mode), "--project", str(project_root), *args], capture_output=True,
                    text=True, encoding="utf-8",
                )

            initial = json.loads(run(project, "list").stdout)
            self.assertFalse(Path(initial["directory"]).exists())
            self.assertEqual(initial["abilities"], [])
            saved = run(project, "save", "month-end", str(draft))
            self.assertEqual(saved.returncode, 0, saved.stderr)
            entry = json.loads(saved.stdout)
            destination = Path(entry["path"])
            self.assertEqual(destination.parent.parent, mode / "references/abilities/custom")
            self.assertEqual(json.loads(run(project, "list").stdout)["abilities"], [entry])
            unrelated = json.loads(run(other, "list").stdout)
            self.assertNotEqual(unrelated["directory"], str(destination.parent))
            self.assertEqual(unrelated["abilities"], [])

            for invalid_id in ("feature", "levelup", "../outside", "month-end"):
                with self.subTest(identifier=invalid_id):
                    self.assertEqual(run(project, "save", invalid_id, str(draft)).returncode, 2)
            draft.write_text(content.replace("| verify | Verifier | read |", "| verify | Verifier | future |"),
                             encoding="utf-8")
            self.assertEqual(run(project, "save", "broken", str(draft)).returncode, 2)
            self.assertFalse(destination.with_name("broken.md").exists())
            self.assertEqual(destination.read_text(encoding="utf-8"), content)


if __name__ == "__main__":
    unittest.main()
