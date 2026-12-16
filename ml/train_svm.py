"""CampusVoice future scope: SVM complaint classifier prototype (report Chapter 8).

Trains linear SVM classifiers on the University Students Complaints dataset
(Md. Al Amin, 2026, CC BY 4.0, https://huggingface.co/datasets/alaminxpro/university-students-complaints)
for three tasks that CampusVoice could use:

  category  -> suggest the complaint category        (5 classes)
  routing   -> suggest the responsible department    (11 classes)
  severity  -> suggest the priority                  (4 classes)

Each SVM is compared with two baselines (always the most common class, and Naive Bayes),
on the dataset's own train/test split (no paraphrase group in both) and with 5-fold
cross-validation grouped by Complaint_Group_ID, so paraphrases of one complaint never sit
on both sides.

Two SVM versions are reported:
  SVM v1  TF-IDF of words, word pairs and character fragments, LinearSVC with library defaults
          (class_weight="balanced"); the first prototype, nothing tuned.
  SVM v2  multilingual sentence embeddings (features.py) with an SVM whose kernel (linear or RBF)
          and C are chosen by 4-fold grouped cross-validation inside the training data only.
          Used for category and routing; for severity no variant beat v1 (improve_svm.py), so
          severity keeps v1. The embedding model was chosen with improve_svm.py on the same
          332 complaints, so these figures carry a small selection bias (report §8.4).

Usage:  python train_svm.py [data folder]   (default: ./data, filled by download_data.py)
Writes results/metrics.json, results/report.md and model/svm_<task>.joblib.
"""
import json
import sys
from pathlib import Path

import joblib
import numpy as np
import pandas as pd
import sklearn
from sklearn.dummy import DummyClassifier
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, classification_report, confusion_matrix, f1_score
from sklearn.model_selection import GridSearchCV, GroupKFold
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.svm import SVC, LinearSVC

from features import SentenceEmbedder

HERE = Path(__file__).resolve().parent
DATA = Path(sys.argv[1]) if len(sys.argv) > 1 else HERE / "data"
RESULTS, MODELS = HERE / "results", HERE / "model"
TASKS = {"category": "Category", "routing": "Primary_Department", "severity": "Severity"}
TEXT, GROUP = "Complaint_Description", "Complaint_Group_ID"


def features():
    # Words and word pairs, plus character fragments that cope with typos ("seperate", "wifi").
    return FeatureUnion([
        ("words", TfidfVectorizer(lowercase=True, ngram_range=(1, 2), sublinear_tf=True, min_df=1)),
        ("chars", TfidfVectorizer(lowercase=True, analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True)),
    ])


V2_TASKS = ("category", "routing")  # severity keeps v1: no variant beat it (results/improve.md)


class TunedSVM:
    """SVM on sentence embeddings; kernel and C chosen by grouped CV on the training data only."""
    GRID = [{"clf": [LinearSVC(class_weight="balanced")], "clf__C": [0.1, 0.3, 1, 3, 10]},
            {"clf": [SVC(kernel="rbf", class_weight="balanced")], "clf__C": [1, 3, 10, 30]}]

    def __init__(self):
        self.search = GridSearchCV(Pipeline([("embed", SentenceEmbedder()), ("clf", LinearSVC())]),
                                   self.GRID, scoring="f1_macro", cv=GroupKFold(4), n_jobs=1)

    def fit(self, X, y, groups):
        self.search.fit(list(X), y, groups=groups)
        return self.search.best_estimator_


def models(task):
    m = {
        "Majority class (baseline)": lambda: DummyClassifier(strategy="most_frequent"),
        "Naive Bayes (baseline)": lambda: Pipeline([("tfidf", TfidfVectorizer(ngram_range=(1, 2))), ("clf", MultinomialNB())]),
        "SVM v1 (TF-IDF)": lambda: Pipeline([("features", features()), ("clf", LinearSVC(class_weight="balanced"))]),
    }
    if task in V2_TASKS:
        m["SVM v2 (sentence embeddings, tuned)"] = TunedSVM
    return m


def fit_model(make, X, y, groups):
    model = make()
    return model.fit(X, y, groups) if isinstance(model, TunedSVM) else model.fit(X, y)


def score(y_true, y_pred):
    return {"accuracy": accuracy_score(y_true, y_pred),
            "macro_f1": f1_score(y_true, y_pred, average="macro", zero_division=0)}


def main():
    train = pd.read_csv(DATA / "train.csv")
    test = pd.read_csv(DATA / "test.csv")
    full = pd.concat([train, test], ignore_index=True)
    out = {"dataset": {"train": len(train), "test": len(test), "groups": int(full[GROUP].nunique())},
           "embedding_model": {"name": SentenceEmbedder().model, "revision": SentenceEmbedder().revision},
           "versions": {"scikit-learn": sklearn.__version__, "pandas": pd.__version__, "numpy": np.__version__},
           "tasks": {}}
    lines = ["# SVM complaint classifier: results", "",
             f"Dataset: {len(full)} complaints ({len(train)} train, {len(test)} test), "
             f"{out['dataset']['groups']} paraphrase groups. scikit-learn {sklearn.__version__}.", ""]

    for task, column in TASKS.items():
        res = {"classes": full[column].value_counts().to_dict(), "split": {}, "cv": {}}
        lines += [f"## {task.capitalize()} ({column}, {full[column].nunique()} classes)", "",
                  "| Model | Test accuracy | Test macro F1 | 5-fold accuracy (mean ± sd) | 5-fold macro F1 (mean ± sd) |",
                  "| --- | --- | --- | --- | --- |"]
        final = list(models(task))[-1]
        for name, make in models(task).items():
            m = fit_model(make, train[TEXT], train[column], train[GROUP])
            pred = m.predict(test[TEXT])
            split = score(test[column], pred)
            folds = []
            for tr_idx, te_idx in GroupKFold(n_splits=5).split(full, groups=full[GROUP]):
                fm = fit_model(make, full[TEXT].iloc[tr_idx], full[column].iloc[tr_idx], full[GROUP].iloc[tr_idx])
                folds.append(score(full[column].iloc[te_idx], fm.predict(full[TEXT].iloc[te_idx])))
            cv = {k: [f[k] for f in folds] for k in ("accuracy", "macro_f1")}
            res["split"][name], res["cv"][name] = split, cv
            lines.append(f"| {name} | {split['accuracy']:.3f} | {split['macro_f1']:.3f} | "
                         f"{np.mean(cv['accuracy']):.3f} ± {np.std(cv['accuracy']):.3f} | "
                         f"{np.mean(cv['macro_f1']):.3f} ± {np.std(cv['macro_f1']):.3f} |")
            if name == final:
                labels = sorted(full[column].unique())
                res["svm_test_report"] = classification_report(test[column], pred, labels=labels, output_dict=True, zero_division=0)
                res["svm_test_confusion"] = {"labels": labels, "matrix": confusion_matrix(test[column], pred, labels=labels).tolist()}
                text_report = classification_report(test[column], pred, labels=labels, zero_division=0)
        lines += ["", f"{final} on the test split, per class:", "", "```", text_report.rstrip(), "```", ""]
        out["tasks"][task] = res

        # Final model for the prototype: trained on all 332 complaints.
        MODELS.mkdir(exist_ok=True)
        model = fit_model(models(task)[final], full[TEXT], full[column], full[GROUP])
        res["final_model"] = {"name": final, "settings": str(model.get_params().get("clf"))}
        joblib.dump(model, MODELS / f"svm_{task}.joblib")

    RESULTS.mkdir(exist_ok=True)
    (RESULTS / "metrics.json").write_text(json.dumps(out, indent=2))
    (RESULTS / "report.md").write_text("\n".join(lines) + "\n")
    print("\n".join(lines))


if __name__ == "__main__":
    main()
