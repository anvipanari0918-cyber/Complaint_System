# Complaint classifier prototype (future scope, report §8.4)

A first experiment for the "automatic routing" future-scope item: linear SVM classifiers that suggest a
complaint's **category**, **responsible department** and **severity** from its text. It is a prototype
on a public dataset, not part of the website yet.

## Data

University Students Complaints Dataset, Md. Al Amin, 2026, CC BY 4.0:
https://huggingface.co/datasets/alaminxpro/university-students-complaints (revision `ce141f85`).
332 complaints written by university students (273 train, 59 test), labelled with 5 categories,
11 responsible departments and 4 severity levels. Paraphrases of one complaint share a group ID; the
dataset's split keeps each group on one side, and the cross-validation here does the same.

The data is not stored in this repository: `download_data.py` fetches the pinned revision.

## Run

```bash
pip install -r requirements.txt   # includes PyTorch and sentence-transformers for v2 (CPU is enough)
python download_data.py
python train_svm.py              # about 30 seconds; writes results/ and model/
python improve_svm.py            # optional: the variant comparison behind v2 (about 11 minutes on 4 CPUs)
python synthetic_test.py         # optional: does AI-written training data help? (about 1 minute)
python -m pytest tests           # 12 checks that the saved models work properly
python predict.py "The WiFi in the computer lab has not worked for a week"
```

The first run of `train_svm.py` downloads the sentence model (about 470 MB) from Hugging Face into the
local cache; `features.py` pins its revision.

## Method

- **SVM v1** (first prototype): TF-IDF of words, word pairs and character fragments (2–5 letters, for typos);
  `LinearSVC(class_weight="balanced")` with library defaults. Used for **severity**.
- **Department**: SVM v2 below, with the 94 synthetic complaints in `synthetic/` added to its training data only.
- **SVM v2**: sentence embeddings from `sentence-transformers/paraphrase-multilingual-MiniLM-L12-v2`
  (revision `e8f8c211`, Reimers & Gurevych 2020), then an SVM whose kernel (linear or RBF) and C are chosen by
  4-fold grouped cross-validation on the training data only. Used for **category** and **department**.
- Baselines: always the most common class, and multinomial Naive Bayes on word TF-IDF.
- Evaluation: the dataset's own test split, and 5-fold cross-validation grouped by paraphrase group
  (`train_svm.py`); plus 5-fold stratified grouped cross-validation repeated with 3 shuffles = 15 folds,
  with all tuning nested inside the training folds (`improve_svm.py`).

## Results

`results/report.md` and `results/metrics.json`: baselines, v1 and v2 on the test split and 5 folds.
`results/improve.md` and `results/improve.json`: the six variants compared on 15 folds.

| Task | v1 accuracy → v2 accuracy (15 folds) | v1 macro F1 → v2 macro F1 | Folds where v2 is better |
| --- | --- | --- | --- |
| Category | 0.75 → 0.83 | 0.65 → 0.78 | 14 of 15 |
| Department | 0.73 → 0.80 | 0.58 → 0.66 | 14 of 15 |
| Severity | no variant beat v1 (0.67 / 0.59) | | |

Automatic selection (the inner cross-validation picks features, kernel and C itself, so no selection bias) scores
0.82 for category and 0.80 for department, so v2's figures are less than one point optimistic. Larger combinations
(three embedding models together, with or without TF-IDF) did not beat v2 by more than the noise.

**Suggest only when sure.** Each saved model holds a threshold on the gap between its best and second-best class
score, set by cross-validation on the training data to keep about 75% of complaints. `predict.py` prints
"not sure: choose by hand" below it. With the threshold set on the training part only (5 grouped folds):

| Task | Complaints with a suggestion | Accuracy of suggestions | Accuracy when "not sure" |
| --- | --- | --- | --- |
| Category (v2) | 84% | 0.82 | 0.36 |
| Department (v2 + synthetic) | 79% | 0.86 | 0.37 |
| Severity (v1) | 75% | 0.69 | 0.36 |

**Synthetic training data (department model only).** 94 AI-written complaints for the six rarest departments
(`synthetic/`, marked synthetic) were added to training only and scored on real complaints (`results/synthetic.md`).
They helped rare departments (Examination 0% → 50% correct, Library 69% → 94%) but hurt common ones, so overall
accuracy did not rise (department 0.80 → 0.79, category 0.83 → 0.81, severity 0.67 → 0.59). Decided 2026-12-17:
the **department** model is trained with them (rare departments become usable; 5-fold accuracy 0.75 either way);
category and severity use real data only. All scores come from real complaints.

On the 59-complaint test split v2 gets one category and two departments fewer right than v1; that split is too
small to tell them apart. v2 was chosen after comparing six variants on these same 332 complaints, so its figures
are slightly optimistic: the real check is CampusVoice's own complaints.

## Collecting more data

`collect/` has a ready Google Form (created by `create_form.gs` in Google Apps Script), a guide and
`prepare_collected.py`, which cleans the exported responses (removes personal details, drops unconfirmed
answers and duplicates). It uses CampusVoice's 10 categories and 3 priorities. See `collect/README.md`.

## Limits

- 332 complaints is small; classes such as Examination (8), Registrar (4) and Canteen (3) are too rare to learn.
- The dataset's categories are not CampusVoice's ten categories, and the students are from one university
  outside India. A model for CampusVoice must be retrained on its own complaints (category chosen by the
  student and the final category after forwarding).
- English only.
