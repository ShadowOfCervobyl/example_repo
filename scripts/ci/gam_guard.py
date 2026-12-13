"""Owner authorization for shared agent policy. Run the trusted base revision."""
import base64
import hashlib
import time
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile

SIG = ".github/gam-approval.json"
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


ORIGIN = "https://sign.abysslabs.io"
RP = "sign.abysslabs.io"
# DER SubjectPublicKeyInfo header for an uncompressed P-256 point.
P256 = bytes.fromhex("3059301306072a8648ce3d020106082a8648ce3d03010703420004")


def encode(value):
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


def decode(value):
    if not isinstance(value, str) or not re.fullmatch(r"[A-Za-z0-9_-]{1,8192}", value):
        raise ValueError("Invalid passkey field")
    data = base64.urlsafe_b64decode(value + "=" * (-len(value) % 4))
    if encode(data) != value:
        raise ValueError("Noncanonical passkey field")
    return data


def unique(pairs):
    result = dict(pairs)
    if len(result) != len(pairs):
        raise ValueError("Ambiguous JSON")
    return result


def parse(raw):
    obj = json.loads(raw, object_pairs_hook=unique)
    if not isinstance(obj, dict):
        raise ValueError("Expected object")
    return obj


def repository(ci):
    if ci:
        name = os.environ.get("GITHUB_REPOSITORY", "")
    else:
        remote = git("config", "--get", "remote.origin.url").decode().strip()
        match = re.fullmatch(r"(?:https://github\.com/|git@github\.com:|ssh://git@github\.com/)(.+)", remote)
        if not match:
            raise ValueError("Expected GitHub origin")
        name = match[1].removesuffix(".git")
    if not re.fullmatch(r"[\w.-]+/[\w.-]+", name, re.ASCII):
        raise ValueError("Missing repository identity")
    return name.lower()


def validate_pin(pin, repo):
    if set(pin) != {"repository", "origin", "id", "spki"} or pin["repository"] != repo or pin["origin"] != ORIGIN:
        raise ValueError("Passkey scope mismatch")
    key = decode(pin["spki"])
    if len(decode(pin["id"])) > 1023 or len(key) != len(P256)+64 or not key.startswith(P256):
        raise ValueError("Expected ES256 passkey")
    return pin


def owner(ci):
    repo = repository(ci)
    if ci:
        return validate_pin(parse(os.environ.get("GAM_PASSKEY", "")), repo)
    pins = subprocess.run(["git", "config", "--global", "--get-all", "gam.passkey"],
                          capture_output=True, text=True, check=True).stdout.splitlines()
    matches = [p for p in map(parse, pins) if p.get("repository") == repo]
    if len(matches) != 1:
        raise ValueError("Pin exactly one owner credential per repository")
    return validate_pin(matches[0], repo)


def message(obj):
    return json.dumps(obj, sort_keys=True, indent=2).encode()+b"\n"


def assertion(pin, payload, proof):
    if set(proof) != {"id", "client", "auth", "signature", "nonce", "issued"} or proof["id"] != pin["id"]:
        raise ValueError("Unexpected credential")
    issued = proof["issued"]
    if type(issued) is not int or not -60 <= time.time()-issued <= 86400 or len(decode(proof["nonce"])) != 32:
        raise ValueError("Expired or malformed approval")
    prefix = f"gam-passkey-v1\n{issued}\n{proof['nonce']}\n".encode()
    client = decode(proof["client"])
    data = parse(client.decode("utf-8"))
    if (data.get("type") != "webauthn.get" or data.get("origin") != ORIGIN
            or data.get("challenge") != encode(hashlib.sha256(prefix+payload).digest())
            or data.get("crossOrigin", False) is not False or "topOrigin" in data):
        raise ValueError("Wrong passkey ceremony or change")
    auth = decode(proof["auth"])
    if len(auth) < 37 or auth[:32] != hashlib.sha256(RP.encode()).digest():
        raise ValueError("Wrong relying party")
    flags = auth[32]
    if flags & 5 != 5 or flags & 64 or (flags & 16 and not flags & 8):
        raise ValueError("Expected a present, verified owner")
    with tempfile.TemporaryDirectory() as work:
        key, signature = Path(work)/"public.pem", Path(work)/"signature"
        key.write_bytes(b"-----BEGIN PUBLIC KEY-----\n"+base64.encodebytes(decode(pin["spki"]))
                        + b"-----END PUBLIC KEY-----\n")
        signature.write_bytes(decode(proof["signature"]))
        subprocess.run(["openssl", "dgst", "-sha256", "-verify", str(key), "-signature", str(signature)],
                       input=auth+hashlib.sha256(client).digest(), check=True, capture_output=True)


def recovery(path, signature=None):
    old = owner(False)
    new = validate_pin(parse(Path(path).read_bytes()), old["repository"])
    if old["id"] == new["id"] or old["spki"] == new["spki"]:
        raise ValueError("Enroll a different passkey")
    payload = message({"intent": "Replace GAM owner passkey", "from": old, "to": new})
    if signature is None:
        sys.stdout.buffer.write(payload)
        return
    public = git("config", "--global", "--get", "gam.ownerKey").decode().strip()
    if not re.fullmatch(r"ssh-ed25519 [A-Za-z0-9+/]+=*(?: [^\r\n]*)?", public):
        raise ValueError("Expected an offline Ed25519 recovery key")
    with tempfile.TemporaryDirectory() as work:
        allowed = Path(work)/"allowed"
        allowed.write_text(f"owner {public}\n")
        subprocess.run(["ssh-keygen", "-Y", "verify", "-I", "owner", "-f", str(allowed),
                        "-n", "gam-recovery-v1", "-s", signature], input=payload, check=True)
    sys.stdout.buffer.write(payload)


def verify(base, target, request=False):
    base = git("rev-parse", "--verify", base + "^{commit}").decode().strip()
    delta = changes(base, target)
    if not delta:
        return
    pin = owner(bool(target))
    payload = message({"intent": "Approve protected GAM changes", "base": base,
                       "changes": delta, "repository": pin["repository"], "id": pin["id"],
                       "origin": ORIGIN})
    if request:
        sys.stdout.buffer.write(payload)
        return
    assertion(pin, payload, parse(git("show", target + ":" + SIG)))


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
        elif len(sys.argv) == 3 and sys.argv[1] == "recovery-request":
            recovery(sys.argv[2])
        elif len(sys.argv) == 4 and sys.argv[1] == "recover":
            recovery(*sys.argv[2:])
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
