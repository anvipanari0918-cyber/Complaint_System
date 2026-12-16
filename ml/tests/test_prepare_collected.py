"""Checks for collect/prepare_collected.py, on a small made-up test fixture (not training data)."""
import sys
from pathlib import Path

import pandas as pd

ML = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ML / "collect"))
import prepare_collected as pc  # noqa: E402


def run():
    return pc.prepare(pd.read_csv(ML / "tests" / "fixtures" / "form_responses_sample.csv"))


def test_keeps_only_confirmed_long_unique_answers():
    out, dropped = run()
    assert len(out) == 2
    assert dropped == {"not confirmed": 1, "too short": 1, "unknown label": 0, "duplicate": 1}


def test_labels_are_cleaned():
    out, _ = run()
    assert list(out["category"]) == ["Infrastructure", "Fees"]
    assert list(out["priority"]) == ["Medium", "High"]
    assert set(out["source"]) == {"collected"}


def test_personal_details_are_removed_and_flagged():
    out, _ = run()
    row = out[out["category"] == "Fees"].iloc[0]
    for secret in ("98765", "43210", "test@example.com", "22BCE1234"):
        assert secret not in row["complaint_text"]
    assert row["needs_review"] == "yes"
    assert out[out["category"] == "Infrastructure"].iloc[0]["needs_review"] == "no"


def test_reviewed_labels_override_the_respondent():
    df = pd.read_csv(ML / "tests" / "fixtures" / "form_responses_sample.csv")
    df["reviewed_category"] = ["Academics", None, None, None, None]
    out, _ = pc.prepare(df)
    assert out.iloc[0]["category"] == "Academics"
    assert out.iloc[0]["label_source"] == "reviewed"
