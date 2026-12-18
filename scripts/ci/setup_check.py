"""Local prerequisites only. Do not execute hooks, load user shell files or grant approval."""
import json
import os
from pathlib import Path
import re
import subprocess
import sys

HOOKS = ("pre-commit", "commit-msg", "pre-push")
WRAPPER = b'#!/usr/bin/env sh\n. "$(dirname "$0")/h"'


def run(args, env=None, timeout=6):
    try:
        result = subprocess.run(args, stdin=subprocess.DEVNULL, stdout=subprocess.PIPE,
                                stderr=subprocess.DEVNULL, timeout=timeout, env=env, check=True)
        return result.stdout.decode().strip()
    except (OSError, subprocess.SubprocessError, UnicodeError):
        return ""


def probe(name, *args):
    # npm prepends project-local bins. Only probe tools on the host's absolute PATH.
    root = Path.cwd()
    paths = [p for p in os.get_exec_path() if Path(p).is_absolute()
             and not Path(p).resolve().is_relative_to(root)]
    env = {k: os.environ[k] for k in ("HOME", "USERPROFILE", "SystemRoot", "PATHEXT",
            "LOCALAPPDATA", "APPDATA", "TMPDIR", "TEMP", "TMP") if k in os.environ}
    if name == "xcrun" and "DEVELOPER_DIR" in os.environ:
        env["DEVELOPER_DIR"] = os.environ["DEVELOPER_DIR"]
    env.update(PATH=os.pathsep.join(paths), npm_config_logs_max="0",
               npm_config_update_notifier="false", npm_config_offline="true")
    # Cold starts of the scanner can take longer than the small CLI probes.
    return run([name, *args], env, timeout=20 if name == "semgrep" else 6)


def installed(path, executable=True):
    try:
        return (path.is_file() and path.stat().st_size > 0
                and os.access(path, os.R_OK | (os.X_OK if executable else 0)))
    except OSError:
        return False


def hook_file(path, executable=False):
    return installed(path, executable) and path.resolve() == path.absolute()


def browser():
    """Check the selected Chromium executable without launching a browser or loading JS."""
    override = os.getenv("CHROME_PATH")
    if override:
        return installed(Path(override))
    core = Path("node_modules/playwright-core")
    try:
        records = json.loads((core / "browsers.json").read_bytes())["browsers"]
        rev = next(row["revision"] for row in records if row["name"] == "chromium-headless-shell")
        if not re.fullmatch(r"[0-9]+", rev):
            return False
    except (OSError, StopIteration, KeyError, TypeError, ValueError):
        return False
    if sys.platform == "darwin":
        cache = Path.home() / "Library/Caches"
    elif sys.platform == "win32":
        cache = Path(os.getenv("LOCALAPPDATA", Path.home() / "AppData/Local"))
    else:
        cache = Path(os.getenv("XDG_CACHE_HOME", Path.home() / ".cache"))
    custom = os.getenv("PLAYWRIGHT_BROWSERS_PATH")
    base = core / ".local-browsers" if custom == "0" else Path(custom or cache / "ms-playwright")
    folder = base / ("chromium_headless_shell-" + rev)
    return any(installed(path) for name in ("chrome-headless-shell", "headless_shell")
               for suffix in ("", ".exe") for path in folder.glob("*/" + name + suffix))


def hooks(web):
    expected = ".husky/_" if web else ".githooks"
    repair = "npm run prepare" if web else "git config --local core.hooksPath .githooks"
    if run(["git", "config", "--get", "core.hooksPath"]) != expected:
        yield f"Check core.hooksPath. Expected {expected}. After review run {repair}."
    if web:
        if os.getenv("HUSKY") == "0":
            yield "HUSKY=0 disables hooks. Unset it and run npm run prepare."
        loader = Path(".husky/_/h")
        original = Path("node_modules/husky/husky")
        if (not hook_file(loader) or not installed(original, False)
                or loader.read_bytes() != original.read_bytes()):
            yield "Restore the Husky loader with npm ci in a trusted clone."
    for hook in HOOKS:
        path = Path(expected) / hook
        if web and not hook_file(Path(".husky") / hook):
            yield f"Restore the reviewed .husky/{hook} script."
        if not hook_file(path, True) or (web and path.read_bytes().strip() != WRAPPER):
            action = repair if web else "restore the reviewed executable from Git"
            yield f"Check {expected}/{hook} and {action}."


def dependencies():
    binaries = ("husky", "lint-staged", "tsc", "playwright", "eslint", "prettier", "next", "vitest", "knip")
    if not installed(Path("package-lock.json"), False) or not all(
            installed(Path("node_modules/.bin") / name) for name in binaries):
        return False
    package = json.loads(Path("package.json").read_bytes())
    for group in ("dependencies", "devDependencies"):
        names = package.get(group, {})
        if not isinstance(names, dict):
            return False
        for name in names:
            if not re.fullmatch(r"(?:@[a-zA-Z0-9_-][\w.-]*/)?[a-zA-Z0-9_-][\w.-]*", name):
                return False
            if not installed(Path("node_modules") / name / "package.json", False):
                return False
    return True


def issues():
    if sys.version_info < (3, 10):
        return ["Select Python 3.10+ as python3."]
    top = run(["git", "rev-parse", "--show-toplevel"])
    if not top or Path(top).resolve() != Path.cwd():
        return ["Use the root of a trusted Git clone or profile export."]
    web = Path("package.json").is_file()
    if web == Path("VERSION").is_file():
        return ["Restore the project metadata from a clean clone or export."]
    missing = list(hooks(web))
    node = re.fullmatch(r"v(\d+)\.(\d+)\.\d+", probe("node", "--version"))
    if not node or not ((int(node[1]) == 24 and int(node[2]) >= 15) or int(node[1]) >= 26):
        missing.append("Select Node 24.15+ in the Node 24 series.")
    if not re.fullmatch(r"v?\d+\.\d+\.\d+", probe("gitleaks", "version")):
        missing.append("Install Gitleaks and check PATH.")
    if probe("semgrep", "scan", "--disable-version-check", "--metrics=off", "--version") != "1.190.0":
        missing.append("Could not confirm Semgrep 1.190.0. Check PATH and retry its version command (20s limit).")
    if web:
        npm = re.fullmatch(r"(\d+)\.\d+\.\d+", probe("npm", "--version"))
        if not npm or int(npm[1]) < 11:
            missing.append("Select npm 11 or later.")
        if not dependencies():
            missing.append("Check the lockfile and run npm ci with development dependencies.")
        if not browser():
            missing.append("Check CHROME_PATH or run npx playwright install chromium after npm ci.")
    profile = Path("profile.txt")
    source = Path("scripts/platforms/profile.py").is_file()
    target = profile.read_text().strip() if profile.is_file() else None
    apple = any(path.is_file() for path in Path("platforms/apple").glob("*.swift"))
    valid = {"web", "landing", "combined"} if web else {"ios", "macos"}
    if source:
        if profile.exists() or not web or not apple:
            missing.append("Restore the template or choose a fresh profile export.")
    elif target not in valid or apple != (target in {"ios", "macos", "combined"}):
        missing.append("Check profile.txt against the exported project.")
    for sdk, targets in (("macosx", {"macos", "combined"}), ("iphonesimulator", {"ios", "combined"})):
        if target in targets and not probe("xcrun", "--sdk", sdk, "--show-sdk-path"):
            missing.append(f"Verify the {sdk} SDK with Xcode on a Mac.")
    return missing


if __name__ == "__main__":
    try:
        problems = issues()
    except (OSError, ValueError, RuntimeError, TypeError, AttributeError):
        problems = ["Could not verify local files and tools. Inspect the checkout and PATH."]
    if problems:
        print("Local setup incomplete. Report these items before implementation. "
              "Limit work to setup and read-only review. See docs/clean-setup.md.")
        for item in problems:
            print("- " + item)
    else:
        print("Local setup checks passed. Delivery checks still required. See docs/clean-setup.md.")
    sys.exit(1 if problems and sys.argv[1:] != ["--notice"] else 0)
