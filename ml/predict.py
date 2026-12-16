"""Try the SVM complaint classifiers on complaint text.

Usage:  python predict.py "The WiFi in the 3rd floor lab has not worked for a week"
Run train_svm.py first; it writes the models to ./model.

For each task the model either makes a suggestion (it is sure enough) or answers "not sure",
in which case the student or staff choose by hand. Suggestions are never applied automatically.
"""
import sys
from pathlib import Path

import joblib
import numpy as np

MODELS = Path(__file__).resolve().parent / "model"
TASKS = ("category", "routing", "severity")


def load():
    return {t: joblib.load(MODELS / f"svm_{t}.joblib") for t in TASKS}


def suggest(bundles, text):
    """Return {task: (label, sure)} for one complaint text."""
    text = " ".join(str(text).split())
    if len(text) < 3 or not any(c.isalpha() for c in text):
        raise ValueError("complaint text is empty or has no words")
    out = {}
    for task, b in bundles.items():
        scores = np.sort(b["model"].decision_function([text])[0])
        out[task] = (str(b["model"].predict([text])[0]), bool(scores[-1] - scores[-2] >= b["threshold"]))
    return out


def main():
    texts = sys.argv[1:] or [input("Complaint: ")]
    bundles = load()
    for text in texts:
        print(text)
        try:
            for task, (label, sure) in suggest(bundles, text).items():
                print(f"  {task:9} {label}" + ("" if sure else "   (not sure: choose by hand)"))
        except ValueError as e:
            print(f"  error: {e}")


if __name__ == "__main__":
    main()
