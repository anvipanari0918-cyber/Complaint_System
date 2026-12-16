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
pip install -r requirements.txt
python download_data.py
python train_svm.py              # about 5 seconds; writes results/ and model/
python predict.py "The WiFi in the computer lab has not worked for a week"
```

## Method

- Features: TF-IDF of words and word pairs, plus character fragments (2–5 letters) that cope with typos.
- Model: `LinearSVC(class_weight="balanced")`, library defaults otherwise. Nothing was tuned on the test data.
- Baselines: always the most common class, and multinomial Naive Bayes on word TF-IDF.
- Evaluation: the dataset's own test split, and 5-fold cross-validation grouped by paraphrase group.

## Results

See `results/report.md` (tables) and `results/metrics.json` (all numbers, per-class reports and confusion
matrices). These are the numbers quoted in the report. The cross-validation figures are the better guide:
the 59-complaint test split is small and happened to be easier.

## Limits

- 332 complaints is small; classes such as Examination (8), Registrar (4) and Canteen (3) are too rare to learn.
- The dataset's categories are not CampusVoice's ten categories, and the students are from one university
  outside India. A model for CampusVoice must be retrained on its own complaints (category chosen by the
  student and the final category after forwarding).
- English only.
