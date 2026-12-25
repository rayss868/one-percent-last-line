import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";

const CAP = 159;
const HERE = dirname(resolve(process.argv[1] ?? "."));
const OUT_NAME = "entry.txt";
const OUT_DIR_ENV = "MAKEFUN_OUTPUT_DIR";
const DEFAULT_OUT_DIR = "/output";

function fail(reason: string): never {
  console.error(`entry error: ${reason}`);
  process.exit(1);
}

interface Entry {
  line: string;
  bytes: number;
}

function stripTrailingNewline(raw: string): string {
  return raw.replace(/\r?\n+$/, "");
}

function loadEntry(path: string): Entry {
  if (!existsSync(path)) fail("entry.txt is missing from the program directory");
  const raw = readFileSync(path, "utf8");
  const line = stripTrailingNewline(raw);
  if (line.trim().length === 0) fail("entry.txt holds no text after whitespace");
  if (line.length > CAP) fail(`entry is ${line.length} characters; the cap is ${CAP}`);
  return { line, bytes: Buffer.byteLength(line, "utf8") };
}

function outputTarget(): string {
  const outDir = process.env[OUT_DIR_ENV] || DEFAULT_OUT_DIR;
  mkdirSync(outDir, { recursive: true });
  return join(outDir, OUT_NAME);
}

const entry = loadEntry(join(HERE, "entry.txt"));
const target = outputTarget();
writeFileSync(target, entry.line + "\n");
console.log(`wrote ${entry.bytes} bytes to ${target}`);
