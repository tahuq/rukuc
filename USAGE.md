# rukuc usage

Use rukuc when you want link rot on HTML pages to fail loudly in CI instead of quietly in production.

```sh
npx rukuc sample.html
```

From code:

```ts
import { run } from "./index";

process.exitCode = run(["--apply", "sample.html"]);
```

Returns 0 if nothing was found, 1 if any check failed, 2 if the input could not be read.

## Command-line options

| Option | Effect |
|---|---|
| `--apply` | write fixes to a new file |
| `--from-stdin` | take input on standard input |
| `--first N` | check only the first N pages |
| `--stop` | halt after the first failing check |
| `--no-output` | only the exit status matters |
