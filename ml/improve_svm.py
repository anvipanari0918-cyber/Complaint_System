"""Experiment: can the SVM complaint classifiers be made more accurate? (report §8.4)

Compares, on the same folds:
  v1          the first prototype (TF-IDF words + characters, LinearSVC, defaults; train_svm.py before tuning)
  tfidf-tuned the same features with C, word n-grams and character features tuned
  emb:<model> sentence embeddings from a pre-trained model, with a linear or RBF-kernel SVM, tuned
  combined    TF-IDF plus embeddings in one linear SVM, tuned

Evaluation: 5-fold cross-validation grouped by paraphrase group (a complaint and its rewordings are
always on the same side) and stratified by label, repeated with 3 shuffles = 15 outer folds.
Every setting is chosen by an inner 4-fold grouped cross-validation on the training part of each
outer fold only (nested cross-validation), so the outer folds never influence the choice.

Usage:  python improve_svm.py        (needs data/ from download_data.py; about 10 minutes on 4 CPUs)
Writes results/improve.json and results/improve.md.
"""
import json
import time
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.base import BaseEstimator, TransformerMixin
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import GridSearchCV, GroupKFold, StratifiedGroupKFold
from sklearn.pipeline import FeatureUnion, Pipeline
from sklearn.svm import SVC, LinearSVC

HERE = Path(__file__).resolve().parent
DATA, RESULTS = HERE / "data", HERE / "results"
TASKS = {"category": "Category", "routing": "Primary_Department", "severity": "Severity"}
TEXT, GROUP = "Complaint_Description", "Complaint_Group_ID"
EMBEDDERS = {  # Hugging Face model id -> revision used for the reported results
    "all-MiniLM-L6-v2": "1110a243fdf4706b3f48f1d95db1a4f5529b4d41",
    "all-mpnet-base-v2": "e8c3b32edf5434bc2275fc9bab85f82640a19130",
    "paraphrase-multilingual-MiniLM-L12-v2": "e8f8c211226b894fcb81acc59f3b34ba3efd5f42",
}
SEEDS, OUTER, INNER = (0, 1, 2), 5, 4


class Texts(BaseEstimator, TransformerMixin):
    """Rows are complaint numbers; returns their texts."""
    def __init__(self, texts=None):
        self.texts = texts
    def fit(self, X, y=None):
        return self
    def transform(self, X):
        return [self.texts[i] for i in X[:, 0]]


class Embeddings(BaseEstimator, TransformerMixin):
    """Rows are complaint numbers; returns their (unit-length) sentence embeddings times a weight."""
    def __init__(self, vectors=None, weight=1.0):
        self.vectors, self.weight = vectors, weight
    def fit(self, X, y=None):
        return self
    def transform(self, X):
        return self.vectors[X[:, 0]] * self.weight


def tfidf(texts, word=(1, 2), chars=True):
    parts = [("words", TfidfVectorizer(ngram_range=word, sublinear_tf=True))]
    if chars:
        parts.append(("chars", TfidfVectorizer(analyzer="char_wb", ngram_range=(2, 5), sublinear_tf=True)))
    return Pipeline([("text", Texts(texts)), ("tfidf", FeatureUnion(parts))])


def variants(texts, emb):
    """name -> (estimator, parameter grid or None for no tuning)."""
    v = {"v1 (first prototype)": (Pipeline([("f", tfidf(texts)), ("clf", LinearSVC(class_weight="balanced"))]), None)}
    v["tfidf-tuned"] = (
        Pipeline([("f", tfidf(texts)), ("clf", LinearSVC(class_weight="balanced"))]),
        {"f": [tfidf(texts, w, c) for w in ((1, 1), (1, 2)) for c in (False, True)], "clf__C": [0.1, 0.3, 1, 3]},
    )
    for name, vectors in emb.items():
        v[f"emb:{name}"] = (
            Pipeline([("f", Embeddings(vectors)), ("clf", LinearSVC(class_weight="balanced"))]),
            [{"clf": [LinearSVC(class_weight="balanced")], "clf__C": [0.1, 0.3, 1, 3, 10]},
             {"clf": [SVC(kernel="rbf", class_weight="balanced")], "clf__C": [1, 3, 10, 30]}],
        )
    return v


def combined(texts, vectors):
    return (
        Pipeline([("f", FeatureUnion([("t", tfidf(texts)), ("e", Embeddings(vectors))])),
                  ("clf", LinearSVC(class_weight="balanced"))]),
        {"f__e__weight": [1.0, 2.0, 3.0], "clf__C": [0.3, 1, 3]},
    )


def fit(estimator, grid, X, y, groups):
    if grid is None:
        return estimator.fit(X, y), None
    search = GridSearchCV(estimator, grid, scoring="f1_macro", cv=GroupKFold(INNER), n_jobs=-1, error_score="raise")
    search.fit(X, y, groups=groups)
    return search.best_estimator_, {k: (v if isinstance(v, (int, float, str)) else type(v).__name__ if not isinstance(v, Pipeline) else "features")
                                    for k, v in search.best_params_.items()}


def evaluate(estimator, grid, X, y, groups):
    rows = []
    for seed in SEEDS:
        for tr, te in StratifiedGroupKFold(OUTER, shuffle=True, random_state=seed).split(X, y, groups):
            model, best = fit(estimator, grid, X[tr], y[tr], groups[tr])
            pred = model.predict(X[te])
            rows.append({"accuracy": accuracy_score(y[te], pred),
                         "macro_f1": f1_score(y[te], pred, average="macro", zero_division=0), "best": best})
    return rows


def embed(texts):
    from sentence_transformers import SentenceTransformer
    out = {}
    for name, rev in EMBEDDERS.items():
        cache = DATA / f"emb_{name}.npy"
        if not cache.exists():
            model = SentenceTransformer(f"sentence-transformers/{name}", revision=rev, device="cpu")
            np.save(cache, model.encode(texts, normalize_embeddings=True, batch_size=32))
        out[name] = np.load(cache)
    return out


def main():
    full = pd.concat([pd.read_csv(DATA / "train.csv"), pd.read_csv(DATA / "test.csv")], ignore_index=True)
    texts = full[TEXT].tolist()
    X, groups = np.arange(len(full)).reshape(-1, 1), full[GROUP].to_numpy()
    emb = embed(texts)
    out, lines = {"protocol": f"{OUTER}-fold StratifiedGroupKFold x {len(SEEDS)} shuffles, inner GroupKFold({INNER}), scoring macro F1",
                  "embedders": EMBEDDERS, "tasks": {}}, ["# Improving the SVM: nested grouped cross-validation", "",
                  f"{len(full)} complaints; {OUTER} folds x {len(SEEDS)} shuffles = {OUTER * len(SEEDS)} outer folds; "
                  f"settings tuned by inner {INNER}-fold grouped cross-validation only.", ""]
    for task, column in TASKS.items():
        y = full[column].to_numpy()
        res, t0 = {}, time.time()
        todo = variants(texts, emb)
        for name, (est, grid) in todo.items():
            res[name] = evaluate(est, grid, X, y, groups)
        best_emb = max((n for n in res if n.startswith("emb:")), key=lambda n: np.mean([r["macro_f1"] for r in res[n]]))
        est, grid = combined(texts, emb[best_emb.split(":", 1)[1]])
        res[f"combined (tfidf + {best_emb[4:]})"] = evaluate(est, grid, X, y, groups)
        out["tasks"][task] = res
        lines += [f"## {task.capitalize()} ({column}, {full[column].nunique()} classes)", "",
                  "| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |", "| --- | --- | --- |"]
        for name, rows in res.items():
            a, f = [r["accuracy"] for r in rows], [r["macro_f1"] for r in rows]
            lines.append(f"| {name} | {np.mean(a):.3f} ± {np.std(a):.3f} | {np.mean(f):.3f} ± {np.std(f):.3f} |")
        lines += ["", f"({time.time() - t0:.0f} s)", ""]
        print("\n".join(lines[-(len(res) + 6):]), flush=True)
    RESULTS.mkdir(exist_ok=True)
    (RESULTS / "improve.json").write_text(json.dumps(out, indent=2, default=str))
    (RESULTS / "improve.md").write_text("\n".join(lines) + "\n")


if __name__ == "__main__":
    main()
