import jStat from "jstat";

const distributions = jStat as unknown as {
  studentt: {
    cdf(x: number, df: number): number;
    inv(p: number, df: number): number;
  };
  chisquare: {
    cdf(x: number, df: number): number;
  };
  centralF: {
    cdf(x: number, df1: number, df2: number): number;
  };
};

function validate(values: number[]) {
  if (values.length < 2 || !values.every(Number.isFinite)) {
    throw new Error("Each sample requires at least two finite observations.");
  }
}

function summary(values: number[]) {
  validate(values);
  const n = values.length;
  const mean = values.reduce((a, b) => a + b, 0) / n;
  const variance = values.reduce(
    (s, x) => s + (x - mean) ** 2, 0
  ) / (n - 1);
  return { n, mean, variance };
}

function probability(p: number) {
  if (!Number.isFinite(p)) {
    throw new Error("Calculation exceeded numerical limits.");
  }
  return Math.max(0, Math.min(1, p));
}

function checkConfidence(confidence: number) {
  if (!(confidence > 0 && confidence < 1)) {
    throw new Error("Invalid confidence level.");
  }
}

export function welchTTest(
  a: number[], b: number[], confidence = 0.95
) {
  checkConfidence(confidence);
  const x = summary(a);
  const y = summary(b);
  const v1 = x.variance / x.n;
  const v2 = y.variance / y.n;
  const se = Math.sqrt(v1 + v2);

  if (!(se > 0)) {
    throw new Error("Samples must contain variation.");
  }

  const df = (v1 + v2) ** 2 /
    (v1 ** 2 / (x.n - 1) + v2 ** 2 / (y.n - 1));

  const difference = x.mean - y.mean;
  const t = difference / se;
  const p = probability(
    2 * distributions.studentt.cdf(-Math.abs(t), df)
  );

  const margin = distributions.studentt.inv(
    (1 + confidence) / 2, df
  ) * se;

  return {
    n1: x.n, n2: y.n,
    mean1: x.mean, mean2: y.mean,
    difference, se, df, t, p,
    lower: difference - margin,
    upper: difference + margin
  };
}

export function pairedTTest(
  a: number[], b: number[], confidence = 0.95
) {
  checkConfidence(confidence);
  validate(a);
  validate(b);

  if (a.length !== b.length) {
    throw new Error("Paired samples must have equal lengths.");
  }

  const d = summary(a.map((x, i) => x - b[i]));
  const se = Math.sqrt(d.variance / d.n);

  if (!(se > 0)) {
    throw new Error("Paired differences must contain variation.");
  }

  const df = d.n - 1;
  const t = d.mean / se;
  const p = probability(
    2 * distributions.studentt.cdf(-Math.abs(t), df)
  );

  const margin = distributions.studentt.inv(
    (1 + confidence) / 2, df
  ) * se;

  return {
    pairs: d.n,
    difference: d.mean,
    se, df, t, p,
    lower: d.mean - margin,
    upper: d.mean + margin,
    effectSize: d.mean / Math.sqrt(d.variance)
  };
}

export function chiSquareTest(table: number[][]) {
  const rows = table.length;
  const cols = table[0]?.length ?? 0;

  if (
    rows < 2 || cols < 2 ||
    !table.every(row =>
      row.length === cols &&
      row.every(x => Number.isSafeInteger(x) && x >= 0)
    )
  ) {
    throw new Error("Enter a rectangular table of nonnegative integer counts.");
  }

  const rowTotals = table.map(r =>
    r.reduce((a, b) => a + b, 0)
  );

  const colTotals = Array.from(
    { length: cols },
    (_, j) => table.reduce((s, r) => s + r[j], 0)
  );

  const n = rowTotals.reduce((a, b) => a + b, 0);

  if (
    n === 0 ||
    rowTotals.some(x => x === 0) ||
    colTotals.some(x => x === 0)
  ) {
    throw new Error("Every row and column must have a positive total.");
  }

  let chiSquare = 0;
  let minimumExpected = Infinity;
  let smallExpected = 0;

  table.forEach((row, i) => {
    row.forEach((observed, j) => {
      const expected = rowTotals[i] * colTotals[j] / n;
      chiSquare += (observed - expected) ** 2 / expected;
      minimumExpected = Math.min(minimumExpected, expected);
      if (expected < 5) smallExpected++;
    });
  });

  const df = (rows - 1) * (cols - 1);

  return {
    n, chiSquare, df,
    p: probability(
      1 - distributions.chisquare.cdf(chiSquare, df)
    ),
    cramersV: Math.sqrt(
      chiSquare / (n * Math.min(rows - 1, cols - 1))
    ),
    minimumExpected,
    percentSmallExpected: 100 * smallExpected / (rows * cols)
  };
}

export function oneWayAnova(groups: number[][]) {
  if (groups.length < 2) {
    throw new Error("Enter at least two independent groups.");
  }

  const stats = groups.map(summary);
  const n = stats.reduce((s, g) => s + g.n, 0);
  const grandMean = stats.reduce(
    (s, g) => s + g.mean * g.n, 0
  ) / n;

  const ssBetween = stats.reduce(
    (s, g) => s + g.n * (g.mean - grandMean) ** 2, 0
  );

  const ssWithin = stats.reduce(
    (s, g) => s + (g.n - 1) * g.variance, 0
  );

  const dfBetween = groups.length - 1;
  const dfWithin = n - groups.length;
  const msBetween = ssBetween / dfBetween;
  const msWithin = ssWithin / dfWithin;

  if (!(msWithin > 0)) {
    throw new Error("Within-group variation is required.");
  }

  const f = msBetween / msWithin;

  return {
    groups: groups.length, n,
    ssBetween, ssWithin,
    dfBetween, dfWithin,
    msBetween, msWithin, f,
    p: probability(
      1 - distributions.centralF.cdf(f, dfBetween, dfWithin)
    ),
    etaSquared: ssBetween / (ssBetween + ssWithin)
  };
}
