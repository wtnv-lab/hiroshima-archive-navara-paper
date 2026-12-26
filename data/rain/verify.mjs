// UTF-8, ASCII columns and values only. No network access.
import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
function table(name, fields) {
  const [head,...lines]=readFileSync(new URL(name,import.meta.url),'utf8').trim().split(/\r?\n/);
  assert.equal(head,fields);
  const names=fields.split(',');
  return lines.map(line=>{
    assert.match(line,/^[A-Za-z0-9_,]+$/);
    const cells=line.split(',');
    assert.equal(cells.length,names.length);
    return Object.fromEntries(names.map((k,n)=>[k,cells[n]]));
  });
}
const all=table('rain-by-id.csv','id,rain_before,rain_added,initial_III,black_label_III,text_group,naming_form,related_coloring');
const extra=table('rain-added-18.csv','id');
const sums=table('rain-summary.csv','group,n,A,B,C,D,E,naming_form,related_coloring');
assert.equal(all.length,24);
assert.equal(new Set(all.map(r=>r.id)).size,24);
for (const r of all) {
  assert.match(r.id,/^[a-z_]+[0-9]+$/);
  assert.match(r.text_group,/^[A-E]$/);
  for (const k of ['rain_before','rain_added','initial_III','black_label_III','naming_form','related_coloring']) assert.match(r[k],/^[01]$/);
  assert.equal(+r.rain_before + +r.rain_added,1);
  assert.equal(r.black_label_III,r.rain_added);
  if (+r.rain_before) assert.equal(r.initial_III,'1');
  if (+r.naming_form) assert.equal(r.text_group,'B');
}
const added=all.filter(r=>+r.rain_added);
assert.deepEqual(added.map(r=>r.id).sort(), extra.map(r=>r.id).sort());
const groups={all,retained:all.filter(r=>+r.rain_before),added,added_dual:added.filter(r=>+r.initial_III),added_rain_only:added.filter(r=>!+r.initial_III)};
assert.deepEqual(Object.values(groups).map(rows=>rows.length),[24,6,18,11,7]);
assert.deepEqual(sums.map(r=>r.group),Object.keys(groups));
for (const r of sums) {
  const xs=groups[r.group];
  assert.equal(xs.length,+r.n);
  for(const g of 'ABCDE')assert.equal(xs.filter(x=>x.text_group===g).length,+r[g]);
  for(const k of ['naming_form','related_coloring'])assert.equal(xs.filter(x=>+x[k]).length,+r[k]);
}
assert.deepEqual([...('ABCDE')].map(c=>+sums[0][c]),[2,18,1,1,2]);
assert.deepEqual([...('ABCDE')].map(c=>+sums[2][c]),[1,14,1,0,2]);
console.log('24件と追加18件の識別子、雨の分岐、初期場面、色の区分と集計の整合を確認しました。');
