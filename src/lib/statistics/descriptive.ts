export function descriptiveStatistics(values: number[]) {
  if (!values.length || !values.every(Number.isFinite)) {
    throw new Error("A valid numeric dataset is required.");
  }

  const sorted = [...values].sort((a, b) => a - b);
  const n = sorted.length;
  const sum = sorted.reduce((a, b) => a + b, 0);
  const mean = sum / n;

  const median =
    n % 2 === 0
      ? (sorted[n / 2 - 1] + sorted[n / 2]) / 2
      : sorted[Math.floor(n / 2)];

  const squaredDifferences = sorted.reduce(
    (total, value) => total + (value - mean) ** 2,
    0
  );

  const variance =
    n > 1 ? squaredDifferences / (n - 1) : null;

  const standardDeviation =
    variance !== null ? Math.sqrt(variance) : null;

  const standardError =
    standardDeviation !== null
      ? standardDeviation / Math.sqrt(n)
      : null;

  return {
    n,
    sum,
    mean,
    median,
    min: sorted[0],
    max: sorted[n - 1],
    range: sorted[n - 1] - sorted[0],
    variance,
    standardDeviation,
    standardError,
  };
}
