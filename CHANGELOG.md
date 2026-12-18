# Changelog

## 0.2.3

Fixes

* The status bar no longer flickers while typing. Only edits inside a table with a summary row are tracked, and "Summary pending…" shows only while the cursor is still in that table.
* Words the parser does not know no longer shorten the expression. `two hundred and five plus one=` used to show `six`. An expression cut in the middle now shows nothing.
* The old name "Inline Math" is gone from the README, the Hotkeys hint, and the code.

Improvements

* Triggers: `equal` and `is` work like `equals` and `=`. `is` can be turned off with "Treat `is` as equals" under Behavior.
* Operator synonyms: `add`, `subtract`, `multiply`, `multiply by`, `divide`, `divide by`. These are infix only (`ten subtract three=`). Prefix forms such as `add 2 and 3` are not supported.
* Negative number words: `negative five plus ten=` and `minus five plus ten=` show `five`.
* Decimals in words: `three point five times two=` shows `seven`.
* British `and` in numbers: `two hundred and five` is 205, `one thousand and five` is 1005.
* Non-whole results of word input are spelled out when they have up to 3 decimals: `five divided by two=` shows `two point five`. Longer decimals stay in digits.

New features

* Table summaries Median, Range, and Std dev (sample, n−1). Range and Std dev skip temperature columns.
* `cube root of 27=` shows `3`, and `cbrt(27)` works like `sqrt`.

## 0.2.2

- Plugin name in README changed to Math Inline

## 0.2.1

* Plugin ID and name changed to `math-inline` / Math Inline to avoid a clash with an existing community plugin. No behavior changes.

## 0.2.0

* Number words in expressions: `five plus five=` shows `ten`. Mixed input (`5 plus 5=`) shows digits.
* Spelled-out results only when every number is typed as a word and the result is a whole number.
* `equals` works as a trigger, in addition to `=`.
* Natural language operators and words: `plus`, `minus`, `times`, `divided by`, `squared`, `cubed`, `sqrt`, scale words (`hundred`, `thousand`, `million`, `billion`).
* Table summaries: several summary rows (Sum, Average, Min, Max, Count, Product) can sit under one table. Choosing an active summary removes its row. "Remove all summaries" replaces "Remove summary".
* Summary rows recalculate when the cursor leaves the table or the editor loses focus. They are not added to undo history.
* Expressions that mix two currencies (for example `$5 + €2=`) show nothing.

## 0.1.0

* First release.
* Ghost-text answers after `=` for `+ - * / ^ ( )`, decimals, unary minus and postfix `%`.
* Tab accepts the ghost answer.
* Safe hand-written parser (no `eval`).
