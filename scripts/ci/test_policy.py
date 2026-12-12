import unittest
from unittest.mock import patch
from datetime import datetime, timezone
import policy


class PolicyTests(unittest.TestCase):
    def setUp(self):
        self.jobs = [dict(name=name, conclusion="success") for name in policy.REQUIRED]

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
