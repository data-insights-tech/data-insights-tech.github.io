export function linearRegression(x: number[], y: number[]) {
  if (
    x.length !== y.length ||
    x.length < 2 ||
    !x.every(Number.isFinite) ||
    !y.every(Number.isFinite)
  ) {
    throw new Error(
      "Provide at least two valid paired observations."
    );
  }

  const n = x.length;
  const meanX = x.reduce((a, b) => a + b, 0) / n;
  const meanY = y.reduce((a, b) => a + b, 0) / n;

  let sxx = 0;
  let syy = 0;
  let sxy = 0;

  for (let i = 0; i < n; i++) {
    const dx = x[i] - meanX;
    const dy = y[i] - meanY;

    sxx += dx * dx;
    syy += dy * dy;
    sxy += dx * dy;
  }

  if (sxx === 0 || syy === 0) {
    throw new Error(
      "Both variables must contain variation."
    );
  }

  const correlation = Math.max(
    -1,
    Math.min(1, sxy / Math.sqrt(sxx * syy))
  );

  const slope = sxy / sxx;
  const intercept = meanY - slope * meanX;
  const rSquared = correlation ** 2;

  return {
    n,
    meanX,
    meanY,
    correlation,
    slope,
    intercept,
    rSquared,
    predicted: x.map(value => intercept + slope * value)
  };
}
