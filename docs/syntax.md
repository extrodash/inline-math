# Supported syntax

The ghost answer appears when the text before the cursor on the current line ends in `<expression>=`, `<expression> equals` (or `equal`), or `<expression> is`, with optional spaces after the trigger. The `is` trigger can be turned off with **Treat `is` as equals** under Behavior in settings. Prose such as `this is` stays silent, because a real operation must come before the trigger. The plugin evaluates the longest valid suffix of that expression. If the input is ambiguous, nothing appears.

## Numbers and operators

| Input | Result | Notes |
|:---|:---|:---|
| `2+2=` | `4` | |
| `12*(3+4)=` | `84` | Parentheses |
| `7/2=` | `3.5` | Decimals |
| `2^3^2=` | `512` | `^` is right-associative |
| `-2^2=` | `-4` | Unary minus binds looser than `^` |
| `-3+5=` | `2` | Leading minus |
| `3 + 4 * 2=` | `11` | Standard precedence |
| `50% of 200=` | `100` | Percentage of a value |
| `50% + 0=` | `0.5` | Postfix `%` divides by 100 inside a larger expression |
| `1/0=` | (nothing) | Infinity is rejected |

A bare `50%=` shows nothing. The `%` operator only evaluates inside a larger expression.

## Number words

Spelled-out numbers and operator words work alongside digits. `equals`, `equal`, and `is` work as triggers, like `=`.

Operator words:

* Add: `plus`, `add`
* Subtract: `minus`, `subtract`
* Multiply: `times`, `multiplied by`, `multiply by`, `multiply`, `x`
* Divide: `divided by`, `divide by`, `divide`, `over`

These are infix only: `ten subtract three=` shows `seven`. Prefix forms such as `add 2 and 3`, `subtract 3 from 10`, and `multiply 4 by 5` are not supported.

| Input | Result | Notes |
|:---|:---|:---|
| `5 + 5=` | `10` | Digits |
| `five plus five=` | `ten` | All inputs are words, so the result is spelled out |
| `5 plus 5=` | `10` | Mixed input, so the result uses digits |
| `five + five=` | `ten` | Symbols work with words |
| `five plus five equals` | `ten` | `equals` trigger |
| `five + 5=` | `10` | One digit input, so digits |
| `five divided by two=` | `two point five` | Decimals up to 3 digits are spelled out |
| `one divided by three=` | `0.333333` | Longer decimals stay in digits |
| `negative five plus ten=` | `five` | `negative` or a leading `minus` negates |
| `minus five plus ten=` | `five` | |
| `three point five times two=` | `seven` | `point` reads digit words (`zero` to `nine`) |
| `two hundred and five plus one=` | `two hundred six` | `and` after `hundred`, `thousand`, `million`, `billion` |
| `two plus two and three=` | (nothing) | `and` is not an operator |
| `twelve dozen plus one=` | (nothing) | Unknown words in an expression show nothing |

Rules:

* The result is spelled out only when every number in the expression is typed as a word.
* Whole results and decimals with up to 3 digits are spelled out (`two point five`). Longer decimals stay in digits.
* Percentages, dates, and currencies always use digits.
* `point` needs an integer before it and at least one digit word after it. `point five` alone and `three point twenty` are not read.
* `and` inside a number is allowed only after `hundred`, `thousand`, `million`, or `billion`, and before a part below 100.
* If the expression is cut by a word the parser does not know, nothing is shown. Prose before the expression is fine (`Total spent: 5+5=`).

## Other supported input

* Natural language operators: `squared`, `cubed`, `sqrt`, `cbrt`, `square root of`, `cube root of` (`cube root of 27=` shows `3`, negatives allowed), powers, and scale words (`hundred`, `thousand`, `million`, `billion`).
* Currencies: `$`, `€`, `£`, `¥`. An expression that mixes two different currencies (for example `$5 + €2=`) shows nothing.
* Percentages: `X% of Y`, `A ± B%`, `X% off`, and `A as % of B`.
* Unit conversions with `in`, `to`, and `as` across length, mass, volume, time, temperature, and data.
* Compound durations (`3h 45m + 45 min=`) and date math (`today + 14 days=`, `days until <date>=`).

## Table summaries

The `Summarize table…` command adds summary rows under a table: Sum, Average, Min, Max, Count, Product, Median, Range, and Std dev.

* Median of an even count averages the middle two values.
* Range is Max minus Min and keeps the column unit.
* Std dev is the sample standard deviation (n−1), as in spreadsheet `STDEV`. A single cell shows `—`.
* Sum, Range, and Std dev skip temperature columns.

## Not evaluated

* Ghost text is skipped inside fenced code blocks, inline code, YAML frontmatter, and LaTeX math.

## Output format

Results are rounded to 6 decimal places by default, and trailing zeros are dropped. For example, `1/3=` shows `0.333333`.
