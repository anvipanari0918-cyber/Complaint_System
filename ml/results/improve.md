# Improving the SVM: nested grouped cross-validation

332 complaints; 5 folds x 3 shuffles = 15 outer folds; settings tuned by inner 4-fold grouped cross-validation only.

## Category (Category, 5 classes)

| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |
| --- | --- | --- |
| v1 (first prototype) | 0.751 ± 0.078 | 0.653 ± 0.102 |
| tfidf-tuned | 0.759 ± 0.073 | 0.658 ± 0.094 |
| emb:all-MiniLM-L6-v2 | 0.813 ± 0.094 | 0.771 ± 0.099 |
| emb:all-mpnet-base-v2 | 0.817 ± 0.083 | 0.751 ± 0.093 |
| emb:paraphrase-multilingual-MiniLM-L12-v2 | 0.829 ± 0.083 | 0.784 ± 0.095 |
| combined (tfidf + paraphrase-multilingual-MiniLM-L12-v2) | 0.840 ± 0.052 | 0.770 ± 0.071 |
| all3 | 0.829 ± 0.094 | 0.792 ± 0.102 |
| tfidf+all3 | 0.840 ± 0.080 | 0.782 ± 0.092 |
| automatic (inner CV picks features, kernel and C) | 0.823 ± 0.089 | 0.771 ± 0.101 |

Automatic selection: what the inner cross-validation picked in the 15 outer folds: emb:paraphrase-multilingual-MiniLM-L12-v2 / LinearSVC C=10 (2); all3 / SVC C=3 (2); emb:all-mpnet-base-v2 / LinearSVC C=1 (2); emb:all-MiniLM-L6-v2 / LinearSVC C=10 (2); all3 / LinearSVC C=10 (2); all3 / LinearSVC C=3 (1); all3 / LinearSVC C=0.3 (1); emb:all-mpnet-base-v2 / SVC C=10 (1); emb:all-mpnet-base-v2 / LinearSVC C=10 (1); all3 / SVC C=1 (1)

Automatic selection, accuracy on the complaints it is most sure about (per outer fold):

| Share of complaints kept | Accuracy (mean ± sd) |
| --- | --- |
| 100% | 0.823 ± 0.089 |
| 90% | 0.878 ± 0.081 |
| 75% | 0.924 ± 0.069 |
| 50% | 0.976 ± 0.033 |

(191 s)

## Routing (Primary_Department, 11 classes)

| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |
| --- | --- | --- |
| v1 (first prototype) | 0.730 ± 0.059 | 0.581 ± 0.099 |
| tfidf-tuned | 0.743 ± 0.069 | 0.602 ± 0.114 |
| emb:all-MiniLM-L6-v2 | 0.777 ± 0.058 | 0.639 ± 0.105 |
| emb:all-mpnet-base-v2 | 0.798 ± 0.054 | 0.631 ± 0.120 |
| emb:paraphrase-multilingual-MiniLM-L12-v2 | 0.804 ± 0.059 | 0.663 ± 0.114 |
| combined (tfidf + paraphrase-multilingual-MiniLM-L12-v2) | 0.799 ± 0.062 | 0.642 ± 0.095 |
| all3 | 0.790 ± 0.056 | 0.646 ± 0.109 |
| tfidf+all3 | 0.803 ± 0.064 | 0.651 ± 0.105 |
| automatic (inner CV picks features, kernel and C) | 0.799 ± 0.067 | 0.650 ± 0.114 |

Automatic selection: what the inner cross-validation picked in the 15 outer folds: all3 / LinearSVC C=0.1 (3); all3 / LinearSVC C=1 (3); emb:all-mpnet-base-v2 / SVC C=3 (2); emb:all-mpnet-base-v2 / SVC C=10 (2); emb:paraphrase-multilingual-MiniLM-L12-v2 / LinearSVC C=0.3 (2); emb:paraphrase-multilingual-MiniLM-L12-v2 / LinearSVC C=1 (1); all3 / LinearSVC C=10 (1); emb:paraphrase-multilingual-MiniLM-L12-v2 / LinearSVC C=3 (1)

Automatic selection, accuracy on the complaints it is most sure about (per outer fold):

| Share of complaints kept | Accuracy (mean ± sd) |
| --- | --- |
| 100% | 0.799 ± 0.067 |
| 90% | 0.837 ± 0.050 |
| 75% | 0.901 ± 0.054 |
| 50% | 0.958 ± 0.065 |

(249 s)

## Severity (Severity, 4 classes)

| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |
| --- | --- | --- |
| v1 (first prototype) | 0.669 ± 0.093 | 0.585 ± 0.103 |
| tfidf-tuned | 0.658 ± 0.095 | 0.576 ± 0.105 |
| emb:all-MiniLM-L6-v2 | 0.592 ± 0.057 | 0.524 ± 0.069 |
| emb:all-mpnet-base-v2 | 0.590 ± 0.085 | 0.516 ± 0.091 |
| emb:paraphrase-multilingual-MiniLM-L12-v2 | 0.570 ± 0.105 | 0.508 ± 0.098 |
| combined (tfidf + all-MiniLM-L6-v2) | 0.677 ± 0.062 | 0.595 ± 0.073 |
| all3 | 0.559 ± 0.089 | 0.495 ± 0.096 |
| tfidf+all3 | 0.633 ± 0.072 | 0.553 ± 0.072 |
| automatic (inner CV picks features, kernel and C) | 0.612 ± 0.101 | 0.527 ± 0.101 |

Automatic selection: what the inner cross-validation picked in the 15 outer folds: tfidf / LinearSVC C=0.3 (3); tfidf / LinearSVC C=0.1 (2); all3 / LinearSVC C=0.1 (1); tfidf+all3 / SVC C=1 (1); tfidf+all3 / SVC C=3 (1); tfidf / LinearSVC C=1 (1); tfidf / SVC C=1 (1); emb:all-mpnet-base-v2 / LinearSVC C=10 (1); tfidf / LinearSVC C=3 (1); emb:all-mpnet-base-v2 / SVC C=1 (1); tfidf / LinearSVC C=10 (1); emb:all-mpnet-base-v2 / SVC C=3 (1)

Automatic selection, accuracy on the complaints it is most sure about (per outer fold):

| Share of complaints kept | Accuracy (mean ± sd) |
| --- | --- |
| 100% | 0.612 ± 0.101 |
| 90% | 0.646 ± 0.109 |
| 75% | 0.688 ± 0.114 |
| 50% | 0.787 ± 0.103 |

(197 s)

