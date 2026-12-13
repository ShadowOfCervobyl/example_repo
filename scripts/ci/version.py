"""Check the staged tree, every incoming commit, or a proposed release tag."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys


def git(root, *args):
    return subprocess.check_output(["git", *args], cwd=root, text=True).strip()


def parse(value):
    if not re.fullmatch(r"(?:0|[1-9][0-9]*)(?:\.(?:0|[1-9][0-9]*)){2}", value):
        raise ValueError("Expected MAJOR.MINOR.PATCH")
    return tuple(map(int, value.split(".")))


def read(root, ref):
    files = (git(root, "ls-tree", "--name-only", ref) if ref else
             git(root, "ls-files", "--cached")).splitlines()
    if "package.json" not in files:
        if "VERSION" not in files or "package-lock.json" in files:
            raise ValueError("Missing version source")
        return parse(git(root, "show", f"{ref}:VERSION"))
    value = json.loads(git(root, "show", f"{ref}:package.json"))["version"]
    lock = json.loads(git(root, "show", f"{ref}:package-lock.json"))
    if value != lock["version"] or value != lock["packages"][""]["version"]:
        raise ValueError("Synchronize the package and lockfile versions")
    return parse(value)


def check_handoff(root, parent, ref):
    refs = [parent, ref] if ref else ["--cached", parent]
    if not git(root, "diff", "--no-renames", "--name-only", *refs,
               "--", ":(glob).agents/skills/project-*/**"):
        return
    path = "docs/memory/progress.md"

    def entries(revision):
        source = f"{revision}:{path}"
        metadata = (git(root, "ls-tree", revision, "--", path) if revision else
                    git(root, "ls-files", "--stage", "--", path))
        if not metadata.startswith("100"):
            return []
        sections = re.split(r"^## ", git(root, "show", source), flags=re.MULTILINE)
        return [section.strip() for section in sections[1:]]

    def body(entry):
        content = entry.partition("\n")[2]
        return " ".join(re.split(r"^# ", content, maxsplit=1, flags=re.MULTILINE)[0].split())

    current = next(iter(entries(ref)), "")
    statuses = re.findall(r"^- Status:(.*)$", current, re.MULTILINE)
    if (not re.match(r"\d{4}-\d{2}-\d{2}:[ \t]+\S", current)
            or body(current) in {body(entry) for entry in entries(parent)}
            or len(statuses) != 1 or statuses[0].strip() not in {"done", "partial", "blocked"}
            or any(not re.search(rf"^- {field}:[ \t]+\S", current, re.MULTILINE)
                   for field in ("Done", "Evidence", "Next", "Open"))):
        raise ValueError(f"Project skill changed. Stage a fresh entry in {path} per docs/context-and-memory.md")


def check(root, ref, parents):
    new = read(root, ref)
    for parent in parents:
        check_handoff(root, parent, ref)
        old = read(root, parent)
        if new <= old:
            raise ValueError(f"{ref or 'Index'} must bump the version above {parent}")
        if old[0] == 0 and new[0] and new != (1, 0, 0):
            raise ValueError("First public production version must be 1.0.0")


def staged(root):
    parents = git(root, "rev-parse", "--revs-only", "HEAD").splitlines()
    check(root, "", parents)


def history(root, base, head):
    commits = git(root, "rev-list", "--reverse", f"{base}..{head}" if base else head).splitlines()
    if not commits:
        raise ValueError("No new commits")
    for sha in commits:
        check(root, sha, git(root, "show", "-s", "--format=%P", sha).split())
    if base and read(root, head) <= read(root, base):
        raise ValueError("Version must increase relative to the branch base")


def ci(root, event):
    if "pull_request" in event:
        pr = event["pull_request"]
        history(root, pr["base"]["sha"], pr["head"]["sha"])
        # Staging squashes the range into a single transition.
        check(root, pr["head"]["sha"], [pr["base"]["sha"]])
    elif "before" in event:
        base = event["before"]
        history(root, None if base == "0"*40 else base, event["after"])
    else:
        check(root, "HEAD", git(root, "show", "-s", "--format=%P", "HEAD").split())


def release(root, tag, production):
    if not tag.startswith("v"):
        raise ValueError("Version tag required")
    value = parse(tag[1:])
    if value[0] == 0 and (production or os.environ.get("VISIBILITY") != "private"):
        raise ValueError("0.x is private testing only")
    ref = "refs/tags/" + tag
    sha = git(root, "rev-parse", "--verify", ref + "^{commit}")
    if production and os.environ.get("RELEASE_SHA") and os.environ["RELEASE_SHA"] != sha:
        raise ValueError("Tag moved after release")
    if value != read(root, sha):
        raise ValueError("Tag does not match the committed version")
    git(root, "merge-base", "--is-ancestor", sha, "origin/main")
    if value > (1, 0, 0):
        first = git(root, "rev-parse", "--verify", "refs/tags/v1.0.0^{commit}")
        if read(root, first) != (1, 0, 0):
            raise ValueError("Invalid first production tag")
        git(root, "merge-base", "--is-ancestor", first, sha)
    print(sha)


if __name__ == "__main__":
    root = Path.cwd()
    if sys.argv[1:] == ["staged"]:
        staged(root)
    elif sys.argv[1:] == ["ci"]:
        ci(root, json.loads(Path(os.environ["GITHUB_EVENT_PATH"]).read_text()))
    elif sys.argv[1:] in (["release"], ["production"]):
        release(root, os.environ["TAG"], sys.argv[1] == "production")
    else:
        sys.exit("Expected staged, ci, release or production")
