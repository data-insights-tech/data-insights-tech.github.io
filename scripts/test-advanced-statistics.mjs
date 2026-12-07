import assert from "node:assert/strict";

import {
  welchTTest,
  pairedTTest,
  chiSquareTest,
  oneWayAnova
} from "../src/lib/statistics/advanced.ts";

function near(actual, expected, tolerance = 0.0001) {
  assert.ok(
    Math.abs(actual - expected) < tolerance,
    `Expected ${expected}, received ${actual}`
  );
}

const w = welchTTest([1,2,3], [4,5,6]);
near(w.t, -3.6742346);
near(w.df, 4);
near(w.p, 0.0213116);
assert.ok(w.upper < 0);
console.log("PASS: Welch's t-test");

const p = pairedTTest([2,4,7], [1,2,3]);
near(p.difference, 7/3);
near(p.t, Math.sqrt(7));
near(p.df, 2);
near(p.p, 0.1180829);
console.log("PASS: Paired t-test");

const c = chiSquareTest([[10,20],[20,10]]);
near(c.chiSquare, 20/3);
near(c.df, 1);
near(c.p, 0.0098233);
console.log("PASS: Chi-square");

const a = oneWayAnova([
  [1,2,3], [4,5,6], [7,8,9]
]);
near(a.f, 27);
near(a.dfBetween, 2);
near(a.dfWithin, 6);
near(a.p, 0.001);
near(a.etaSquared, 0.9);
console.log("PASS: One-way ANOVA");

assert.throws(() => pairedTTest([1,2], [1,2,3]));
assert.throws(() => chiSquareTest([[0,0],[1,2]]));
assert.throws(() => welchTTest([1,1],[2,2]));
assert.throws(() => oneWayAnova([[1,1],[2,2]]));
assert.throws(() => welchTTest([1,NaN],[2,3]));
console.log("PASS: Invalid input validation");

console.log("ALL ADVANCED STATISTICAL TESTS PASSED");
