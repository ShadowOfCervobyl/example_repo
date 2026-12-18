"""Offline behavior checks for local startup. Never run a fixture hook."""
import json
import os
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

import setup_check as setup


class Setup(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory(prefix="starter copy ")
        self.addCleanup(work.cleanup)
        self.root = Path(work.name).resolve()
        prior = Path.cwd()
        self.addCleanup(os.chdir, prior)
        os.chdir(self.root)
        clean = {k: v for k, v in os.environ.items() if not k.startswith("GIT_")}
        clean.update(GIT_CONFIG_GLOBAL=os.devnull, GIT_CONFIG_NOSYSTEM="1")
        isolate = patch.dict(os.environ, clean, clear=True)
        isolate.start()
        self.addCleanup(isolate.stop)
        subprocess.run(["git", "init", "-q", "-b", "staging"], check=True)
        env = patch.dict(os.environ, {"HUSKY": "1", "CHROME_PATH": str(self.root / "browser")})
        env.start()
        self.addCleanup(env.stop)
        self.versions = {"npm": "11.12.1", "node": "v24.15.0", "semgrep": "1.190.0",
                         "gitleaks": "8.30.0", "xcrun": "/sdk"}
        probe = patch.object(setup, "probe", side_effect=lambda name, *args: self.versions.get(name, ""))
        self.tool = probe.start()
        self.addCleanup(probe.stop)

    def put(self, path, text="exit 9\n", mode=0o755):
        file = Path(path)
        file.parent.mkdir(exist_ok=True, parents=True)
        file.write_text(text)
        file.chmod(mode)
        return file

    def hooks(self, folder):
        subprocess.run(["git", "config", "--local", "core.hooksPath", folder], check=True)

    def web(self):
        self.put("profile.txt", "web")
        self.put("package.json", '{"devDependencies":{"@playwright/test":"1.x"}}')
        self.put("node_modules/@playwright/test/package.json", "{}")
        self.put("package-lock.json", "{}")
        self.put("browser")
        for tool in ("lint-staged", "tsc", "playwright", "husky", "next", "eslint", "prettier", "vitest", "knip"):
            self.put("node_modules/.bin/" + tool)
        self.put("node_modules/husky/husky", "test loader")
        self.put(".husky/_/h", "test loader", 0o644)
        for hook in setup.HOOKS:
            self.put(".husky/" + hook, "touch hook-ran\n", 0o644)
            self.put(".husky/_/" + hook, '#!/usr/bin/env sh\n. "$(dirname "$0")/h"')
        self.hooks(".husky/_")

    def test_web_ready_and_read_only(self):
        self.web()
        before = Path(".git/config").read_bytes()
        self.assertEqual(setup.issues(), [])
        self.assertEqual(Path(".git/config").read_bytes(), before)
        self.assertFalse(Path("hook-ran").exists())

    def test_web_repair_and_effective_path(self):
        self.web()
        self.hooks(".git/hooks")
        self.assertIn("core.hooksPath", " ".join(setup.issues()))
        self.hooks(".husky/_")
        for path in [".husky/_/pre-push", ".husky/_/h", ".husky/pre-commit",
                     ".husky/commit-msg", "node_modules/.bin/lint-staged", "browser"]:
            with self.subTest(path=path):
                p = Path(path)
                original = p.read_bytes()
                p.write_bytes(b"")
                self.assertTrue(setup.issues())
                p.write_bytes(original)
                self.assertFalse(setup.issues())
        Path(".husky/_/commit-msg").chmod(0o644)
        self.assertIn("commit-msg", " ".join(setup.issues()))
        Path(".husky/_/commit-msg").chmod(0o755)
        self.put(".husky/_/pre-push", "exit 0")
        self.assertIn("pre-push", " ".join(setup.issues()))

    def test_versions_disabled_and_missing_tools(self):
        self.web()
        self.versions.update(node="v24.14.9", npm="10.9.9", gitleaks="", semgrep="1.190.1")
        with patch.dict(os.environ, HUSKY="0"):
            output = " ".join(setup.issues())
        for hint in ("Node", "npm", "Gitleaks", "1.190.0", "HUSKY=0"):
            self.assertIn(hint, output)

    def test_native_unborn_and_recovery(self):
        self.put("VERSION", "0.1.0")
        self.put("platforms/apple/Starter.swift")
        self.put("profile.txt", "ios")
        for hook in setup.HOOKS:
            self.put(".githooks/" + hook)
        self.assertIn(".githooks", " ".join(setup.issues()))
        self.hooks(".githooks")
        self.assertEqual(setup.issues(), [])
        self.assertNotIn("npm", [call.args[0] for call in self.tool.call_args_list])
        Path(".githooks/pre-push").chmod(0o644)
        self.versions["xcrun"] = ""
        output = " ".join(setup.issues())
        self.assertIn("pre-push", output)
        self.assertIn("Xcode", output)

    def test_no_checkout_or_partial_copy(self):
        self.assertTrue(setup.issues())
        (self.root / "nested").mkdir()
        os.chdir("nested")
        self.assertIn("Git", " ".join(setup.issues()))
        self.tool.assert_not_called()

    def test_partial_install(self):
        self.web()
        for file in ("node_modules/.bin/next", "node_modules/@playwright/test/package.json"):
            with self.subTest(file=file):
                p = Path(file)
                data = p.read_bytes()
                p.write_bytes(b"")
                self.assertIn("npm ci", " ".join(setup.issues()))
                p.write_bytes(data)
                self.assertEqual(setup.issues(), [])

    def test_combined_requires_both_sdks(self):
        self.web()
        self.put("platforms/apple/Starter.swift")
        self.put("profile.txt", "combined")
        self.assertEqual(setup.issues(), [])
        sdks = {c.args[2] for c in self.tool.call_args_list if c.args[0] == "xcrun"}
        self.assertEqual(sdks, {"macosx", "iphonesimulator"})
        for sdk in sdks:
            with self.subTest(sdk=sdk):
                self.tool.side_effect = lambda name, *args: "" if sdk in args else self.versions[name]
                self.assertIn(sdk, " ".join(setup.issues()))

    def test_profile_identity(self):
        self.web()
        Path("profile.txt").unlink()
        self.put("platforms/apple/Starter.swift")
        self.assertIn("profile.txt", " ".join(setup.issues()))
        self.put("scripts/platforms/profile.py")
        self.assertEqual(setup.issues(), [])
        Path("scripts/platforms/profile.py").unlink()
        for marker in ("", "web", "ios", "unexpected"):
            with self.subTest(marker=marker):
                self.put("profile.txt", marker)
                self.assertIn("profile.txt", " ".join(setup.issues()))
        self.put("profile.txt", "combined")
        self.assertEqual(setup.issues(), [])
        app = Path("platforms/apple/Starter.swift").rename("platforms/apple/ProductApp.swift")
        self.assertEqual(setup.issues(), [])
        app.unlink()
        self.assertIn("profile.txt", " ".join(setup.issues()))

    def test_old_python(self):
        self.web()
        with patch.object(setup.sys, "version_info", (3, 8)):
            self.assertIn("Python 3.10", " ".join(setup.issues()))
        self.tool.assert_not_called()

    def test_browser_cache(self):
        self.put("node_modules/playwright-core/browsers.json", json.dumps({
            "browsers": [{"name": "chromium-headless-shell", "revision": "42"}]}))
        with patch.dict(os.environ, PLAYWRIGHT_BROWSERS_PATH="cache", CHROME_PATH=""):
            self.put("cache/chromium_headless_shell-41/chrome-linux/chrome-headless-shell")
            self.assertFalse(setup.browser())
            self.put("cache/chromium_headless_shell-42/chrome-linux/chrome-headless-shell")
            self.assertTrue(setup.browser())


class Probes(unittest.TestCase):
    def test_bounded_failure(self):
        for error in (OSError(), subprocess.TimeoutExpired("probe", 1)):
            with patch("setup_check.subprocess.run", side_effect=error) as call:
                self.assertEqual(setup.probe("node", "--version"), "")
                self.assertGreater(call.call_args.kwargs["timeout"], 0)
                self.assertIs(call.call_args.kwargs["stdin"], subprocess.DEVNULL)

    def test_scanner_cold_start_budget(self):
        with patch("setup_check.subprocess.run", side_effect=subprocess.TimeoutExpired("probe", 20)) as call:
            self.assertEqual(setup.probe("semgrep", "--version"), "")
            self.assertEqual(call.call_args.kwargs["timeout"], 20)

    def test_cli_no_git(self):
        with tempfile.TemporaryDirectory() as work:
            result = subprocess.run([sys.executable, "-I", "-B", str(Path(setup.__file__).resolve())],
                                    cwd=work, text=True, capture_output=True)
            self.assertEqual(result.returncode, 1)
            self.assertIn("docs/clean-setup.md", result.stdout)
            self.assertIn("Git", result.stdout)
            self.assertNotIn("Traceback", result.stderr)
