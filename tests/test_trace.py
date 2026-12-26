"""Run from the repository root with python3 tests/test_trace.py."""
from pathlib import Path
from io import StringIO
from tempfile import TemporaryDirectory
import json
import runpy
import subprocess
import sys
import unittest

ROOT = Path(__file__).resolve().parents[1]
SCRIPT = ROOT / "skills/review-archive-scenes/scripts/trace.py"
module = runpy.run_path(str(SCRIPT))
trace, compare = module["trace"], module["compare"]


def selection(data):
    return trace(StringIO("id,x\n" + data), "x")


class ReviewTest(unittest.TestCase):
    def test_replaced_id_when_counts_equal(self):
        a = selection("A,1\nB,0\nC,1\nD,0\n")
        b = selection("D,0\nC,1\nB,1\nA,0\n")
        self.assertEqual(a["selected"], b["selected"])
        diff = compare(a, b)["ids"]
        self.assertEqual([diff[k] for k in ("both", "left_only", "right_only", "neither")],
                         [["C"], ["A"], ["B"], ["D"]])

    def test_missing_is_not_exclusion(self):
        a = selection("A,0\nB,?\nC,1\nD,\n")
        b = selection("A,?\nB,1\nD,0\nE,1\n")
        diff = compare(a, b)
        self.assertEqual(diff["ids"]["undecided"], ["A","B","D"])
        self.assertEqual(diff["ids"]["missing_left"], ["E"])
        self.assertEqual(diff["ids"]["missing_right"], ["C"])
        self.assertEqual(diff["total"], sum(diff["counts"].values()))

    def test_reject_malformed_inputs(self):
        for data in ("", " ,1", "a,1\n a,1", "a", "a,1,1", "a,false"):
            with self.subTest(data=data), self.assertRaises(ValueError):
                selection(data)

    def test_cli_separate_tables(self):
        with TemporaryDirectory() as tmp:
            a,b = Path(tmp)/'a.csv',Path(tmp)/'b.csv'
            a.write_text("key,chosen\n一,1\n二,0\n",encoding="utf-8-sig")
            b.write_text("key,chosen\n二,1\n一,1\n",encoding="utf-8")
            p = subprocess.check_output([sys.executable, SCRIPT, a, "--flag","chosen",
                                        "--other", b, "--compare","chosen", "--id-col","key"])
            self.assertEqual(json.loads(p)["ids"]["right_only"], ["二"])

    def test_cannot_compare_a_column_with_itself(self):
        path = ROOT/'data/rain/rain-by-id.csv'
        p = subprocess.run([sys.executable, SCRIPT, path, '--flag', 'rain_before',
                            '--other', path, '--compare', 'rain_before'], capture_output=True)
        self.assertEqual(p.returncode, 2)
        self.assertFalse(p.stdout)

    def test_table7(self):
        p = subprocess.check_output([sys.executable, SCRIPT, ROOT/"data/rain/rain-by-id.csv",
                                   "--flag", "text_group", "--equals","B", "--compare","black_label_III"])
        result = json.loads(p)
        self.assertEqual(result["left"]["selected"], 18)
        self.assertEqual(result["right"]["selected"], 18)
        self.assertEqual(result["counts"], dict(both=14, left_only=4, right_only=4, neither=2,
                                               undecided=0, missing_left=0, missing_right=0))


if __name__ == '__main__':
    unittest.main()
