# SVM complaint classifier: results

Dataset: 332 complaints (273 train, 59 test), 186 paraphrase groups. scikit-learn 1.10.0.

## Category (Category, 5 classes)

| Model | Test accuracy | Test macro F1 | 5-fold accuracy (mean ± sd) | 5-fold macro F1 (mean ± sd) |
| --- | --- | --- | --- | --- |
| Majority class (baseline) | 0.492 | 0.132 | 0.431 ± 0.062 | 0.126 ± 0.020 |
| Naive Bayes (baseline) | 0.576 | 0.309 | 0.543 ± 0.086 | 0.339 ± 0.079 |
| SVM v1 (TF-IDF) | 0.949 | 0.915 | 0.720 ± 0.104 | 0.644 ± 0.144 |
| SVM v2 (sentence embeddings, tuned) | 0.932 | 0.941 | 0.762 ± 0.055 | 0.661 ± 0.085 |

Suggestions only when sure (SVM v2 (sentence embeddings, tuned); threshold set on training data to keep about 75%):

| Evaluation | Complaints with a suggestion | Accuracy of suggestions | Accuracy on the rest |
| --- | --- | --- | --- |
| Test split | 100% | 0.932 | – |
| 5-fold (mean) | 84% | 0.815 | 0.357 |

SVM v2 (sentence embeddings, tuned) on the test split, per class:

```
                precision    recall  f1-score   support

      Academic       1.00      1.00      1.00        16
Administrative       1.00      1.00      1.00         3
       Finance       1.00      1.00      1.00         4
Infrastructure       1.00      0.86      0.93        29
     Technical       0.64      1.00      0.78         7

      accuracy                           0.93        59
     macro avg       0.93      0.97      0.94        59
  weighted avg       0.96      0.93      0.94        59
```

## Routing (Primary_Department, 11 classes)

| Model | Test accuracy | Test macro F1 | 5-fold accuracy (mean ± sd) | 5-fold macro F1 (mean ± sd) |
| --- | --- | --- | --- | --- |
| Majority class (baseline) | 0.322 | 0.070 | 0.295 ± 0.046 | 0.063 ± 0.014 |
| Naive Bayes (baseline) | 0.542 | 0.289 | 0.480 ± 0.121 | 0.242 ± 0.086 |
| SVM v1 (TF-IDF) | 0.847 | 0.762 | 0.672 ± 0.142 | 0.535 ± 0.154 |
| SVM v2 (sentence embeddings, tuned) | 0.814 | 0.738 | 0.750 ± 0.071 | 0.577 ± 0.125 |
| SVM v2 + synthetic training data | 0.881 | 0.740 | 0.753 ± 0.086 | 0.597 ± 0.093 |

Suggestions only when sure (SVM v2 + synthetic training data; threshold set on training data to keep about 75%):

| Evaluation | Complaints with a suggestion | Accuracy of suggestions | Accuracy on the rest |
| --- | --- | --- | --- |
| Test split | 92% | 0.963 | 0.000 |
| 5-fold (mean) | 79% | 0.859 | 0.368 |

SVM v2 + synthetic training data on the test split, per class:

```
                     precision    recall  f1-score   support

            Canteen       0.00      0.00      0.00         0
    Department Head       1.00      0.75      0.86         8
        Examination       0.60      0.38      0.46         8
            Finance       1.00      1.00      1.00         4
                 IT       1.00      1.00      1.00        13
            Library       0.00      0.00      0.00         0
        Maintenance       1.00      1.00      1.00        19
         Proctorial       0.00      0.00      0.00         0
          Registrar       0.00      0.00      0.00         0
    Student Welfare       0.43      1.00      0.60         3
Transport & Parking       1.00      1.00      1.00         4

           accuracy                           0.88        59
          macro avg       0.55      0.56      0.54        59
       weighted avg       0.92      0.88      0.89        59
```

## Severity (Severity, 4 classes)

| Model | Test accuracy | Test macro F1 | 5-fold accuracy (mean ± sd) | 5-fold macro F1 (mean ± sd) |
| --- | --- | --- | --- | --- |
| Majority class (baseline) | 0.186 | 0.079 | 0.253 ± 0.042 | 0.101 ± 0.013 |
| Naive Bayes (baseline) | 0.644 | 0.504 | 0.543 ± 0.085 | 0.426 ± 0.063 |
| SVM v1 (TF-IDF) | 0.746 | 0.590 | 0.600 ± 0.077 | 0.512 ± 0.088 |

Suggestions only when sure (SVM v1 (TF-IDF); threshold set on training data to keep about 75%):

| Evaluation | Complaints with a suggestion | Accuracy of suggestions | Accuracy on the rest |
| --- | --- | --- | --- |
| Test split | 85% | 0.820 | 0.333 |
| 5-fold (mean) | 75% | 0.686 | 0.363 |

SVM v1 (TF-IDF) on the test split, per class:

```
              precision    recall  f1-score   support

        High       0.76      0.70      0.73        23
         Low       0.00      0.00      0.00         5
      Medium       0.72      0.90      0.80        20
      Urgent       0.77      0.91      0.83        11

    accuracy                           0.75        59
   macro avg       0.56      0.63      0.59        59
weighted avg       0.68      0.75      0.71        59
```

