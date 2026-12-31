"use strict";
(function () {
  const metrics = window.Metrics;
  const original = window.DemoRows;
  const el = id => document.getElementById(id);
  const make = (tag, value) => {
    const node = document.createElement(tag);
    if (value !== undefined) node.textContent = value;
    return node;
  };

  function render() {
    const rows = metrics.filterRows(original, el("region").value, el("status").value);
    const summary = metrics.summarize(rows);
    el("total").textContent = summary.total;
    el("completed").textContent = summary.completed;
    el("completion-rate").textContent = metrics.formatRate(summary.completionRate);
    el("on-time-rate").textContent = metrics.formatRate(summary.onTimeRate);
    el("notice").textContent = rows.length ?
      `Showing ${rows.length} of ${original.length} deliveries.` :
      "No deliveries match these filters. Try resetting them.";

    const regionContainer = el("region-results");
    regionContainer.replaceChildren();
    const groups = metrics.summarizeRegions(rows);
    if (!groups.length) regionContainer.append(make("p", "No regional data."));
    for (const group of groups) {
      const line = make("div");
      line.className = "region-row";
      const name = make("span", group.region); name.className = "region-label";
      const track = make("div"); track.className = "track"; track.setAttribute("aria-hidden", "true");
      const fill = make("span"); fill.className = "fill";
      fill.style.width = `${(group.onTimeRate ?? 0) * 100}%`; track.append(fill);
      const label = make("span", metrics.formatRate(group.onTimeRate) +
        ` (${group.onTime}/${group.completed})`);
      label.className = "metric-label";
      line.append(name, track, label);
      regionContainer.append(line);
    }

    const table = el("records");
    table.replaceChildren();
    for (const item of rows) {
      const tr = make("tr");
      [item.id, item.region, item.status, item.planned, item.actual ?? "—"].forEach(value => {
        tr.append(make("td", String(value)));
      });
      table.append(tr);
    }
    if (!rows.length) {
      const tr = make("tr"); const td = make("td", "No matching records.");
      td.colSpan = 5; tr.append(td); table.append(tr);
    }
  }

  try {
    metrics.validate(original);
    for (const group of metrics.summarizeRegions(original)) {
      const option = make("option", group.region); option.value = group.region;
      el("region").append(option);
    }
    el("region").addEventListener("change", render);
    el("status").addEventListener("change", render);
    el("reset").addEventListener("click", () => {
      el("region").value = ""; el("status").value = ""; render(); el("region").focus();
    });
    render();
  } catch (error) {
    el("notice").textContent = "The demonstration dataset could not be loaded.";
    console.error(error);
  }
})();
