"""Export a new starter from the committed template. Never change the source."""
from pathlib import Path
import ast
import json
import re
import subprocess
import sys
import tempfile

ROOT = Path(__file__).resolve().parents[2]
TARGETS = ("landing", "web", "ios", "macos", "combined")
NATIVE = {"ios", "macos"}
CI = ".github/workflows/ci.yml"


def run(root, *args):
    subprocess.run(args, cwd=root, check=True)


def pipeline(root, native):
    workflow = root/CI
    prefix, jobs = workflow.read_text().split("\njobs:\n")
    sections = re.split(r"(?m)(?=^  \w+:$)", jobs)
    keep = []
    required = []
    names = []
    for section in sections:
        if not section.strip():
            continue
        key = section.split(":")[0].strip()
        if native and key not in {"secrets","assessment","semgrep","audit","actionlint","apple","gate"}:
            continue
        if not native and key == "apple":
            continue
        if key == "gate":
            section = section.replace("        apple,\n","") if not native else re.sub(r"    needs:.*?    if:", "    needs: ["+", ".join(required)+"]\n    if:", section,flags=re.S)
        else:
            required.append(key)
            names.append(re.search(r"    name: (.+)",section)[1])
        if native:
            section = re.sub(r"      - name: Audit the dependencies.*?      - name: Validate token interoperability", "      - name: Validate token interoperability",section,flags=re.S)
            section = section.replace("      - name: Check OSV and registry status for every locked version","      - name: Check CI actions and the skill snapshot")
            section = section.replace("npm run gitleaks","gitleaks git --redact --log-opts=--all && gitleaks dir --redact")
        keep.append(section)
    workflow.write_text(prefix+"\njobs:\n"+"".join(keep))
    policy = root/"scripts/ci/policy.py"
    policy.write_text(re.sub(r"REQUIRED = \{.*?\n\}", "REQUIRED = {"+", ".join(map(repr,sorted(names)))+"}",policy.read_text(),flags=re.S))


def native_files(root, target):
    for path in ["scripts/lib","src","public","tests","e2e","infra",".husky"]:
        import shutil
        if (root/path).is_dir():
            shutil.rmtree(root/path)
    for path in list(root.glob("*"))+list((root/"scripts").glob("*"))+list((root/".github/workflows").glob("*")):
        if path.is_file() and (path.name in {"package.json","package-lock.json","tsconfig.json",".lighthouserc.json",".env.example"} or
                               path.suffix in {".ts",".js",".mjs",".tsx",".yml"} and path.name not in {"ci.yml","skills.yml",".semgrep.yml","repo-skills.mjs","hygiene.mjs"}):
            path.unlink()
    (root/"VERSION").write_text("0.1.0\n")
    hook = root/".githooks/pre-commit"
    hook.parent.mkdir(exist_ok=True)
    hook.write_text("#!/bin/sh\nset -e\nif git rev-parse --verify HEAD >/dev/null 2>&1; then git show HEAD:scripts/ci/gam_guard.py | python3 -I -B - local; fi\npython3 -B scripts/ci/version.py staged\nnode scripts/repo-skills.mjs --check\n")
    scans = "python3 -B scripts/ci/security.py\nif git rev-parse --verify HEAD >/dev/null 2>&1; then gitleaks git --redact --log-opts=--all; fi\ngitleaks dir --redact\n"
    hook.write_text(hook.read_text()+"""case "$(git symbolic-ref --short HEAD)" in
  main|staging) exit 1 ;;
esac
test "$(git symbolic-ref --short HEAD)" != "$(git config --local --get agent.integration || true)"
git diff --quiet
python3 -B scripts/ci/gates.py staged
python3 -I -B scripts/ci/assessment.py staged
"""+scans)
    hook.chmod(0o755)
    push = root/".githooks/pre-push"
    push.write_text("""#!/bin/sh
set -eu
python3 -B scripts/ci/gates.py push
python3 -I -B scripts/ci/assessment.py head
test -z "$(git status --porcelain)"
node scripts/repo-skills.mjs --check
"""+scans)
    push.chmod(0o755)
    message=root/".githooks/commit-msg"
    message.write_text('#!/bin/sh\npython3 -B scripts/ci/gates.py message "$1"\n')
    message.chmod(0o755)
    note = f"""# {target} project

Follow docs/clean-setup.md. Run `git config --local core.hooksPath .githooks` on clone. Increase VERSION for every commit.
Only {target} is selected. This profile supersedes the web starter, Node package commands and web examples in generic guides.
Use Xcode and Python 3 for the product. Node 24 runs the standalone skill resolver without any packages.
Read docs/assessment.md before committing. For the first commit follow docs/platforms.md.
Use docs/agent-gates.md and supply JSON to `node scripts/repo-skills.mjs --start` on stdin. Require Semgrep 1.190.0 and Gitleaks. Run python3 -B scripts/ci/gates.py for the corresponding gate instead of npm.
Before phase 0 run `python3 -B scripts/ci/protections.py --apply OWNER/REPO` and verify both branches.
After reviewing rule changes use `node scripts/repo-skills.mjs --sync`.
Run `python3 -B scripts/platforms/apple.py verify`, `node scripts/repo-skills.mjs --check`,
`python3 -B -m unittest discover -s scripts/ci` and `python3 -B scripts/ci/advisories.py`.
All CI jobs must pass. Test assistive technology on the selected platform.
Compile with `python3 -B scripts/platforms/apple.py {target}`. Distribution needs separate signing.
The Home screen composes StatusPanel. Feedback owns state transitions. Edit design/tokens/tokens.json for theme changes.
Add a dependency scanner before adopting external packages.
"""
    (root/"README.md").write_text(note)
    (root/"tech/tech-stack.md").write_text(f"# Native stack ({target})\n\nSee [project setup](../README.md) for tools and verification.\n")
    entry = root/"AGENTS.md"
    entry.write_text(note+"\n"+entry.read_text().replace('npm run --silent agent --','node scripts/repo-skills.mjs').replace('npm run verify:full','python3 -B scripts/platforms/apple.py verify'))
    for skill in ("project-context","project-stack","project-design","project-architecture"):
        path = root/".agents/skills"/skill/"SKILL.md"
        path.write_text(path.read_text().split("\n---\n")[0]+"\n---\n\n"+note)


def export(target, dest):
    if target not in TARGETS or dest.exists() or dest.is_relative_to(ROOT):
        raise ValueError("Choose a supported profile and a new path outside the template")
    run(ROOT,"git","diff","--quiet")
    run(ROOT,"git","diff","--cached","--quiet","HEAD")
    dest.mkdir()
    run(ROOT,"git","checkout-index","--all","--prefix="+str(dest)+"/")
    configure(target,dest)


def configure(target,dest):
    sys.path.insert(0,str(ROOT/"scripts/ci"))
    from skills import digest, files
    run(dest,"python3","-B","scripts/ci/skills.py","check")
    # New projects inherit instructions, never an old project's approval.
    (dest/".github/gam-approval.json").unlink(missing_ok=True)
    (dest/".github/review.json").unlink(missing_ok=True)
    (dest/".github/feature.json").unlink(missing_ok=True)
    (dest/"profile.txt").write_text(target+"\n")
    if target != "combined":
        pipeline(dest, target in NATIVE)
        if target in NATIVE:
            native_files(dest,target)
        else:
            import shutil
            shutil.rmtree(dest/"platforms/apple")
            path = dest/".agents/skills/project-context/SKILL.md"
            path.write_text(path.read_text().replace("Apple samples share the token graph.",f"Only the {target} surface is enabled."))
    inventory=dest/"docs/skills-manifest.json"
    text=inventory.read_text()
    manifest=json.loads(text)
    for name in ("project-context","project-stack","project-design","project-architecture"):
        text=text.replace(manifest[name]["sha256"],digest(files(dest/".agents/skills"/name)))
    inventory.write_text(text)
    workflow = dest/CI
    workflow.write_text(workflow.read_text().replace("          python3 -B scripts/platforms/profile.py verify\n",""))
    workflow.write_text(workflow.read_text().replace("      - name: Lint generated profiles\n        run: python3 -B scripts/platforms/profile.py lint\n",""))
    (dest/"scripts/platforms/profile.py").unlink()
    run(dest,"git","init","-q","-b","staging")
    run(dest,"node","scripts/repo-skills.mjs","--sync")
    run(dest,"node","scripts/repo-skills.mjs","--check")
    run(dest,"git","add","-A")
    initial = subprocess.check_output(["git","write-tree"], cwd=dest, text=True).strip()
    run(dest,"git","config","--local","agent.exportTree",initial)


def check_jobs(dest):
    workflow = (dest/CI).read_text()
    jobs = workflow.split("\njobs:\n")[1]
    actual = set(re.findall(r"^    name: (.+)$", jobs, re.M))
    policy = ast.parse((dest/"scripts/ci/policy.py").read_text())
    required = next(ast.literal_eval(stmt.value) for stmt in policy.body
                    if isinstance(stmt, ast.Assign) and stmt.targets[0].id=="REQUIRED")
    if not {"semgrep","ARTEX evidence"} <= actual or not (dest/".semgrep.yml").is_file() or not (dest/".github/workflows/skills.yml").is_file():
        raise ValueError("Missing scanner or owner report")
    if actual != required or "profile.py" in jobs:
        raise ValueError(f"Stale generated workflow {actual ^ required}")


def verify(lint=False):
    with tempfile.TemporaryDirectory() as work:
        for target in TARGETS:
            dest = Path(work)/target
            export(target,dest)
            if (dest/"package.json").exists() != (target not in NATIVE):
                raise ValueError("Unexpected package manager")
            if ("  apple:" in (dest/CI).read_text()) != (target in NATIVE or target=="combined"):
                raise ValueError("Wrong target jobs")
            run(dest,"python3","-B","-m","unittest","discover","-s","scripts/ci")
            entry = subprocess.check_output(
                ["node","scripts/repo-skills.mjs","--start"],cwd=dest,text=True,
                input=json.dumps(dict(runtime="fixture/reader/high",ui="fixture/reader/high",capable=True,
                  clear=True,confidence=1,evidence=["profile fixture"],needs=["question"],
                  findings=[],injection=False)))
            token = re.search(r"--close=[0-9a-f]{64}",entry)
            expected = ".githooks" if target in NATIVE else ".husky/_"
            if not (dest/"docs/clean-setup.md").is_file() or "Local setup incomplete" not in entry or expected not in entry:
                raise ValueError("Missing new-copy setup instructions")
            if not token or "adr-002-styling-approach.md" not in entry or "docs/clean-setup.md" not in entry:
                raise ValueError("Incomplete first session")
            run(dest,"node","scripts/repo-skills.mjs",token[0])
            check_jobs(dest)
            if lint:
                run(dest,"actionlint")
            elif target in NATIVE:
                run(dest,"python3","-B","scripts/platforms/apple.py","verify")
            print("Verified profile",target)


if __name__ == "__main__":
    if sys.argv[1:] in (["verify"],["lint"]):
        verify(sys.argv[1]=="lint")
    elif len(sys.argv)==3:
        export(sys.argv[1],Path(sys.argv[2]).resolve())
    else:
        raise SystemExit("Pass a profile and a new directory, or verify")
