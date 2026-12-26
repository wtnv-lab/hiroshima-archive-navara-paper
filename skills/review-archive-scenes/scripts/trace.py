"""Extract recorded flags and compare decisions by ID, without inferring missing values."""
import argparse
import csv
import json
import os
import sys


def trace(stream, flag, group=None, key='id', equals=None):
    reader = csv.DictReader(stream, strict=True)
    fields = reader.fieldnames or []
    if len(fields) != len(set(fields)) or any(not f.strip() for f in fields):
        raise ValueError('列名に重複または空欄があります')
    names = [key, flag] + ([group] if group else [])
    if len(set(names)) != len(names) or not set(names) <= set(fields):
        raise ValueError('識別子、判定、分類には異なる既存の列を指定してください')
    if equals is not None and (not equals.strip() or equals.strip() == '?'):
        raise ValueError('保留は分類値として指定できません')
    seen, candidates, skipped, missing, groups = set(), [], [], [], {}
    for row in reader:
        if None in row or None in row.values():
            raise ValueError(f'{reader.line_num}行目の列数が合いません')
        ident = row[key].strip()
        if not ident or ident in seen:
            raise ValueError(f'{reader.line_num}行目は識別子が空または重複しています')
        seen.add(ident)
        value = row[flag].strip()
        if value in ('', '?'):
            missing.append(ident)
            continue
        if equals is None and value not in ('0', '1'):
            raise ValueError(f'{reader.line_num}行目の判定には1、0、空欄、?を使用してください')
        if value == ('1' if equals is None else equals.strip()):
            candidates.append(ident)
            if group:
                name = row[group].strip() or '未分類'
                groups.setdefault(name, []).append(ident)
        else:
            skipped.append(ident)
    if not seen:
        raise ValueError('資料の行がありません')
    result = dict(flag=flag, total=len(seen), selected=len(candidates),
                  selected_ids=candidates, excluded_ids=skipped, unknown_ids=missing,
                  selected_by_group=groups)
    if equals is not None:
        result['equals'] = equals.strip()
    return result


def compare(left, right):
    """Compare two selections, distinguishing a row not supplied from an explicit zero."""
    def flags(result):
        return {i: v for col, v in [('selected_ids', '1'), ('excluded_ids', '0'),
                                   ('unknown_ids', '?')] for i in result[col]}

    a, b = flags(left), flags(right)
    kinds = {('1', '1'): 'both', ('1', '0'): 'left_only',
             ('0', '1'): 'right_only', ('0', '0'): 'neither'}
    groups = {name: [] for name in (*kinds.values(), 'undecided', 'missing_left', 'missing_right')}
    for i in sorted(a.keys() | b.keys()):
        if i not in a:
            name = 'missing_left'
        elif i not in b:
            name = 'missing_right'
        else:
            name = kinds.get((a[i], b[i]), 'undecided')
        groups[name].append(i)
    return dict(left=left, right=right, total=len(a.keys() | b.keys()),
                counts={k: len(v) for k, v in groups.items()}, ids=groups)


def main():
    ap = argparse.ArgumentParser(description='保存済みの判定表から候補を抽出し、IDで照合する')
    ap.add_argument('csv', help='左表（UTF-8）')
    ap.add_argument('--flag', required=True, help='左表の判定列')
    ap.add_argument('--group', help='左表の抽出結果を分類する列')
    ap.add_argument('--id-col', default='id', help='両表共通の識別子列')
    ap.add_argument('--equals', help='左表が分類列の場合に選ぶ値')
    ap.add_argument('--compare', help='右表の判定列。省略時は抽出のみ')
    ap.add_argument('--other', help='別の右表。省略時は左表の別列と比較')
    args = ap.parse_args()
    if args.other and not args.compare:
        ap.error('--other には --compare も指定してください')
    try:
        if args.compare == args.flag and (not args.other or os.path.samefile(args.csv, args.other)):
            ap.error('同じ表では異なる列を比較してください')
        with open(args.csv, encoding='utf-8-sig', newline='') as source:
            result = trace(source, args.flag, args.group, args.id_col, args.equals)
        if args.compare:
            with open(args.other or args.csv, encoding='utf-8-sig', newline='') as source:
                result = compare(result, trace(source, args.compare, key=args.id_col))
    except (OSError, ValueError, csv.Error) as exc:
        ap.error(str(exc))
    json.dump(result, sys.stdout, ensure_ascii=False, indent=2)
    print()


if __name__ == '__main__':
    main()
