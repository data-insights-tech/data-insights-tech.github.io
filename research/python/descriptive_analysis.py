"""Reproducible descriptive analysis of illustrative data."""

import json
import statistics
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
OUTPUT = ROOT / "public/research/outputs"

values = [2, 4, 6, 8, 10]

results = {
    "data_status": "Illustrative demonstration data",
    "method": "Descriptive statistics",
    "software": "Python",
    "sample_size": len(values),
    "mean": statistics.mean(values),
    "median": statistics.median(values),
    "sample_variance": statistics.variance(values),
    "sample_standard_deviation": statistics.stdev(values),
    "minimum": min(values),
    "maximum": max(values)
}

OUTPUT.mkdir(parents=True, exist_ok=True)

(OUTPUT / "descriptive-results.json").write_text(
    json.dumps(results, indent=2) + "\n"
)

assert results["mean"] == 6
assert results["sample_variance"] == 10

print(json.dumps(results, indent=2))
print("PASS: Python research analysis")
