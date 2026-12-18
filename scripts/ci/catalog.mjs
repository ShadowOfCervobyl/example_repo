import { execFileSync } from "node:child_process";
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
    execFileSync(process.platform === "win32" ? "python" : "python3", ["-I", "-B", "-", "local"], {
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
    execFileSync(
      process.platform === "win32" ? "python" : "python3",
      ["-B", "scripts/ci/skills.py", "check"],
      { stdio: "inherit" },
    );
  }
}

export function preflight(args) {
  if (args.includes("--start") && existsSync("docs/skills-manifest.json")) {
    if (process.stdin.isTTY)
      throw new Error("Supply model and task JSON on stdin per docs/agent-gates.md");
    const decision = JSON.parse(
      execFileSync(
        process.platform === "win32" ? "python" : "python3",
        ["-B", "scripts/ci/gates.py", "route"],
        { input: readFileSync(0), encoding: "utf8" },
      ),
    );
    args.push(...decision.skills.map((name) => "--skill=" + name));
    const notice = execFileSync(
      process.platform === "win32" ? "python" : "python3",
      ["-I", "-B", "scripts/ci/assessment.py", "notice"],
      { encoding: "utf8" },
    );
    if (args.includes("--evidence")) process.stderr.write(notice);
    else process.stdout.write(notice);
  }
}
