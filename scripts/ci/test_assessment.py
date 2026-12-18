"""No assessment service, raw report or production key is used here."""
import json
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch
import assessment

TREE = "a"*64
SCOPE = "c"*64
BASE = dict(scope=SCOPE, issued=100, decision="user-approved-not-applicable")
NA = dict(BASE, actor="prompt-initiator", approvalRef="test-only",
          reviewed=["exposure","architecture","authentication","apis","data"])
DATA = dict(BASE, tree=TREE, decision="applicable", reportSha256="b"*64, complete=True, independent=True,
            allSeverities=True, total=3, fixed=3, verified=3)


class Evidence(unittest.TestCase):
    def test_decision(self):
        assessment.check(TREE, json.dumps([NA]), "", 101, SCOPE)
        assessment.check("f"*64, json.dumps([NA]), "", 100 + 365 * 86400, SCOPE)
        for raw in ("", "{}", "[]", '[{"tree":"a","tree":"b"}]', json.dumps([NA, NA]), json.dumps([BASE]),
                    json.dumps([dict(NA, tree="old")]), json.dumps([dict(NA, decision="unknown")])):
            with self.assertRaises(ValueError):
                assessment.check(TREE, raw, "", 101, SCOPE)
        with self.assertRaises(ValueError):
            assessment.validate(NA, TREE, 99, "", SCOPE)
        legacy = dict(NA, tree=TREE)
        del legacy["scope"]
        for records in ([legacy], [dict(NA, scope="d"*64)], [NA,DATA], [dict(NA,issued=True)],
                        [dict(NA, actor="agent")], [dict(NA,reviewed=[])], [dict(NA,approvalRef="")]):
            with self.assertRaises(ValueError):
                assessment.check(TREE, json.dumps(records), "", 101, SCOPE)

    def test_every_finding(self):
        for k, v in dict(total=4, fixed=2, verified=2, totalFake=0, issued=True, complete=False,
                         independent=False, allSeverities=False, reportSha256="").items():
            with self.subTest(field=k), patch("assessment.verify_signature") as verify:
                with self.assertRaises(ValueError):
                    assessment.validate(dict(DATA, signature="fixture") | {k:v}, TREE, 101, "", SCOPE)
                verify.assert_not_called()

    def test_signature(self):
        with tempfile.TemporaryDirectory() as tmp:
            key = Path(tmp)/"test"
            subprocess.run(["ssh-keygen","-q","-t","ed25519","-N","","-f",str(key)], check=True)
            public = " ".join(key.with_suffix(".pub").read_text().split()[:2])
            for n in (0, 3):
                data = dict(DATA, total=n, fixed=n, verified=n)
                signature = subprocess.check_output(
                    ["ssh-keygen","-Y","sign","-q","-f",str(key),"-n","artex-closure-v1"],
                    input=json.dumps(data, sort_keys=True, separators=(",",":")).encode()).decode()
                record = dict(data, signature=signature)
                assessment.validate(record, TREE, 101, public, SCOPE)
                assessment.check(TREE, json.dumps([record]), public, 100 + 7*86400, SCOPE)
                for tree, now, scope in [(TREE,100+7*86400+1,SCOPE), ("d"*64,101,SCOPE),
                                         (TREE,101,"d"*64)]:
                    with self.assertRaises(ValueError):
                        assessment.check(tree, json.dumps([record]), public, now, scope)
                for bad, authority in [(dict(record,issued=101), public), (record, ""),
                                       (dict(record,signature="invalid"), public)]:
                    with self.assertRaises(ValueError):
                        assessment.validate(bad, TREE, 101, authority, SCOPE)
