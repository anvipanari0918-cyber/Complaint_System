"""Try the prototype SVM classifiers on complaint text.

Usage:  python predict.py "The WiFi in the 3rd floor lab has not worked for a week"
Run train_svm.py first; it writes the models to ./model.
"""
import sys
from pathlib import Path

import joblib

MODELS = Path(__file__).resolve().parent / "model"
texts = sys.argv[1:] or [input("Complaint: ")]
models = {task: joblib.load(MODELS / f"svm_{task}.joblib") for task in ("category", "routing", "severity")}
for text in texts:
    print(text)
    for task, model in models.items():
        print(f"  {task:9} {model.predict([text])[0]}")
