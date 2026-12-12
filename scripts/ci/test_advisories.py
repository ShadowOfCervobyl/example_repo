import unittest
from unittest.mock import patch
import advisories


class AdvisoryTests(unittest.TestCase):
    def test_inventory(self):
        record = {"version":"1","resolved":"https://registry.npmjs.org/demo"}
        lock = {"packages":{"":{}, "node_modules/demo":record}}
        self.assertEqual(advisories.packages(lock),[("demo","1")])
        lock["packages"]["node_modules/demo/node_modules/child"] = {"inBundle":True,"version":"2"}
        self.assertIn(("child","2"),advisories.packages(lock))
        record["deprecated"] = "retired"
        with self.assertRaises(ValueError):
            advisories.packages(lock)
        record.update(deprecated="",resolved="file:local")
        with self.assertRaises(ValueError):
            advisories.packages(lock)

    @patch("advisories.fetch")
    def test_live_status(self, fetch):
        fetch.return_value = {"name":"demo","version":"1"}
        advisories.registry(("demo","1"))
        fetch.return_value["deprecated"] = "retired"
        with self.assertRaises(ValueError):
            advisories.registry(("demo","1"))
        fetch.return_value = {"results":[{}]}
        advisories.check_batch([("demo","1")])
        for blocked in ([], [{"vulns":[{"id":"test"}]}], [{"next_page_token":"next"}]):
            fetch.return_value = {"results":blocked}
            with self.assertRaises(ValueError):
                advisories.check_batch([("demo","1")])

    def test_action_pins(self):
        pin = "uses: org/tool@" + "a"*40
        self.assertEqual(advisories.actions(pin+" # v1.2.3"),[("org/tool","1.2.3")])
        for bad in (pin,"uses: org/tool@main # v1.2.3",""):
            with self.assertRaises(ValueError):
                advisories.actions(bad)
