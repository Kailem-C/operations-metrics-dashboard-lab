const { test } = require("node:test");
const assert = require("node:assert/strict");
const metrics = require("../metrics.js");
const rows = require("../data.js");

test("complete fixture yields expected KPIs", () => {
  const actual = metrics.summarize(rows);
  assert.deepEqual(actual, { total: 12, completed: 9, onTime: 6,
    completionRate: 9 / 12, onTimeRate: 6 / 9 });
});
test("filters combine and retain original order", () => {
  const result = metrics.filterRows(rows, "Coast", "completed");
  assert.deepEqual(result.map(row => row.id), ["D-001", "D-002", "D-003"]);
  assert.equal(metrics.summarize(result).onTimeRate, 2 / 3);
  assert.equal(rows.length, 12);
});
test("empty and incomplete selections avoid false zero rates", () => {
  assert.equal(metrics.summarize([]).completionRate, null);
  const pending = metrics.filterRows(rows, "", "pending");
  assert.equal(metrics.summarize(pending).onTimeRate, null);
  assert.equal(metrics.formatRate(null), "N/A");
  assert.equal(metrics.formatRate(0), "0.0%");
});
test("regional aggregation conserves records and counts", () => {
  const groups = metrics.summarizeRegions(rows);
  assert.deepEqual(groups.map(group => group.region), ["Coast", "Highland", "Valley"]);
  assert.equal(groups.reduce((sum, group) => sum + group.total, 0), 12);
  assert.equal(groups.reduce((sum, group) => sum + group.onTime, 0), 6);
});
test("invalid inputs fail explicitly", () => {
  const invalid = [
    [rows[0], rows[0]], [{...rows[0], actual: null}],
    [{...rows[3], actual: 12}], [{...rows[0], status: "unknown"}],
    [{...rows[0], planned: -3}], [{...rows[0], region: "<script>"}],
    [{...rows[0], actual: Number.POSITIVE_INFINITY}], null
  ];
  for (const candidate of invalid) assert.throws(() => metrics.summarize(candidate), TypeError);
});
test("exact promised duration counts as on time", () => {
  assert.equal(metrics.summarize([{...rows[0], actual: rows[0].planned}]).onTime, 1);
});

test("bounded datasets and strict end-of-string validation", () => {
  assert.throws(() => metrics.validate(new Array(metrics.MAX_ROWS + 1)), RangeError);
  assert.throws(() => metrics.validate([{...rows[0], id: "D-001\n"}]), TypeError);
  assert.throws(() => metrics.validate([{...rows[0], region: "Coast\n"}]), TypeError);
  const distinct = Array.from({length: 1000}, (_, i) => ({
    ...rows[0], id: "D-" + i, region: "Region-" + String.fromCharCode(65 + i % 26)
  }));
  assert.equal(metrics.summarizeRegions(distinct).reduce((n, group) => n + group.total, 0), 1000);
});
