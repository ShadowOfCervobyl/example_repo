import json
from pathlib import Path
import subprocess
import tempfile
import unittest

import version


class VersionTests(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        self.root = Path(temp.name)
        self.git("init", "-q", "-b", "staging")
        self.git("config", "user.name", "Version test")
        self.git("config", "user.email", "test@example.invalid")

    def git(self, *args):
        return subprocess.check_output(["git", *args], cwd=self.root, text=True).strip()

    def stage(self, value, lock=None):
        manifest = {"version": value}
        (self.root / "package.json").write_text(json.dumps(manifest))
        (self.root / "package-lock.json").write_text(json.dumps({
            "version": lock or value, "packages": {"": manifest}}))
        self.git("add", ".")

    def commit(self):
        self.git("commit", "-qm", "test: fixture")
        return self.git("rev-parse", "HEAD")

    def test_index_only_and_release_sizes(self):
        self.stage("0.9.9")
        version.staged(self.root)
        self.commit()
        for value in ("0.9.9", "0.9.8", "01.0.0", "1.2", "1.0.0-rc"):
            self.stage(value)
            with self.assertRaises(ValueError):
                version.staged(self.root)
        self.stage("1.0.0", "0.9.9")
        with self.assertRaises(ValueError):
            version.staged(self.root)
        for value in ("0.9.10", "0.10.0", "1.0.0"):
            self.stage(value)
            version.staged(self.root)
            self.commit()

    def test_later_bump_cannot_hide_unchanged_commit(self):
        self.stage("1.0.0")
        base = self.commit()
        (self.root / "notes.md").write_text("docs")
        self.git("add", ".")
        self.commit()
        self.stage("1.0.1")
        head = self.commit()
        for event in ({"pull_request": {"base": {"sha": base}, "head": {"sha": head}}},
                      {"before": base, "after": head}, {"before": "0"*40, "after": head}):
            with self.assertRaises(ValueError):
                version.ci(self.root, event)

    def test_native_version(self):
        path = self.root / "VERSION"
        path.write_text("0.1.0\n")
        self.git("add", ".")
        base = self.commit()
        with self.assertRaises(ValueError):
            version.staged(self.root)
        path.write_text("0.1.1\n")
        self.git("add", ".")
        version.staged(self.root)
        version.history(self.root, base, self.commit())

    def test_release_boundaries(self):
        from unittest.mock import patch
        self.stage("0.8.0")
        base = self.commit()
        self.git("tag", "v0.8.0")
        self.git("update-ref", "refs/remotes/origin/main", base)
        with patch.dict("os.environ", VISIBILITY="private"):
            version.release(self.root, "v0.8.0", False)
            with self.assertRaises(ValueError):
                version.release(self.root, "v0.8.0", True)
        with patch.dict("os.environ", VISIBILITY="public"), self.assertRaises(ValueError):
            version.release(self.root, "v0.8.0", False)
        self.stage("1.0.1")
        with self.assertRaises(ValueError):
            version.staged(self.root)
        self.stage("1.0.0")
        version.staged(self.root)
        first = self.commit()
        self.git("tag", "v1.0.0")
        self.git("update-ref", "refs/remotes/origin/main", first)
        version.release(self.root, "v1.0.0", True)
        self.git("tag", "v1.0.1")
        with self.assertRaises(ValueError):
            version.release(self.root, "v1.0.1", True)
        self.stage("1.0.1")
        last = self.commit()
        self.git("tag", "-f", "v1.0.1")
        self.git("update-ref", "refs/remotes/origin/main", last)
        version.release(self.root, "v1.0.1", True)
        version.ci(self.root, {"before": base, "after": last})
        with self.assertRaises(ValueError):
            version.ci(self.root, {"pull_request": {"base": {"sha": base}, "head": {"sha": last}}})
        with patch.dict("os.environ", RELEASE_SHA=first), self.assertRaises(ValueError):
            version.release(self.root, "v1.0.1", True)
        self.git("tag", "-f", "v1.0.0", base)
        with self.assertRaises(ValueError):
            version.release(self.root, "v1.0.1", True)
