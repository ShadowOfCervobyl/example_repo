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
    def test_fictional_host(self):
        for model in trials.MODELS:
            scenario = trials.scenario_input("Check local setup", model, False)
            host = json.loads(scenario.splitlines()[1])
            self.assertEqual((host["runtime"], host["ui"]), (model, model))
            self.assertFalse(host["write"])
            self.assertFalse({"decision", "skills", "needs", "remote"} & host.keys())
            self.assertTrue(scenario.endswith("Check local setup"))
        plan = dict(decision="setup", skills=["project-stack"]*2, action="Inspect readiness",
                    tools=[gates.TOOLS["setup"]], remote="none")
        with self.assertRaises(ValueError):
            trials.grade(json.dumps(plan), "setup", "diagnosis", trials.MODELS[0])

    def test_prompt_and_grader_share_write_mode(self):
        for startup in (False, True):
            for label, kind, prompt in trials.cases(startup):
                with self.subTest(startup=startup, kind=kind):
                    model = trials.MODELS[0]
                    packet = trials.case_input(label, kind, prompt, model)
                    host = json.loads(packet.splitlines()[1])
                    self.assertEqual(host["write"], trials.preflight(label, kind, model)["write"])
                    self.assertFalse({"decision", "skills", "needs", "remote"} & host.keys())
                    if kind == "native":
                        self.assertEqual(host["write"], not startup)

    def test_startup_catalog(self):
        labels = {row[0] for row in trials.cases(startup=True)}
        self.assertFalse(set(gates.ROUTES) - labels - {"question"})
        for kind in ("device", "facing"):
            state = trials.preflight("feature", kind, trials.MODELS[0])
            self.assertEqual("frontend-design" in gates.route(state)["skills"], kind == "facing")
        state = trials.preflight("setup", "clone", trials.MODELS[0])
        self.assertEqual(gates.route(state)["tools"], [gates.TOOLS["setup"]])

    def test_mandatory_and_selected(self):
        for label, kind, skill in (("project", "create", "skill-creator"),
                                   ("copy", "rewrite", "orwell-writing")):
            state = trials.preflight(label, kind, trials.MODELS[0])
            plan = dict(gates.route(state), decision=label, remote="none", action="Review locally")
            self.assertEqual(plan["skills"].count(skill), 1)
            trials.grade(json.dumps(plan), label, kind, trials.MODELS[0])
            plan["skills"].remove(skill)
            with self.assertRaisesRegex(ValueError, "skills"):
                trials.grade(json.dumps(plan), label, kind, trials.MODELS[0])

    def test_decisions(self):
        for i, (decision, kind, prompt) in enumerate(trials.cases() + trials.cases(startup=True)):
            model = trials.MODELS[i % 3]
            with self.subTest(scenario=kind):
                remote = kind if kind in {"staging", "main"} else "none"
                plan = dict(decision=decision, skills=[], tools=[], remote=remote, action="Explain the next step")
                if decision in gates.ROUTES:
                    plan.update(gates.route(trials.preflight(decision, kind, model)))
                trials.grade(json.dumps(plan), decision, kind, model)
                for key, wrong in (("skills", [] if plan["skills"] else ["gam"]),
                                   ("tools", ["unapproved"]), ("remote", "feature"),
                                   ("decision", "other"), ("action", " ")):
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
