#!/usr/bin/env bash
# Rebuild all diagrams: Graphviz sources in src/*.dot -> SVG (for Typst) and PNG (for Word/slides).
set -euo pipefail
cd "$(dirname "$0")"
for f in src/*.dot; do
  n=$(basename "$f" .dot)
  dot -Tsvg "$f" -o "$n.svg"
  dot -Tpng -Gdpi=200 "$f" -o "$n.png"
  echo "built $n"
done

# Wireframes: one SVG and PNG per page of src/wireframes.typ
python3 - <<'PY'
import typst
typst.compile("src/wireframes.typ", output="wireframe-{p}.svg", format="svg")
typst.compile("src/wireframes.typ", output="wireframe-{p}.png", format="png", ppi=200)
print("built wireframes")
PY
