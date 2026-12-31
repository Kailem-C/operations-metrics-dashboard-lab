# Operations Metrics Dashboard Lab

A small, responsive web dashboard exploring the delivery completion and timeliness of a fictional package-delivery operation. All records are invented demonstration data; there is no connection to a real organization or production service.

## Run locally

Open `index.html` in any modern browser. No server, account, dependency install or external network request is necessary.

Optional local server:

```bash
python -m http.server 8000
```

Then open http://localhost:8000/.

## Demo

Choose a region or a delivery status. The key metrics, regional performance meters, accessible data table, and empty-state message update from the same filtered rows. Select “All regions” and “All statuses” to reset.

In the unfiltered fixture there are 12 deliveries: 9 completed, 2 pending and 1 canceled. Of completed deliveries, 6 are on time. KPI rates use a transparent denominator, not a weighted regional average. If no deliveries are completed, on-time rate displays “N/A”. Pending and canceled deliveries are excluded from on-time performance calculations.

## Architecture and decisions

- `metrics.js`: pure validation/filtering/aggregation functions and data contract. Supports the browser and Node without external libraries.
- `data.js`: original deterministic fictional sample records.
- `app.js`: DOM composition, controls and accessible updates; renders text via `textContent`.
- `index.html` and `style.css`: semantic HTML, visible keyboard focus, responsive cards, performance bars and table.
- `tests/metrics.test.js`: Node's built-in test runner, covering calculations, filters, malformed records, zero denominators, and the full fixture.
- `tests/app.test.js`: executes the actual scripts referenced by the HTML in a lightweight DOM contract harness; it checks rendering changes, empty state and reset. It is not a visual layout or real browser test.

The static application deliberately avoids databases, network APIs, forecasts, exact addresses, customer or driver details, proprietary dispatch logic, and authentication. It is a demonstration of reusable presentation and data-processing techniques, not a production dispatch platform.

## Test

Requires Node.js 18+.

```bash
node --test tests/*.test.js
```

## Skills demonstrated

JavaScript validation and pure functions, modular frontend architecture, basic descriptive statistics, responsive CSS, semantic markup, accessible filter updates, automated verification, and explicit KPI limitations.
