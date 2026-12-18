"""Contract tests for story traceability and independent QA."""
import copy
import unittest
from feature import validate

REPORT = {
    "story": "As a reader I can bookmark a page so I can resume later.",
    "implementer": "builder-1",
    "pm": "product-3",
    "security": [],
    "uncovered": [],
    "pmVerdict": "pass",
    "acceptance": {"actor": "user", "decision": "accept"},
    "criteria": [
        {
            "id": "save",
            "expected": "One bookmark persists after reopening.",
            "observed": "Reopened and found the original bookmark exactly once.",
            "pmEvidence": "session-3 step 5",
            "paths": ["first save", "retry", "denied"],
        }
    ],
    "tests": [
        {
            "criterion": "save",
            "path": path,
            "kind": kind,
            "id": "bookmark." + kind,
            "expected": outcome,
            "observed": outcome,
            "proof": "test report / " + kind,
            "result": "pass",
        }
        for kind, path, outcome in [
            ("happy", "first save", "Visible after reopen"),
            ("unit", "first save", "Normalized key"),
            ("integration", "first save", "Write and fetch agree"),
            ("journey", "first save", "Saved item opens the page"),
            ("boundary", "first save", "Maximum title length retained"),
            ("failure", "denied", "No write and clear feedback"),
            ("recovery", "retry", "Exactly one bookmark"),
            ("regression", "retry", "Duplicate click still stores once"),
            ("security", "denied", "Denied caller cannot save"),
        ]
    ],
}


class FeatureTests(unittest.TestCase):
    def test_complete(self):
        validate(REPORT)

    def test_no_missing_or_duplicate_evidence(self):
        for index in range(len(REPORT["tests"])):
            case = copy.deepcopy(REPORT)
            case["tests"].pop(index)
            with self.assertRaises(ValueError):
                validate(case)
        for key, value in [("result","skip"), ("result","fail"), ("proof"," "),
                           ("id","bookmark.unit"), ("criterion","unknown")]:
            case=copy.deepcopy(REPORT)
            case["tests"][0][key]=value
            with self.assertRaises(ValueError):
                validate(case)

    def test_missing_transition(self):
        case=copy.deepcopy(REPORT)
        case["criteria"][0]["paths"].append("cancel")
        with self.assertRaises(ValueError):
            validate(case)

    def test_no_self_approval_or_waiver(self):
        for key,value in [
            ("pm","builder-1"), ("security",["open"]),
            ("uncovered",["missing keyboard test"]), ("pmVerdict","blocked"),
            ("acceptance",{"actor":"pm","decision":"accept"}),
            ("acceptance",{"actor":"user","decision":"decline"}),
        ]:
            with self.assertRaises(ValueError):
                validate(dict(REPORT,**{key:value}))
