// Runs git for the check scripts.
import { execFileSync } from "node:child_process";

/** git's stdout for `args`, run in `root`. Throws when git fails. */
export function git(root, args, env = process.env) {
  return execFileSync("git", args, {
    cwd: root,
    env,
    encoding: "utf8",
    maxBuffer: 256 * 1024 * 1024,
    stdio: ["ignore", "pipe", "pipe"],
  });
}

/** Like git(), but undefined when git fails. */
export function tryGit(root, args, env = process.env) {
  try {
    return git(root, args, env);
  } catch {
    return undefined;
  }
}

/** The useful part of a failed git call: its stderr, else the error message. */
export function gitError(error) {
  const stderr = String(error.stderr ?? "").trim();
  return stderr === "" ? error.message : stderr;
}
