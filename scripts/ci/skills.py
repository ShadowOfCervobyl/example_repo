"""Read-only inventory checks and quarantine. Never import or install candidate code."""

import difflib
import hashlib
import json
from pathlib import Path
import re
import sys
import urllib.request
from gam_guard import inspect

ROOT = Path(".agents/skills")
MANIFEST = Path("docs/skills-manifest.json")


def files(root):
    if root.is_symlink() or not root.is_dir():
        raise ValueError(f"Invalid folder {root}")
    result = {}
    for path in sorted(root.rglob("*")):
        if path.is_symlink():
            raise ValueError(f"Link {path}")
        if path.is_dir():
            continue
        if (
            not path.is_file()
            or path.stat().st_size > 500000
            or path.stat().st_mode & 0o111
        ):
            raise ValueError(f"Unexpected file {path}")
        data = path.read_bytes()
        inspect(str(path), "100644", data)
        result[path.relative_to(root).as_posix()] = data
    return result


def digest(entries):
    hashes = {k: hashlib.sha256(v).hexdigest() for k, v in entries.items()}
    return hashlib.sha256(json.dumps(hashes, sort_keys=True).encode()).hexdigest()


def check(manifest):
    if Path(".agents").is_symlink() or ROOT.is_symlink():
        raise ValueError("Linked catalog")
    for folder in ROOT.iterdir():
        if folder.is_symlink():
            raise ValueError("Linked entry")
        if folder.name == "README.md":
            continue
        data = files(folder)
        if folder.name not in manifest:
            if not re.fullmatch(
                r"project-[a-z0-9]+(?:-[a-z0-9]+)*", folder.name
            ) or any(not f.endswith(".md") for f in data):
                raise ValueError("Unregistered content " + folder.name)
            entry = data.get("SKILL.md", b"").decode()
            header, sep, body = entry.partition("\n---\n")
            if (not sep or not header.startswith("---\n") or not body.strip()
                    or re.findall("^name: (.*)$", header, re.M) != [folder.name]
                    or len(re.findall(r"^description: [^\s].*$", header, re.M)) != 1):
                raise ValueError("Invalid project skill frontmatter or empty body: " + folder.name)
        elif digest(data) != manifest[folder.name]["sha256"]:
            raise ValueError("Skill drift: " + folder.name)
    for name, item in manifest.items():
        if not (ROOT / name / "SKILL.md").is_file() or not re.fullmatch(
            "[0-9a-f]{40}", item["revision"]
        ):
            raise ValueError("Missing or unpinned " + name)


def latest(repo):
    if not re.fullmatch(r"[a-zA-Z0-9_-]+/[a-zA-Z0-9_-]+", repo):
        raise ValueError("Unexpected upstream")
    url = "https://api.github.com/repos/" + repo + "/commits/HEAD"
    with urllib.request.urlopen(url, timeout=20) as response:
        sha = json.load(response)["sha"]
    if not re.fullmatch("[0-9a-f]{40}", sha):
        raise ValueError("Invalid upstream response")
    return sha


def weekly(manifest):
    failed = []
    changed = unchanged = 0
    for repo in sorted({i["ownerRepo"] for i in manifest.values()}):
        try:
            head = latest(repo)
        except (OSError, ValueError, KeyError):
            failed.append(repo)
            continue
        groups = {}
        for name, item in manifest.items():
            if item["ownerRepo"] != repo:
                continue
            if item["revision"] == head:
                unchanged += 1
            else:
                changed += 1
                groups.setdefault(item["revision"], []).append(name)
        for pin, names in sorted(groups.items()):
            print(f"Review {', '.join(sorted(names))} https://github.com/{repo}/compare/{pin}...{head}")
    print(f"{unchanged} unchanged profiles, {changed} pending review, {len(failed)} unavailable sources")
    if failed:
        raise ValueError(
            "Unavailable upstream. Escalate without changing pins: " + str(failed)
        )


def quarantine(name, folder):
    if not re.fullmatch("[a-z0-9-]+", name) or folder.resolve().is_relative_to(
        Path.cwd()
    ):
        raise ValueError("Use an isolated candidate outside the repository")
    before = files(ROOT / name) if (ROOT / name).exists() else {}
    after = files(folder)
    if "SKILL.md" not in after:
        raise ValueError("Missing entry")
    for path in sorted(before.keys() | after.keys()):
        if not path.endswith((".md", ".txt")) and path != "LICENSE":
            raise ValueError("Escalate script, configuration or binary " + path)
        lines = [a.get(path, b"").decode().splitlines(True) for a in (before, after)]
        sys.stdout.writelines(
            difflib.unified_diff(
                *lines, fromfile="installed/" + path, tofile="candidate/" + path
            )
        )
    print("Candidate only", digest(after))


if __name__ == "__main__":
    manifest = json.loads(MANIFEST.read_text())
    command = sys.argv[1]
    if command == "quarantine":
        quarantine(sys.argv[2], Path(sys.argv[3]))
    elif command in {"check", "weekly"}:
        check(manifest)
        if command == "weekly":
            weekly(manifest)
    else:
        sys.exit("Expected check, weekly or quarantine NAME DIRECTORY")
