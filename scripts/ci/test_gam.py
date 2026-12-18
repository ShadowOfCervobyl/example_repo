import io
import json
from pathlib import Path
import tempfile
import sys
import unittest
from types import SimpleNamespace
from unittest.mock import patch

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import gam


def process(*events):
    return SimpleNamespace(
        stdout=io.StringIO("".join(json.dumps(event)+"\n" for event in events)),
        stdin=io.StringIO(),
    )


def event(method, **params):
    return {"method": method, "params": {"threadId": "current", **params}}


class GamTests(unittest.TestCase):
    def test_explicit_scope_preserves_repo(self):
        with tempfile.TemporaryDirectory() as work:
            home = Path(work)
            root = home/"project"
            self.assertEqual(gam.catalog_args(home, root), [])
            for folder in (home, root):
                path = folder/".agents/skills/skill/SKILL.md"
                path.parent.mkdir(parents=True)
                path.write_text("demo")
            args = gam.catalog_args(home, root)
            self.assertIn("enabled=false", args[1])
            self.assertNotIn("project", args[1])

    def test_only_completed_response_from_this_thread(self):
        pipe = process(
            {"id": 1, "result": {}},
            {"id": 2, "result": {"thread": {"id": "current"}}},
            {"id": 3, "result": {}},
            {"method": "item/completed", "params": {"threadId":"unrelated"}},
            event("item/completed", item={"type":"agentMessage","text":"done"}),
            event("turn/completed", turn={"status":"completed"}),
            {"id": 4, "result": {}},
        )
        self.assertEqual(gam.Client(pipe).ask(Path.cwd(),"ask","contract")[0], "done")
        calls = [json.loads(line) for line in pipe.stdin.getvalue().splitlines()]
        self.assertTrue(calls[2]["params"]["ephemeral"])
        self.assertEqual(calls[2]["params"]["sandbox"], "read-only")
        self.assertEqual(calls[-1]["method"], "thread/unsubscribe")
        self.assertIn("contract", calls[3]["params"]["input"][0]["text"])

    def test_reader_checks_model_before_question(self):
        pipe = process({"id":1, "result":{}}, {"id":2,"result":{"thread":{"id":"current"},
                       "modelProvider":"host","model":"changed","reasoningEffort":"high"}},
                       {"id":3,"result":{}})
        with self.assertRaisesRegex(RuntimeError, "confirmed settings"):
            gam.Client(pipe, "host/reader/high").ask(Path.cwd(), "private", "rules")
        self.assertNotIn("turn/start",pipe.stdin.getvalue())

    def test_fail_closed(self):
        for invalid in [
            event("turn/completed",turn={"status":"failed"}),
            event("item/completed",item={"type":"commandExecution"}),
            {"id":22,"method":"approval"},
        ]:
            client = gam.Client(process({"id":1,"result":{}},invalid))
            with self.assertRaises(RuntimeError):
                client.answer("current",0)

    @patch("gam.subprocess.check_output")
    def test_task_cannot_be_a_sync_flag(self, execute):
        execute.return_value = json.dumps(dict(context="rules", close="--sync"))
        with self.assertRaisesRegex(RuntimeError, "Invalid close token"):
            gam.read_question(None, "--sync\tquestion")
        execute.assert_called_once()
        self.assertEqual(execute.call_args.args[0][-2:],["--reader","--skill=--sync"])

    @patch("gam.subprocess.check_output")
    def test_reader_requires_clean_close(self, execute):
        token = "--close=" + "a" * 64
        start = json.dumps(dict(context="instructions", close=token))
        clean = dict(duplicates=[], artifacts=[])
        for unchanged, hygiene in [(False, clean), (True, dict(duplicates=["copy"], artifacts=[])),
                                    (True, dict(duplicates=[], artifacts=["log"])), (True, None)]:
            execute.side_effect = [start, json.dumps(dict(unchanged=unchanged, hygiene=hygiene))]
            with self.assertRaises(RuntimeError):
                gam.read_question(SimpleNamespace(ask=lambda *a: ("answer",0,0,0)), "question")
            self.assertEqual(execute.call_args.args[0][-1], token)

    @patch("gam.subprocess.check_output")
    def test_close_after_failure(self, execute):
        token = "--close=" + "0"*64
        execute.side_effect = [json.dumps(dict(context="rules", close=token)),
                               json.dumps(dict(unchanged=True, hygiene=dict(duplicates=[], artifacts=[])))]
        def fail(*args):
            raise ValueError("transport")
        with self.assertRaisesRegex(ValueError, "transport"):
            gam.read_question(SimpleNamespace(ask=fail), "question")
        self.assertEqual(execute.call_args.args[0][-1], token)

    def test_real_reader_round_trip(self):
        def answer(root, question, context):
            self.assertEqual(question, "What should we measure?")
            skill = (root / ".agents/skills/engineering/SKILL.md").read_text()
            self.assertIn("Local setup", context)
            self.assertIn("ARTEX ", context)
            self.assertIn(skill.split("\n---\n", 1)[1].strip(), context)
            self.assertNotRegex(context, r"--close=[0-9a-f]{64}")
            return "timing", None, None, None

        client = SimpleNamespace(ask=answer)
        self.assertEqual(gam.read_question(client, "What should we measure?", ["engineering"]), "timing")
