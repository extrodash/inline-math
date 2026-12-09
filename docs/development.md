# Development

## Layout

```
ghost-solve/
├── main.js          # Plugin code (CommonJS, no build step)
├── manifest.json    # Obsidian plugin manifest
├── versions.json    # Maps plugin versions to minimum Obsidian versions
├── docs/            # Extra documentation
├── CHANGELOG.md
└── LICENSE
```

## How it works

* `main.js` uses the modules Obsidian provides at runtime: `require("obsidian")`, `require("@codemirror/view")`, and `require("@codemirror/state")`. Do not bundle them.
* A `ViewPlugin` finds `<expression>=` before the cursor on the current line and draws a `Decoration.widget` after the `=`.
* A `Prec.highest` keymap binds Tab. When a ghost is present, it inserts the text and returns `true`. Otherwise it returns `false`, so Tab behaves normally.
* `evaluate()` is a recursive-descent parser over a token list. It returns `null` for invalid input or non-finite results.

## Testing on your vault

1. Symlink or copy the folder into `<vault>/.obsidian/plugins/ghost-solve/`.
2. Reload Obsidian, or disable and re-enable the plugin.
3. Test with `2+2=`, `12*(3+4)=`, `2^3^2=`, and `50%=`.

Tip: a symlink lets you edit this repo and reload without copying. Do not put the repo inside a vault folder that Obsidian Sync manages.

## Releasing

1. Update `version` in `manifest.json` and `package.json`, and add the version to `versions.json`.
2. Add a `CHANGELOG.md` entry.
3. Tag the commit (`git tag 0.1.1`) and create a GitHub release.
4. Attach `main.js` and `manifest.json` as release assets.

## Naming

The display name is **Inline Math**. The plugin ID and folder name stay `ghost-solve`, so existing vault installs keep working. Changing the ID later means a new install folder and re-enabling the plugin.
