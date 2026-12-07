import fs from 'node:fs';
import path from 'node:path';

const TARGET_DIRS = ['src', 'server/src', 'tests'];
const ALLOWED_EXT = new Set(['.ts', '.tsx', '.js', '.mjs']);

function walk(dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else if (ALLOWED_EXT.has(path.extname(entry.name))) out.push(full);
  }
  return out;
}

function stripQuotedStrings(source) {
  return source.replace(/(["'`])(?:\\.|(?!\1).)*\1/g, '""');
}

const files = TARGET_DIRS.flatMap((d) => walk(d));
const errors = [];

for (const file of files) {
  const content = fs.readFileSync(file, 'utf8');
  const codeOnly = stripQuotedStrings(content);
  if (/\bdebugger;/.test(codeOnly)) {
    errors.push(`${file}: unexpected debugger statement`);
  }
  if (/\b(ghp|github_pat)_[A-Za-z0-9_]{12,}/.test(content)) {
    errors.push(`${file}: hardcoded token pattern detected`);
  }
  if (/\beval\(/.test(codeOnly)) {
    errors.push(`${file}: forbidden eval() usage`);
  }
}

if (errors.length > 0) {
  console.error('Lint check failed:\n' + errors.join('\n'));
  process.exit(1);
}

console.log(`Lint check passed across ${files.length} files.`);
