"""Turn the Google Form responses into a clean training file (ml/collect/README.md).

Usage:  python prepare_collected.py responses.csv      (File > Download > CSV from the responses sheet)
Writes  collected/complaints.csv  and prints how many complaints each category has.

What it does:
  - keeps only responses where all three confirmations were ticked;
  - takes the category and priority from the answers (or from a "reviewed_category" /
    "reviewed_priority" column, if the team added one after checking the labels);
  - removes email addresses, phone numbers and roll-number-like codes, and marks those rows
    needs_review = yes so a person reads them before training;
  - drops answers that are too short and exact duplicates.
"""
import re
import sys
from pathlib import Path

import pandas as pd

HERE = Path(__file__).resolve().parent
CATEGORIES = ["Academics", "Hostel", "Infrastructure", "Library", "Canteen", "Transport",
              "Ragging/Harassment", "Examinations", "Fees", "Other"]
PRIORITIES = ["Low", "Medium", "High"]
CONFIRMATIONS = ("real problem", "not written any names", "i agree")  # words from the three checkboxes
ENOUGH = 30  # complaints per category before a category model is worth training

PII = [
    (re.compile(r"[\w.+-]+@[\w-]+\.[\w.]+"), "[email removed]"),
    (re.compile(r"(?:\+?91[\s-]?)?\b[6-9]\d{4}[\s-]?\d{5}\b"), "[phone removed]"),
    (re.compile(r"\b(?=[A-Za-z0-9]*\d)(?=[A-Za-z0-9]*[A-Za-z])[A-Za-z0-9]{7,12}\b"), "[id removed]"),
]


def column(df, start):
    """The response column whose title starts with the given words."""
    found = [c for c in df.columns if c.strip().lower().startswith(start.lower())]
    if not found:
        raise SystemExit(f'No column starting with "{start}". Is this the CampusVoice responses file?')
    return found[0]


def label(value, allowed):
    value = str(value).strip()
    for a in allowed:
        if value.lower().startswith(a.lower()):
            return a
    return None


def scrub(text):
    changed = False
    for pattern, repl in PII:
        text, n = pattern.subn(repl, text)
        changed |= n > 0
    return text, changed


def prepare(df):
    text_c, cat_c = column(df, "Describe the problem"), column(df, "Which category")
    pri_c, role_c, ok_c = column(df, "How serious"), column(df, "Are you a student"), column(df, "Please confirm")
    rev_cat = next((c for c in df.columns if c.strip().lower() == "reviewed_category"), None)
    rev_pri = next((c for c in df.columns if c.strip().lower() == "reviewed_priority"), None)
    rows, dropped = [], {"not confirmed": 0, "too short": 0, "unknown label": 0, "duplicate": 0}
    seen = set()
    for _, r in df.iterrows():
        ticked = "" if pd.isna(r[ok_c]) else str(r[ok_c]).lower()
        if not all(words in ticked for words in CONFIRMATIONS):
            dropped["not confirmed"] += 1
            continue
        text = "" if pd.isna(r[text_c]) else " ".join(str(r[text_c]).split())
        if len(text) < 20:
            dropped["too short"] += 1
            continue
        cat = label(r[rev_cat], CATEGORIES) if rev_cat and pd.notna(r[rev_cat]) else label(r[cat_c], CATEGORIES)
        pri = label(r[rev_pri], PRIORITIES) if rev_pri and pd.notna(r[rev_pri]) else label(r[pri_c], PRIORITIES)
        if cat is None or pri is None:
            dropped["unknown label"] += 1
            continue
        key = text.lower()
        if key in seen:
            dropped["duplicate"] += 1
            continue
        seen.add(key)
        text, flagged = scrub(text)
        rows.append({"complaint_text": text, "category": cat, "priority": pri, "role": str(r[role_c]).strip(),
                     "label_source": "reviewed" if (rev_cat and pd.notna(r[rev_cat])) else "respondent",
                     "needs_review": "yes" if flagged else "no", "source": "collected"})
    return pd.DataFrame(rows, columns=["complaint_text", "category", "priority", "role", "label_source",
                                       "needs_review", "source"]), dropped


def main():
    if len(sys.argv) != 2:
        raise SystemExit("Usage: python prepare_collected.py responses.csv")
    out, dropped = prepare(pd.read_csv(sys.argv[1]))
    (HERE / "collected").mkdir(exist_ok=True)
    out.to_csv(HERE / "collected" / "complaints.csv", index=False)
    print(f"{len(out)} complaints kept; dropped: " + ", ".join(f"{k} {v}" for k, v in dropped.items()))
    print(f"{(out['needs_review'] == 'yes').sum()} need a person to check them (personal details were removed)")
    counts = out["category"].value_counts().reindex(CATEGORIES, fill_value=0)
    for cat, n in counts.items():
        print(f"  {cat:20} {n:4}  {'enough' if n >= ENOUGH else f'need {ENOUGH - n} more'}")


if __name__ == "__main__":
    main()
