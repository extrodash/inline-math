const { Plugin } = require("obsidian");
const { ViewPlugin, Decoration, WidgetType, keymap } = require("@codemirror/view");
const { Prec } = require("@codemirror/state");

// ---------- Safe evaluator (no eval) ----------
function evaluate(src) {
  const stripped = src.replace(/\s+/g, "");
  const tokens = stripped.match(/\d+\.?\d*|\.\d+|[-+*/^%()]/g);
  if (!tokens || tokens.join("") !== stripped) return null;

  let i = 0;
  const peek = () => tokens[i];
  const next = () => tokens[i++];

  function expr() {
    let v = term();
    while (peek() === "+" || peek() === "-") {
      const op = next();
      const r = term();
      v = op === "+" ? v + r : v - r;
    }
    return v;
  }
  function term() {
    let v = unary();
    while (peek() === "*" || peek() === "/") {
      const op = next();
      const r = unary();
      v = op === "*" ? v * r : v / r;
    }
    return v;
  }
  function unary() {
    if (peek() === "-") { next(); return -unary(); }
    if (peek() === "+") { next(); return unary(); }
    return power();
  }
  function power() {
    let base = postfix();
    if (peek() === "^") { next(); base = Math.pow(base, unary()); } // right-assoc
    return base;
  }
  function postfix() {
    let v = primary();
    while (peek() === "%") { next(); v = v / 100; }
    return v;
  }
  function primary() {
    const t = next();
    if (t === undefined) throw new Error("eof");
    if (t === "(") {
      const v = expr();
      if (next() !== ")") throw new Error("paren");
      return v;
    }
    const n = parseFloat(t);
    if (isNaN(n)) throw new Error("num");
    return n;
  }

  try {
    const v = expr();
    if (i !== tokens.length || !isFinite(v)) return null;
    return v;
  } catch (e) {
    return null;
  }
}

function format(n) {
  return String(parseFloat(n.toPrecision(12)));
}

// Finds "<expr>=" ending at the cursor. Returns { text, pos } or null.
function solveAtCursor(state) {
  const sel = state.selection.main;
  if (!sel.empty) return null;
  const line = state.doc.lineAt(sel.head);
  const before = line.text.slice(0, sel.head - line.from);
  const m = before.match(/([\d.(+\-][\d\s.+\-*\/^%()]*?)=(\s*)$/);
  if (!m) return null;
  const exprText = m[1];
  if (!/[+\-*\/^%]/.test(exprText.replace(/^\s*[+-]/, ""))) return null; // needs an operator
  const v = evaluate(exprText);
  if (v === null) return null;
  const pad = m[2].length ? "" : " ";
  return { text: pad + format(v), pos: sel.head };
}

// ---------- Ghost widget ----------
class GhostWidget extends WidgetType {
  constructor(text) { super(); this.text = text; }
  eq(o) { return o.text === this.text; }
  toDOM() {
    const s = document.createElement("span");
    s.className = "ghost-solve-text";
    s.textContent = this.text;
    s.style.opacity = "0.45";
    s.style.pointerEvents = "none";
    s.style.fontStyle = "italic";
    return s;
  }
  ignoreEvent() { return true; }
}

const ghostField = ViewPlugin.fromClass(
  class {
    constructor(view) { this.update({ view, docChanged: true, selectionSet: true }); }
    update(u) {
      if (!(u.docChanged || u.selectionSet || u.focusChanged)) return;
      this.hit = solveAtCursor(u.view.state);
      this.decorations = this.hit
        ? Decoration.set([
            Decoration.widget({ widget: new GhostWidget(this.hit.text), side: 1 }).range(this.hit.pos),
          ])
        : Decoration.none;
    }
  },
  { decorations: (v) => v.decorations }
);

const acceptKey = Prec.highest(
  keymap.of([
    {
      key: "Tab",
      run(view) {
        const p = view.plugin(ghostField);
        if (!p || !p.hit) return false;
        const { text, pos } = p.hit;
        view.dispatch({
          changes: { from: pos, insert: text },
          selection: { anchor: pos + text.length },
        });
        return true;
      },
    },
  ])
);

module.exports = class GhostSolvePlugin extends Plugin {
  onload() {
    this.registerEditorExtension([ghostField, acceptKey]);
  }
};