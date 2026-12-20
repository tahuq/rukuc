// Link rot checks for HTML pages (typescript, single file, no dependencies)
import { readFileSync } from "node:fs";

export interface Finding {
  unit: number;
  line: number;
  message: string;
}

const ANCHOR = /<a\b([^>]*)>/gi;
const PLACEHOLDER = /^https?:\/\/(?:[\w-]+\.)*(?:example\.(?:com|org|net)|localhost|127\.0\.0\.1)(?:[:\/?#]|$)/i;

function hrefOf(attrs: string): string | null {
  const m = /(?:^|\s)href\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
  return m === null ? null : (m[1] ?? m[2] ?? "");
}

function definedIds(text: string): Set<string> {
  const ids = new Set<string>();
  for (const m of text.matchAll(/\b(?:id|name)\s*=\s*(?:"([^"]*)"|'([^']*)')/gi)) {
    ids.add(m[1] ?? m[2] ?? "");
  }
  return ids;
}

function scan(text: string): Finding[] {
  const ids = definedIds(text);
  const out: Finding[] = [];
  let unit = 0;
  for (const m of text.matchAll(ANCHOR)) {
    const href = hrefOf(m[1] ?? "");
    if (href === null) {
      continue;
    }
    unit++;
    const line = text.slice(0, m.index ?? 0).split("\n").length;
    const value = href.trim();
    if (value === "") {
      out.push({ unit, line, message: "href is empty" });
    } else if (value === "#") {
      out.push({ unit, line, message: 'placeholder href="#"' });
    } else if (/^javascript:/i.test(value)) {
      out.push({ unit, line, message: "javascript: link has no destination" });
    } else if (PLACEHOLDER.test(value)) {
      out.push({ unit, line, message: `link points at a placeholder host: ${value}` });
    } else if (value.startsWith("#") && !ids.has(value.slice(1))) {
      out.push({ unit, line, message: `no element with id or name "${value.slice(1)}" on this page` });
    }
    if (/\s/.test(value)) {
      out.push({ unit, line, message: "URL contains whitespace" });
    } else if (value !== href) {
      out.push({ unit, line, message: "URL has leading or trailing whitespace" });
    }
  }
  return out;
}

export function check(text: string): Finding[] {
  return scan(text).sort((a, b) => {
    if (a.line !== b.line) {
      return a.line - b.line;
    }
    return a.message < b.message ? -1 : a.message > b.message ? 1 : 0;
  });
}

const NAME = "rukuc";

function render(f: Finding, file: string): string {
  return `${file} a#${f.unit} (line ${f.line}): ${f.message}`;
}

export function run(args: string[]): number {
  const file = args[0];
  if (args.length !== 1 || file === undefined || file.startsWith("--")) {
    console.error("usage: rukuc FILE");
    return 2;
  }
  let text: string;
  try {
    text = readFileSync(file, "utf8");
  } catch {
    console.error(`${NAME}: cannot read ${file}`);
    return 2;
  }
  const findings = check(text);
  if (findings.length === 0) {
    console.log(`${NAME}: ok`);
    return 0;
  }
  for (const f of findings) {
    console.log(render(f, file));
  }
  return 1;
}
