const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const vm = require("node:vm");

// A deliberately small DOM contract harness, not a browser/layout engine.
function node() {
  return {
    value: "", textContent: "", children: [], style: {}, attributes: {}, handlers: {},
    append(...children) { this.children.push(...children); },
    replaceChildren(...children) { this.children = [...children]; },
    setAttribute(key, value) { this.attributes[key] = value; },
    addEventListener(event, handler) { this.handlers[event] = handler; },
    focus() { this.focused = true; }
  };
}

test("actual HTML/script entry flow updates filters, empty state and reset", () => {
  const root = path.resolve(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const elements = Object.fromEntries([...html.matchAll(/id="([^"]+)"/g)].map(m => [m[1], node()]));
  const document = {
    createElement: () => node(),
    getElementById: id => elements[id]
  };
  const fakeConsole = {error(error) { throw error; }};
  const context = vm.createContext({document, console: fakeConsole});
  context.window = context;
  const scripts = [...html.matchAll(/<script defer src="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(scripts, ["metrics.js", "data.js", "app.js"]);
  for (const file of scripts) vm.runInContext(fs.readFileSync(path.join(root, file), "utf8"), context);
  assert.equal(elements.total.textContent, 12);
  assert.equal(elements["on-time-rate"].textContent, "66.7%");
  assert.equal(elements.records.children.length, 12);

  elements.region.value = "Coast";
  elements.status.value = "canceled";
  elements.status.handlers.change();
  assert.equal(elements.total.textContent, 0);
  assert.equal(elements["on-time-rate"].textContent, "N/A");
  assert.match(elements.notice.textContent, /No deliveries/);
  assert.equal(elements.records.children[0].children[0].colSpan, 5);

  elements.reset.handlers.click();
  assert.equal(elements.total.textContent, 12);
  assert.equal(elements.region.value, "");
  assert.equal(elements.status.value, "");
  assert.ok(elements.region.focused);
});

test("HTML policy restricts scripts, styles, and network resources", () => {
  const root = path.resolve(__dirname, "..");
  const html = fs.readFileSync(path.join(root, "index.html"), "utf8");
  const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)[1];
  for (const directive of ["default-src 'none'", "script-src 'self'", "style-src 'self'",
    "object-src 'none'", "connect-src 'none'", "base-uri 'none'", "form-action 'none'"])
    assert.ok(csp.includes(directive));
  assert.doesNotMatch(csp, /unsafe-inline|unsafe-eval|https?:/);
  const app = fs.readFileSync(path.join(root, "app.js"), "utf8");
  assert.doesNotMatch(app, /innerHTML|outerHTML|insertAdjacentHTML|\.style\.|eval\s*\(/);
});
