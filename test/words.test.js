"use strict";
// Number-word tests: "five plus five" reads as 10 and the result is spelled out.
// Run with: node --test test/words.test.js

const test = require("node:test");
const assert = require("node:assert/strict");
const { engine } = require("../main.js");

const ev = (text) => engine.evaluateBefore(text, {});

test("words in, words out", () => {
  assert.equal(ev("five plus five"), "ten");
  assert.equal(ev("five + five"), "ten");
  assert.equal(ev("five times five"), "twenty-five");
  assert.equal(ev("five minus ten"), "negative five");
  assert.equal(ev("zero plus zero"), "zero");
  assert.equal(ev("one hundred twenty-three plus one"), "one hundred twenty-four");
  assert.equal(ev("twenty-five plus twenty-five"), "fifty");
  assert.equal(ev("ten thousand plus one"), "ten thousand one");
  assert.equal(ev("one million plus one"), "one million one");
});

test("digits in, digits out", () => {
  assert.equal(ev("5 plus 5"), "10");
  assert.equal(ev("5 + 5"), "10");
  assert.equal(ev("five + 5"), "10"); // mixed: every number must be a word to spell the result
});

test("results that are not whole numbers stay in digits", () => {
  assert.equal(ev("five divided by two"), "2.5");
});

test("units keep their symbol and the number is spelled out", () => {
  assert.equal(ev("five cups + five cups"), "ten cups");
  assert.equal(ev("one cup + one cup"), "two cups");
});

test("percent and power work with words", () => {
  assert.equal(ev("fifty % of two hundred"), "one hundred");
  assert.equal(ev("five squared"), "twenty-five");
  assert.equal(ev("square root of one hundred"), "ten");
  assert.equal(ev("two to the power of ten"), "one thousand twenty-four");
});

test("invalid number-word runs do not evaluate", () => {
  assert.equal(ev("five five"), null);
  assert.equal(ev("twelve twenty"), null);
  assert.equal(ev("twenty hundred plus one"), null);
  assert.equal(ev("five"), null); // a bare value is not a calculation
});

test("number words tokenize as one number", () => {
  const toks = engine.tokenize("twenty-five");
  assert.equal(toks.length, 1);
  assert.equal(toks[0].t, "num");
  assert.equal(toks[0].v, 25);
  assert.equal(toks[0].words, true);
});

test("formatValue spells whole numbers only when asked", () => {
  assert.equal(engine.formatValue({ v: 1200, unit: null, cur: null }, { words: true }), "one thousand two hundred");
  assert.equal(engine.formatValue({ v: 1200, unit: null, cur: null }), "1200");
});

test("table cells accept number words", () => {
  assert.equal(engine.parseCell("five").value.v, 5);
});
