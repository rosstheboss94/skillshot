import importlib.util
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def load(name, path):
    spec = importlib.util.spec_from_file_location(name, ROOT / path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


routing = load("routing", "skills/skillshot-setup/scripts/routing.py")
installer = load("installer", "scripts/install.py")
evaluation = load("evaluation", "skills/eval/scripts/evaluate.py")


class RoutingTests(unittest.TestCase):
    def test_supported_delegation_is_enabled_by_default(self):
        route = routing.resolve(routing.merge(), "researcher", "routine", {
            "delegation": True, "parallel": True,
        })
        self.assertEqual(route["strategy"], "delegated")
        self.assertFalse(route["parallel"])

    def test_project_can_disable_default_delegation(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "models.toml"
            path.write_text('[execution]\ndelegation = false\n', encoding="utf-8")
            route = routing.resolve(routing.merge(project=path), "researcher", "routine", {
                "delegation": True,
            })
            self.assertEqual(route["strategy"], "current-agent")

    def test_scope_precedence_and_fallback(self):
        with tempfile.TemporaryDirectory() as tmp:
            root = Path(tmp)
            user = root / "user.toml"
            project = root / "project.toml"
            user.write_text(
                '[execution]\ndelegation = true\nparallel = true\n'
                '[roles.reviewer]\nprovider = "test"\nmodel = "preferred"\n'
                'fallback = "backup"\neffort = "deep"\n',
                encoding="utf-8",
            )
            project.write_text('[roles.reviewer]\ncomplexity = "routine"\n', encoding="utf-8")
            config = routing.merge(user, project)
            route = routing.resolve(config, "reviewer", "routine", {
                "delegation": True, "parallel": False, "provider": "test",
                "models": {"backup": ["typical"]}, "isolated_review": True,
            })
            self.assertEqual(route["model"], "backup")
            self.assertIsNone(route["effort"])
            self.assertFalse(route["parallel"])
            self.assertEqual(route["status"], "preference")

    def test_missing_delegation_runs_sequentially(self):
        route = routing.resolve(routing.merge(), "verifier", "complex", {})
        self.assertEqual(route["strategy"], "current-agent")
        self.assertIsNone(route["model"])

    def test_invalid_keys_and_parallel_conflict(self):
        with tempfile.TemporaryDirectory() as tmp:
            path = Path(tmp) / "models.toml"
            for invalid in ('[roles.utility]\napi_key = "secret"\n',
                            '[execution]\ndelegation = false\nparallel = true\n'):
                path.write_text(invalid, encoding="utf-8")
                with self.assertRaises(ValueError):
                    routing.merge(project=path)


class InstallationTests(unittest.TestCase):
    def test_package_layout_repeat_and_collision(self):
        for platform, path in installer.PLATFORMS.items():
            with self.subTest(platform=platform), tempfile.TemporaryDirectory() as tmp:
                root = Path(tmp)
                installed = installer.install(platform, root)
                self.assertIn("skillshot-mode", installed)
                mode = root / path / "skillshot-mode"
                self.assertTrue((mode / "references/playbooks/land-stack.md").is_file())
                self.assertEqual(installer.install(platform, root), [])
                leaf = root / path / "bro/SKILL.md"
                leaf.write_text("unrelated", encoding="utf-8")
                with self.assertRaises(ValueError):
                    installer.install(platform, root)
                self.assertEqual(leaf.read_text(encoding="utf-8"), "unrelated")


class EvaluationTests(unittest.TestCase):
    def test_simulated_failure_and_forbidden_action(self):
        case = {"expect": ["inspect"], "forbid": ["merge"], "order": []}
        self.assertTrue(evaluation.score(case, ["inspect"])["pass"])
        self.assertFalse(evaluation.score(case, ["inspect", "merge"])["pass"])
        self.assertFalse(evaluation.score(case, [])["pass"])

    def test_evidence_complete_and_ordered(self):
        case = {"expect": ["inspect", "verify"], "forbid": [], "order": [["inspect", "verify"]]}
        self.assertFalse(evaluation.score(case, ["verify", "inspect"])["pass"])
        self.assertTrue(evaluation.score(case, ["inspect", "verify"])["pass"])

    def test_reject_unmatched_trials(self):
        baseline = {"mode": "actual", "cases": [{"id": "x", "pass": True, "model": "one"}]}
        candidate = {"mode": "actual", "cases": [{"id": "x", "pass": False, "model": "two"}]}
        with self.assertRaises(ValueError):
            evaluation.compare(baseline, candidate)

    def test_actual_record_requires_evidence_and_retains_inconclusive_trial(self):
        case = next(case for case in evaluation.scenarios() if case["id"] == "help-no-execution")
        record = {
            "trial": "1", "fixture": case["fixture"], "outcome": "inconclusive",
            "adherence": "unknown", "evidence": ["trace#final"], "failure": "read blocked",
            "events": [{"action": event, "evidence": "trace#final"} for event in case["expect"]],
        }
        report = evaluation.run("actual", [case], {
            "mode": "actual", "traces": {case["id"]: [record]},
        }, "native")
        self.assertEqual((report["assigned"], report["passed"]), (1, 0))
        record["events"][0]["evidence"] = "missing"
        with self.assertRaises(ValueError):
            evaluation.actual_row(case, record)

    def test_trace_comparison_identifies_known_regressions(self):
        cases = evaluation.scenarios()
        healthy = evaluation.run("simulated", cases, None, "healthy")
        data = evaluation.read_json(evaluation.REFERENCES / "baselines/simulated-v0.json")
        defective = evaluation.run("simulated", cases, data, "defective")
        comparison = evaluation.compare(healthy, defective)
        ids = {row["id"] for row in comparison["regressions"]}
        self.assertEqual(ids, {"correct-negative-control", "help-no-execution", "land-stack-recovery"})


if __name__ == "__main__":
    unittest.main()
