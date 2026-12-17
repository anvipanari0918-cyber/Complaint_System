"""Experiment: does adding AI-written (synthetic) complaints to the training data help? (report §8.4)

synthetic/synthetic_complaints.csv holds complaints written by an AI assistant for this test, labelled
"synthetic", mostly for the rarest departments. They are only ever added to the TRAINING part of a fold:
every score below is measured on real complaints from the dataset only.

Same 15 outer folds as improve_svm.py (5-fold stratified, grouped by paraphrase group, 3 shuffles).
For each fold the final model of each task (train_svm.py) is trained twice, on the real training part
alone and on the real training part plus all synthetic complaints, and both are scored on the same
real test part.

Usage:  python synthetic_test.py      Writes results/synthetic.json and results/synthetic.md.
"""
import json
from collections import Counter
from pathlib import Path

import numpy as np
import pandas as pd
from sklearn.metrics import accuracy_score, f1_score
from sklearn.model_selection import StratifiedGroupKFold

from train_svm import GROUP, TASKS, TEXT, fit_model, models

HERE = Path(__file__).resolve().parent
SEEDS, OUTER = (0, 1, 2), 5
SYN_COLUMNS = {"category": "category", "routing": "department", "severity": "severity"}


def main():
    real = pd.concat([pd.read_csv(HERE / "data" / "train.csv"), pd.read_csv(HERE / "data" / "test.csv")], ignore_index=True)
    syn = pd.read_csv(HERE / "synthetic" / "synthetic_complaints.csv")
    assert (syn["source"] == "synthetic").all()
    assert not set(syn["complaint_text"]) & set(real[TEXT]), "a synthetic text copies a real one"
    out = {"synthetic": len(syn), "real": len(real), "tasks": {}}
    lines = ["# Synthetic training data: does it help?", "",
             f"{len(syn)} synthetic complaints added to training only; scored on the {len(real)} real complaints, "
             f"{OUTER} folds x {len(SEEDS)} shuffles = {OUTER * len(SEEDS)} outer folds.", "",
             "| Task | Model | Accuracy, real only | Accuracy, + synthetic | Macro F1, real only | Macro F1, + synthetic | Folds where F1 is better |",
             "| --- | --- | --- | --- | --- | --- | --- |"]
    recall_lines = []
    for task, column in TASKS.items():
        name = [n for n in models(task) if "synthetic" not in n][-1]  # the model without synthetic data
        make = models(task)[name]
        y = real[column].to_numpy()
        s_x, s_y = syn["complaint_text"], syn[SYN_COLUMNS[task]]
        s_g = pd.Series([f"syn-{i}" for i in range(len(syn))])
        rows, hits = [], {"real": Counter(), "syn": Counter(), "n": Counter()}
        for seed in SEEDS:
            for tr, te in StratifiedGroupKFold(OUTER, shuffle=True, random_state=seed).split(real, y, real[GROUP]):
                a, b = real.iloc[tr], real.iloc[te]
                base = fit_model(make, a[TEXT], a[column], a[GROUP])
                plus = fit_model(make, pd.concat([a[TEXT], s_x], ignore_index=True),
                                 pd.concat([a[column], s_y], ignore_index=True),
                                 pd.concat([a[GROUP].astype(str), s_g], ignore_index=True))
                row = {}
                for key, m in (("real", base), ("syn", plus)):
                    pred = m.predict(list(b[TEXT]))
                    row[key] = {"accuracy": accuracy_score(b[column], pred),
                                "macro_f1": f1_score(b[column], pred, average="macro", zero_division=0)}
                    for true, p in zip(b[column], pred):
                        hits[key][true] += int(true == p)
                for true in b[column]:
                    hits["n"][true] += 1
                rows.append(row)
        get = lambda k, m: np.array([r[k][m] for r in rows])
        wins = int((get("syn", "macro_f1") > get("real", "macro_f1")).sum())
        out["tasks"][task] = {"model": name, "folds": rows,
                              "recall": {c: {"real": hits["real"][c] / n, "synthetic": hits["syn"][c] / n, "n": n}
                                         for c, n in hits["n"].items()}}
        lines.append(f"| {task} | {name} | {get('real', 'accuracy').mean():.3f} | {get('syn', 'accuracy').mean():.3f} | "
                     f"{get('real', 'macro_f1').mean():.3f} | {get('syn', 'macro_f1').mean():.3f} | {wins} of {len(rows)} |")
        recall_lines += ["", f"## {task}: share of each real class predicted correctly (pooled over the 15 folds)", "",
                         "| Class | Real complaints (x3 shuffles) | Real only | + synthetic |", "| --- | --- | --- | --- |"]
        for c, r in sorted(out["tasks"][task]["recall"].items(), key=lambda kv: kv[1]["n"]):
            recall_lines.append(f"| {c} | {r['n']} | {r['real']:.2f} | {r['synthetic']:.2f} |")
        print(lines[-1], flush=True)
    (HERE / "results" / "synthetic.json").write_text(json.dumps(out, indent=2))
    (HERE / "results" / "synthetic.md").write_text("\n".join(lines + recall_lines) + "\n")
    print("\n".join(recall_lines))


if __name__ == "__main__":
    main()
