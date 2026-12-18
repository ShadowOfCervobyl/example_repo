"""Answer independent, read-only questions over one local Codex stdio connection."""
import argparse
import json
import re
from pathlib import Path
import subprocess
import sys
import time

ROOT = Path(__file__).resolve().parents[1]


def catalog_args(home, root):
    """Opt out of personal skill discovery for this process only."""
    local = (root / ".agents/skills").resolve()
    entries = set()
    for path in (home / ".agents/skills").glob("*/SKILL.md"):
        target = path.resolve()
        if path.is_file() and not target.is_relative_to(local):
            entries.add("{path=" + json.dumps(str(target), ensure_ascii=False) + ",enabled=false}")
    return ["-c", "skills.config=[" + ",".join(sorted(entries)) + "]"] if entries else []


def resolve(*args):
    return json.loads(subprocess.check_output(
        ["node", "scripts/repo-skills.mjs", *args], cwd=ROOT, text=True,
    ))


def read_question(client, line, routed=()):
    selection, sep, text = line.partition("\t")
    skills = dict.fromkeys([*routed, *(selection.split(",") if sep else [])])
    session = resolve("--reader", *("--skill=" + name for name in skills))
    token = session["close"]
    if not re.fullmatch(r"--close=[0-9a-f]{64}", token):
        raise RuntimeError("Invalid close token")
    try:
        prompt = "Read-only guidance. No tools or actions. Lead with the answer. Use the fewest words that preserve the decision, test and risk. Flag missing evidence.\n"
        answer, _, _, _ = client.ask(ROOT, text if sep else line, session["context"] + prompt)
    finally:
        report = resolve(token)
        if report.get("unchanged") is not True or report.get("hygiene") != {"duplicates": [], "artifacts": []}:
            raise RuntimeError("Read-only verification failed")
    return answer


class Client:
    def __init__(self, process, expected=None):
        self.expected = expected
        self.process = process
        self.sequence = 0
        self.request("initialize", {"clientInfo": {"name": "gam_reader", "version": "1.0"}})
        self.send({"method": "initialized", "params": {}})

    def send(self, message):
        print(json.dumps(message), file=self.process.stdin, flush=True)

    def receive(self):
        line = self.process.stdout.readline()
        if not line:
            raise RuntimeError("Codex disconnected")
        event = json.loads(line)
        if "id" in event and "method" in event:
            self.send({"id": event["id"], "error": {"code": -32601, "message": "Read only"}})
            raise RuntimeError("Interactive operation requested. Use the normal agent.")
        return event

    def request(self, method, params):
        self.sequence += 1
        self.send({"id": self.sequence, "method": method, "params": params})
        while True:
            event = self.receive()
            if event.get("id") == self.sequence:
                if "error" in event:
                    raise RuntimeError("Codex rejected " + method)
                return event["result"]

    def ask(self, root, question, context):
        start = time.monotonic()
        result = self.request("thread/start", {
            "cwd": str(root), "ephemeral": True, "sandbox": "read-only",
            "approvalPolicy": "never",
        })
        thread = result["thread"]["id"]
        try:
            if self.expected:
                provider, model, effort = self.expected.split("/")
                if (result.get("modelProvider"), result.get("model"), result.get("reasoningEffort")) != (provider, model, effort):
                    raise RuntimeError("Reader provider, model or effort differs from confirmed settings. Recheck the UI.")
            self.request("turn/start", {"threadId": thread, "input": [
                {"type": "text", "text": context + "\n\n" + question},
            ]})
            return self.answer(thread, start)
        finally:
            self.request("thread/unsubscribe", {"threadId": thread})

    def answer(self, thread, start):
        first = None
        usage = {}
        messages = []
        retries = 0
        while True:
            event = self.receive()
            params = event.get("params", {})
            if params.get("threadId") != thread:
                continue
            method = event.get("method")
            if method == "thread/tokenUsage/updated":
                usage = params["tokenUsage"]["total"]
            elif method == "error":
                retries += 1
            elif method == "item/agentMessage/delta" and first is None:
                first = time.monotonic() - start
            elif method == "item/completed":
                item = params["item"]
                if item["type"] == "agentMessage":
                    messages.append(item["text"])
                elif item["type"] not in {"reasoning", "userMessage"}:
                    raise RuntimeError("Unexpected tool or interaction. Use the normal agent.")
            elif method == "turn/completed":
                if params["turn"]["status"] != "completed" or not messages:
                    raise RuntimeError("Incomplete response")
                return messages[-1], usage, first, retries


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--repo-only", action="store_true", help="omit personal ~/.agents skills")
    args = parser.parse_args()
    # Validate session observations before opening the read-only agent.
    evidence=sys.stdin.readline()
    decision = subprocess.run(["python3","-B","scripts/ci/gates.py","route"], cwd=ROOT,
                              input=evidence, text=True, stdout=subprocess.PIPE)
    if decision.returncode:
        sys.exit("Provide one verified JSON record first, then questions. See docs/agent-gates.md.")
    skills = json.loads(decision.stdout)["skills"]
    flags = catalog_args(Path.home(), ROOT) if args.repo_only else []
    command = ["codex", "app-server", "--disable", "plugins", "--disable", "shell_snapshot", *flags]
    with subprocess.Popen(command, cwd=ROOT, text=True, stdin=subprocess.PIPE,
                          stdout=subprocess.PIPE) as process:
        try:
            client = Client(process, json.loads(evidence)["runtime"])
            for line in sys.stdin:
                question = line.strip()
                if not question:
                    continue
                answer = read_question(client, question, skills)
                print(json.dumps({"answer": answer}), flush=True)
        finally:
            process.stdin.close()
            try:
                process.wait(timeout=5)
            except subprocess.TimeoutExpired:
                process.kill()


if __name__ == "__main__":
    try:
        main()
    except (RuntimeError, subprocess.CalledProcessError) as error:
        sys.exit(str(error))
