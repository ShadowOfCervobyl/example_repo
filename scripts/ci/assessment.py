"""Verify a private assessment's public, independently issued closure statement."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import time


def require(ok, message):
    if not ok:
        raise ValueError(message)


def unique(items):
    require(len(items) == len(dict(items)), "duplicate evidence field")
    return dict(items)


def listing(staged):
    tree = subprocess.check_output(["git", "write-tree"] if staged else
                                   ["git", "rev-parse", "--verify", "--quiet", "HEAD^{tree}"], text=True).strip()
    return subprocess.check_output(["git", "ls-tree", "-r", "-z", "--full-tree", tree])


def digest(staged):
    return hashlib.sha256(listing(staged)).hexdigest()


def trusted(name):
    if os.environ.get("GITHUB_ACTIONS") == "true":
        return os.environ.get("ARTEX_" + name.upper(), "")
    return subprocess.run(["git", "config", "--local", "--get", "artex." + name],
                          capture_output=True, text=True, check=False).stdout.strip()


def verify_signature(data, signature, key):
    require(isinstance(key, str) and re.fullmatch(r"ssh-ed25519 [A-Za-z0-9+/=]+", key),
            "missing independent verifier public key")
    require(isinstance(signature, str) and len(signature) <= 4096, "invalid signature")
    payload = json.dumps(data, sort_keys=True, separators=(",", ":")).encode()
    with tempfile.TemporaryDirectory() as work:
        allowed, sig = Path(work)/"allowed", Path(work)/"statement.sig"
        allowed.write_text("reviewer " + key + "\n")
        sig.write_text(signature)
        result = subprocess.run(["ssh-keygen", "-Y", "verify", "-f", str(allowed),
                                 "-I", "reviewer", "-n", "artex-closure-v1", "-s", str(sig)],
                                input=payload, capture_output=True, timeout=10)
        require(result.returncode == 0, "untrusted assessment statement")


NA = "user-approved-not-applicable"
VERIFIED = "independent closure verified for this tree"
HOUSEKEEPING = {
    b"README.md", b"docs/skills-lock.json", b"docs/memory/progress.md",
    b".github/gam-approval.json", b".github/feature.json", b".github/review.json",
}


def release_metadata(path, oid):
    """Ignore only release numbers. Scripts, dependencies and nested versions still count."""
    contents = subprocess.check_output(["git", "cat-file", "blob", oid.decode("ascii")])
    if path == b"VERSION":
        return b"native-version" if re.fullmatch(rb"[0-9]+\.[0-9]+\.[0-9]+\n?", contents) else oid
    data = json.loads(contents, object_pairs_hook=unique)
    require(isinstance(data, dict), "invalid package metadata")

    def normalize(obj):
        if isinstance(obj, dict) and isinstance(obj.get("version"), str):
            if re.fullmatch(r"[0-9]+\.[0-9]+\.[0-9]+", obj["version"]):
                obj["version"] = "<release>"

    normalize(data)
    if path == b"package-lock.json" and isinstance(data.get("packages"), dict):
        normalize(data["packages"].get(""))
    return hashlib.sha256(json.dumps(data, allow_nan=False).encode()).hexdigest().encode()


def scope_digest(entries, exposure):
    """Bind the project, deployment revision and every unclassified tracked path."""
    match = re.fullmatch(r"([A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+)@([A-Za-z0-9][A-Za-z0-9_.-]{0,95})", exposure)
    require(match and match[2].lower() not in {"unknown", "unset", "auto", "pending"},
            "confirm project and exposure (owner/repo@revision)")
    if os.environ.get("GITHUB_ACTIONS") == "true":
        require(match[1].casefold() == os.environ.get("GITHUB_REPOSITORY", "").casefold(),
                "exposure belongs to a different project")
    result = hashlib.sha256(b"artex-scope-v1\0" + exposure.encode() + b"\0")
    for entry in entries.split(b"\0")[:-1]:
        info, path = entry.split(b"\t", 1)
        mode, kind, oid = info.split()
        if mode == b"100644" and kind == b"blob":
            if path in HOUSEKEEPING or (path.startswith(b"docs/research/") and path.endswith(b".md")):
                continue
            if path in {b"VERSION", b"package.json", b"package-lock.json"}:
                oid = release_metadata(path, oid)
        result.update(b"\0".join([path, mode, kind, oid, b""]))
    return result.hexdigest()


def validate(record, tree, now, key, scope):
    require(isinstance(record, dict) and record.get("scope") == scope
            and re.fullmatch("[0-9a-f]{64}", scope), "wrong assessment scope")
    base = {"scope", "decision", "issued"}
    issued = record.get("issued")
    require(type(issued) is int and 0 < issued <= now, "missing or future assessment date")
    if record.get("decision") == NA:
        require(set(record) == base | {"actor", "approvalRef", "reviewed"}
                and record["actor"] == "prompt-initiator"
                and isinstance(record["approvalRef"], str)
                and re.fullmatch(r"[A-Za-z0-9._-]{8,80}", record["approvalRef"])
                and record["reviewed"] == ["exposure", "architecture", "authentication", "apis", "data"],
                "incomplete human applicability decision")
        return "human-approved non-applicability for this scope"
    require(record.get("tree") == tree, "wrong assessment content")
    require(now - issued <= 7 * 86400, "stale independent assessment")
    base.add("tree")
    require(record.get("decision") == "applicable" and
            set(record) == base | {"reportSha256", "complete", "allSeverities", "independent",
                                   "total", "fixed", "verified", "signature"}, "incomplete assessment")
    require(isinstance(record["reportSha256"], str)
            and re.fullmatch("[0-9a-f]{64}", record["reportSha256"]), "missing report digest")
    require(all(record[k] is True for k in ("complete", "allSeverities", "independent")),
            "incomplete or unverified scope")
    require(all(type(record[k]) is int and record[k] >= 0 for k in ("total", "fixed", "verified"))
            and record["total"] == record["fixed"] == record["verified"],
            "resolve and independently verify every finding")
    verify_signature({k:v for k,v in record.items() if k != "signature"}, record["signature"], key)
    return VERIFIED


def check(tree, raw, key, now, scope):
    require(raw, "no decision recorded. Review scope or obtain independent closure")
    records = json.loads(raw, object_pairs_hook=unique)
    require(isinstance(records, list) and all(isinstance(item, dict) for item in records),
            "expected assessment decision list")
    relevant = [item for item in records if item.get("scope") == scope]
    require(relevant, "scope changed or unreviewed. Ask the initiator to reassess")
    decision = relevant[0].get("decision")
    require(decision in (NA, "applicable") and all(item.get("decision") == decision for item in relevant),
            "conflicting scope decisions")
    if decision == "applicable":
        relevant = [item for item in relevant if item.get("tree") == tree]
        require(relevant, "applicable project needs independent closure on this exact tree")
    require(len(relevant) == 1, "ambiguous assessment evidence")
    return validate(relevant[0], tree, now, key, scope)


def main(mode):
    require(mode in ("staged","head","digest","scope","notice"), "choose staged, head, digest, scope or notice")
    entries = listing(mode not in ("head", "notice"))
    tree = hashlib.sha256(entries).hexdigest()
    if mode == "digest":
        return tree
    scope = scope_digest(entries, trusted("exposure"))
    if mode == "scope":
        return scope
    outcome = check(tree, trusted("gate"), trusted("key"), int(time.time()), scope)
    if mode == "notice":
        next_step = ("Obtain fresh independent closure for every new tree." if outcome == VERIFIED
                     else "Reassess before changing scope or exposure.")
        return "ARTEX on HEAD: " + outcome + ". " + next_step
    return "ARTEX " + outcome + "."


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) == 2 else ""
    try:
        print(main(mode))
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        if mode == "notice":
            print("ARTEX delivery pending. Review scope and exposure with the initiator now. "
                  "If applicable, request independent closure before delivery. See docs/assessment.md.")
        else:
            sys.exit(f"ARTEX evidence blocked. {error}. See docs/assessment.md")
