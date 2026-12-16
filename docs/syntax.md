# Supported syntax

The ghost answer appears when the text before the cursor on the current line ends in `<expression>=` or `<expression> equals`, with optional spaces after the trigger. The plugin evaluates the longest valid suffix of that expression. If the input is ambiguous, nothing appears.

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

Spelled-out numbers and the words `plus`, `minus`, `times`, and `divided by` work alongside digits. `equals` works as a trigger, like `=`.

| Input | Result | Notes |
|:---|:---|:---|
| `5 + 5=` | `10` | Digits |
| `five plus five=` | `ten` | All inputs are words, so the result is spelled out |
| `5 plus 5=` | `10` | Mixed input, so the result uses digits |
| `five + five=` | `ten` | Symbols work with words |
| `five plus five equals` | `ten` | `equals` trigger |
| `five + 5=` | `10` | One digit input, so digits |
| `five divided by two=` | `2.5` | Non-integer results stay in digits |

Rules:

* The result is spelled out only when every number in the expression is typed as a word and the result is a whole number.
* Decimals, percentages, dates, and currencies always use digits.

## Other supported input

* Natural language operators: `squared`, `cubed`, `sqrt`, powers, and scale words (`hundred`, `thousand`, `million`, `billion`).
* Currencies: `$`, `€`, `£`, `¥`. An expression that mixes two different currencies (for example `$5 + €2=`) shows nothing.
* Percentages: `X% of Y`, `A ± B%`, `X% off`, and `A as % of B`.
* Unit conversions with `in`, `to`, and `as` across length, mass, volume, time, temperature, and data.
* Compound durations (`3h 45m + 45 min=`) and date math (`today + 14 days=`, `days until <date>=`).

## Not evaluated

* Ghost text is skipped inside fenced code blocks, inline code, YAML frontmatter, and LaTeX math.

## Output format

Results are rounded to 6 decimal places by default, and trailing zeros are dropped. For example, `1/3=` shows `0.333333`.
