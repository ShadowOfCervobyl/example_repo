"""Install missing GitHub rules during project creation. CI only reads effective rules."""
import argparse
import json
from pathlib import Path
import re
import subprocess

ROOT = Path(__file__).resolve().parents[2]
POLICIES = {
    branch: dict(json.loads((ROOT / ".github" / f"{branch}-rules.json").read_text()), bypass_actors=[])
    for branch in ("main", "staging")
}


def api(repo, path="", method="GET", data=None):
    cmd = ["gh", "api", "--hostname", "github.com", "--method", method, f"repos/{repo}{path}"]
    pages = method == "GET" and "?" in path
    if pages:
        cmd.extend(["--paginate", "--slurp"])
    if data is not None:
        cmd.extend(["--input", "-"])
    result = json.loads(subprocess.check_output(
        cmd, text=True, input=json.dumps(data) if data is not None else None, timeout=60))
    return [item for page in result for item in page] if pages else result


def require_rules(branch, rules):
    for expected in POLICIES[branch]["rules"]:
        kind = expected["type"]
        matches = [r.get("parameters", {}) for r in rules if r["type"] == kind]
        if not matches:
            raise ValueError(f"{branch} requires {kind}")
        if kind == "pull_request":
            if not any(p.get("allowed_merge_methods") == ["squash"] and
                       p.get("required_review_thread_resolution") for p in matches):
                raise ValueError("Staging requires squash PRs and resolved discussions")
        if kind == "required_status_checks":
            params = expected["parameters"]
            check = params["required_status_checks"][0]
            if not any(check in p.get("required_status_checks", []) and
                       p.get("strict_required_status_checks_policy") == params["strict_required_status_checks_policy"]
                       for p in matches):
                raise ValueError(f"{branch} requires GitHub Actions check {check['context']}")


def heads(repo):
    return {b["name"]: b["commit"]["sha"] for b in api(repo, "/branches?per_page=100")}


def settings(repo):
    info = api(repo)
    if info.get("allow_squash_merge") is False:
        raise ValueError("Enable squash merging before setting up staging")
    return info


def verify(repo):
    info = settings(repo)
    if info["default_branch"] != "staging":
        raise ValueError("Default branch must be staging")
    if not POLICIES.keys() <= heads(repo).keys():
        raise ValueError("Both main and staging must exist")
    if info.get("permissions", {}).get("admin") and missing_policies(repo):
        raise ValueError("Could not confirm both managed rulesets")
    for branch in POLICIES:
        rules = api(repo, f"/rules/branches/{branch}?per_page=100")
        require_rules(branch, rules)
        if branch == "main" and any(r["type"] == "pull_request" for r in rules):
            raise ValueError("Main must allow verified fast-forward promotion")


def missing_policies(repo):
    existing = api(repo, "/rulesets?includes_parents=false&per_page=100")
    missing = []
    for branch, spec in POLICIES.items():
        matches = [r for r in existing if r["name"] == spec["name"]]
        if not matches:
            missing.append(spec)
            continue
        if len(matches) != 1:
            raise ValueError(f"Ambiguous rulesets for {branch}")
        current = api(repo, "/rulesets/" + str(matches[0]["id"]))
        for key in ("target", "enforcement", "bypass_actors", "conditions"):
            if current.get(key) != spec[key]:
                raise ValueError(f"Review {branch} ruleset {key} before proceeding")
        require_rules(branch, current["rules"])
    return missing


def apply(repo):
    info = settings(repo)
    if not info.get("permissions", {}).get("admin"):
        raise ValueError("Repository admin access required for setup")
    branches = heads(repo)
    if info["default_branch"] not in POLICIES or info["default_branch"] not in branches:
        raise ValueError("Initialize the project on main or staging before setup")
    missing = missing_policies(repo)
    for branch in POLICIES.keys() - branches.keys():
        api(repo, "/git/refs", "POST", {"ref": "refs/heads/" + branch,
                                       "sha": branches[info["default_branch"]]})
    for spec in missing:
        api(repo, "/rulesets", "POST", spec)
    if info["default_branch"] != "staging":
        api(repo, method="PATCH", data={"default_branch": "staging"})
    verify(repo)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("repository", help="GitHub owner/name")
    parser.add_argument("--apply", action="store_true", help="Install missing protections on origin")
    args = parser.parse_args()
    repo = args.repository
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", repo) or any(x in (".", "..") for x in repo.split("/")):
        parser.error("Expected owner/name")
    if args.apply:
        origin = subprocess.check_output(["git", "remote", "get-url", "origin"], cwd=ROOT, text=True).strip()
        if origin.removesuffix(".git").lower() not in {
            prefix + repo.lower() for prefix in ("https://github.com/", "git@github.com:", "ssh://git@github.com/")
        }:
            parser.error("Target must match this checkout's GitHub origin")
        apply(repo)
    else:
        verify(repo)
    print(f"Verified GitHub branch protections for {repo}")


if __name__ == "__main__":
    main()
