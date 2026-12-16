"""Downloads the University Students Complaints dataset (CC BY 4.0) at a fixed revision into ./data.

Dataset: Md. Al Amin, "University Students Complaints Dataset", 2026,
https://huggingface.co/datasets/alaminxpro/university-students-complaints
"""
import hashlib
import urllib.request
from pathlib import Path

REPO = "alaminxpro/university-students-complaints"
REVISION = "ce141f85e964728a0ff7b35ab366146f28f4d45a"  # the revision the report's results come from
FILES = ["train.csv", "test.csv", "README.md"]

out = Path(__file__).resolve().parent / "data"
out.mkdir(exist_ok=True)
for name in FILES:
    url = f"https://huggingface.co/datasets/{REPO}/resolve/{REVISION}/{name}"
    data = urllib.request.urlopen(url, timeout=60).read()
    (out / name).write_bytes(data)
    print(f"{name}: {len(data)} bytes, sha256 {hashlib.sha256(data).hexdigest()}")
