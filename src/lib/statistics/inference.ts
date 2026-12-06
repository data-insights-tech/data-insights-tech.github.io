import jStat from "jstat";

export function oneSampleTTest(
  values: number[],
  hypothesizedMean: number,
  confidenceLevel = 0.95
) {
  if (
    values.length < 2 ||
    !values.every(Number.isFinite) ||
    !Number.isFinite(hypothesizedMean)
  ) {
    throw new Error("Provide at least two valid observations and a valid hypothesized mean.");
  }

  if (!(confidenceLevel > 0 && confidenceLevel < 1)) {
    throw new Error("Confidence level must be between 0 and 1.");
  }

  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const df = n - 1;

  const variance =
    values.reduce((sum, value) =>
      sum + (value - mean) ** 2, 0) / df;

  const standardDeviation = Math.sqrt(variance);
  const standardError = standardDeviation / Math.sqrt(n);

  if (standardError === 0) {
    throw new Error("Observations must contain variation.");
  }

  const alpha = 1 - confidenceLevel;
  const tStatistic =
    (mean - hypothesizedMean) / standardError;

  const pValue = Math.max(0, Math.min(1,
    2 * jStat.studentt.cdf(-Math.abs(tStatistic), df)
  ));

  const criticalValue =
    jStat.studentt.inv(1 - alpha / 2, df);

  const marginOfError = criticalValue * standardError;

  return {
    n,
    mean,
    hypothesizedMean,
    standardDeviation,
    standardError,
    degreesOfFreedom: df,
    tStatistic,
    pValue,
    confidenceLevel,
    marginOfError,
    lowerBound: mean - marginOfError,
    upperBound: mean + marginOfError,
    significant: pValue < alpha,
    effectSize: (mean - hypothesizedMean) / standardDeviation
  };
}
