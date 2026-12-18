"""Fail closed on an incomplete build or a warning from any contributing job."""
import json
import os
import re
import subprocess
import time
from datetime import datetime, timezone

REQUIRED = {
    "secrets", "ARTEX evidence", "semgrep", "audit", "quality", "unit and coverage", "integration",
    "dead code", "smoke e2e with axe", "build", "docs check",
    "workflow lint", "lighthouse", "Apple platforms", "full verification",
}
ISSUE = re.compile(
    r"##\[(?:warning|error)\]|::(?:warning|error)(?: |::)|⚠|"
    r"\b(?:npm|yarn|pnpm) (?:warn|error)\b|\bDeprecationWarning\b|"
    r"\b(?:warning|error):\s|^\s*\[warn\]|^\s*(?:WARN|WARNING|ERROR)\s|^\s*\(!\) |"
    r"\b(?:is deprecated|has been deprecated|deprecated dependency)\b|"
    r"\b[1-9]\d* (?:warnings?|errors?|skipped|failed|flaky)\b", re.I
)


def issues(log):
    clean = re.sub(r"\x1b\[[0-9;]*m", "", log)
    return [i for i, line in enumerate(clean.splitlines(), 1)
            if ISSUE.search(re.sub(r"^\d{4}-\d\d-\d\dT\S+ ", "", line))]


def validate(jobs):
    actual = {j["name"] for j in jobs}
    if actual != REQUIRED or len(jobs) != len(REQUIRED):
        raise ValueError(f"Unexpected job set: {actual ^ REQUIRED}")
    for job in jobs:
        if job["conclusion"] != "success":
            raise ValueError(f'{job["name"]} did not pass')
        if not job.get("steps"):
            raise ValueError(f'{job["name"]}: no step evidence')
        for step in job["steps"]:
            diagnostic = (job["name"] == "smoke e2e with axe"
                          and step["name"] == "Keep the traces of failed tests"
                          and step["conclusion"] == "skipped")
            if step["conclusion"] != "success" and not diagnostic:
                raise ValueError(f'{job["name"]}: incomplete step {step["name"]}')


def run_step(script):
    """Check output in the producing runner, before a log archive exists."""
    with subprocess.Popen(
        ["bash","--noprofile","--norc","-eo","pipefail",script],
        stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, errors="replace"
    ) as process:
        flagged = []
        for number, line in enumerate(process.stdout, 1):
            print(line, end="", flush=True)
            if issues(line):
                flagged.append(number)
        status = process.wait()
    if status:
        raise SystemExit(status)
    if flagged:
        raise ValueError(f"Unclean step output on lines {flagged[:10]}")


def request(endpoint):
    for attempt in range(6):
        result = subprocess.run(
            ["gh", "api", f'repos/{os.environ["GITHUB_REPOSITORY"]}/{endpoint}'],
            capture_output=True, text=True, errors="replace", timeout=60,
        )
        if result.returncode == 0:
            return json.loads(result.stdout)
        time.sleep(2 ** attempt)
    raise RuntimeError(f"Cannot verify {endpoint}")


def check_run():
    run = os.environ["GITHUB_RUN_ID"]
    current = os.environ["GATE_NAME"]
    jobs = request(f"actions/runs/{run}/jobs?filter=latest&per_page=100")["jobs"]
    jobs = [job for job in jobs if job["name"] != current]
    validate(jobs)
    for job in jobs:
        check_id = job["check_run_url"].split("/")[-1]
        notes = request(f"check-runs/{check_id}/annotations?per_page=100")
        if len(notes) >= 100 or any(note["annotation_level"] in ("failure", "warning") for note in notes):
            raise ValueError(f'{job["name"]}: inspect check annotations')
    print(f"Verified {len(jobs)} job results, step output checks and annotations")


def promotion(sha, live=True):
    if live and request("git/ref/heads/staging")["object"]["sha"] != sha:
        raise ValueError("The proposed revision is not the current staging tip")
    runs = request(f"actions/workflows/ci.yml/runs?branch=staging&event=push&head_sha={sha}")
    run = runs["workflow_runs"][0]
    age = datetime.now(timezone.utc) - datetime.fromisoformat((run.get("run_started_at") or run["created_at"]).replace("Z","+00:00"))
    if run["conclusion"] != "success" or not 0 <= age.total_seconds() <= 86400:
        raise ValueError("Require successful staging CI within 24 hours")
    jobs = request(f'actions/runs/{run["id"]}/jobs?filter=latest&per_page=100')["jobs"]
    validate([j for j in jobs if j["name"] != "staging verified"])
    if [j["conclusion"] for j in jobs if j["name"] == "staging verified"] != ["success"]:
        raise ValueError("Missing staging verification")
    print("Eligible staging revision", sha)


if __name__ == "__main__":
    import sys
    if len(sys.argv) == 3 and sys.argv[1] == "--step":
        run_step(sys.argv[2])
    elif len(sys.argv) == 2:
        promotion(sys.argv[1], live=os.environ.get("GITHUB_REF")!="refs/heads/main" or os.environ.get("GITHUB_EVENT_NAME")!="push")
    else:
        check_run()
