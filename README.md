# Math Inline

An Obsidian plugin that shows a faded answer after the `=` (or the word `equals` or `is`) in a simple math expression. Press **Tab** to insert it. You can write math in digits, in words, or in both.

```
12*(3+4)=          →  84   (84 shown faded; Tab inserts it)
five plus five =   →  ten  (ten shown faded; Tab inserts it)
5 plus 5 =         →  10
```

Inspired by the Solve plugin by liamriddell. This is an independent implementation with its own behavior.

## Features

* Ghost text appears directly after `=`, `equals`, or `is` at the cursor. The `is` trigger can be turned off in settings.
* Supports `+ - * / ^ ( )`, decimals, unary minus, and postfix `%`.
* Natural language math: `plus`/`add`, `minus`/`subtract`, `times`/`multiply`, `divided by`/`divide`/`over`, `squared`, `cubed`, `sqrt`, `cube root of`, and spelled-out numbers such as `twenty-five`, `two hundred and five`, `negative five`, and `three point five`.
* Word answers: when every number in the expression is typed as a word, the result is spelled out (`five plus five` → `ten`, `five divided by two` → `two point five`). Mixed input, decimals longer than 3 digits, and currencies show digits.
* Currencies (`$`, `€`, `£`, `¥`), percentages, unit conversions, compound durations, and date math.
* Table summaries (Sum, Average, Min, Max, Count, Product, Median, Range, Std dev) through the `Summarize table…` command, summaries update live with table edits. Several summaries can sit under one table.
* Uses a hand-written parser, not `eval`. Pasted text cannot run code.
* No build step. `main.js` is plain CommonJS.

See [docs/syntax.md](docs/syntax.md) for the full list of supported and unsupported input.

## Installation

### Manual

1. Download `main.js` and `manifest.json` from the latest release, or copy them from this repo.
2. Create the folder `<your vault>/.obsidian/plugins/math-inline/`.
3. Put both files in that folder.
4. In Obsidian, open **Settings → Community plugins**, turn off Restricted mode if needed, then enable **Math Inline**.

### From source

```bash
git clone https://github.com/<your-user>/math-inline.git
cp math-inline/main.js math-inline/manifest.json "<your vault>/.obsidian/plugins/math-inline/"
```

Then enable the plugin as above.

## Usage

1. Type an expression followed by `=` or `equals`, for example `2+2=` or `five plus five equals`.
2. A faded result appears after the trigger.
3. Press **Tab** to insert it, or keep typing to dismiss it.

## Limitations

* Only the line under the cursor is checked. The plugin does not scan the whole vault.
* Ghost text is skipped inside fenced code blocks, inline code, YAML frontmatter, and LaTeX math.
* The engine and table logic are covered by 146 Node unit tests. Live behavior in Obsidian Desktop and mobile is still being verified.

## Development

See [docs/development.md](docs/development.md).

## License

MIT. See [LICENSE](LICENSE).
