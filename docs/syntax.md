# Supported syntax

The ghost answer appears when the text before the cursor ends in `<expression>=`, with optional spaces after the `=`.

## Supported

| Input | Result | Notes |
|:---|:---|:---|
| `2+2=` | `4` | |
| `12*(3+4)=` | `84` | Parentheses |
| `7/2=` | `3.5` | Decimals |
| `2^3^2=` | `512` | `^` is right-associative |
| `-2^2=` | `-4` | Unary minus binds looser than `^` |
| `50%=` | `0.5` | Postfix `%` divides by 100 |
| `-3+5=` | `2` | Leading minus |

## Not supported

| Input | Why |
|:---|:---|
| `2(3)=` | No implicit multiplication |
| `sqrt(9)=` | No functions |
| `5 km + 3 km=` | No units |
| `1/0=` | Infinity is rejected, so no ghost |

## Output format

Results are rounded to 12 significant digits and trailing zeros are dropped. For example, `1/3=` shows `0.333333333333`.
