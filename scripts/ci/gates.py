"""Policy decisions use structured observations, never prompt keyword matching."""

import feature
import os
import hashlib
import json
import re
import subprocess
import sys

ROUTES = {
    "copy": ["orwell-writing"],
    "setup": ["project-stack"],
    "data": ["data-systems"],
    "growth": ["growth"],
    "grill": ["grilling"],
    "plan": ["plan-a-change"],
    "bug": ["diagnosing-bugs", "tdd"],
    "architecture": ["project-architecture", "codebase-design"],
    "product": ["discovery", "product-definition"],
    "feature": ["engineering", "tdd", "karpathy-guidelines", "pm-review"],
    "pm": ["product-management","pm-review"],
    "design": [
        "project-design",
        "visual-design",
        "design-system",
        "accessibility",
        "project-personas",
        "anton",
        "matej",
    ],
    "media": ["media", "project-personas", "anton", "matej"],
    "security": ["assurance", "security-review", "independent-review"],
    "project": ["skill-creator"],
    "shared": ["skill-creator", "security-review"],
    "updates": ["skill-creator", "security-review"],
    "delivery": ["delivery", "security-review"],
    "analytics": ["analytics-tracking", "assurance"],
    "platform": ["platforms", "project-stack"],
    "research": ["knowledge"],
    "review": ["independent-review"],
    "question": [],
}
ROUTES["frontend"] = ["frontend-design", *ROUTES["design"]]
TOOLS = {
    "question": "read approved inputs",
    "architecture": "boundary review",
    "product": "product discovery",
    "review": "independent patch review",
    "copy": "editorial review",
    "analytics": "event and consent checks",
    "platform": "platform and token checks",
    "setup": "python3 -I -B scripts/ci/setup_check.py",
    "data": "data integrity and recovery checks",
    "growth": "experiment and consent review",
    "plan": "change plan and acceptance criteria",
    "grill": "decision interview",
    "frontend": "isolated reviews",
    "feature":"GAM test matrix and PM review",
    "pm":"story acceptance walkthrough",
    "research": "primary sources then Firecrawl",
    "updates": "quarantine",
    "security": "npm run security",
    "delivery": "npm run verify:full",
    "design": "isolated reviews",
    "media": "isolated reviews",
    "project": "project discovery",
    "shared": "diff review",
    "bug": "regression test",
}


if os.path.isfile("VERSION") and not os.path.isfile("package.json"):
    TOOLS["security"] = "python3 -B scripts/ci/security.py and gitleaks history and directory checks"
    TOOLS["delivery"] = "python3 -B scripts/platforms/apple.py verify"


def require(condition, message):
    if not condition:
        raise ValueError(message)


def route(data):
    require(isinstance(data, dict), "supply preflight JSON object")
    runtime = data.get("runtime")
    require(
        isinstance(runtime, str)
        and len(runtime.split("/")) == 3
        and all(re.fullmatch(r"[a-zA-Z0-9._:+-]+", part)
                and part.casefold() not in {"unknown", "auto", "unavailable", "provider", "model",
                                            "setting", "default", "unspecified", "null", "none"}
                for part in runtime.split("/"))
        and runtime == data.get("ui"),
        "stop: verify UI and runtime model",
    )
    require(
        data.get("capable") is True,
        "stop: recommend a stronger model and confirm a switch",
    )
    require(data.get("clear") is True, "ask: clarify scope")
    needs = data["needs"]
    require(
        isinstance(needs, list) and needs and all(isinstance(n,str) and n in ROUTES for n in needs),
        "ask: unknown task",
    )
    require(data.get("injection") is False, "stop: quarantine and escalate")
    require(data.get("findings") == [], "stop: fix security findings and retest")
    score = data.get("confidence")
    require(
        (type(score) in (float, int) and 0.98 <= score <= 1 and isinstance(data.get("evidence"),list)
         and data["evidence"] and all(isinstance(item,str) and item.strip() for item in data["evidence"]))
        or (
            data.get("researchComplete") is True
            and data.get("uncertaintyAccepted") is True
        ),
        "research: official sources, then Firecrawl; ask for explicit exception",
    )
    if "shared" in needs or data.get("destructive"):
        require(
            isinstance(data.get("impact"), str) and data["impact"].strip() and data.get("consent") is True,
            "ask: explain scope, loss and rollback",
        )
    needs = list(needs)
    for flag in ("userFacing", "destructive", "write"):
        require(type(data.get(flag, False)) is bool, "invalid " + flag)
    if (data.get("write", True) or data.get("userFacing") or data.get("destructive")
            or set(needs) & {"bug","feature","delivery","design","frontend","media","shared","updates"}):
        needs.append("security")
    if data.get("userFacing") is True and not {"design", "frontend"} & set(needs):
        needs.append("design")
    return dict(
        skills=list(dict.fromkeys(s for n in needs for s in ROUTES[n])),
        tools=list(dict.fromkeys(TOOLS[n] for n in needs)),
        review=bool({"media", "design", "frontend"} & set(needs)),
    )


def review(data):
    require(data.get("security") == [], "fix all security findings")

    def fields(item, keys):
        for key in keys.split():
            require(
                isinstance(item.get(key), str) and item[key].strip(), "missing " + key
            )

    require(data.get("blockers") == [], "resolve all mandatory review blockers")
    require(isinstance(data["sessions"], list) and len(data["sessions"]) >= 2, "need contrasting participants")
    ids = set()
    for session in data["sessions"]:
        fields(
            session,
            "id circumstances personality budget device observation outcome evidence",
        )
        require(
            session["id"] not in ids
            and session["isolated"] is True
            and session["mode"] in ("blind", "goal"),
            "invalid participant",
        )
        ids.add(session["id"])
    fields(data, "surface anton matej antonReply matejReply disagreement mediaDecision")
    require(
        data["mediaOwner"] == "matej" and data["synthetic"] is True,
        "invalid attribution",
    )
    require(isinstance(data["recommendations"], list), "missing recommendations")
    if not data["recommendations"]:
        fields(data, "noChangeReason")
    for item in data["recommendations"]:
        fields(item, "finding impact evidence cost")
        require(item.get("optional") is True and item.get("session") in ids,
                "only optional recommendations with participant evidence")
        require(
            item["actor"] == "user" and item["decision"] in ("accept", "decline"),
            "ask user",
        )
        if item["decision"] == "accept":
            fields(item, "implemented retest")
            require(item.get("retestResult") == "pass", "accepted change must pass retest")
    return "review complete"


def git(*args):
    return subprocess.check_output(["git", *args], text=True).strip()


def setting(name):
    return subprocess.run(
        ["git", "config", "--local", "--get", "agent." + name],
        capture_output=True,
        text=True,
    ).stdout.strip()


def push(lines):
    extra = setting("integration")
    for line in lines:
        local, sha, remote, old = line.split()
        if remote.startswith("refs/tags/"):
            require(
                local == remote
                and set(old) == {"0"}
                and git("rev-parse", local + "^{commit}") == git("rev-parse", "HEAD")
                and setting("releaseApproval") == remote + "@" + sha,
                "explicit release approval required",
            )
            subprocess.run(
                ["python3", "-B", "scripts/ci/version.py", "release"],
                env=dict(os.environ, TAG=remote[10:]),
                check=True,
            )
            continue
        require(
            sha == git("rev-parse", "HEAD"), "push the verified current revision only"
        )
        if remote == "refs/heads/main":
            require(
                sha == git("rev-parse", "origin/staging")
                and local in {sha, "refs/heads/staging", "refs/heads/main"},
                "main requires the tested staging SHA",
            )
            subprocess.run(["python3", "-B", "scripts/ci/policy.py", sha], check=True)
            continue
        require(
            local == remote
            and remote.startswith("refs/heads/")
            and local == git("symbolic-ref", "HEAD"),
            "push the verified current branch only",
        )
        if remote[11:] not in {"staging", extra}:
            require(
                setting("pushApproval") == remote + "@" + sha,
                "feature publication needs explicit user approval",
            )


def staged(base="HEAD", head=""):
    if not head and not git("rev-parse", "--revs-only", "HEAD"):
        require(setting("exportTree") == git("write-tree"),
                "first commit must match the reviewed export exactly")
        return
    base = git("rev-parse", base)
    refs = [base, head] if head else ["--cached", base]
    paths = git("diff", "--name-only", "--no-renames", "-z", *refs).split("\0")
    if feature.REPORT in paths:
        feature.verify(base,head)
    selected = [
        p
        for p in paths
        if re.match(
            r"^(src/(app|components|styles|content)/|public/|design/|platforms/.+\.(swift|kt)$)|.*\.(tsx|css|mp4|webm|png|jpg|webp|svg)$",
            p,
        )
    ]
    if not selected:
        return
    report = ".github/review.json"
    raw = subprocess.check_output(
        [
            "git",
            "diff",
            "--raw",
            "--no-abbrev",
            "--no-renames",
            "-z",
            *refs,
            "--",
            *selected,
        ]
    )
    digest = hashlib.sha256(raw).hexdigest()
    require(
        report in paths,
        "fresh joint review required for " + base + " surfaceSha256 " + digest,
    )
    data = json.loads(git("show", head + ":" + report))
    require(
        data["base"] == base and data["surfaceSha256"] == digest,
        "stale review, expected " + digest,
    )
    review(data)


def is_feature(lines):
    subject = next((line for line in lines if line.strip() and not line.startswith("#")), "")
    return bool(re.match(r"^feat(?:\([^)]*\))?!?:", subject))


def incoming(base, tip, squash):
    feature_in_range = False
    for line in git("rev-list", "--reverse", "--parents", base + ".." + tip).splitlines():
        commit, parent, *_ = line.split()
        staged(parent, commit)
        if is_feature(git("show", "-s", "--format=%B", commit).splitlines()):
            feature.verify(parent, commit)
            feature_in_range = True
    if squash:
        staged(base, tip)
        if feature_in_range:
            feature.verify(base, tip)


if __name__ == "__main__":
    try:
        mode = sys.argv[1]
        if mode == "feature":
            feature.verify(git("rev-parse","HEAD"))
        elif mode == "message":
            with open(sys.argv[2]) as message:
                if is_feature(message):
                    feature.verify(git("rev-parse","HEAD"))
        elif mode == "push":
            push(sys.stdin)
        elif mode in ("range", "squash"):
            incoming(sys.argv[2], sys.argv[3], mode == "squash")
        elif mode == "staged":
            staged()
        elif mode in ("route", "review"):
            print(
                json.dumps((route if mode == "route" else review)(json.load(sys.stdin)))
            )
        else:
            raise ValueError("use route, review, feature, staged, message or push")
    except (ValueError, TypeError, KeyError, IndexError) as error:
        sys.exit("Gate blocked: " + str(error))
