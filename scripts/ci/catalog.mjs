import { execFileSync, spawnSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";

function transition(script) {
  const verifier = readFileSync(script);
  if (
    createHash("sha256").update(verifier).digest("hex") !==
    "ac6542b1cea7171a0d84e9b0120dffe4230d6ff8d479ead708c2e17838280666"
  )
    throw new Error("Migration verifier changed");
  return verifier;
}

export function approved(currentRevision, git) {
  const script = "scripts/ci/gam_guard.py";
  if (!currentRevision() || !git("ls-tree", "HEAD", "--", script)) return true;
  const source =
    currentRevision() === "875d7ef9a4e2ce0eed5d586f1c6936d68326b397"
      ? transition(script)
      : execFileSync("git", ["show", "HEAD:" + script]);
  try {
    execFileSync(python, ["-I", "-B", "-", "local"], {
      input: source,
      stdio: ["pipe", "ignore", "inherit"],
    });
    return true;
  } catch {
    process.exitCode = 1;
    return false;
  }
}

export function verifyCatalog(currentRevision, git) {
  if (
    existsSync("docs/skills-manifest.json") ||
    (currentRevision() && git("ls-tree", "HEAD", "--", "docs/skills-manifest.json"))
  ) {
    execFileSync(python, ["-B", "scripts/ci/skills.py", "check"], { stdio: "inherit" });
  }
}

const python = process.platform === "win32" ? "python" : "python3";

// Give actionable errors before reading Git state or invoking a Python policy.
export function entryAvailable(args) {
  if (!args.includes("--start") && args[0] !== "--reader") return true;
  const message = (reason) => {
    console.error("Local setup blocked. " + reason + " See docs/clean-setup.md.");
    process.exitCode = 1;
    return false;
  };
  const options = { stdio: "ignore", timeout: 6000 };
  if (
    !existsSync(".git") ||
    spawnSync("git", ["rev-parse", "--show-toplevel"], options).status !== 0
  )
    return message("Run from the root of a trusted Git clone or profile export.");
  if (
    spawnSync(
      python,
      ["-I", "-B", "-c", "import sys; sys.exit(sys.version_info < (3, 10))"],
      options,
    ).status !== 0
  )
    return message("Install Python 3.10+ and check PATH.");
  return true;
}

export function preflight(args) {
  let checks = "";
  if (args.includes("--start") && existsSync("docs/skills-manifest.json")) {
    if (process.stdin.isTTY)
      throw new Error("Supply model and task JSON on stdin per docs/agent-gates.md");
    const decision = JSON.parse(
      execFileSync(python, ["-B", "scripts/ci/gates.py", "route"], {
        input: readFileSync(0),
        encoding: "utf8",
      }),
    );
    checks = "Required work includes " + decision.tools.join(", ") + ".\n";
    args.push(...decision.skills.map((name) => "--skill=" + name));
  }
  if (
    (!args.includes("--start") && args[0] !== "--reader") ||
    !existsSync("docs/skills-manifest.json")
  )
    return "";
  const check = (script, mode) =>
    execFileSync(python, ["-I", "-B", "scripts/ci/" + script, mode], { encoding: "utf8" });
  const notice = check("setup_check.py", "--notice") + check("assessment.py", "notice") + checks;
  if (args.includes("--evidence") || args[0] === "--reader") process.stderr.write(notice);
  else process.stdout.write(notice);
  return notice;
}
