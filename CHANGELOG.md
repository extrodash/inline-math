# Changelog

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
