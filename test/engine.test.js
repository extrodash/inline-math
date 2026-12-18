"use strict";
// Engine tests: evaluateBefore, parseCell, summarize, formatValue.
// Run with: npm test   (Node built-in test runner, no dependencies)

const test = require("node:test");
const assert = require("node:assert/strict");
const { engine } = require("../main.js");

// Fixed "today" so date tests are deterministic: 2026-12-16.
const NOW = new Date(2026, 11, 16, 12, 0, 0).getTime();
const ev = (text, o = {}) => engine.evaluateBefore(text, { now: NOW, ...o });

// ---------------------------------------------------------------------
// Plain arithmetic (the documented core)
// ---------------------------------------------------------------------
test("basic arithmetic", async (t) => {
  const cases = [
    ["2+2", "4"],
    ["12*(3+4)", "84"],
    ["7/2", "3.5"],
    ["-3+5", "2"],
    ["10-4", "6"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("operator precedence and associativity", async (t) => {
  const cases = [
    ["2+3*4", "14"],
    ["(2+3)*4", "20"],
    ["2^3^2", "512"],      // right-associative: 2^(3^2)
    ["-2^2", "-4"],        // unary minus binds looser than ^
    ["2^-1", "0.5"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("decimals and digit grouping", () => {
  assert.equal(ev("1,000,000+1"), "1,000,001");
  assert.equal(ev("1.5*2"), "3");
  assert.equal(ev("0.1+0.2"), "0.3");
});

test("maxDecimals setting caps decimal places", () => {
  assert.equal(ev("1/3", { maxDecimals: 2 }), "0.33");
  assert.equal(ev("1/3", { maxDecimals: 0 }), "0");
});

// ---------------------------------------------------------------------
// Natural-language operators
// ---------------------------------------------------------------------
test("natural-language operators", async (t) => {
  const cases = [
    ["2 plus 3", "5"],
    ["10 minus 4", "6"],
    ["3 times 4", "12"],
    ["10 divided by 4", "2.5"],
    ["6 multiplied by 7", "42"],
    ["5 squared", "25"],
    ["2 cubed", "8"],
    ["8 over 2", "4"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

// ---------------------------------------------------------------------
// Percentages
// ---------------------------------------------------------------------
test("percentages", async (t) => {
  const cases = [
    ["50% of 200", "100"],
    ["20% of 150", "30"],
    ["150 + 20%", "180"],
    ["200 - 10%", "180"],
    ["20% off 50", "40"],
    ["10% on 100", "110"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("'as % of' gives a share", () => {
  assert.equal(ev("356 as % of 1780"), "20%");
});

test("'in %' converts a plain value to a percentage", () => {
  assert.equal(ev("0.25 in %"), "25%");
});

// ---------------------------------------------------------------------
// Currency
// ---------------------------------------------------------------------
test("currency arithmetic keeps the symbol and rounds to cents", async (t) => {
  const cases = [
    ["$10 + $5", "$15"],
    ["$3 * 2", "$6"],
    ["$10 / 4", "$2.50"],
    ["$7,959 / 9", "$884.33"],
    ["$7,959 - $2,041", "$5,918"],
    ["€20 + €5.5", "€25.50"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("mixed currencies are rejected", () => {
  // Known bug: a bare number in the suffix ("5 + €2") adopts the second currency,
  // so this currently returns "€7" instead of null.
  assert.equal(ev("$5 + €2"), null);
});

// ---------------------------------------------------------------------
// Units
// ---------------------------------------------------------------------
test("unit conversion with 'in' / 'to'", async (t) => {
  const cases = [
    ["1 ft in in", "12 in"],
    ["2 h in min", "120 min"],
    ["1 kg to g", "1000 g"],
    ["1 mi in km", "1.609344 km"],
    ["1 gal in qt", "4 qt"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("unit arithmetic", () => {
  assert.equal(ev("1 km + 500 m"), "1.5 km");
  assert.equal(ev("2 kg * 3"), "6 kg");
});

test("incompatible units are rejected", () => {
  assert.equal(ev("5 km + 3 kg"), null);
  assert.equal(ev("5 km * 3 km"), null);
});

test("temperatures convert but do not add", () => {
  assert.equal(ev("100 °C in °F"), "212 °F");
  assert.equal(ev("100 °C + 10 °C"), null);
});

// ---------------------------------------------------------------------
// Compound durations and dates
// ---------------------------------------------------------------------
test("compound durations", () => {
  assert.equal(ev("1h 30m in min"), "90 min");
});

test("date math", async (t) => {
  const cases = [
    ["today + 14 days", "2026-12-30"],
    ["today - 1 day", "2026-12-15"],
    ["tomorrow", null],                 // bare value, no operation → silence
    ["days until Apr 24 2027", "129 days"],
    ["Apr 24 2027 - today", "129 days"],
    ["2027-04-24 - 2026-12-16", "129 days"],
    ["today + 1 month", "2027-01-16"],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(ev(input), want));
  }
});

test("date format setting is applied", () => {
  const fmt = (d) => `${d.getMonth() + 1}/${d.getDate()}/${d.getFullYear()}`;
  assert.equal(ev("today + 1 day", { formatDate: fmt }), "12/17/2026");
});

// ---------------------------------------------------------------------
// Silence rules: when unsure, return null (no ghost text)
// ---------------------------------------------------------------------
test("returns null for invalid or ambiguous input", async (t) => {
  const cases = [
    ["", "empty"],
    ["   ", "whitespace"],
    ["42", "bare value, no operation"],
    ["hello", "unknown word"],
    ["1/0", "division by zero"],
    ["2+", "dangling operator"],
    ["sqrt(-4)", "negative square root"],
    ["2 +* 3", "invalid operator sequence"],
  ];
  for (const [input, why] of cases) {
    await t.test(`${JSON.stringify(input)} (${why})`, () => assert.equal(ev(input), null));
  }
});

test("Infinity and NaN never reach the user", () => {
  assert.equal(ev("10^400"), null);
  assert.equal(ev("0/0"), null);
});

test("implicit multiplication before a parenthesis", () => {
  // Implemented in the engine (term() treats "(" after a value as multiplication),
  // although docs/syntax.md still lists it as unsupported.
  assert.equal(ev("2(3)"), "6");
  assert.equal(ev("2(3+1)"), "8");
});

test("an unclosed parenthesis falls back to the longest complete suffix", () => {
  assert.equal(ev("(2+3"), "5");
});

test("the longest valid suffix wins over earlier text", () => {
  // "Budget - 5+5": the leading "-" is followed by a space, so it is not a sign.
  assert.equal(ev("Budget - 5+5"), "10");
  // "Q4 + 2": "4" is glued to the word "Q", so it is not a standalone number.
  assert.equal(ev("Q4 + 2"), null);
  // Only the trailing expression is evaluated.
  assert.equal(ev("Groceries 12 + 8"), "20");
});

// ---------------------------------------------------------------------
// parseCell: a table cell is a single value, never an expression
// ---------------------------------------------------------------------
test("parseCell accepts single values", async (t) => {
  const cases = [
    ["12", 12],
    ["-5", -5],
    ["$1,200", 1200],
    ["**42**", 42],
    ["1.5", 1.5],
  ];
  for (const [input, want] of cases) {
    await t.test(input, () => assert.equal(engine.parseCell(input).value.v, want));
  }
});

test("parseCell rejects text and expressions", async (t) => {
  for (const input of ["", "hello", "2+3", "12 apples", "Apr 24 2027", "2027-04-24"]) {
    await t.test(JSON.stringify(input), () => assert.equal(engine.parseCell(input), null));
  }
});

test("parseCell reports grouping and decimals", () => {
  const p = engine.parseCell("$1,200.50");
  assert.equal(p.grouped, true);
  assert.equal(p.decimals, true);
});

// ---------------------------------------------------------------------
// summarize
// ---------------------------------------------------------------------
const cells = (...raw) => raw.map((r) => engine.parseCell(r));

test("summarize numeric operations", async (t) => {
  const cases = [
    ["Sum", ["2", "4", "6"], "12"],
    ["Average", ["2", "4"], "3"],
    ["Average", ["1", "2"], "1.5"],
    ["Min", ["5", "-2", "9"], "-2"],
    ["Max", ["5", "-2", "9"], "9"],
    ["Count", ["5", "-2", "9"], "3"],
    ["Product", ["2", "3", "4"], "24"],
  ];
  for (const [op, raw, want] of cases) {
    await t.test(`${op}(${raw.join(", ")})`, () => {
      assert.equal(engine.summarize(op, cells(...raw)), want);
    });
  }
});

test("summarize keeps currency", () => {
  assert.equal(engine.summarize("Sum", cells("$1.50", "$2.25")), "$3.75");
  assert.equal(engine.summarize("Max", cells("$10", "$25")), "$25");
});

test("summarize converts units to the first cell's unit", () => {
  assert.equal(engine.summarize("Sum", cells("1 km", "500 m")), "1.5 km");
});

test("summarize percentages stay percentages", () => {
  assert.equal(engine.summarize("Sum", cells("10%", "20%")), "30%");
});

test("summarize rejects empty input and unsupported op", () => {
  assert.equal(engine.summarize("Sum", []), null);
  assert.equal(engine.summarize("Mode", cells("1", "2")), null);
});

test("temperature: Average works, Sum does not", () => {
  assert.equal(engine.summarize("Average", cells("10 °C", "20 °C")), "15 °C");
  assert.equal(engine.summarize("Sum", cells("10 °C", "20 °C")), null);
});

test("SUMMARY_OPS lists the nine documented operations", () => {
  assert.deepEqual(engine.SUMMARY_OPS, ["Sum", "Average", "Min", "Max", "Count", "Product", "Median", "Range", "Std dev"]);
});

// ---------------------------------------------------------------------
// tokenize (smoke test on the token shapes the parser relies on)
// ---------------------------------------------------------------------
test("tokenize separates numbers, words, operators and currency", () => {
  const t = engine.tokenize("$12.5 + 3 km");
  assert.deepEqual(t.map((x) => x.t), ["cur", "num", "op", "num", "word"]);
  assert.equal(t[1].v, 12.5);
  assert.equal(t[4].lw, "km");
});
