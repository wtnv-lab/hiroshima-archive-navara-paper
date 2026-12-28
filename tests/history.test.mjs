import assert from 'node:assert/strict';
import test from 'node:test';
import { records, excerpts, read } from '../tools/history.mjs';

const rows = records();

test('原版のID、公開版のID、抜粋の区分を一対一に対応させる', () => {
  const index = read('history/README.md');
  const published = JSON.parse(read('history/revisions.json'));
  assert.equal(rows.length, 47);
  assert.deepEqual(Object.keys(published).sort(), rows.map(r => r.source).sort());
  assert.equal(new Set(Object.values(published)).size, rows.length);
  for (const key of ['source', 'public', 'file']) assert.equal(new Set(rows.map(r => r[key])).size, 47);
  for (const [i, r] of rows.entries()) {
    assert.equal(Number(r.n), i + 1);
    assert.match(r.source, /^[a-f0-9]{7}$/);
    assert.match(r.public, /^[a-f0-9]{40}$/);
    assert.equal(r.file, 'history/' + r.n + '-' + r.source + '.md');
    assert.match(published[r.source], /^[a-f0-9]{40}$/);
    const link = index.split('\n').find(line => line.includes('(' + r.file.slice('history/'.length) + ')'));
    assert.ok(link?.includes('/commit/' + published[r.source]), r.source);
    const text = read(r.file);
    for (const field of [r.title, r.source, r.type, r.committed_jst.slice(0, 19).replace('T', ' ')]) {
      assert.ok(text.includes(field), r.source);
    }
  }
  assert.deepEqual(rows.filter(r => r.type === '保存版').map(r => r.source),
    ['323e3ca', 'aea23ec', '78d758a']);
});

test('39版55箇所の抜粋の符号と行数を検査する', () => {
  const selected = rows.filter(r => r.type === '抜粋');
  assert.equal(selected.length, 39);
  let blocks = 0;
  for (const r of selected) {
    const spans = excerpts(read(r.file));
    assert.ok(spans.length > 0);
    for (const s of spans) {
      assert.ok(s.path && !s.path.includes('..'));
      assert.equal(s.lines.length, s.end - s.start + 1);
      assert.ok(s.lines.every(line => line.startsWith(s.added ? '+' : '-')));
      blocks++;
    }
  }
  assert.equal(blocks, 55);
});
