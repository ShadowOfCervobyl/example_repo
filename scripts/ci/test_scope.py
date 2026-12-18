"""End-to-end applicability checks with a temporary local Git project and simulated CI."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

from test_assessment import NA

SCRIPT = Path(__file__).with_name("assessment.py").resolve()
EXPOSURE = "studio/example@undeployed-v1"


class Scope(unittest.TestCase):
    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, text=True).strip()

    def change(self, name, content):
        file = self.root / name
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(content)
        self.git("add", "--", name)

    def cli(self, mode, ok=True, ci=None):
        env = dict(os.environ, GITHUB_ACTIONS="false")
        if ci is not None:
            env.update(GITHUB_ACTIONS="true", GITHUB_REPOSITORY="studio/example",
                       ARTEX_EXPOSURE=EXPOSURE, ARTEX_GATE=self.record)
            env.update(ci)
        result = subprocess.run([sys.executable, "-I", "-B", str(SCRIPT), mode],
                                cwd=self.root, text=True, capture_output=True, env=env)
        self.assertEqual(result.returncode, 0 if ok else 1, result.stderr)
        if not ok:
            self.assertIn("ARTEX evidence blocked", result.stderr)
        return result.stdout.strip()

    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.root = Path(work.name)
        self.git("init", "-q", "-b", "staging")
        self.git("config", "artex.exposure", EXPOSURE)
        self.change("src/index.ts", "export const title = 'studio';")
        self.change("package.json", '{"version":"1.0.0","scripts":{"dev":"start"}}')
        self.change("package-lock.json", '{"version":"1.0.0","packages":{"":{"version":"1.0.0"}}}')
        self.git("-c","user.name=Fixture","-c","user.email=test@example.invalid",
                 "-c","commit.gpgsign=false","commit","-qm","fixture")
        self.first = self.cli("scope")
        self.record = json.dumps([dict(NA, scope=self.first)])
        self.git("config", "artex.gate", self.record)

    def test_delivery_paths_are_wired(self):
        import policy
        self.assertIn("ARTEX evidence", policy.REQUIRED)
        root = SCRIPT.parents[2]
        workflow = (root / ".github/workflows/ci.yml").read_text()
        self.assertIn("ARTEX_EXPOSURE: ${{ vars.ARTEX_EXPOSURE }}", workflow)
        self.assertIn("python3 -I -B scripts/ci/assessment.py head", workflow)
        hooks = root / (".husky" if (root/"package.json").exists() else ".githooks")
        for hook, mode in (("pre-commit","staged"), ("pre-push","head")):
            self.assertIn("python3 -I -B scripts/ci/assessment.py " + mode, (hooks/hook).read_text())

    def test_housekeeping_preserves_scope_but_not_full_digest(self):
        before = self.cli("digest")
        self.change("README.md", "Copy edit")
        self.change("docs/memory/progress.md", "Handoff")
        self.change(".github/gam-approval.json", "{}")
        self.change("docs/skills-lock.json", "{}")
        self.change("package.json", '{"version":"1.0.1","scripts":{"dev":"start"}}')
        self.change("package-lock.json", '{"version":"1.0.1","packages":{"":{"version":"1.0.1"}}}')
        self.assertEqual(self.first, self.cli("scope"))
        self.assertNotEqual(before, self.cli("digest"))
        self.cli("staged")
        self.cli("head", ci={})

    def test_source_and_exposure(self):
        self.cli("head")
        self.cli("head", ci={})
        for env in [{"ARTEX_EXPOSURE": ""}, {"ARTEX_EXPOSURE": "studio/example@public-v2"},
                    {"GITHUB_REPOSITORY":"other/fork"}, {"ARTEX_GATE": "[]"}]:
            with self.subTest(env=env):
                self.cli("head", False, env)
        for exposure in ("unknown", "studio/example@unknown", "studio/example@public-v2"):
            self.git("config", "artex.exposure", exposure)
            self.cli("staged", False)
        self.git("config", "artex.exposure", EXPOSURE)
        self.change("src/index.ts", "export const title = 'new';")
        self.cli("staged", False)
        self.cli("head")
        self.assertNotEqual(self.first, self.cli("scope"))

    def test_relevant_and_unclassified_paths_require_review(self):
        for name, value in [
            ("src/api/accounts.ts", "routes"), ("infra/service.yml", "exposure"),
            ("tech/architecture.md", "trust boundary"), ("product/brief.md", "new data"),
            (".github/workflows/ci.yml", "gate"), ("docs/assessment.md", "policy"),
            ("package.json", '{"version":"1.0.0","scripts":{"dev":"changed"}}'),
            ("package-lock.json", '{"version":"1.0.0","packages":{"lib":{"version":"2"}}}'),
            ("unclassified.bin", "unknown")]:
            with self.subTest(path=name):
                self.change(name, value)
                self.cli("staged", False)
                self.git("restore", "--staged", "--", name)
                self.assertEqual(self.first, self.cli("scope"))

    def test_entry_notice_and_enforcement(self):
        self.assertIn("human-approved", self.cli("notice"))
        self.git("config", "artex.gate", "[]")
        self.assertIn("independent closure", self.cli("notice"))
        self.cli("head", False)
        self.cli("staged", False)

    def test_native_version_and_links(self):
        self.change("VERSION", "1.0.0\n")
        first = self.cli("scope")
        self.change("VERSION", "1.0.1\n")
        self.assertEqual(first, self.cli("scope"))
        (self.root / "README.md").symlink_to("src/index.ts")
        self.git("add","README.md")
        self.assertNotEqual(first, self.cli("scope"))
