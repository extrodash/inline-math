# Inline Math

An Obsidian plugin that shows a faded answer after the `=` in a simple math expression. Press **Tab** to insert it.

```
12*(3+4)=  →  12*(3+4)= 84   (84 shown faded; Tab inserts it)
```

Inspired by the Solve plugin by liamriddell. This is an independent implementation with its own behavior.

## Features

* Ghost text appears directly after `=` at the cursor.
* Supports `+ - * / ^ ( )`, decimals, unary minus, and postfix `%`.
* `^` is right-associative, so `2^3^2` is `2^9 = 512`. `-2^2` is `-4`.
* `50%` evaluates to `0.5`.
* Tab accepts the answer. Typing anything else dismisses it.
* Uses a hand-written parser, not `eval`. Pasted text cannot run code.
* No build step. `main.js` is plain CommonJS.

See [docs/syntax.md](docs/syntax.md) for the full list of supported and unsupported input.

## Installation

### Manual

1. Download `main.js` and `manifest.json` from the latest release, or copy them from this repo.
2. Create the folder `<your vault>/.obsidian/plugins/ghost-solve/`.
3. Put both files in that folder.
4. In Obsidian, open **Settings → Community plugins**, turn off Restricted mode if needed, then enable **Inline Math**.

### From source

```bash
git clone https://github.com/<your-user>/ghost-solve.git
cp ghost-solve/main.js ghost-solve/manifest.json "<your vault>/.obsidian/plugins/ghost-solve/"
```

Then enable the plugin as above.

## Usage

1. Type an expression followed by `=`, for example `2+2=`.
2. A faded result appears after the `=`.
3. Press **Tab** to insert it, or keep typing to dismiss it.

## Limitations

* Only the line under the cursor is checked. The plugin does not scan the whole vault.
* No implicit multiplication (`2(3)`), functions (`sqrt`), or units.
* It also fires inside code blocks.
* Tested on desktop macOS only. Mobile behavior is unverified.

## Development

See [docs/development.md](docs/development.md).

## License

MIT. See [LICENSE](LICENSE).
