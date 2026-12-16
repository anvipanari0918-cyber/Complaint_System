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

(48 s)

## Routing (Primary_Department, 11 classes)

| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |
| --- | --- | --- |
| v1 (first prototype) | 0.730 ± 0.059 | 0.581 ± 0.099 |
| tfidf-tuned | 0.743 ± 0.069 | 0.602 ± 0.114 |
| emb:all-MiniLM-L6-v2 | 0.777 ± 0.058 | 0.639 ± 0.105 |
| emb:all-mpnet-base-v2 | 0.798 ± 0.054 | 0.631 ± 0.120 |
| emb:paraphrase-multilingual-MiniLM-L12-v2 | 0.804 ± 0.059 | 0.663 ± 0.114 |
| combined (tfidf + paraphrase-multilingual-MiniLM-L12-v2) | 0.799 ± 0.062 | 0.642 ± 0.095 |

(57 s)

## Severity (Severity, 4 classes)

| Variant | Accuracy (mean ± sd) | Macro F1 (mean ± sd) |
| --- | --- | --- |
| v1 (first prototype) | 0.669 ± 0.093 | 0.585 ± 0.103 |
| tfidf-tuned | 0.658 ± 0.095 | 0.576 ± 0.105 |
| emb:all-MiniLM-L6-v2 | 0.592 ± 0.057 | 0.524 ± 0.069 |
| emb:all-mpnet-base-v2 | 0.590 ± 0.085 | 0.516 ± 0.091 |
| emb:paraphrase-multilingual-MiniLM-L12-v2 | 0.570 ± 0.105 | 0.508 ± 0.098 |
| combined (tfidf + all-MiniLM-L6-v2) | 0.677 ± 0.062 | 0.595 ± 0.073 |

(43 s)

