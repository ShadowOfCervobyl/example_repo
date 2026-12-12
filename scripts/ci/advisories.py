"""Check public npm coordinates against current registry and OSV records."""
import concurrent.futures
import json
from pathlib import Path
import time
from urllib.parse import quote
from urllib.request import Request, urlopen


def fetch(url, payload=None):
    data = None if payload is None else json.dumps(payload).encode()
    for attempt in range(4):
        try:
            request = Request(url, data, headers={"Content-Type": "application/json"})
            with urlopen(request, timeout=20) as response:
                return json.load(response)
        except (OSError, ValueError):
            if attempt == 3:
                raise
            time.sleep(2**attempt)


def packages(lock):
    entries = set()
    for path, entry in lock["packages"].items():
        if not path:
            continue
        if entry.get("deprecated"):
            raise ValueError(f"Deprecated lock entry at {path}")
        source = entry.get("resolved", "")
        if entry.get("inBundle") and not source:
            parent = path.rsplit("/node_modules/", 1)[0]
            source = lock["packages"][parent].get("resolved", "")
        if not source.startswith("https://registry.npmjs.org/"):
            raise ValueError(f"Configure a private advisory source for {path}")
        name = entry.get("name", path.split("node_modules/")[-1])
        entries.add((name, entry["version"]))
    if not entries:
        raise ValueError("Empty dependency inventory")
    return sorted(entries)


def registry(pair):
    name, version = pair
    record = fetch(f"https://registry.npmjs.org/{quote(name, safe='@')}/{quote(version)}")
    if record.get("name") != name or record.get("version") != version:
        raise ValueError(f"Unverified dependency {name}@{version}")
    if record.get("deprecated"):
        raise ValueError(f"Deprecated dependency {name}@{version}")


def check_batch(batch, ecosystem="npm"):
    queries = [{"package":{"ecosystem":ecosystem, "name":n},"version":v} for n,v in batch]
    results = fetch("https://api.osv.dev/v1/querybatch", {"queries":queries})["results"]
    if len(results) != len(batch):
        raise ValueError("Incomplete OSV response")
    findings = []
    for pair, result in zip(batch, results):
        if result.get("next_page_token"):
            raise ValueError(f"Additional OSV findings for {pair}")
        for issue in result.get("vulns", []):
            findings.append(f"{pair}: https://osv.dev/vulnerability/{issue['id']}")
    if findings:
        raise ValueError("\n".join(findings))


def actions(workflow):
    import re
    pins = {}
    uses = re.findall(r"^\s*(?:-\s*)?uses:\s*(\S+)([^\n]*)", workflow, re.M)
    for pin, comment in uses:
        name, _, commit = pin.partition("@")
        if not re.fullmatch(r"[a-f0-9]{40}",commit):
            raise ValueError(f"Unpinned action {name}")
        tag = re.fullmatch(r"\s*#\s*v?(\d+\.\d+\.\d+)\s*",comment)
        if tag:
            pins[pin] = (name,tag.group(1))
    if not uses or any(pin not in pins for pin,_ in uses):
        raise ValueError("Missing version metadata on an action pin")
    return sorted(set(pins.values()))


if __name__ == "__main__":
    pins = actions(Path(".github/workflows/ci.yml").read_text())
    check_batch(pins, "GitHub Actions")
    print(f"Checked {len(pins)} CI action versions against OSV")
    if not Path("package-lock.json").exists() and Path("profile.txt").exists() and Path("profile.txt").read_text().strip() in {"ios","macos"}:
        if list(Path(".").rglob("Package.resolved")) or Path("package.json").exists():
            raise ValueError("Configure dependency checks for the new package manager")
        raise SystemExit(0)
    locked = packages(json.loads(Path("package-lock.json").read_text()))
    for index in range(0,len(locked),100):
        check_batch(locked[index:index+100])
    with concurrent.futures.ThreadPoolExecutor(max_workers=10) as pool:
        list(pool.map(registry, locked))
    print(f"Checked {len(locked)} exact npm versions against OSV and npm")
