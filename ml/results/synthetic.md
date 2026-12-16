# Synthetic training data: does it help?

94 synthetic complaints added to training only; scored on the 332 real complaints, 5 folds x 3 shuffles = 15 outer folds.

| Task | Model | Accuracy, real only | Accuracy, + synthetic | Macro F1, real only | Macro F1, + synthetic | Folds where F1 is better |
| --- | --- | --- | --- | --- | --- | --- |
| category | SVM v2 (sentence embeddings, tuned) | 0.829 | 0.810 | 0.784 | 0.777 | 7 of 15 |
| routing | SVM v2 (sentence embeddings, tuned) | 0.804 | 0.792 | 0.663 | 0.696 | 11 of 15 |
| severity | SVM v1 (TF-IDF) | 0.669 | 0.585 | 0.585 | 0.521 | 3 of 15 |

## category: share of each real class predicted correctly (pooled over the 15 folds)

| Class | Real complaints (x3 shuffles) | Real only | + synthetic |
| --- | --- | --- | --- |
| Administrative | 81 | 0.40 | 0.63 |
| Finance | 99 | 0.97 | 0.98 |
| Academic | 192 | 0.95 | 0.84 |
| Technical | 195 | 0.64 | 0.58 |
| Infrastructure | 429 | 0.91 | 0.90 |

## routing: share of each real class predicted correctly (pooled over the 15 folds)

| Class | Real complaints (x3 shuffles) | Real only | + synthetic |
| --- | --- | --- | --- |
| Canteen | 9 | 0.00 | 1.00 |
| Registrar | 12 | 0.00 | 0.17 |
| Proctorial | 24 | 0.50 | 0.50 |
| Examination | 24 | 0.00 | 0.50 |
| Library | 36 | 0.69 | 0.94 |
| Student Welfare | 60 | 0.27 | 0.40 |
| Finance | 75 | 0.99 | 0.95 |
| Transport & Parking | 75 | 0.95 | 1.00 |
| Department Head | 180 | 0.88 | 0.72 |
| IT | 207 | 0.82 | 0.79 |
| Maintenance | 294 | 0.94 | 0.88 |

## severity: share of each real class predicted correctly (pooled over the 15 folds)

| Class | Real complaints (x3 shuffles) | Real only | + synthetic |
| --- | --- | --- | --- |
| Low | 81 | 0.21 | 0.27 |
| High | 294 | 0.65 | 0.54 |
| Medium | 297 | 0.71 | 0.67 |
| Urgent | 324 | 0.76 | 0.63 |
