#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { audit } from './index.js';

function main(args) {
  const files = args.filter(arg => arg !== '--json');
  const usage = 'Usage: rtl-css-audit [--json] file.css [more.css ...]';
  if (args.includes('--help')) {
    console.log(usage);
    return 0;
  }
  if (!files.length || files.some(f => f.startsWith('-'))) throw new Error(usage);
  const issues = files.flatMap(file => audit(readFileSync(file, 'utf8')).map(i => ({file, ...i})));
  if (args.includes('--json')) console.log(JSON.stringify(issues, null, 2));
  else for (const {file, line, column, from, suggestion} of issues) {
    console.log(JSON.stringify(file) + ':' + line + ':' + column + '  ' + from + ' → ' + suggestion);
  }
  return issues.length ? 1 : 0;
}

try {
  process.exitCode = main(process.argv.slice(2));
} catch (error) {
  console.error(error.reason || error.message);
  process.exitCode = 2;
}
