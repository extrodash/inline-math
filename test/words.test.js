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

test("short decimals are spelled, long ones stay in digits", () => {
  assert.equal(ev("five divided by two"), "two point five");
  assert.equal(ev("one divided by three"), "0.333333");
  assert.equal(ev("negative one divided by two"), "negative zero point five");
  assert.equal(ev("5 divided by 2"), "2.5");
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

test("operator synonyms", () => {
  assert.equal(ev("ten add three"), "thirteen");
  assert.equal(ev("10 add 3"), "13");
  assert.equal(ev("ten subtract three"), "seven");
  assert.equal(ev("10 subtract 3"), "7");
  assert.equal(ev("ten multiply two"), "twenty");
  assert.equal(ev("10 multiply 2"), "20");
  assert.equal(ev("ten multiply by two"), "twenty");
  assert.equal(ev("10 multiply by 2"), "20");
  assert.equal(ev("ten multiplied by two"), "twenty");
  assert.equal(ev("10 multiplied by 2"), "20");
  assert.equal(ev("ten divide two"), "five");
  assert.equal(ev("10 divide 2"), "5");
  assert.equal(ev("ten divide by two"), "five");
  assert.equal(ev("10 divide by 2"), "5");
  assert.equal(ev("ten over two"), "five");
  assert.equal(ev("10 over 2"), "5");
});

test("triggers: =, equals, equal, is", () => {
  const ex = (s, on) => { const m = engine.matchTrigger(s, on); return m && m[1]; };
  assert.equal(ex("2+2="), "2+2");
  assert.equal(ex("2+2 equals"), "2+2 ");
  assert.equal(ex("2+2 equal"), "2+2 ");
  assert.equal(ex("2+2 is"), "2+2 ");
  assert.equal(ev(ex("2+2 is")), "4");
  assert.equal(ev(ex("this is")), null); // prose stays silent
  assert.equal(ex("2+2 is", false), null); // toggle off
  assert.equal(ex("x >="), null);
  assert.equal(ex("this island"), null);
});

test("negative number words", () => {
  assert.equal(ev("negative five plus ten"), "five");
  assert.equal(ev("minus five plus ten"), "five");
  assert.equal(ev("ten plus negative five"), "five");
  assert.equal(ev("ten minus five"), "five");
});

test("decimals with point", () => {
  assert.equal(ev("three point five times two"), "seven");
  assert.equal(ev("three point twenty plus one"), null);
  assert.equal(ev("three point plus one"), null);
});

test("and inside numbers", () => {
  assert.equal(ev("two hundred and five plus one"), "two hundred six");
  assert.equal(ev("one thousand and five plus one"), "one thousand six");
  assert.equal(ev("five and ten plus one"), null);
  assert.equal(ev("two plus two and three"), null);
});

test("unknown words do not shorten the expression", () => {
  assert.equal(ev("twelve dozen plus one"), null);
  assert.equal(ev("Total: 5+5"), "10");
  assert.equal(ev("Budget - 5+5"), "10");
  assert.equal(ev("Total spent: 5+5"), "10");
  assert.equal(ev("I owe about ten plus five"), "fifteen");
});

test("cube root", () => {
  assert.equal(ev("cube root of 27"), "3");
  assert.equal(ev("cube root of -8"), "-2");
  assert.equal(ev("cube root of twenty-seven"), "three");
  assert.equal(ev("cbrt(27)"), "3");
});
