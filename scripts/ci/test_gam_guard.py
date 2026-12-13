"""Public guard behaviour in independent repositories with disposable identities."""
from pathlib import Path
import os
import base64
import hashlib
import json
import time
import subprocess
import tempfile
import unittest

GUARD = Path(__file__).with_name("gam_guard.py")
GAM = ".agents/skills/gam/SKILL.md"
PROJECT = ".agents/skills/project-context/SKILL.md"
SIG = ".github/gam-approval.json"


def encode(value):
    return base64.urlsafe_b64encode(value).decode().rstrip("=")


class ApprovalTests(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.env = dict(os.environ, GIT_CONFIG_GLOBAL=str(self.root.parent / (self.root.name + ".config")))
        self.addCleanup(Path(self.env["GIT_CONFIG_GLOBAL"]).unlink, missing_ok=True)
        self.git("init", "-q", "-b", "staging")
        self.git("config", "user.name", "Fixture")
        self.git("config", "user.email", "test@example.invalid")
        for path in [GAM, PROJECT, "AGENTS.md", ".agents/skills/tdd/guide.md", "scripts/gam.py"]:
            self.write(path, "original")
        self.write("package.json", '{"version":"0.2.0"}')
        self.git("add", ".")
        self.git("commit", "-qm", "base")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, env=self.env).decode().strip()

    def write(self, name, text):
        path = self.root/name
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_text(text)

    def guard(self, *args, ok=False):
        result = subprocess.run(["python3", "-I", "-B", str(GUARD), *args],
                                cwd=self.root, env=self.env, capture_output=True)
        self.assertEqual(result.returncode, 0 if ok else 1, result.stderr)
        if not ok:
            self.assertIn(b"Owner approval required", result.stderr)
        return result.stdout

    def test_project_changes_allowed_and_shared_edits_blocked(self):
        self.write(PROJECT, "new project facts")
        self.write(".agents/skills/project-search/SKILL.md", "local")
        self.git("add", ".")
        self.guard("local", ok=True)
        self.write(GAM, "change")
        self.guard("local")
        self.git("add", GAM)
        self.write(GAM, "original")
        self.guard("local")
        self.write(GAM, "change")
        self.write(SIG, "I explicitly approve")
        self.git("add", SIG)
        self.guard("local")

    def test_protected_deletion_rename_and_additions(self):
        for path in ["AGENTS.md", "scripts/gam.py", ".agents/skills/tdd/guide.md"]:
            self.git("mv", path, "archive")
            self.guard("local")
            self.git("mv", "archive", path)
        self.write(".agents/skills/new-rule/SKILL.md", "rule")
        self.guard("local")

    def enroll(self):
        self.git("remote", "add", "origin", "https://github.com/owner/example.git")
        self.key = self.root / ".git/test-p256"
        subprocess.run(["openssl", "ecparam", "-name", "prime256v1", "-genkey",
                        "-noout", "-out", self.key], check=True)
        public = subprocess.check_output(["openssl", "pkey", "-in", self.key,
                                          "-pubout", "-outform", "DER"])
        self.pin = dict(repository="owner/example", origin="https://sign.abysslabs.io",
                        id=encode(os.urandom(32)), spki=encode(public))
        self.git("config", "--global", "gam.passkey", json.dumps(self.pin))
        self.env.update(GAM_PASSKEY=json.dumps(self.pin), GITHUB_REPOSITORY="owner/example")

    def assertion(self, payload, flags=29, rp="sign.abysslabs.io", age=0, **overrides):
        issued = int(time.time()) - age
        nonce = encode(os.urandom(32))
        prefix = f"gam-passkey-v1\n{issued}\n{nonce}\n".encode()
        client = dict(type="webauthn.get", challenge=encode(hashlib.sha256(prefix+payload).digest()),
                      origin=self.pin["origin"], crossOrigin=False)
        client.update(overrides)
        raw = json.dumps(client).encode()
        auth = hashlib.sha256(rp.encode()).digest() + bytes([flags]) + bytes(4)
        sig = subprocess.check_output(["openssl", "dgst", "-sha256", "-sign", self.key],
                                      input=auth+hashlib.sha256(raw).digest())
        return dict(issued=issued, nonce=nonce, id=self.pin["id"], client=encode(raw),
                    auth=encode(auth), signature=encode(sig))

    def stage_proof(self, proof):
        self.write(SIG, json.dumps(proof))
        self.git("add", SIG)

    def test_signature_is_bound_to_base_and_exact_scope(self):
        self.enroll()
        self.write(GAM, "approved")
        self.git("add", GAM)
        payload = self.guard("request", ok=True)
        self.assertEqual(json.loads(payload)["repository"], "owner/example")
        self.stage_proof(self.assertion(payload))
        self.guard("local", ok=True)
        self.write(GAM, "modified after signature")
        self.guard("local")
        self.git("add", GAM)
        self.guard("local")
        self.write(GAM, "approved")
        self.git("add", GAM)
        self.git("commit", "-qm", "approved")
        self.guard("range", "HEAD^", "HEAD", ok=True)
        self.guard("squash", "HEAD^", "HEAD", ok=True)
        self.env["GITHUB_REPOSITORY"] = "elsewhere/example"
        self.guard("range", "HEAD^", "HEAD")
        self.env["GITHUB_REPOSITORY"] = "owner/example"
        self.write(GAM, "changed")
        self.git("add", GAM)
        self.git("commit", "-qm", "unsigned")
        self.guard("range", "HEAD^", "HEAD")

    def test_command_override_is_protected_but_version_is_editable(self):
        self.write("package.json", '{"version":"0.2.1"}')
        self.guard("local", ok=True)
        self.git("add", "package.json")
        self.guard("local", ok=True)
        self.write("package.json", '{"scripts":{"preskills:sync":"changed"}}')
        self.guard("local")
        self.git("add", "package.json")
        self.guard("local")

    def test_instruction_overrides_require_approval(self):
        for path in ["AGENTS.override.md", "src/CLAUDE.md", ".github/skills/tdd/SKILL.md",
                     "src/.agents/skills/gam/SKILL.md", ".agents/skills/project-x/AGENTS.md"]:
            self.write(path, "new instructions")
            self.guard("local")
            (self.root/path).unlink()

    def test_invalid_assertions(self):
        self.enroll()
        self.write(GAM, "review")
        self.git("add", GAM)
        payload = self.guard("request", ok=True)
        for kwargs in [dict(flags=1), dict(flags=4), dict(flags=21), dict(age=87000),
                       dict(origin="https://abysslabs.io"), dict(rp="abysslabs.io"),
                       dict(crossOrigin=True), dict(challenge="wrong"), dict(type="webauthn.create")]:
            with self.subTest(kwargs=kwargs):
                self.stage_proof(self.assertion(payload, **kwargs))
                self.guard("local")
        for field in ("id", "signature", "nonce"):
            self.stage_proof({**self.assertion(payload), field: "AAAA"})
            self.guard("local")

    def test_recovery_is_scoped_and_never_approves_changes(self):
        self.enroll()
        old = self.pin
        self.git("remote", "remove", "origin")
        self.enroll()
        self.write(".git/replacement", json.dumps(self.pin))
        self.git("config", "--global", "gam.passkey", json.dumps(old))
        key = self.root/".git/recovery"
        subprocess.run(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-f", key], check=True)
        self.git("config", "--global", "gam.ownerKey", key.with_suffix(".pub").read_text().strip())
        request = self.guard("recovery-request", ".git/replacement", ok=True)
        for namespace in ("gam-owner-v1", "gam-recovery-v1"):
            sig = subprocess.check_output(["ssh-keygen", "-Y", "sign", "-f", key, "-n", namespace],
                                          input=request, stderr=subprocess.PIPE)
            self.write(".git/proof", sig.decode())
            self.guard("recover", ".git/replacement", ".git/proof", ok=namespace=="gam-recovery-v1")
        self.assertEqual(self.git("config", "--global", "gam.passkey"), json.dumps(old))
        self.write(".git/replacement", json.dumps(dict(self.pin, id="AQ")))
        self.guard("recover", ".git/replacement", ".git/proof")
        self.write(GAM, "change")
        self.write(SIG, sig.decode())
        self.git("add", ".")
        self.guard("local")
