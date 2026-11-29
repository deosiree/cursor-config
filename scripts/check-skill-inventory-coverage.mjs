import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const baseline = '22cce36';
const expectedCounts = [74, 100, 52, 70, 64, 76, 74, 104, 79, 40];
const pathSectionHeaders = [
  '## 完整路径清单',
  '## 完整路径覆盖清单',
  '## 逐文件清单',
  '## 全量路径清单',
  '## 逐路径分类',
  '## 角色与完整路径清单',
  '### 路径清单',
  '## 完整路径清单',
  '## 路径清单',
  '## 逐路径能力清单',
];
const root = 'docs/development/skill-library-reduction';
const inventoryRoot = join(root, 'inventory');
const baselinePaths = execFileSync(
  'git',
  ['-c', 'core.quotepath=false', 'ls-tree', '-r', '--name-only', baseline],
  { encoding: 'utf8' },
)
  .split(/\r?\n/)
  .filter((path) => path === 'SKILL.md' || path.endsWith('/SKILL.md'));
const baselineSet = new Set(baselinePaths);
const assignments = new Map();
const extras = [];
const partCounts = [];

function firstCellPath(line) {
  if (!line.trimStart().startsWith('|')) return null;
  const cell = line.split('|')[1]?.trim().replace(/^`|`$/g, '');
  return cell && (cell === 'SKILL.md' || cell.endsWith('/SKILL.md')) ? cell : null;
}

function bulletPath(line) {
  const bullet = line.trimStart();
  if (!bullet.startsWith('- ')) return null;
  const value = bullet.slice(2);
  const path = value.startsWith('`')
    ? value.slice(1, value.indexOf('`', 1))
    : value.match(/^([A-Za-z0-9._-]+\/\S*SKILL\.md)(?=\s|$)/)?.[1];
  return path && (path === 'SKILL.md' || path.endsWith('/SKILL.md')) ? path : null;
}

for (let index = 0; index < expectedCounts.length; index += 1) {
  const part = `part-${String(index + 1).padStart(2, '0')}.md`;
  const lines = readFileSync(join(inventoryRoot, part), 'utf8').split(/\r?\n/);
  const sectionHeader = pathSectionHeaders[index];
  const sectionStart = lines.findIndex((line) => line.trim() === sectionHeader);
  if (sectionStart === -1) {
    console.error(`${part}: missing canonical path section '${sectionHeader}'.`);
    process.exitCode = 1;
    continue;
  }
  const sectionLevel = sectionHeader.match(/^#+/)[0].length;
  const partPaths = new Map();

  for (let lineIndex = sectionStart + 1; lineIndex < lines.length; lineIndex += 1) {
    const line = lines[lineIndex];
    const heading = line.trim().match(/^(#{1,6})\s/);
    if (heading && heading[1].length <= sectionLevel) break;
    const path = firstCellPath(line) ?? bulletPath(line);
    if (!path) continue;
    if (!baselineSet.has(path)) {
      extras.push(`${part}: ${path}`);
      continue;
    }
    partPaths.set(path, (partPaths.get(path) ?? 0) + 1);
  }

  partCounts.push(partPaths.size);
  for (const [path, occurrences] of partPaths) {
    const parts = assignments.get(path) ?? [];
    parts.push({ part, occurrences });
    assignments.set(path, parts);
  }
}

const missing = baselinePaths.filter((path) => !assignments.has(path));
const duplicates = [...assignments.entries()].filter(([, parts]) =>
  parts.reduce((total, { occurrences }) => total + occurrences, 0) !== 1,
);
const countMismatches = partCounts
  .map((count, index) => ({ part: index + 1, actual: count, expected: expectedCounts[index] }))
  .filter(({ actual, expected }) => actual !== expected);

if (missing.length || duplicates.length || extras.length || countMismatches.length) {
  console.error(`Inventory coverage failed against ${baseline}.`);
  if (missing.length) console.error(`Missing (${missing.length}): ${missing.slice(0, 20).join(', ')}`);
  if (duplicates.length) {
    console.error(`Duplicate assignments (${duplicates.length}):`);
    for (const [path, parts] of duplicates.slice(0, 20)) {
      const locations = parts.map(({ part, occurrences }) => `${part}${occurrences > 1 ? ` x${occurrences}` : ''}`);
      console.error(`  ${path}: ${locations.join(', ')}`);
    }
  }
  if (extras.length) console.error(`Extra paths (${extras.length}): ${extras.slice(0, 20).join(', ')}`);
  if (countMismatches.length) {
    console.error(`Shard count mismatches: ${countMismatches.map(({ part, actual, expected }) => `part-${String(part).padStart(2, '0')}=${actual} (expected ${expected})`).join('; ')}`);
  }
  process.exitCode = 1;
} else {
  console.log(`Inventory coverage passed: ${baselinePaths.length} baseline paths, exactly once across 10 shards (${partCounts.join('/')}).`);
}
