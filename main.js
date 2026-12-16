"use strict";
// Inline Math 0.2.0 — quick math inside Obsidian. Plain JS, no eval, no AI.
// The engine (top half) has no Obsidian imports so it can be tested in Node.

// =====================================================================
// Units
// =====================================================================
const U = {};
function unit(dim, sym, factor, names, opts = {}) {
  const u = { dim, sym, factor, ...opts };
  for (const n of names) U[n] = u;
  return u;
}
unit("length", "mm", 0.001, ["mm", "millimeter", "millimeters", "millimetre", "millimetres"]);
unit("length", "cm", 0.01, ["cm", "centimeter", "centimeters", "centimetre", "centimetres"]);
const METER = unit("length", "m", 1, ["meter", "meters", "metre", "metres"]);
unit("length", "km", 1000, ["km", "kilometer", "kilometers", "kilometre", "kilometres"]);
const INCH = unit("length", "in", 0.0254, ["inch", "inches"]);
unit("length", "ft", 0.3048, ["ft", "foot", "feet"]);
unit("length", "yd", 0.9144, ["yd", "yard", "yards"]);
unit("length", "mi", 1609.344, ["mi", "mile", "miles"]);
unit("mass", "mg", 0.001, ["mg", "milligram", "milligrams"]);
unit("mass", "g", 1, ["g", "gram", "grams"]);
unit("mass", "kg", 1000, ["kg", "kilogram", "kilograms", "kilo", "kilos"]);
unit("mass", "oz", 28.349523125, ["oz", "ounce", "ounces"]);
unit("mass", "lb", 453.59237, ["lb", "lbs", "pound", "pounds"]);
unit("volume", "mL", 1, ["ml", "mL", "milliliter", "milliliters", "millilitre", "millilitres"]);
unit("volume", "L", 1000, ["l", "L", "liter", "liters", "litre", "litres"]);
unit("volume", "tsp", 4.92892159375, ["tsp", "teaspoon", "teaspoons"]);
unit("volume", "tbsp", 14.78676478125, ["tbsp", "tablespoon", "tablespoons"]);
const FLOZ = unit("volume", "fl oz", 29.5735295625, ["floz"]);
unit("volume", "cups", 236.5882365, ["cup", "cups"], { one: "cup" });
unit("volume", "pt", 473.176473, ["pt", "pint", "pints"]);
unit("volume", "qt", 946.352946, ["qt", "quart", "quarts"]);
unit("volume", "gal", 3785.411784, ["gal", "gallon", "gallons"]);
unit("time", "ms", 0.001, ["ms", "millisecond", "milliseconds"]);
unit("time", "s", 1, ["s", "sec", "secs", "second", "seconds"]);
const MINUTE = unit("time", "min", 60, ["min", "mins", "minute", "minutes"]);
unit("time", "h", 3600, ["h", "hr", "hrs", "hour", "hours"]);
const DAY = unit("time", "days", 86400, ["d", "day", "days"], { one: "day" });
const WEEK = unit("time", "weeks", 604800, ["wk", "wks", "week", "weeks"], { one: "week" });
unit("cal", "months", 1, ["month", "months", "mo"], { one: "month", months: 1 });
unit("cal", "years", 12, ["year", "years", "yr", "yrs"], { one: "year", months: 12 });
unit("data", "B", 1, ["B", "byte", "bytes"]);
unit("data", "KB", 1e3, ["KB", "kB", "kb"]);
unit("data", "MB", 1e6, ["MB", "mb"]);
unit("data", "GB", 1e9, ["GB", "gb"]);
unit("data", "TB", 1e12, ["TB", "tb"]);
unit("data", "KiB", 1024, ["KiB"]);
unit("data", "MiB", 1024 ** 2, ["MiB"]);
unit("data", "GiB", 1024 ** 3, ["GiB"]);
const TEMP = (sym, to, from, names) => unit("temp", sym, 1, names, { to, from });
TEMP("°C", (v) => v + 273.15, (k) => k - 273.15, ["°C", "°c", "C", "celsius"]);
TEMP("°F", (v) => (v - 32) * 5 / 9 + 273.15, (k) => (k - 273.15) * 9 / 5 + 32, ["°F", "°f", "F", "fahrenheit"]);
TEMP("K", (v) => v, (k) => k, ["K", "kelvin"]);

const toBase = (v, u) => (u.to ? u.to(v) : v * u.factor);
const fromBase = (b, u) => (u.from ? u.from(b) : b / u.factor);

const CURRENCY = new Set(["$", "€", "£", "¥", "₹", "₩"]);
const SCALE = { k: 1e3, K: 1e3, thousand: 1e3, million: 1e6, mil: 1e6, billion: 1e9, bn: 1e9, trillion: 1e12 };
const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTHS_FULL = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];
const FUNCS1 = { sqrt: Math.sqrt, abs: Math.abs, round: Math.round, floor: Math.floor, ceil: Math.ceil };
const FUNCSN = { min: 1, max: 1, avg: 1, average: 1, mean: 1, sum: 1 };
const OPS = { "+": "+", "-": "-", "−": "-", "*": "*", "×": "*", "·": "*", "/": "/", "÷": "/", "^": "^", "%": "%", "(": "(", ")": ")", ",": ",", "!": "!" };

// =====================================================================
// Tokenizer
// =====================================================================
function tokenize(src) {
  const toks = [];
  let i = 0;
  while (i < src.length) {
    const ch = src[i];
    const rest = src.slice(i);
    if (/\s/.test(ch)) { i++; continue; }
    const sp = i === 0 || /\s/.test(src[i - 1]);
    let m;
    if ((m = rest.match(/^(\d{4})-(\d{2})-(\d{2})(?![\d-])/))) {
      toks.push({ t: "date", d: new Date(+m[1], +m[2] - 1, +m[3]), sp });
      i += m[0].length; continue;
    }
    if ((m = rest.match(/^(\d{1,3}(?:,\d{3})+|\d+)(\.\d+)?(?:e[-+]?\d+)?(?![\d,]\d)/i)) || (m = rest.match(/^\.\d+/))) {
      const raw = m[0];
      toks.push({ t: "num", v: parseFloat(raw.replace(/,/g, "")), grouped: raw.includes(","), decimals: raw.includes("."), sp });
      i += raw.length; continue;
    }
    if ((m = rest.match(/^(?:°[CFcf]|[A-Za-zµπ]+)/))) {
      toks.push({ t: "word", w: m[0], lw: m[0].toLowerCase(), sp, glued: i > 0 && /[\d.]/.test(src[i - 1]) });
      i += m[0].length; continue;
    }
    if (rest.startsWith("**")) { toks.push({ t: "op", o: "^", sp }); i += 2; continue; }
    if (CURRENCY.has(ch)) { toks.push({ t: "cur", c: ch, sp }); i++; continue; }
    if (OPS[ch]) { toks.push({ t: "op", o: OPS[ch], sp }); i++; continue; }
    toks.push({ t: "junk", sp }); i++;
  }
  return toks;
}

// =====================================================================
// Values: { v, unit, cur, pct, asPct } or { date }
// v is stored in base units when unit is set.
// =====================================================================
const num = (v, extra) => ({ v, unit: null, cur: null, ...extra });
const isPlain = (a) => !a.unit && !a.cur && !a.date;
function fail() { throw new Error("no parse"); }

function addSub(a, b, sign) {
  if (a.date || b.date) return dateAdd(a, b, sign);
  if (b.pct && !a.pct && !b.unit && !b.cur) return { ...a, v: a.v * (1 + sign * b.v), pct: false }; // 150 + 20%
  if (a.cur || b.cur) {
    if (a.unit || b.unit) fail();
    if (a.cur && b.cur && a.cur !== b.cur) fail();
    return num(a.v + sign * b.v, { cur: a.cur || b.cur });
  }
  if (a.unit && b.unit) {
    if (a.unit.dim !== b.unit.dim || a.unit.dim === "temp" || a.unit.dim === "cal") fail();
    return { ...a, v: a.v + sign * b.v };
  }
  if (a.unit) {
    if (a.unit.dim === "cal") fail();
    return { ...a, v: toBase(fromBase(a.v, a.unit) + sign * b.v, a.unit) };
  }
  if (b.unit) {
    if (b.unit.dim === "cal" || b.unit.dim === "temp") fail();
    return { ...b, v: toBase(a.v, b.unit) + sign * b.v };
  }
  return num(a.v + sign * b.v, { pct: !!(a.pct && b.pct) });
}

function mulDiv(a, b, div) {
  if (a.date || b.date) fail();
  for (const x of [a, b]) if (x.unit && (x.unit.dim === "temp" || x.unit.dim === "cal")) fail();
  const aq = a.unit || a.cur, bq = b.unit || b.cur;
  if (div) {
    if (b.v === 0) fail();
    if (aq && bq) {
      if ((a.unit ? a.unit.dim : a.cur) !== (b.unit ? b.unit.dim : b.cur)) fail();
      return num(a.v / b.v);
    }
    if (bq) fail();
    return { ...a, v: a.v / b.v, pct: false };
  }
  if (aq && bq) fail();
  if (bq) return { ...b, v: a.v * b.v, pct: false };
  return { ...a, v: a.v * b.v, pct: false };
}

function dateAdd(a, b, sign) {
  if (a.date && b.date) {
    if (sign > 0) fail();
    return { v: Math.round((a.date - b.date) / 86400000) * 86400, unit: DAY, cur: null };
  }
  if (!a.date || !b.unit) fail();
  const d = new Date(a.date);
  if (b.unit.dim === "cal") {
    const n = fromBase(b.v, b.unit) * b.unit.months * sign;
    if (!Number.isInteger(n)) fail();
    d.setMonth(d.getMonth() + n);
  } else if (b.unit.dim === "time") {
    const days = b.v / 86400;
    if (Math.abs(days - Math.round(days)) > 1e-9) fail();
    d.setDate(d.getDate() + sign * Math.round(days));
  } else fail();
  return { date: d };
}

function convert(a, target) {
  if (target === "%") {
    if (!isPlain(a)) fail();
    return num(a.v, { asPct: true });
  }
  if (!a.unit || a.unit.dim !== target.dim || target.dim === "cal") fail();
  return { ...a, unit: target };
}

// =====================================================================
// Parser (recursive descent). Throws on anything it doesn't fully understand.
// =====================================================================
function parse(toks, opts) {
  let i = 0;
  let ops = 0;
  const hasTime = toks.some((t) => t.t === "word" && t.w !== "m" && U[t.w] && U[t.w].dim === "time");
  const peek = (k = 0) => toks[i + k];
  const isW = (w, k = 0) => { const t = toks[i + k]; return !!t && t.t === "word" && t.lw === w; };
  const isO = (o, k = 0) => { const t = toks[i + k]; return !!t && t.t === "op" && t.o === o; };
  const eatW = (...ws) => { for (let k = 0; k < ws.length; k++) if (!isW(ws[k], k)) return false; i += ws.length; return true; };
  const today = () => { const d = new Date(opts.now || Date.now()); d.setHours(0, 0, 0, 0); return d; };

  function unitAt(k = 0) {
    const t = toks[i + k];
    if (!t || t.t !== "word") return null;
    if (t.lw === "fl" && isW("oz", k + 1)) return { u: FLOZ, n: 2 };
    if (t.w === "m") return { u: hasTime ? MINUTE : METER, n: 1 };
    if (t.lw === "in") return null;
    const u = U[t.w] || (t.w.length > 2 ? U[t.lw] : null);
    return u ? { u, n: 1 } : null;
  }

  function top() {
    let v = expr();
    while (peek() && peek().t === "word" && ["in", "to", "as", "into"].includes(peek().lw)) {
      const kw = peek().lw;
      if (isO("%", 1) || isW("percent", 1)) {
        i += 2;
        if (kw === "as" && eatW("of")) { // 356 as % of 1780
          const b = expr();
          if (b.date || v.date) fail();
          const same = (isPlain(v) && isPlain(b)) || (v.cur && b.cur === v.cur) || (v.unit && b.unit && v.unit.dim === b.unit.dim);
          if (!same || b.v === 0) fail();
          v = num(v.v / b.v, { asPct: true });
        } else v = convert(v, "%");
        ops++; continue;
      }
      i++;
      let u;
      if (isW("in")) { u = { u: INCH, n: 1 }; } else u = unitAt();
      if (!u) fail();
      i += u.n;
      v = convert(v, u.u); ops++;
    }
    return v;
  }

  function expr() {
    let v = term();
    for (;;) {
      let sign = 0;
      if (isO("+") || isW("plus")) sign = 1;
      else if (isO("-") || isW("minus")) sign = -1;
      else break;
      i++; ops++;
      v = addSub(v, term(), sign);
    }
    return v;
  }

  function term() {
    let v = unary();
    for (;;) {
      if (isO("*") || isW("times") || (isW("x") && peek(1) && peek(1).t !== "word")) { i++; ops++; v = mulDiv(v, unary(), false); continue; }
      if (eatW("multiplied", "by")) { ops++; v = mulDiv(v, unary(), false); continue; }
      if (isO("/") || isW("over")) { i++; ops++; v = mulDiv(v, unary(), true); continue; }
      if (eatW("divided", "by")) { ops++; v = mulDiv(v, unary(), true); continue; }
      if (v.pct && (isW("of") || isW("off") || isW("on"))) {
        const w = peek().lw; i++; ops++;
        const b = unary();
        if (b.date) fail();
        const f = w === "of" ? v.v : w === "off" ? 1 - v.v : 1 + v.v;
        v = { ...b, v: b.v * f, pct: false };
        continue;
      }
      const t = peek();
      if (t && ((t.t === "op" && t.o === "(") || (t.t === "word" && (t.lw === "pi" || t.w === "π" || FUNCS1[t.lw] || FUNCSN[t.lw])))) {
        ops++; v = mulDiv(v, unary(), false); continue;
      }
      break;
    }
    return v;
  }

  function unary() {
    if (isO("-")) { i++; const v = unary(); if (v.date) fail(); return { ...v, v: v.unit && v.unit.to ? toBase(-fromBase(v.v, v.unit), v.unit) : -v.v }; }
    if (isO("+")) { i++; return unary(); }
    return power();
  }

  function power() {
    const b = postfix();
    if (isO("^") || isW("to") && isW("the", 1) && isW("power", 2) && isW("of", 3)) {
      if (isO("^")) i++; else i += 4;
      ops++;
      const e = unary();
      if (!isPlain(b) || !isPlain(e)) fail();
      return num(Math.pow(b.v, e.v));
    }
    return b;
  }

  function postfix() {
    let v = primary();
    while (isW("squared") || isW("cubed")) {
      const p = peek().lw === "squared" ? 2 : 3; i++; ops++;
      if (!isPlain(v)) fail();
      v = num(Math.pow(v.v, p));
    }
    return v;
  }

  function args() {
    if (!isO("(")) fail();
    i++;
    const list = [top()];
    while (isO(",")) { i++; list.push(top()); }
    if (!isO(")")) fail();
    i++;
    return list;
  }

  function primary() {
    const t = peek();
    if (!t) fail();
    if (t.t === "op" && t.o === "(") {
      i++; const v = top();
      if (!isO(")")) fail();
      i++; return v;
    }
    if (t.t === "cur") {
      i++;
      if (!peek() || peek().t !== "num") fail();
      return num(number().v, { cur: t.c });
    }
    if (t.t === "num") return quantity();
    if (t.t === "date") { i++; return { date: t.d }; }
    if (t.t !== "word") fail();
    const w = t.lw;
    if (w === "pi" || t.w === "π") { i++; return num(Math.PI); }
    if (w === "today" || w === "tomorrow" || w === "yesterday") {
      i++;
      const d = today();
      d.setDate(d.getDate() + (w === "tomorrow" ? 1 : w === "yesterday" ? -1 : 0));
      return { date: d };
    }
    if (MONTHS.includes(w) || MONTHS_FULL.includes(w) || w === "sept") return monthDate();
    if ((w === "days" || w === "weeks") && (isW("until", 1) || isW("since", 1) || isW("till", 1))) {
      const since = peek(1).lw === "since";
      i += 2; ops++;
      const d = primary();
      if (!d.date) fail();
      const days = Math.round((since ? today() - d.date : d.date - today()) / 86400000);
      return { v: days * 86400, unit: w === "days" ? DAY : WEEK, cur: null };
    }
    if (eatW("square", "root", "of")) { ops++; const v = power(); if (!isPlain(v) || v.v < 0) fail(); return num(Math.sqrt(v.v)); }
    if (FUNCS1[w]) {
      i++; ops++;
      const a = isO("(") ? args() : [power()];
      if (a.length !== 1) fail();
      const x = a[0];
      if (x.date) fail();
      if (w === "sqrt") { if (!isPlain(x) || x.v < 0) fail(); return num(Math.sqrt(x.v)); }
      if (x.unit) return { ...x, v: toBase(FUNCS1[w](fromBase(x.v, x.unit)), x.unit) };
      return { ...x, v: FUNCS1[w](x.v) };
    }
    if (FUNCSN[w]) {
      i++; ops++;
      const a = args();
      if (a.length < 2) fail();
      if (w === "min" || w === "max") {
        let best = a[0];
        for (const x of a.slice(1)) {
          addSub({ ...best, pct: false }, { ...x, pct: false }, -1); // same kind?
          if (w === "min" ? x.v < best.v : x.v > best.v) best = x;
        }
        return { ...best, pct: false };
      }
      let s = a[0];
      for (const x of a.slice(1)) s = addSub({ ...s, pct: false }, { ...x, pct: false }, 1);
      return w === "sum" ? s : mulDiv(s, num(a.length), true);
    }
    fail();
  }

  function monthDate() { // Apr 24 2027 / April 24, 2027 / Apr 24
    const m = MONTHS.indexOf(peek().lw.slice(0, 3)); i++;
    const dt = peek();
    if (!dt || dt.t !== "num" || dt.decimals || dt.v < 1 || dt.v > 31) fail();
    i++;
    if (isO(",")) i++;
    let year;
    const y = peek();
    if (y && y.t === "num" && !y.decimals && !y.grouped && y.v >= 1000 && y.v <= 9999) { year = y.v; i++; }
    const now = today();
    let d = new Date(year || now.getFullYear(), m, dt.v);
    if (!year && d < now) d = new Date(now.getFullYear() + 1, m, dt.v);
    return { date: d };
  }

  function number() {
    const t = peek(); i++;
    let v = t.v;
    const s = peek();
    if (s && s.t === "word" && SCALE[s.w] !== undefined && (s.w.length > 1 || s.glued)) { v *= SCALE[s.w]; i++; }
    return num(v);
  }

  function quantity() {
    const n = number();
    if (isO("%") || isW("percent")) { i++; return num(n.v / 100, { pct: true }); }
    const u = unitAfterNumber();
    if (!u) return n;
    let v = { v: toBase(n.v, u), unit: u, cur: null };
    while (peek() && peek().t === "num" && u.dim !== "temp" && u.dim !== "cal") { // 3 ft 4 in, 1h 30m
      const save = i;
      const n2 = number();
      const u2 = unitAfterNumber();
      if (!u2 || u2.dim !== u.dim) { i = save; break; }
      v = { ...v, v: v.v + toBase(n2.v, u2) };
      ops++;
    }
    return v;
  }

  function unitAfterNumber() {
    if (isW("in")) {
      // "5 in" = inches, unless "in" is a conversion: "5 km in mi" never reaches here,
      // but "5 in hours" would. If a non-length unit follows, it's not inches.
      const save = i; i++;
      const nxt = unitAt();
      i = save;
      if (nxt && nxt.u.dim !== "length") return null;
      if (!nxt && peek(1) && peek(1).t === "op" && peek(1).o === "%") return null; // "5 in %"
      i++;
      return INCH;
    }
    const u = unitAt();
    if (!u) return null;
    i += u.n;
    return u.u;
  }

  const v = top();
  if (i !== toks.length) fail();
  return { v, ops };
}

// =====================================================================
// Formatting
// =====================================================================
function fmtNumber(n, { decimals = 6, grouped = false, fixed = null } = {}) {
  if (!isFinite(n)) return null;
  n = parseFloat(n.toPrecision(12));
  if (Math.abs(n) >= 1e21) return String(n);
  let s = fixed != null ? n.toFixed(fixed) : n.toFixed(decimals);
  if (fixed == null && s.includes(".")) s = s.replace(/\.?0+$/, "");
  if (/^-0(\.0*)?$/.test(s)) s = s.slice(1);
  if (grouped) {
    const [int, frac] = s.split(".");
    s = int.replace(/\B(?=(\d{3})+(?!\d))/g, ",") + (frac ? "." + frac : "");
  }
  return s;
}

function isoDate(d) {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

function formatValue(val, o = {}) {
  const decimals = o.maxDecimals ?? 6;
  const grouped = !!o.grouped;
  if (val.date) return o.formatDate ? o.formatDate(val.date) : isoDate(val.date);
  if (val.asPct || (val.pct && o.keepPct)) return fmtNumber(val.v * 100, { decimals, grouped }) + "%";
  if (val.cur) {
    const whole = Math.abs(val.v - Math.round(val.v)) < 1e-9;
    const s = fmtNumber(Math.abs(val.v), { grouped, fixed: whole && !o.hadDecimals ? 0 : 2 });
    return (val.v < 0 ? "-" : "") + val.cur + s;
  }
  if (val.unit) {
    const d = fromBase(val.v, val.unit);
    const s = fmtNumber(d, { decimals, grouped });
    const sym = val.unit.one && Math.abs(d) === 1 ? val.unit.one : val.unit.sym;
    return s + " " + sym;
  }
  return fmtNumber(val.v, { decimals, grouped });
}

// =====================================================================
// Public engine API
// =====================================================================
// Evaluate the text before "=". Takes the longest trailing run of tokens that
// parses completely and contains a real operation. Silence (null) beats a wrong answer.
function evaluateBefore(text, o = {}) {
  const all = tokenize(text);
  if (!all.length) return null;
  for (let k = Math.max(0, all.length - 60); k < all.length; k++) {
    const t0 = all[k];
    if (t0.t === "junk") continue;
    if (t0.t === "op" && !["(", "-", "+"].includes(t0.o)) continue;
    if (t0.t === "op" && t0.o !== "(") { const n = all[k + 1]; if (!n || n.sp) continue; } // "Budget - 5+5"
    if (k > 0 && !t0.sp && all[k - 1].t === "word") continue; // "Q4" ≠ "4"
    let res;
    try { res = parse(all.slice(k), o); } catch (e) { continue; }
    if (!res.ops) return null; // longest parse is a bare value
    const slice = all.slice(k);
    const s = formatValue(res.v, { ...o, grouped: slice.some((t) => t.grouped), hadDecimals: slice.some((t) => t.decimals) });
    return s == null || s.includes("NaN") ? null : s;
  }
  return null;
}

// A table cell is a single value, never an expression.
function parseCell(text) {
  const s = text.replace(/\*\*|__|~~/g, "").trim();
  if (!s) return null;
  const toks = tokenize(s);
  if (!toks.length) return null;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.t === "junk" || t.t === "date") return null;
    if (t.t === "op" && !(t.o === "%" || (t.o === "-" && k === 0))) return null;
  }
  let res;
  try { res = parse(toks, {}); } catch (e) { return null; }
  if (res.v.date || res.v.asPct) return null;
  return { value: res.v, grouped: toks.some((t) => t.grouped), decimals: toks.some((t) => t.decimals) };
}

const SUMMARY_OPS = ["Sum", "Average", "Min", "Max", "Count", "Product"];

function summarize(op, cells, o = {}) {
  if (!cells.length) return null;
  const grouped = cells.some((c) => c.grouped);
  const hadDecimals = cells.some((c) => c.decimals) || op === "Average";
  const allPct = cells.every((c) => c.value.pct);
  const vals = cells.map((c) => ({ ...c.value, pct: false }));
  try {
    let r;
    if (op === "Count") return String(vals.length);
    if (op === "Sum" || op === "Average") {
      if (vals.some((v) => v.unit && v.unit.dim === "temp")) {
        if (op === "Sum" || vals.some((v) => !v.unit || v.unit.dim !== "temp")) return null;
        r = { ...vals[0], v: vals.reduce((a, b) => a + b.v, 0) / vals.length };
      } else {
        r = vals[0];
        for (const v of vals.slice(1)) r = addSub(r, v, 1);
        if (op === "Average") r = { ...r, v: r.unit && r.unit.to ? r.v : r.v / vals.length };
      }
    } else if (op === "Min" || op === "Max") {
      r = vals[0];
      for (const v of vals.slice(1)) {
        if (!(v.unit && v.unit.dim === "temp")) addSub(r, v, -1);
        if (op === "Min" ? v.v < r.v : v.v > r.v) r = v;
      }
    } else if (op === "Product") {
      r = vals[0];
      for (const v of vals.slice(1)) r = mulDiv(r, v, false);
    } else return null;
    return formatValue({ ...r, pct: allPct && op !== "Product" }, { ...o, grouped, hadDecimals, keepPct: true });
  } catch (e) {
    return null;
  }
}

const engine = { tokenize, evaluateBefore, parseCell, summarize, formatValue, SUMMARY_OPS };

// =====================================================================
// Markdown table helpers (pure; work on a getLine(n) function)
// =====================================================================
const DELIM_RE = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const LABEL_RE = new RegExp(`^\\*\\*(${SUMMARY_OPS.join("|")})(?::\\*\\*\\s*(.*)|\\*\\*)$`);

function splitRow(line) {
  let s = line.trim();
  if (s.startsWith("|")) s = s.slice(1);
  if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
  const cells = [];
  let cur = "";
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\" && s[i + 1] === "|") { cur += "\\|"; i++; continue; }
    if (s[i] === "|") { cells.push(cur); cur = ""; continue; }
    cur += s[i];
  }
  cells.push(cur);
  return cells.map((c) => c.trim());
}

function findTable(getLine, lineCount, line) {
  const isT = (l) => { const s = getLine(l); return s.includes("|") && s.trim() !== ""; };
  if (line < 0 || line >= lineCount || !isT(line)) return null;
  let top = line, bot = line;
  while (top > 0 && isT(top - 1)) top--;
  while (bot < lineCount - 1 && isT(bot + 1)) bot++;
  let h = -1;
  for (let l = top; l < bot; l++) if (DELIM_RE.test(getLine(l + 1)) && !DELIM_RE.test(getLine(l))) { h = l; break; }
  if (h < 0 || line < h) return null;
  const header = splitRow(getLine(h));
  const body = [];
  for (let l = h + 2; l <= bot; l++) body.push(l);
  let summaryLine = -1, summaryOp = null;
  if (body.length) {
    const last = body[body.length - 1];
    const m = splitRow(getLine(last))[0].match(LABEL_RE);
    if (m) { summaryLine = last; summaryOp = m[1]; body.pop(); }
  }
  return { headerLine: h, header, width: header.length, body, summaryLine, summaryOp };
}

function columnCells(getLine, table, c) {
  const cells = [];
  for (const l of table.body) {
    const raw = splitRow(getLine(l))[c];
    if (raw == null || !raw.replace(/\*\*/g, "").trim()) continue;
    const p = parseCell(raw);
    if (!p) return null; // any text cell → not a numeric column
    cells.push(p);
  }
  return cells;
}

function columnResult(getLine, table, c, op, o) {
  const cells = columnCells(getLine, table, c);
  return cells && cells.length ? summarize(op, cells, o) : null;
}

function buildSummaryRow(getLine, table, op, o) {
  const existing = table.summaryLine >= 0 ? splitRow(getLine(table.summaryLine)) : null;
  const out = [];
  for (let c = 0; c < table.width; c++) {
    const result = columnResult(getLine, table, c, op, o);
    if (c === 0) {
      const lm = existing ? existing[0].match(LABEL_RE) : null;
      const showValue = lm ? lm[2] !== undefined : true;
      out.push(result && showValue ? `**${op}:** ${result}` : `**${op}**`);
      continue;
    }
    if (!existing) { out.push(result || ""); continue; }
    const cur = (existing[c] || "").trim();
    if (!cur) out.push(existing.length > c ? "" : (result || ""));  // you cleared it → stays cleared
    else if (cur === "—" || parseCell(cur)) out.push(result || "—"); // ours → update
    else out.push(cur);                                              // your text → untouched
  }
  return "| " + out.join(" | ") + " |";
}

function previewSummary(getLine, table, op, o) {
  const parts = [];
  for (let c = 0; c < table.width; c++) {
    const r = columnResult(getLine, table, c, op, o);
    if (r) parts.push(`${table.header[c] || "Column " + (c + 1)}: ${r}`);
  }
  return parts.join(" · ") || "No numeric columns";
}

const tables = { findTable, buildSummaryRow, previewSummary, splitRow };

// =====================================================================
// Obsidian plugin
// =====================================================================
let obs = null;
try { obs = require("obsidian"); } catch (e) { obs = null; }

if (!obs) {
  module.exports = { engine, tables }; // Node tests
} else {
  const { Plugin, PluginSettingTab, Setting, SuggestModal, Platform, setIcon, moment } = obs;
  const { ViewPlugin, Decoration, WidgetType, keymap } = require("@codemirror/view");
  const { Prec, Annotation, Transaction } = require("@codemirror/state");
  const { syntaxTree } = require("@codemirror/language");

  const DEFAULTS = {
    ghostColor: "faint",
    ghostCustomColor: "#888888",
    ghostItalic: true,
    acceptKey: "Tab",
    maxDecimals: 6,
    dateFormat: "YYYY-MM-DD",
    autoUpdateSummaries: true,
  };
  const selfEdit = Annotation.define();

  function inCode(state, pos) {
    for (let node = syntaxTree(state).resolveInner(pos, -1); node; node = node.parent) {
      if (/codeblock|inline-code|frontmatter|math/i.test(node.name)) return true;
    }
    return false;
  }

  function solve(state, plugin) {
    const sel = state.selection.main;
    if (!sel.empty) return null;
    const line = state.doc.lineAt(sel.head);
    const before = line.text.slice(0, sel.head - line.from);
    const after = line.text.slice(sel.head - line.from);
    if (!/^\s*(\|.*)?$/.test(after)) return null;
    const m = before.match(/^(.*)=(\s*)$/);
    if (!m || /[=<>!]$/.test(m[1])) return null;
    if (inCode(state, sel.head)) return null;
    const s = plugin.settings;
    const res = evaluateBefore(m[1].split("|").pop(), {
      maxDecimals: s.maxDecimals,
      formatDate: (d) => moment(d).format(s.dateFormat || "YYYY-MM-DD"),
    });
    if (res == null) return null;
    return { text: (m[2].length ? "" : " ") + res, pos: sel.head };
  }

  function accept(view, hit) {
    view.dispatch({
      changes: { from: hit.pos, insert: hit.text },
      selection: { anchor: hit.pos + hit.text.length },
      userEvent: "input.complete",
    });
    return true;
  }

  class GhostWidget extends WidgetType {
    constructor(hit) { super(); this.hit = hit; }
    eq(o) { return o.hit.text === this.hit.text && o.hit.pos === this.hit.pos; }
    toDOM(view) {
      const el = document.createElement("span");
      el.className = "inline-math-ghost";
      el.textContent = this.hit.text;
      el.setAttribute("aria-hidden", "true");
      if (Platform.isMobile) el.addEventListener("pointerdown", (e) => { e.preventDefault(); accept(view, this.hit); });
      return el;
    }
    ignoreEvent() { return !Platform.isMobile; }
  }

  class SummaryModal extends SuggestModal {
    constructor(plugin, editor) {
      super(plugin.app);
      this.plugin = plugin;
      this.editor = editor;
      this.getLine = (n) => editor.getLine(n);
      this.table = plugin.tableAt(editor);
      this.setPlaceholder("Summarize table with…");
      this.setInstructions([
        { command: "↑↓", purpose: "to navigate" },
        { command: "↵", purpose: "to apply" },
        { command: "esc", purpose: "to dismiss" },
      ]);
    }
    getSuggestions(q) {
      const items = SUMMARY_OPS.map((op) => ({ op, label: op }));
      if (this.table.summaryLine >= 0) items.push({ op: null, label: "Remove summary" });
      const lq = q.toLowerCase();
      return items.filter((x) => x.label.toLowerCase().includes(lq));
    }
    renderSuggestion(item, el) {
      el.addClass("mod-complex");
      const content = el.createDiv("suggestion-content");
      content.createDiv({ cls: "suggestion-title", text: item.label });
      if (item.op) content.createDiv({ cls: "suggestion-note", text: previewSummary(this.getLine, this.table, item.op, this.plugin.fmtOpts()) });
      if (item.op && item.op === this.table.summaryOp) {
        const aux = el.createDiv("suggestion-aux");
        setIcon(aux.createSpan({ cls: "suggestion-flair", attr: { "aria-label": "Current" } }), "check");
      }
    }
    onChooseSuggestion(item) {
      const t = this.table, ed = this.editor;
      const lineEnd = (l) => ({ line: l, ch: ed.getLine(l).length });
      if (!item.op) {
        ed.replaceRange("", lineEnd(t.summaryLine - 1), lineEnd(t.summaryLine));
        return;
      }
      const row = buildSummaryRow(this.getLine, t, item.op, this.plugin.fmtOpts());
      if (t.summaryLine >= 0) ed.replaceRange(row, { line: t.summaryLine, ch: 0 }, lineEnd(t.summaryLine));
      else {
        const last = t.body.length ? t.body[t.body.length - 1] : t.headerLine + 1;
        ed.replaceRange("\n" + row, lineEnd(last));
      }
    }
  }

  class InlineMathSettingTab extends PluginSettingTab {
    constructor(app, plugin) { super(app, plugin); this.plugin = plugin; }
    display() {
      const { containerEl } = this;
      const s = this.plugin.settings;
      const save = async () => { await this.plugin.saveSettings(); };
      containerEl.empty();

      new Setting(containerEl).setName("Ghost text").setHeading();
      new Setting(containerEl)
        .setName("Color")
        .setDesc("Follows your theme. Themes can also set --inline-math-ghost-color.")
        .addDropdown((d) => d
          .addOptions({ faint: "Faint", muted: "Muted", accent: "Accent", custom: "Custom" })
          .setValue(s.ghostColor)
          .onChange(async (v) => { s.ghostColor = v; await save(); this.display(); }));
      if (s.ghostColor === "custom") {
        new Setting(containerEl).setName("Custom color")
          .addColorPicker((c) => c.setValue(s.ghostCustomColor).onChange(async (v) => { s.ghostCustomColor = v; await save(); }));
      }
      new Setting(containerEl).setName("Italic")
        .addToggle((t) => t.setValue(s.ghostItalic).onChange(async (v) => { s.ghostItalic = v; await save(); }));
      const preview = new Setting(containerEl).setName("Preview").setDesc("How a result looks in your editor.");
      const p = preview.controlEl.createSpan({ cls: "inline-math-preview" });
      p.createSpan({ text: "$7,959 / 9 =" });
      p.createSpan({ cls: "inline-math-ghost", text: " $884.33" });

      new Setting(containerEl).setName("Behavior").setHeading();
      new Setting(containerEl)
        .setName("Accept key")
        .setDesc("Key that turns the ghost into text. For any other key, bind “Inline Math: Insert result” in Settings → Hotkeys.")
        .addDropdown((d) => d
          .addOptions({ Tab: "Tab", ArrowRight: "→", Enter: "Enter", None: "None" })
          .setValue(s.acceptKey)
          .onChange(async (v) => { s.acceptKey = v; await save(); }));
      new Setting(containerEl)
        .setName("Max decimal places")
        .setDesc("Currency always uses 2.")
        .addSlider((sl) => sl.setLimits(0, 10, 1).setValue(s.maxDecimals).setDynamicTooltip()
          .onChange(async (v) => { s.maxDecimals = v; await save(); }));
      new Setting(containerEl)
        .setName("Date format")
        .setDesc("Moment.js format for date results.")
        .addMomentFormat((m) => m.setDefaultFormat("YYYY-MM-DD").setValue(s.dateFormat)
          .onChange(async (v) => { s.dateFormat = v || "YYYY-MM-DD"; await save(); }));

      new Setting(containerEl).setName("Tables").setHeading();
      new Setting(containerEl)
        .setName("Keep summaries up to date")
        .setDesc("Recalculate a table's summary row when its cells change.")
        .addToggle((t) => t.setValue(s.autoUpdateSummaries).onChange(async (v) => { s.autoUpdateSummaries = v; await save(); }));
    }
  }

  class InlineMathPlugin extends Plugin {
    async onload() {
      this.settings = Object.assign({}, DEFAULTS, await this.loadData());
      this.applyStyle();
      const plugin = this;

      this.ghost = ViewPlugin.fromClass(class {
        constructor(view) { this.view = view; this.pending = []; this.timer = null; this.compute(view.state); }
        compute(state) {
          this.hit = solve(state, plugin);
          this.decorations = this.hit
            ? Decoration.set([Decoration.widget({ widget: new GhostWidget(this.hit), side: 1 }).range(this.hit.pos)])
            : Decoration.none;
        }
        update(u) {
          if (u.docChanged || u.selectionSet || u.focusChanged) this.compute(u.state);
          if (!u.docChanged || !plugin.settings.autoUpdateSummaries) return;
          if (u.transactions.some((t) => t.annotation(selfEdit))) return;
          this.pending = this.pending.map((p) => u.changes.mapPos(p));
          u.changes.iterChangedRanges((fa, ta, fb, tb) => this.pending.push(fb, tb));
          clearTimeout(this.timer);
          this.timer = setTimeout(() => this.flush(), 300);
        }
        flush() {
          const view = this.view;
          const positions = this.pending; this.pending = [];
          if (!view.dom.isConnected) return;
          const doc = view.state.doc;
          const getLine = (n) => doc.line(n + 1).text;
          const curLine = doc.lineAt(view.state.selection.main.head).number - 1;
          const seen = new Set(), changes = [];
          for (const p of positions) {
            if (p > doc.length) continue;
            const t = findTable(getLine, doc.lines, doc.lineAt(p).number - 1);
            if (!t || t.summaryLine < 0 || seen.has(t.headerLine)) continue;
            seen.add(t.headerLine);
            if (curLine === t.summaryLine) continue; // you're editing it
            const row = buildSummaryRow(getLine, t, t.summaryOp, plugin.fmtOpts());
            const ln = doc.line(t.summaryLine + 1);
            if (row !== ln.text) changes.push({ from: ln.from, to: ln.to, insert: row });
          }
          if (changes.length) view.dispatch({ changes, annotations: [selfEdit.of(true), Transaction.addToHistory.of(false)] });
        }
        destroy() { clearTimeout(this.timer); }
      }, { decorations: (v) => v.decorations });

      this.keyExt = [];
      this.registerEditorExtension([this.ghost, this.keyExt]);
      this.rebuildKeymap();

      this.addCommand({
        id: "insert-result",
        name: "Insert result",
        icon: "equal",
        editorCheckCallback: (checking, editor) => {
          const view = editor.cm;
          const p = view && view.plugin(this.ghost);
          if (!p || !p.hit) return false;
          if (!checking) accept(view, p.hit);
          return true;
        },
      });

      this.addCommand({
        id: "summarize-table",
        name: "Summarize table…",
        icon: "sigma",
        editorCheckCallback: (checking, editor) => {
          if (!this.tableAt(editor)) return false;
          if (!checking) new SummaryModal(this, editor).open();
          return true;
        },
      });

      this.registerEvent(this.app.workspace.on("editor-menu", (menu, editor) => {
        if (!this.tableAt(editor)) return;
        menu.addItem((item) => item.setTitle("Summarize table…").setIcon("sigma").setSection("selection")
          .onClick(() => new SummaryModal(this, editor).open()));
      }));

      this.addSettingTab(new InlineMathSettingTab(this.app, this));
    }

    onunload() {
      document.body.style.removeProperty("--inline-math-ghost-color");
      document.body.style.removeProperty("--inline-math-ghost-font-style");
    }

    fmtOpts() { return { maxDecimals: this.settings.maxDecimals }; }

    tableAt(editor) {
      return findTable((n) => editor.getLine(n), editor.lineCount(), editor.getCursor().line);
    }

    applyStyle() {
      const s = this.settings;
      const b = document.body.style;
      const color = { muted: "var(--text-muted)", accent: "var(--text-accent)", custom: s.ghostCustomColor }[s.ghostColor];
      if (color) b.setProperty("--inline-math-ghost-color", color);
      else b.removeProperty("--inline-math-ghost-color"); // faint = theme default, overridable
      b.setProperty("--inline-math-ghost-font-style", s.ghostItalic ? "italic" : "normal");
    }

    rebuildKeymap() {
      this.keyExt.length = 0;
      if (this.settings.acceptKey !== "None") {
        this.keyExt.push(Prec.highest(keymap.of([{
          key: this.settings.acceptKey,
          run: (view) => {
            const p = view.plugin(this.ghost);
            return p && p.hit ? accept(view, p.hit) : false;
          },
        }])));
      }
      this.app.workspace.updateOptions();
    }

    async saveSettings() {
      await this.saveData(this.settings);
      this.applyStyle();
      this.rebuildKeymap();
    }
  }

  InlineMathPlugin.engine = engine;
  InlineMathPlugin.tables = tables;
  module.exports = InlineMathPlugin;
}
