(function (root) {
  "use strict";

  const MAX_ROWS = 10000;
  const statuses = new Set(["completed", "pending", "canceled"]);
  function validate(rows) {
    if (!Array.isArray(rows)) throw new TypeError("Rows must be an array");
    if (rows.length > MAX_ROWS) throw new RangeError("Too many rows");
    const seen = new Set();
    for (const row of rows) {
      if (!row || typeof row !== "object") throw new TypeError("Invalid row");
      if (typeof row.id !== "string" || !/^[A-Z][A-Z0-9-]{0,39}(?![\s\S])/.test(row.id) ||
          seen.has(row.id)) throw new TypeError("Invalid or duplicate record ID");
      seen.add(row.id);
      if (typeof row.region !== "string" || !/^[A-Za-z][A-Za-z -]{0,39}(?![\s\S])/.test(row.region))
        throw new TypeError("Invalid region");
      if (!statuses.has(row.status)) throw new TypeError("Invalid status");
      if (!Number.isSafeInteger(row.planned) || row.planned <= 0)
        throw new TypeError("Planned duration must be a positive safe integer");
      if (row.status === "completed") {
        if (!Number.isSafeInteger(row.actual) || row.actual <= 0)
          throw new TypeError("Completed duration must be a positive safe integer");
      } else if (row.actual !== null) {
        throw new TypeError("Non-completed rows must not have an actual duration");
      }
    }
  }
  function filterRows(rows, region = "", status = "") {
    validate(rows);
    return rows.filter(row => (!region || row.region === region) &&
      (!status || row.status === status));
  }
  function summarize(rows) {
    validate(rows);
    const completed = rows.filter(row => row.status === "completed");
    const onTime = completed.filter(row => row.actual <= row.planned).length;
    return {
      total: rows.length, completed: completed.length, onTime,
      completionRate: rows.length ? completed.length / rows.length : null,
      onTimeRate: completed.length ? onTime / completed.length : null
    };
  }
  function summarizeRegions(rows) {
    validate(rows);
    const groups = new Map();
    for (const row of rows) {
      if (!groups.has(row.region)) groups.set(row.region, []);
      groups.get(row.region).push(row);
    }
    return [...groups.keys()].sort().map(region => ({
      region, ...summarize(groups.get(region))
    }));
  }
  function formatRate(rate) {
    return rate === null ? "N/A" : (rate * 100).toFixed(1) + "%";
  }
  const api = { MAX_ROWS, validate, filterRows, summarize, summarizeRegions, formatRate };
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.Metrics = api;
})(typeof globalThis === "object" ? globalThis : this);
