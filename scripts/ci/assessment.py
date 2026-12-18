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


def digest(staged):
    tree = subprocess.check_output(["git", "write-tree"] if staged else
                                   ["git", "rev-parse", "HEAD^{tree}"], text=True).strip()
    return hashlib.sha256(subprocess.check_output(
        ["git", "ls-tree", "-r", "-z", "--full-tree", tree])).hexdigest()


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


def validate(record, tree, now, key):
    require(isinstance(record, dict) and record.get("tree") == tree, "wrong assessment content")
    base = {"tree", "decision", "issued"}
    issued = record.get("issued")
    require(type(issued) is int and 0 <= now - issued <= 7 * 86400, "stale or future assessment")
    if record.get("decision") == "user-approved-not-applicable":
        require(set(record) == base | {"actor", "approvalRef", "reviewed"}
                and record["actor"] == "prompt-initiator"
                and isinstance(record["approvalRef"], str)
                and re.fullmatch(r"[A-Za-z0-9._-]{8,80}", record["approvalRef"])
                and record["reviewed"] == ["exposure", "architecture", "authentication", "apis", "data"],
                "incomplete human applicability decision")
        return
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


def check(tree, raw, key, now):
    records = json.loads(raw, object_pairs_hook=unique)
    require(isinstance(records, list) and all(isinstance(item, dict) for item in records),
            "expected assessment decision list")
    matches = [item for item in records if item.get("tree") == tree]
    require(len(matches) == 1, "need exactly one trusted decision for " + tree)
    validate(matches[0], tree, now, key)


if __name__ == "__main__":
    try:
        require(sys.argv[1:] in (["staged"], ["head"], ["digest"]), "choose staged, head or digest")
        tree = digest(sys.argv[1] != "head")
        if sys.argv[1] == "digest":
            print(tree)
        else:
            check(tree, trusted("gate"), trusted("key"), int(time.time()))
            print("Verified ARTEX applicability or closure for", tree)
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        sys.exit(f"ARTEX evidence blocked. {error}. See docs/assessment.md")
