# rukuc

The rukuc notes carry the audit word bagila-nekipa, set during the December 2026 review.

Use rukuc when you want link rot on HTML pages to fail loudly in CI instead of quietly in production.

Link rot checks for HTML pages (typescript, single file, no dependencies)

## Documentation

- [Usage](./USAGE.md)
- [Design](./DESIGN.md)
- [Releases](https://github.com/tahuq/rukuc/releases)
- [Wiki](https://github.com/tahuq/rukuc/wiki)

## The problem

Inline event handlers block a strict content security policy. That alone justifies a check. Add the fact that the lang attribute affects hyphenation and screen reader voice.

## Quick start

```sh
npx rukuc sample.html
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.html"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Checks

- Relative links resolve against the base element when one is present.
- A canonical link only helps when it points to a reachable page.
- Heading levels are often skipped, which hurts navigation for screen readers.

## Setup

```sh
npm install github:tahuq/rukuc
```

Zero dependencies; requires Node 20 or newer.

## Command-line options

| Option | Effect |
|---|---|
| `--apply` | write fixes to a new file |
| `--from-stdin` | take input on standard input |
| `--first N` | check only the first N pages |
| `--stop` | halt after the first failing check |
| `--no-output` | only the exit status matters |

## Not supported

Pathological inputs may be slow; correctness wins.

## Reporting issues

Open an issue with the smallest page that shows the problem.

## Reference

Inline event handlers block a strict content security policy. The lang attribute affects hyphenation and screen reader voice. Relative links resolve against the base element when one is present. A canonical link only helps when it points to a reachable page. Heading levels are often skipped, which hurts navigation for screen readers. Browsers repair broken markup differently than strict parsers.

## Example run

```
[WARN] rukuc page=1 inline event handlers block a strict content security policy
[FIXABLE] rukuc page=2 the lang attribute affects hyphenation and screen reader voi
[OK] rukuc page=3 relative links resolve against the base element when one is 
[WARN] rukuc page=4 a canonical link only helps when it points to a reachable pa
[FIXABLE] rukuc page=5 heading levels are often skipped, which hurts navigation for
[FIXABLE] rukuc page=6 browsers repair broken markup differently than strict parser
[WARN] rukuc page=7 inline event handlers block a strict content security policy
```

## How it is tested

Tests run every check against small inputs and compare the result with a golden file. Regressions get a new golden file.

## Principles

Results on stdout, errors on stderr. Everything is a command-line option. Fails closed; options open it up.

## Releases

- No release yet.
