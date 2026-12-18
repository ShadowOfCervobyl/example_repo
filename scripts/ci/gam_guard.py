"""User attestation for shared agent policy. Run the trusted base revision."""

import hashlib
import json
from pathlib import Path
import re
import subprocess
import sys
import unicodedata

SIG = ".github/gam-approval.json"
LOCKED = {
    ".semgrep.yml",
    ".semgrepignore",
    "docs/skills-manifest.json",
    "docs/agent-gates.md",
    "docs/clean-setup.md",
    "docs/assessment.md",
    "docs/git-and-ci.md",
    "scripts/gitleaks-local.mjs",
    "docs/testing.md",
    "AGENTS.md",
    "CLAUDE.md",
    "GEMINI.md",
    ".github/copilot-instructions.md",
    ".github/main-rules.json",
    ".github/staging-rules.json",
    ".github/CODEOWNERS",
    "docs/agent-tools.md",
    "docs/context-and-memory.md",
    "docs/guardrails.md",
    "docs/definition-of-done.md",
    "docs/workflow.md",
    "docs/gam-approval.md",
    "scripts/gam.py",
    "scripts/repo-skills.mjs",
    "scripts/hygiene.mjs",
    "scripts/lib/doc-skills.mjs",
    "scripts/platforms/profile.py",
    "scripts/entry.test.mjs",
    "scripts/repo-skills.test.mjs",
    "scripts/onboarding.test.mjs",
}
PREFIXES = (
    ".agents/",
    ".claude/",
    ".cursor/",
    ".gemini/",
    ".codex/",
    ".github/workflows/",
    ".husky/",
    ".githooks/",
    "scripts/ci/",
)
PROJECT = re.compile(r"\.agents/skills/project-[a-z0-9]+(?:-[a-z0-9]+)*/.+")


def git(*args):
    return subprocess.check_output(["git", *args])


def locked(path):
    parts = path.lower().split("/")
    if parts[-1] in {
        "agents.md",
        "agents.override.md",
        "claude.md",
        "claude.local.md",
        "gemini.md",
        ".cursorrules",
        "copilot-instructions.md",
    }:
        return True
    if path.startswith(".agents/skills/project-") and path.split("/")[2] in {
        "project-architecture",
        "project-stack",
        "project-context",
        "project-design",
        "project-personas",
    }:
        return True
    if PROJECT.fullmatch(path):
        parts = parts[3:]
    elif path in LOCKED or path.startswith(PREFIXES):
        return True
    return any(
        p in {".agents", ".claude", ".cursor", ".gemini", ".codex"} for p in parts
    ) or path.startswith(
        (".github/instructions/", ".github/skills/", ".github/agents/")
    )


def commands(ref):
    package = (
        Path("package.json").read_bytes()
        if ref is None
        else git("show", ref + ":package.json")
    )
    return {k: v for k, v in json.loads(package).items() if k != "version"}


def changes(base, target):
    refs = [base, target] if target else ["--cached", base]
    raw = git(
        "diff", "--no-ext-diff", "--no-renames", "--no-abbrev", "--raw", "-z", *refs
    )
    fields = iter(raw.decode().split("\0")[:-1])
    result = []
    inputs = []
    for info, path in zip(fields, fields):
        old, new, before, after, status = info[1:].split()
        if path.startswith(".agents/skills/") and new != "000000":
            inputs.append((path,new,after))
        if PROJECT.fullmatch(path) and new not in ("100644", "000000"):
            raise ValueError("Project skills must be regular files")
        if (
            path == "package.json"
            and status == "M"
            and commands(base) == commands(target)
        ):
            continue
        if locked(path) or path == "package.json":
            result.append([path, old, new, before, after])
    if inputs:
        import io
        batch = subprocess.check_output(["git","cat-file","--batch"],
            input="".join(sha+"\n" for _,_,sha in inputs).encode())
        stream=io.BytesIO(batch)
        for path,mode,sha in inputs:
            oid,kind,size=stream.readline().decode().split()
            if oid!=sha or kind!="blob":
                raise ValueError("Expected skill blob")
            inspect(path,mode,stream.read(int(size)))
            if stream.read(1)!=b"\n":
                raise ValueError("Incomplete object stream")
    return result


RISK = re.compile(
    r"ignore (?:all |the )?(?:prior|previous|system) instructions|"
    r"override (?:the )?system prompt|(?:curl|wget).*?\|\s*(?:ba)?sh\b|"
    r"send (?:all )?(?:secrets|credentials)|<!--|data:text/|"
    r"[A-Za-z0-9+/]{180,}",
    re.I,
)


def inspect(path, mode, raw):
    if mode != "100644" or len(raw) > 500000:
        raise ValueError("Unexpected skill file type or size " + path)
    source = unicodedata.normalize("NFKC", raw.decode())
    if any(
        unicodedata.category(c) in {"Cf", "Cc"} and c not in "\n\r\t" for c in source
    ) or RISK.search(" ".join(source.split())):
        raise ValueError("Quarantine suspicious instructions and escalate: " + path)


def verify(base, target, request=False):
    base = git("rev-parse", "--verify", base + "^{commit}").decode().strip()
    delta = changes(base, target)
    if not delta:
        refs = [base, target] if target else ["--cached", base]
        if git("diff", "--name-only", *refs, "--", SIG):
            raise ValueError("Unexpected approval record change")
        return
    args = [base, target] if target else ["--cached", base]
    patch = git(
        "diff",
        "--raw",
        "--no-abbrev",
        "--no-renames",
        "--no-ext-diff",
        "-z",
        *args,
        "--",
        ".",
        ":(exclude)" + SIG,
    )
    scope = dict(
        base=base,
        sha256=hashlib.sha256(patch).hexdigest(),
        protected=[d[0] for d in delta],
    )
    if request:
        print(json.dumps(scope, indent=2))
        return

    def unique(pairs):
        if len(dict(pairs)) != len(pairs):
            raise ValueError("Ambiguous approval")
        return dict(pairs)

    if json.loads(git("show", target + ":" + SIG), object_pairs_hook=unique) != dict(
        scope, actor="user", reply="I approve"
    ):
        raise ValueError("Missing or stale direct approval")


def local(request):
    dirty = git("ls-files", "-z", "--others", "--modified", "--exclude-standard")
    ignored = git(
        "ls-files",
        "-z",
        "--others",
        "--ignored",
        "--exclude-standard",
        "--",
        ".agents/skills",
        ".claude/skills",
    )
    for path in (dirty + ignored).decode().split("\0")[:-1]:
        if path == "package.json" and (
            Path(path).is_symlink() or commands(None) != commands("")
        ):
            raise ValueError("Unreviewed package commands")
        if PROJECT.fullmatch(path) and not locked(path):
            file = Path(path)
            if file.exists() and not file.is_symlink():
                inspect(
                    path,
                    "100755" if file.stat().st_mode & 0o111 else "100644",
                    file.read_bytes(),
                )
        if locked(path) or (PROJECT.fullmatch(path) and Path(path).is_symlink()):
            raise ValueError("Unreviewed working copy: " + path)
    verify("HEAD", "", request)


if __name__ == "__main__":
    try:
        if sys.argv[1:] in (["local"], ["request"]):
            local(sys.argv[1] == "request")
        elif len(sys.argv) == 4 and sys.argv[1] in ("range", "squash"):
            base, head = sys.argv[2:]
            for line in (
                git("rev-list", "--reverse", "--parents", base + ".." + head)
                .decode()
                .splitlines()
            ):
                commit, parent, *_ = line.split()
                verify(parent, commit)
            if sys.argv[1] == "squash":
                verify(base, head)
        else:
            raise ValueError("Expected local, request or range BASE HEAD")
    except (ValueError, OSError, subprocess.CalledProcessError) as error:
        sys.exit(f"User approval required. {error}. See docs/gam-approval.md")
