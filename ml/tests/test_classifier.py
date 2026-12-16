"""Checks that the trained classifiers work properly (run: python -m pytest tests).

Needs the models from train_svm.py. The example complaints below were written for these tests and are
not in the dataset; they cover the plainest cases only, so passing them shows the models behave
sensibly, not how accurate they are (that is in results/).
"""
import json
import sys
from pathlib import Path

import numpy as np
import pytest

ML = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ML))
import predict  # noqa: E402

pytestmark = pytest.mark.skipif(not (ML / "model" / "svm_category.joblib").exists(),
                                reason="run train_svm.py first")


@pytest.fixture(scope="module")
def bundles():
    return predict.load()


def test_every_model_loads_with_a_threshold(bundles):
    assert set(bundles) == {"category", "routing", "severity"}
    for task, b in bundles.items():
        assert b["task"] == task
        assert b["threshold"] > 0
        assert len(b["classes"]) >= 4


def test_suggestions_are_known_labels(bundles):
    out = predict.suggest(bundles, "The projector in room 101 has not worked for two weeks")
    for task, (label, sure) in out.items():
        assert label in bundles[task]["classes"]
        assert isinstance(sure, bool)


@pytest.mark.parametrize("text", ["", "   ", "!!", "1234 5678"])
def test_empty_or_wordless_text_is_refused(bundles, text):
    with pytest.raises(ValueError):
        predict.suggest(bundles, text)


def test_same_text_gives_same_answer(bundles):
    text = "The hostel water supply stops every evening"
    assert predict.suggest(bundles, text) == predict.suggest(bundles, text)
    assert predict.suggest(bundles, text) == predict.suggest(bundles, "  The hostel water   supply stops every evening ")


def test_batch_and_single_predictions_agree(bundles):
    texts = ["The WiFi in the computer lab is not working", "The ceiling fan in classroom 204 is broken"]
    model = bundles["category"]["model"]
    assert list(model.predict(texts)) == [model.predict([t])[0] for t in texts]


@pytest.mark.parametrize("text, category, department", [
    ("The WiFi in the computer lab is not working", "Technical", "IT"),
    ("The ceiling fan in classroom 204 is broken", "Infrastructure", "Maintenance"),
    ("My scholarship money has not been credited to my account", "Finance", "Finance"),
])
def test_plain_complaints_get_the_obvious_answer(bundles, text, category, department):
    out = predict.suggest(bundles, text)
    assert out["category"][0] == category
    assert out["routing"][0] == department


def test_final_models_beat_the_baselines():
    m = json.loads((ML / "results" / "metrics.json").read_text())
    for task, res in m["tasks"].items():
        final = res["final_model"]["name"]
        cv = {name: np.mean(v["accuracy"]) for name, v in res["cv"].items()}
        assert cv[final] > cv["Naive Bayes (baseline)"] > cv["Majority class (baseline)"]
