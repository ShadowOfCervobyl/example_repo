"""Use the pinned scanner locally and in CI. Fail closed even without findings."""

import subprocess
import sys


def scan():
    version = (
        subprocess.check_output(
            [
                "semgrep",
                "scan",
                "--disable-version-check",
                "--metrics=off",
                "--version",
            ],
            text=True,
        )
        .strip()
        .splitlines()[0]
    )
    if version != "1.190.0":
        raise SystemExit("Install semgrep==1.190.0")
    subprocess.run(
        [
            "semgrep",
            "scan",
            "--config=.semgrep.yml",
            "--metrics=off",
            "--disable-version-check",
            "--disable-nosem",
            "--strict",
            "--error",
            "--quiet",
            ".",
        ],
        check=True,
    )


if __name__ == "__main__":
    scan()
    if "--all" in sys.argv:
        for command in [
            ["npm", "run", "gitleaks"],
            ["npm", "audit", "--audit-level=low"],
            ["python3", "-B", "scripts/ci/skills.py", "check"],
        ]:
            subprocess.run(command, check=True)
