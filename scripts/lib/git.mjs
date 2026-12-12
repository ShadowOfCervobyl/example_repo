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

/**
 * The top folder of the git checkout that holds `folder`, so that a check run from a subfolder
 * reads and compares the same files as from the top. Throws outside a git checkout.
 */
export function topLevel(folder, env = process.env) {
  return git(folder, ["rev-parse", "--show-toplevel"], env).replace(/\r?\n$/, "");
}

/** The tracked and unignored files under `root` (paths relative to it), each once, sorted. */
export function listFiles(root, env = process.env) {
  const output = git(root, ["ls-files", "-z", "--cached", "--others", "--exclude-standard"], env);
  return [...new Set(output.split("\0").filter((path) => path !== ""))].sort();
}

/** The useful part of a failed git call: its stderr, else the error message. */
export function gitError(error) {
  const stderr = String(error.stderr ?? "").trim();
  return stderr === "" ? error.message : stderr;
}
