# Synthetic complaints (training experiment only)

`synthetic_complaints.csv`: 94 complaints written by an AI assistant on 2026-12-16 for the experiment in
`../synthetic_test.py` (report §8.4). Every row is marked `source = synthetic`. They are **not real
complaints**, are never used to measure accuracy. Since 2026-12-17 they are added to the training data of the **department**
model only (`TunedSVMWithSynthetic` in `../train_svm.py`); category and severity use real data only.

The assistant had read the real dataset before writing them. Ten complaints that echoed a specific real
complaint (for example the canteen teacup and the certificate fee) were removed before the final run; they
are kept in `removed_close_to_real.csv` for transparency. The first run, with them included, looked better
for rare departments, which showed the copying effect.
