"""Public guard behaviour in independent repositories with disposable identities."""
from pathlib import Path
import os
import subprocess
import tempfile
import unittest

GUARD = Path(__file__).with_name("gam_guard.py")
GAM = ".agents/skills/gam/SKILL.md"
PROJECT = ".agents/skills/project-context/SKILL.md"
SIG = ".github/gam-approval.sig"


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

    def test_signature_is_bound_to_base_and_exact_scope(self):
        key = self.root/"test-key"
        subprocess.run(["ssh-keygen", "-q", "-t", "ed25519", "-N", "", "-f", str(key)], check=True)
        pub = Path(str(key)+".pub").read_text().strip()
        self.git("config", "--global", "gam.ownerKey", pub)
        self.write(GAM, "approved")
        self.git("add", GAM)
        payload = self.guard("request", ok=True)
        signed = subprocess.check_output(["ssh-keygen", "-Y", "sign", "-n", "gam-owner-v1",
                                          "-f", str(key)], input=payload, stderr=subprocess.PIPE)
        self.write(SIG, signed.decode())
        self.git("add", SIG)
        self.guard("local", ok=True)
        self.write(GAM, "modified after signature")
        self.guard("local")
        self.git("add", GAM)
        self.guard("local")
        self.write(GAM, "approved")
        self.git("add", GAM)
        self.git("commit", "-qm", "approved")
        self.env["GAM_OWNER_KEY"] = pub
        self.guard("range", "HEAD^", "HEAD", ok=True)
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
