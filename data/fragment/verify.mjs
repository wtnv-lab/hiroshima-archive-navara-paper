// Offline recount from the CSVs, without the original archive or third-party packages.
import {readFileSync} from 'node:fs';
import assert from 'node:assert/strict';
function csv(name){
  const [heading,...lines]=readFileSync(new URL(name,import.meta.url),'utf8').trim().split(/\r?\n/);
  const fields=heading.split(',');
  assert.equal(new Set(fields).size,fields.length);
  return lines.map(line=>{
    const values=line.split(',');
    assert.equal(values.length,fields.length);
    return Object.fromEntries(fields.map((key,i)=>[key,values[i]]));
  });
}
const data=csv('projection-by-id.csv'),summary=csv('projection-summary.csv');
assert.equal(data.length,90);
assert.equal(new Set(data.map(row=>row.id)).size,90);
assert.equal(data.filter(row=>row.cue==='firsthand-light').length,80);
assert.equal(data.filter(row=>row.cue==='firsthand-cloud').length,10);
assert.deepEqual(summary.map(row=>Number(row.seconds)),[4,5,10,15,20,25]);
for(const row of summary){
  const t=row.seconds;let inside=0,sides=0;
  for(const event of data){
    const a=event['in_frame_'+t+'s'],b=event['outside_band_'+t+'s'];
    assert.match(a,/^[01]$/);assert.match(b,/^[01]$/);assert(+a>=+b);
    if(['5','15','20'].includes(t)){
      assert.equal(a,event.in_frame_10s);assert.equal(b,event.outside_band_10s);
    }
    inside+=+a;sides+=+b;
  }
  assert.deepEqual([inside,sides,inside-sides],[+row.views_in_frame,+row.views_outside_band,+row.views_only_in_band]);
  if(t==='10')assert.deepEqual([inside,sides,inside-sides],[90,66,24]);
  console.log(t+' s', 'in frame:',inside,'outside band:',sides,'in band only:',inside-sides);
}
