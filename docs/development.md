# Development

## Layout

```
math-inline/
├── main.js          # Plugin code (CommonJS, no build step)
├── manifest.json    # Obsidian plugin manifest
├── versions.json    # Maps plugin versions to minimum Obsidian versions
├── package.json
├── styles.css
├── docs/            # Extra documentation
├── CHANGELOG.md
└── LICENSE
```

## How it works

* `main.js` uses the modules Obsidian provides at runtime: `require("obsidian")`, `require("@codemirror/view")`, and `require("@codemirror/state")`. Do not bundle them.
* A `ViewPlugin` finds `<expression>=` or `<expression> equals` before the cursor on the current line and draws a `Decoration.widget` after the trigger.
* The accept key (default `Tab`, set in settings) is bound with `Prec.highest`. It inserts the ghost text when one is present.
* `evaluateBefore()` is a recursive-descent parser over a token list. It returns `null` for invalid input or non-finite results.
* Number words are converted to values during tokenizing. The output is spelled out only when every number in the input was typed as a word. Whole results and decimals with up to 3 digits are spelled (`two point five`); longer decimals stay in digits (`SPELL_MAX_FRACTION` in `main.js`).
* Table summaries are computed by `summarize()`. Summary rows are written without entering the undo history.

## Tests

The test suite (146 tests: `engine.test.js`, `tables.test.js`, `words.test.js`) currently lives in the vault copy at `<vault>/.obsidian/plugins/math-inline/test/`, not in this repo. It uses Node's built-in runner (Node 18+) and needs no install step:

```bash
cd <vault>/.obsidian/plugins/math-inline
node --test test/engine.test.js test/tables.test.js test/words.test.js
```

Copy the `test/` folder here before the next release if you want it under version control.

## Testing on your vault

1. Symlink or copy the folder into `<vault>/.obsidian/plugins/math-inline/`.
2. Reload Obsidian, or disable and re-enable the plugin.
3. Test with `2+2=`, `12*(3+4)=`, `five plus five equals`, and `5 plus 5=`.


## Releasing

1. Update `version` in `manifest.json` and `package.json`, and add the version to `versions.json`.
2. Add a `CHANGELOG.md` entry.
3. Tag the commit (`git tag 0.2.0`) and create a GitHub release.
4. Attach `main.js` and `manifest.json` as release assets.

## Naming

The display name and plugin ID are both **Math Inline** / `math-inline`. The ID must match the install folder name, so keep them in sync.
