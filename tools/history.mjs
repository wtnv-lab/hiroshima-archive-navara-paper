import { readFileSync } from 'node:fs';

export const read = filename => readFileSync(new URL('../' + filename, import.meta.url), 'utf8');

export function records() {
  const [header, ...lines] = read('data/commits.csv').trimEnd().split(/\r?\n/);
  const keys = header.split(',');
  return lines.map(line => {
    const values = line.split(',');
    if (keys.length !== values.length) throw Error('対応表の列数が一致しません');
    return Object.fromEntries(keys.map((k, i) => [k, values[i]]));
  });
}

export function excerpts(md) {
  const path = md.match(/^`((?:src|src-enhanced|tests)\/[a-z0-9./-]+)`$/m)?.[1];
  const format = /^(追加後|削除前) (\d+)(?:–(\d+))?行\n\n```diff\n([\s\S]+?)\n```/gm;
  return [...md.replaceAll('\r\n', '\n').matchAll(format)].map(m => ({
    path, added: m[1] === '追加後', start: Number(m[2]), end: Number(m[3] || m[2]),
    lines: m[4].split('\n')
  }));
}
