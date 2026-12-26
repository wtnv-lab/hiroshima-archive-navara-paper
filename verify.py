"""Recount the released tables, using Python 3 standard libraries only."""
from pathlib import Path
from collections import Counter
import csv
import json
import runpy

ROOT = Path(__file__).resolve().parent
module = runpy.run_path(str(ROOT/'skills/review-archive-scenes/scripts/trace.py'))
load = module['trace']
def get(path,flag,group=None):
    with (ROOT/'data'/path).open(encoding='utf-8-sig',newline='') as f:
        return load(f,flag,group)
def check(result,message):
    if not result:
        raise ValueError(message)
    print('OK',message)

rain='rain/rain-by-id.csv'
frag='fragment/projection-by-id.csv'
r=get(rain,'black_label_III','text_group')
with (ROOT/'data/rain/rain-by-id.csv').open(encoding='utf-8') as ff:
    rows=list(csv.DictReader(ff))
check(Counter(x['text_group'] for x in rows)=={'A':2,'B':18,'C':1,'D':1,'E':2},'本文の区分 2 / 18 / 1 / 1 / 2')
check(r['total']==24 and r['selected']==18 and len(r['excluded_ids'])==6 and not r['unknown_ids'],'時刻欄と雨 18 / 24')
check(set(r['selected_ids'])==set(get(rain,'rain_added')['selected_ids']),'追加18件と黒い雨の表示対象が一致')
check(len(r['selected_by_group']['B'])==14 and len(r['selected_by_group']['E'])==2,'呼称を含む14件、色に触れない2件')
z=get(frag,'in_frame_10s','cue')
check({k:len(v) for k,v in z['selected_by_group'].items()}=={'firsthand-light':80,'firsthand-cloud':10},'初期場面の選定根拠 80 / 10')
both=set(x['id'] for x in rows) & set(z['selected_ids'])
check(len(both)==17 and both==set(get(rain,'initial_III')['selected_ids']),'両場面 17件')
for sec,inside,outside in ((4,90,65),(5,90,66),(10,90,66),(15,90,66),(20,90,66),(25,0,0)):
    a=get(frag,f'in_frame_{sec}s')
    b=get(frag,f'outside_band_{sec}s')
    check(a['total']==b['total']==90 and not a['unknown_ids'] and not b['unknown_ids'] and a['selected']==inside and b['selected']==outside and set(b['selected_ids'])<=set(a['selected_ids']),f'再現{sec}秒 {inside} / {outside}')
m=json.loads((ROOT/'data/motion/result.json').read_text(encoding='utf-8'))
check(m['fragments']==12609 and [row['t'] for row in m['rows']]==list(range(1,61)) and sum(row['all'] for row in m['rows'])==m['positionsCompared']==301173,'破片の中心の比較対象 延べ301,173組')

def playback(name):
    with (ROOT / 'data' / 'playback' / (name + '.csv')).open(encoding='utf-8', newline='') as f:
        return list(csv.DictReader(f))

versions = playback('versions')
revs = ('670b536', '92d11f3', 'cd65f24')
check(tuple(row['revision'][:7] for row in versions) == revs
      and len({row['geojson_tree'] for row in versions}) == 1
      and all(int(row['suite_total']) == int(row['suite_pass']) == n for row, n in zip(versions, [18,20,21])),
      '同じ証言データ、再生検査ファイルの合格数 18 / 20 / 21')
old30 = playback('old30')
added = set(get(rain, 'rain_added')['selected_ids'])
orig = set(get(rain, 'rain_before')['selected_ids'])
check(len(old30) == len({x['id'] for x in old30}) == 30 and len(orig) == 6
      and orig <= both and both - orig == both & added, '当初6件、後の11件、旧否定条件30件')
records = playback('transitions')
pairs = {(r['version'], r['id'], r['entry']): (r['group'],r['start'],r['end']) for r in records}
check(len(records) == len(pairs) == 102, '3版 × 17件 × 2入口')
for v, ver in zip(revs, versions):
    yes = {row['id'] for row in old30 if row[v] == '1'}
    check(all(row[v] in {'0','1'} for row in old30) and len(yes) == int(ver['old30_with_rain'])
          and yes == (added if v == revs[-1] else set()), f'{v} 旧30件から雨 {len(yes)}件')
    for sid in both:
        for entry in ('normal','rain'):
            direct = v == revs[0] and sid in orig and entry == 'rain'
            dual = v == revs[-1] or sid in orig
            expected = ('orig6' if sid in orig else 'plus11',
                        'begin_rain' if direct else 'begin_cloud',
                        'begin_rain' if direct else 'begin_cloud_rain' if dual else 'begin_cloud')
            if pairs[v,sid,entry] != expected:
                raise ValueError((v,sid,entry))
    def count(eligible,entry):
        return sum(pairs[v,i,entry][-1] == 'begin_cloud_rain' for i in eligible)
    print(f"OK {v} 初期場面→雨 通常 {count(both,'normal')}/17 雨指定 {count(orig,'rain')}/6")

# 表7の各セル。本文の語と時刻欄での表示を別の判定として比較する。
groups = {g: (sum(row['text_group'] == g and row['black_label_III'] == '1' for row in rows),
              sum(row['text_group'] == g and row['black_label_III'] == '0' for row in rows))
          for g in 'ABCDE'}
check(groups == {'A':(1,1), 'B':(14,4), 'C':(1,0), 'D':(0,1), 'E':(2,0)}, '表7の5区分 × 2表示')
with (ROOT / 'data/rain/rain-by-id.csv').open(encoding='utf-8-sig',newline='') as ff:
    word = load(ff, 'text_group', equals='B')
compare = module['compare']
check(compare(word,r)['counts'] == dict(both=14,left_only=4,right_only=4,neither=2,
                                        undecided=0,missing_left=0,missing_right=0),
      '表7　共通14件、本文のみ4件、時刻欄のみ4件、いずれにも該当しない2件')
with (ROOT / 'data/fragment/projection-summary.csv').open(encoding='utf-8',newline='') as ff:
    sample = next(row for row in csv.DictReader(ff) if row['seconds']=='10')
n, d = int(sample['min_centers']), int(sample['eligible_centers'])
check((n,d)==(13044,15510) and round(100*n/d,1)==84.1, '再現10秒の最小値　13,044 / 15,510（84.1%）')
