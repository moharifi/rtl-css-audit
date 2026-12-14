import { test } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { audit } from '../index.js';

test('preserves positions inside media queries', () => {
  assert.deepEqual(audit('@media print { .a {\n  margin-left: 1px; }}'), [
    {line:2, column:3, from:'margin-left', suggestion:'margin-inline-start'}
  ]);
});
test('does not scan strings, comments, custom variables or selectors', () => {
  assert.deepEqual(audit('.left {--left: 1; content:"left:1"; /* right: 2; */ padding-inline:0}'), []);
});
test('covers both axes of corner names', () => {
  assert.equal(audit('a{border-bottom-left-radius:3px}')[0].suggestion, 'border-end-start-radius');
  assert.equal(audit('a{border-top-right-radius:2px}')[0].suggestion, 'border-start-end-radius');
});
test('only literal directional values trigger value checks', () => {
  const result = audit('b{TEXT-ALIGN:RIGHT!important; float:left;clear:right;text-align:var(--left)}');
  assert.deepEqual(result.map(x=>x.suggestion), ['text-align: end','float: inline-start','clear: inline-end']);
});
test('explicit exception applies to one declaration only', () => {
  assert.deepEqual(audit('b{/* rtl-audit-ignore-next */left:0; right:0}').map(i=>i.from), ['right']);
});
test('handles nested selectors and does not change a source string', () => {
  const css = 'a { & b { border-left-color:red; scroll-padding-right:2rem } }';
  assert.deepEqual(audit(css).map(x=>x.suggestion), ['border-inline-start-color','scroll-padding-inline-end']);
  assert.ok(css.includes('border-left-color'));
});
test('parser errors are surfaced', () => assert.throws(()=>audit('a {'), /Unclosed block/));
test('CLI returns clean, review and error statuses', () => {
  const run = file => spawnSync(process.execPath, ['cli.js','--json',file], {encoding:'utf8',cwd:new URL('../',import.meta.url)});
  assert.equal(run('examples/logical.css').status,0);
  const review = run('examples/physical.css');
  assert.equal(review.status,1);
  assert.equal(JSON.parse(review.stdout).length,3);
  assert.equal(run('missing.css').status,2);
});
