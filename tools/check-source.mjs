// 開発履歴を手元に持つ場合の任意の照合。外部接続とファイルへの書き出しは行わない。
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { records, excerpts, read } from './history.mjs';

const source = process.argv[2];
if (!source) {
  console.error('使い方　node tools/check-source.mjs <原版のローカルリポジトリ>');
  process.exit(2);
}
const git = (...args) => execFileSync('git', ['--no-replace-objects', ...args],
  { cwd: source, encoding: 'utf8', env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
const entries = records();
let count = 0;
for (const row of entries) {
  assert.match(row.source, /^[a-f0-9]{7}$/);
  assert.equal(row.file, 'history/' + row.n + '-' + row.source + '.md');
  const stamp = git('log', '-1', '--format=%ct', row.source).trim();
  assert.equal(Number(stamp) * 1000, Date.parse(row.committed_jst), row.source);
  git('merge-base', '--is-ancestor', row.source, '78d758a');
  const blocks = excerpts(read(row.file));
  assert.equal(row.type === '抜粋', blocks.length > 0);
  for (const part of blocks) {
    const { start, end, added, lines, path } = part;
    const rev = row.source + (added ? '' : '^1');
    const actual = git('cat-file', 'blob', rev + ':' + path).split(/\r?\n/);
    const expected = actual.slice(start - 1, end).map(l => (added ? '+' : '-') + l);
    const diff = git('diff', '--no-ext-diff', '--no-textconv', '--unified=0',
      row.source + '^1', row.source, '--', path);
    const ranges = [...diff.matchAll(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/gm)];
    const column = added ? 3 : 1;
    const included = ranges.some(m => start >= Number(m[column]) &&
      end < Number(m[column]) + Number(m[column + 1] ?? 1));
    // 原版の内容は不一致時にも出力しない。
    assert.ok(included && lines.length === expected.length && lines.every((l, i) => l === expected[i]),
      row.source + ' ' + path + ' L' + start);
    count++;
  }
}
assert.equal(count, 55);
console.log('原版との照合完了　' + entries.length + '版、' + count + '箇所');
