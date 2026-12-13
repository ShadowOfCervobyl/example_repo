import copy
import unittest
from unittest.mock import patch

import protections
from protections import api as original_api


class ProtectionTests(unittest.TestCase):
    def setUp(self):
        self.repo = {"default_branch": "main", "permissions": {"admin": True}}
        self.branches = {"main": "abc"}
        self.rules = []
        self.writes = []
        mock = patch.object(protections, "api", side_effect=self.api)
        mock.start()
        self.addCleanup(mock.stop)

    def api(self, repo, path="", method="GET", data=None):
        self.assertEqual(repo, "owner/project")
        if method != "GET":
            self.writes.append((method, path))
            if path == "/git/refs":
                self.branches[data["ref"].split("/")[-1]] = data["sha"]
            elif path == "/rulesets":
                self.rules.append(dict(copy.deepcopy(data), id=len(self.rules)+1))
            elif path == "":
                self.repo.update(data)
            else:
                self.fail(path)
            return {}
        if path == "":
            return self.repo
        if path.startswith("/branches?"):
            return [dict(name=k, commit={"sha":v}) for k,v in self.branches.items()]
        if path.startswith("/rulesets?"):
            return self.rules
        if path.startswith("/rulesets/"):
            return self.rules[int(path.split("/")[-1])-1]
        if path.startswith("/rules/branches/"):
            return [dict(rule, ruleset_id=r["id"]) for r in self.rules if r["enforcement"]=="active"
                    and "refs/heads/"+path.partition("?")[0].split("/")[-1] in r["conditions"]["ref_name"]["include"]
                    for rule in r["rules"]]
        self.fail(path)

    def test_unprotected_repo_fails_read_only(self):
        with self.assertRaises(ValueError):
            protections.verify("owner/project")
        self.assertFalse(self.writes)

    def test_bootstrap_from_either_branch_and_repeat(self):
        for initial in ("main","staging"):
            self.repo["default_branch"] = initial
            self.branches = {initial:"abc"}
            self.rules.clear()
            protections.apply("owner/project")
            self.assertEqual(self.branches,{"main":"abc","staging":"abc"})
            self.assertEqual(self.repo["default_branch"],"staging")
            self.assertEqual(len(self.rules),2)
            self.writes.clear()
            protections.apply("owner/project")
            protections.verify("owner/project")
            self.assertFalse(self.writes)

    def test_no_admin_no_writes(self):
        self.repo["permissions"]["admin"] = False
        with self.assertRaises(ValueError):
            protections.apply("owner/project")
        self.assertFalse(self.writes)

    def test_drift_blocks_instead_of_replacing_rules(self):
        protections.apply("owner/project")
        self.writes.clear()
        for rule in self.rules:
            for field,value in (("enforcement","disabled"),("rules",[]),("bypass_actors",[{"actor_id":1}])):
                with patch.dict(rule,{field:value}), self.assertRaises(ValueError):
                    protections.apply("owner/project")
        self.assertFalse(self.writes)

    def test_wrong_check_source_or_missing_pr_is_not_protected(self):
        protections.apply("owner/project")
        for group in self.rules:
            for rule in group["rules"]:
                if rule["type"]=="required_status_checks":
                    check = rule["parameters"]["required_status_checks"][0]
                    with patch.dict(check, integration_id=42), self.assertRaises(ValueError):
                        protections.verify("owner/project")
                if rule["type"]=="pull_request":
                    with patch.dict(rule["parameters"],allowed_merge_methods=["merge"]), self.assertRaises(ValueError):
                        protections.verify("owner/project")

    def test_check_detects_deleted_branch_and_administrator_bypass(self):
        protections.apply("owner/project")
        self.writes.clear()
        with patch.dict(self.rules[0], bypass_actors=[{"actor_id":1}]), self.assertRaises(ValueError):
            protections.verify("owner/project")
        del self.branches["main"]
        with self.assertRaises(ValueError):
            protections.verify("owner/project")
        self.assertFalse(self.writes)

    def test_ci_checks_effective_rules_without_admin_permissions(self):
        protections.apply("owner/project")
        self.repo.pop("permissions")
        self.writes.clear()
        protections.verify("owner/project")
        for group in self.rules:
            for rule in group["rules"]:
                remaining = [other for other in group["rules"] if other is not rule]
                with patch.dict(group, rules=remaining), self.assertRaises(ValueError):
                    protections.verify("owner/project")
        self.assertFalse(self.writes)

    def test_squash_disabled_blocks_setup_and_verification(self):
        self.repo["allow_squash_merge"] = False
        with self.assertRaises(ValueError):
            protections.apply("owner/project")
        self.assertFalse(self.writes)
        self.repo["allow_squash_merge"] = True
        protections.apply("owner/project")
        self.repo["allow_squash_merge"] = False
        with self.assertRaises(ValueError):
            protections.verify("owner/project")

    def test_branch_rules_include_later_pages(self):
        with patch.object(protections.subprocess, "check_output", return_value='[[],[{"type":"pull_request"}]]') as call:
            rules = original_api("owner/project", "/rules/branches/main?per_page=100")
            self.assertIn("--paginate", call.call_args.args[0])
            self.assertEqual(rules, [{"type":"pull_request"}])
