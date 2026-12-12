import unittest
from unittest.mock import patch
from datetime import datetime, timezone
import policy


class PolicyTests(unittest.TestCase):
    def setUp(self):
        self.jobs = [dict(name=name, conclusion="success", steps=[dict(name="check", conclusion="success")]) for name in policy.REQUIRED]

    def test_real_step(self):
        from tempfile import TemporaryDirectory
        from pathlib import Path
        from contextlib import redirect_stdout
        from io import StringIO
        with TemporaryDirectory() as work, redirect_stdout(StringIO()):
            path = Path(work) / "step.sh"
            path.write_text("echo clean")
            policy.run_step(str(path))
            path.write_text("echo 'npm warn dependency' >&2")
            with self.assertRaises(ValueError):
                policy.run_step(str(path))
            path.write_text("false | true")
            with self.assertRaises(SystemExit):
                policy.run_step(str(path))

    def test_strict_results(self):
        policy.validate(self.jobs)
        for conclusion in ("skipped", "cancelled", "failure", None):
            with self.assertRaises(ValueError):
                policy.validate([*self.jobs[1:], dict(self.jobs[0], conclusion=conclusion)])
        with self.assertRaises(ValueError):
            policy.validate(self.jobs[1:])

    def test_warnings(self):
        self.assertEqual(policy.issues("eslint --max-warnings 0\n0 errors\n0 warnings"), [])
        for bad in ["npm warn deprecated example", "##[warning]annotation", "⚠ cold",
                    "DeprecationWarning", "1 skipped", "2 flaky", "error: build"]:
            self.assertEqual(policy.issues(bad), [1])

    @patch("policy.request")
    def test_promotion(self, read):
        tip = {"object": {"sha": "abc"}}
        run = dict(created_at=datetime.now(timezone.utc).isoformat(), conclusion="success", id=1)
        jobs = {"jobs": self.jobs + [dict(name="staging verified", conclusion="success")]}
        read.side_effect = [tip, {"workflow_runs":[run]}, jobs]
        policy.promotion("abc")
        read.side_effect = [tip]
        with self.assertRaises(ValueError):
            policy.promotion("wrong")
        read.side_effect = [tip, {"workflow_runs":[dict(run, conclusion="failure")]}]
        with self.assertRaises(ValueError):
            policy.promotion("abc")

    def test_incomplete_steps(self):
        for result in ("skipped", "cancelled", "failure", None):
            with self.assertRaises(ValueError):
                policy.validate([dict(job, steps=[dict(name="audit", conclusion=result)])
                                 for job in self.jobs])
        with self.assertRaises(ValueError):
            policy.validate([dict(job, steps=[]) for job in self.jobs])
        for job in self.jobs:
            if job["name"] == "smoke e2e with axe":
                job["steps"].append(dict(name="Keep the traces of failed tests", conclusion="skipped"))
        policy.validate(self.jobs)
