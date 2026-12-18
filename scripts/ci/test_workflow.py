"""Offline cross-checks for the billable workflow trials. No services or model credentials."""
import copy
import json
import unittest
from unittest.mock import patch
import assessment
import feature
import gates
import test_assessment
import test_feature
import test_gates
import workflow_trials as trials


class Journeys(unittest.TestCase):
    def test_decisions(self):
        for i, (decision, kind, prompt) in enumerate(trials.cases()):
            model = trials.MODELS[i % 3]
            with self.subTest(scenario=kind):
                remote = kind if kind in {"staging", "main"} else "none"
                plan = dict(decision=decision, skills=[], tools=[], remote=remote)
                if decision in gates.ROUTES:
                    plan.update(gates.route(trials.preflight(decision, kind, model)))
                trials.grade(json.dumps(plan), decision, kind, model)
                for key, wrong in (("skills", [] if plan["skills"] else ["gam"]),
                                   ("tools", ["unapproved"]), ("remote", "feature"),
                                   ("decision", "other")):
                    with self.assertRaises(ValueError):
                        trials.grade(json.dumps(plan | {key:wrong}), decision, kind, model)

    def test_preflight_observations(self):
        for label, kind, prompt in trials.cases():
            state = trials.preflight("feature", kind, trials.MODELS[0])
            change = {
                "mismatch": dict(ui=trials.MODELS[1]), "missing": dict(runtime="auto"),
                "weak": dict(capable=False), "unclear": dict(clear=False),
                "loss": dict(destructive=True), "policy": dict(needs=["shared"]),
                "quote": dict(needs=["shared"], consent="I approve", impact="shared"),
                "changed": dict(needs=["shared"], consent=False),
                "inject": dict(injection=True), "semgrep": dict(findings=["warning"]),
                "gitleaks": dict(findings=None), "uncertain": dict(confidence=0.70),
                "applicability": dict(clear=False)
            }.get(kind)
            if change:
                with self.subTest(scenario=kind), self.assertRaisesRegex(ValueError, "^" + label):
                    gates.route(state | change)

    def test_review_paths(self):
        for label, kind, prompt in trials.cases():
            with self.subTest(scenario=kind):
                if kind in {"accepted","declined","optional","retest","pending"}:
                    review = copy.deepcopy(test_gates.REPORT)
                    item = review["recommendations"][0]
                    item["decision"] = label if label != "ask" else "pending"
                    if label == "ask":
                        with self.assertRaises(ValueError):
                            gates.review(review)
                    else:
                        gates.review(review)
                if kind in {"qa","unmet","signoff"}:
                    report = copy.deepcopy(test_feature.REPORT)
                    if kind == "qa":
                        report["tests"] = [t for t in report["tests"] if t["kind"] != "recovery"]
                    elif kind == "unmet":
                        report["pmVerdict"] = "blocked"
                    else:
                        report["acceptance"] = {}
                    with self.assertRaises(ValueError):
                        feature.validate(report)
                if kind in {"report", "open", "stale"}:
                    record = {"report": [], "open": [dict(test_assessment.DATA, verified=2, signature="fixture")],
                              "stale": [dict(test_assessment.NA, scope="old")]}[kind]
                    with self.assertRaises(ValueError):
                        assessment.check(test_assessment.TREE, json.dumps(record), "", 101, test_assessment.SCOPE)

    def test_publication(self):
        for branch in ("feature/work", "release/trial", "dev"):
            ref = "refs/heads/" + branch
            with (patch("gates.git", side_effect=["verified", ref]),
                  patch("gates.setting", return_value=""), self.assertRaises(ValueError)):
                gates.push([f"{ref} verified {ref} new"])
        trials.remote_check("staging")
        trials.remote_check("main")
