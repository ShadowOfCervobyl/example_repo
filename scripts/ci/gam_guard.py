"""Owner authorization for shared agent policy. Run the trusted base revision."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

SIG = ".github/gam-approval.sig"
LOCKED = {
    "AGENTS.md", "CLAUDE.md", "GEMINI.md", ".github/copilot-instructions.md",
    ".github/main-rules.json", ".github/staging-rules.json", ".github/CODEOWNERS",
    "docs/agent-tools.md", "docs/context-and-memory.md", "docs/guardrails.md",
    "docs/definition-of-done.md", "docs/workflow.md", "docs/gam-approval.md",
    "scripts/gam.py", "scripts/repo-skills.mjs", "scripts/hygiene.mjs",
    "scripts/lib/doc-skills.mjs", "scripts/platforms/profile.py",
    "scripts/entry.test.mjs", "scripts/repo-skills.test.mjs", "scripts/onboarding.test.mjs",
}
PREFIXES = (".agents/", ".claude/", ".cursor/", ".gemini/", ".codex/", ".github/workflows/",
            ".husky/", ".githooks/", "scripts/ci/")
PROJECT = re.compile(r"\.agents/skills/project-[a-z0-9]+(?:-[a-z0-9]+)*/.+")


def git(*args):
    return subprocess.check_output(["git", *args])


def locked(path):
    parts = path.lower().split("/")
    if parts[-1] in {"agents.md", "agents.override.md", "claude.md", "claude.local.md",
                     "gemini.md", ".cursorrules", "copilot-instructions.md"}:
        return True
    if PROJECT.fullmatch(path):
        parts = parts[3:]
    elif path in LOCKED or path.startswith(PREFIXES):
        return True
    return (any(p in {".agents", ".claude", ".cursor", ".gemini", ".codex"} for p in parts)
            or path.startswith((".github/instructions/", ".github/skills/", ".github/agents/")))


def commands(ref):
    package = Path("package.json").read_bytes() if ref is None else git("show", ref + ":package.json")
    scripts = json.loads(package).get("scripts", {})
    return {k: v for k, v in scripts.items() if re.match(r"^(?:pre|post)?(?:agent|skills:|prepare|install)", k)}


def changes(base, target):
    refs = [base, target] if target else ["--cached", base]
    raw = git("diff", "--no-ext-diff", "--no-renames", "--no-abbrev", "--raw", "-z", *refs)
    fields = iter(raw.decode().split("\0")[:-1])
    result = []
    for info, path in zip(fields, fields):
        old, new, before, after, status = info[1:].split()
        if PROJECT.fullmatch(path) and new not in ("100644", "100755", "000000"):
            raise ValueError("Project skills must be regular files")
        if path == "package.json" and status == "M" and commands(base) == commands(target):
            continue
        if locked(path) or path == "package.json":
            result.append([path, old, new, before, after])
    return result


def verify(base, target, request=False):
    base = git("rev-parse", "--verify", base + "^{commit}").decode().strip()
    delta = changes(base, target)
    if not delta:
        return
    message = json.dumps({"intent": "I explicitly request and approve these shared GAM changes",
                          "base": base, "changes": delta}, sort_keys=True, indent=2).encode()+b"\n"
    if request:
        sys.stdout.buffer.write(message)
        return
    if target:
        key = os.environ.get("GAM_OWNER_KEY", "")
    else:
        key = subprocess.run(["git", "config", "--global", "--get", "gam.ownerKey"],
                             capture_output=True, text=True, check=False).stdout.strip()
    parts = key.split()
    if len(parts) < 2 or parts[0] not in ("ssh-ed25519", "sk-ssh-ed25519@openssh.com"):
        raise ValueError("No trusted owner key for " + delta[0][0])
    with tempfile.TemporaryDirectory() as work:
        signers, signature = Path(work)/"owners", Path(work)/"signature"
        signers.write_text("owner " + " ".join(parts[:2]) + "\n")
        signature.write_bytes(git("show", target + ":" + SIG))
        subprocess.run(["ssh-keygen", "-Y", "verify", "-f", str(signers), "-I", "owner",
                        "-n", "gam-owner-v1", "-s", str(signature)], input=message,
                       check=True, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE)


def local(request):
    dirty = git("ls-files", "-z", "--others", "--modified", "--exclude-standard")
    ignored = git("ls-files", "-z", "--others", "--ignored", "--exclude-standard",
                  "--", ".agents/skills", ".claude/skills")
    for path in (dirty+ignored).decode().split("\0")[:-1]:
        if path == "package.json" and (Path(path).is_symlink() or commands(None) != commands("")):
            raise ValueError("Unreviewed package commands")
        if locked(path) or (PROJECT.fullmatch(path) and Path(path).is_symlink()):
            raise ValueError("Unreviewed working copy: " + path)
    verify("HEAD", "", request)


if __name__ == "__main__":
    try:
        if sys.argv[1:] in (["local"], ["request"]):
            local(sys.argv[1] == "request")
        elif len(sys.argv) == 4 and sys.argv[1] in ("range", "squash"):
            base, head = sys.argv[2:]
            for line in git("rev-list", "--reverse", "--parents", base+".."+head).decode().splitlines():
                commit, parent, *_ = line.split()
                verify(parent, commit)
            if sys.argv[1] == "squash":
                verify(base, head)
        else:
            raise ValueError("Expected local, request or range BASE HEAD")
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"Owner approval required. {error}. See docs/gam-approval.md")
