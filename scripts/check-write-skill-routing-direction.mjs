import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const repositoryRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const retiredSkillPaths = [
  'agent-skills/write-skill/intention-skills/分析-skill现状',
  'agent-skills/write-skill/feature-skills/子skill路由决策',
];
const violations = [];

for (const relativePath of retiredSkillPaths) {
  if (existsSync(path.join(repositoryRoot, relativePath))) {
    violations.push(`${relativePath}: retired route Skill package must stay deleted`);
  }
}

const trackedFiles = execFileSync('git', ['ls-files', '-z', '--', 'agent-skills/write-skill'], {
  cwd: repositoryRoot,
  encoding: 'utf8',
}).split('\0').filter(Boolean);
const activeMarkdown = trackedFiles.filter((relativePath) => (
  /\.(md|markdown|mdx)$/i.test(relativePath)
));
const retiredNames = ['分析-skill现状', '子skill路由决策'];
const dispatchVerbs = /回到|返回|进入|调用|转到|交给|路由|dispatch|invoke/i;
const routeDocs = activeMarkdown.filter((relativePath) => (
  relativePath === 'agent-skills/write-skill/SKILL.md'
  || relativePath === 'agent-skills/write-skill/README.md'
  || /^agent-skills\/write-skill\/(?:intention-skills|feature-skills)\/[^/]+\/(?:SKILL|README)\.md$/i.test(relativePath)
  || /^agent-skills\/write-skill\/(?:intention-skills|feature-skills)\/README\.md$/i.test(relativePath)
));
const skillNodes = new Set(trackedFiles.filter((relativePath) => (
  /^agent-skills\/write-skill\/(?:SKILL|(?:intention-skills|feature-skills)\/[^/]+\/SKILL)\.md$/i.test(relativePath)
)));
const routeGraph = new Map([...skillNodes].map((skillPath) => [skillPath, new Set()]));
let routeEdgeCount = 0;

function routeSourceFor(relativePath) {
  if (relativePath === 'agent-skills/write-skill/SKILL.md' || relativePath === 'agent-skills/write-skill/README.md') {
    return 'agent-skills/write-skill/SKILL.md';
  }
  const match = relativePath.match(/^agent-skills\/write-skill\/(intention-skills|feature-skills)\/([^/]+)\/(?:SKILL|README)\.md$/i);
  return match ? `agent-skills/write-skill/${match[1]}/${match[2]}/SKILL.md` : null;
}

function linkedSkill(sourcePath, rawTarget) {
  let target = rawTarget.trim().split('|', 1)[0].split('#', 1)[0].replaceAll('\\', '/');
  try {
    target = decodeURIComponent(target);
  } catch {
    return null;
  }
  if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) return null;
  if (target.startsWith('/')) target = target.slice(1);

  const candidates = [
    target,
    path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), target)),
    path.posix.normalize(path.posix.join('agent-skills/write-skill', target)),
  ];
  for (const candidate of candidates) {
    const normalized = path.posix.normalize(candidate);
    const possible = [normalized];
    if (!/\.(?:md|markdown|mdx)$/i.test(normalized)) {
      possible.push(`${normalized}.md`, `${normalized}/SKILL.md`);
    }
    for (const resolved of possible) {
      if (skillNodes.has(resolved)) return resolved;
    }
  }
  return null;
}

for (const relativePath of activeMarkdown) {
  const lines = readFileSync(path.join(repositoryRoot, relativePath), 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    for (const retiredName of retiredNames) {
      if (line.includes(retiredName)) {
        violations.push(`${relativePath}:${index + 1}: remove active reference to retired Skill ${retiredName}`);
      }
    }
  });
}

for (const relativePath of routeDocs) {
  const sourcePath = routeSourceFor(relativePath);
  if (!sourcePath || !skillNodes.has(sourcePath)) continue;
  const lines = readFileSync(path.join(repositoryRoot, relativePath), 'utf8').split(/\r?\n/);
  lines.forEach((line, index) => {
    if (!dispatchVerbs.test(line)) return;
    const links = [...line.matchAll(/\[\[([^\]]+)\]\]|\]\(([^)]+)\)/g)];
    for (const match of links) {
      const destination = linkedSkill(relativePath, match[1] ?? match[2]);
      if (!destination) continue;
      routeGraph.get(sourcePath).add(destination);
      routeEdgeCount += 1;
      if (sourcePath.includes('/feature-skills/') && destination.includes('/intention-skills/')) {
        violations.push(`${relativePath}:${index + 1}: feature Skill routes back to intention Skill ${destination}; ask the user for missing classification or return to the root entry`);
      }
    }
  });
}

const routeState = new Map();
const routeStack = [];
function visitRoute(node) {
  routeState.set(node, 1);
  routeStack.push(node);
  for (const next of routeGraph.get(node) ?? []) {
    if (routeState.get(next) === 1) {
      const cycleStart = routeStack.indexOf(next);
      violations.push(`write-skill route cycle: ${[...routeStack.slice(cycleStart), next].join(' -> ')}`);
    } else if (!routeState.has(next)) {
      visitRoute(next);
    }
  }
  routeStack.pop();
  routeState.set(node, 2);
}
for (const node of skillNodes) {
  if (!routeState.has(node)) visitRoute(node);
}

const matrixPath = path.join(repositoryRoot, 'docs/development/skill-library-reduction/design-matrix.md');
const matrixSource = readFileSync(matrixPath, 'utf8');
const matrixSection = matrixSource.split('## 修订后基线矩阵 M0 与精简后矩阵 M1')[1]?.split('\n## ')[0] ?? '';
const matrixBlock = matrixSection.match(/```text\r?\n([\s\S]*?)\r?\n```/);
if (!matrixBlock) {
  violations.push('design-matrix.md: missing the revised FR/DP matrix block');
} else {
  const lines = matrixBlock[1].split(/\r?\n/).map((line) => line.trim()).filter(Boolean);
  const columns = (lines[0] ?? '').split(/\s+/);
  const labeledRows = lines.slice(1).map((line) => line.split(/\s+/));
  const rows = labeledRows.map((line) => line.slice(1));
  const square = columns.length > 0 && rows.length === columns.length
    && rows.every((row) => row.length === columns.length);
  if (!square) {
    violations.push(`design-matrix.md: expected a square matrix, got ${rows.length} rows and ${columns.length} columns`);
  } else {
    if (!columns.every((label, index) => label === `DP${index + 1}`)) {
      violations.push('design-matrix.md: DP columns must remain in their documented DP1..DPn order');
    }
    if (!labeledRows.every((line, index) => line[0] === `FR${index + 1}`)) {
      violations.push('design-matrix.md: FR rows must remain in their documented FR1..FRn order');
    }
    rows.forEach((row, rowIndex) => {
      row.forEach((cell, columnIndex) => {
        if (!['X', '0'].includes(cell)) {
          violations.push(`design-matrix.md: FR${rowIndex + 1}/DP${columnIndex + 1} must be X or 0, got ${cell}`);
        } else if (columnIndex === rowIndex && cell !== 'X') {
          violations.push(`design-matrix.md: FR${rowIndex + 1}/DP${columnIndex + 1} diagonal cell must be X, got ${cell}`);
        } else if (columnIndex > rowIndex && cell !== '0') {
          violations.push(`design-matrix.md: upper-triangle cell FR${rowIndex + 1}/DP${columnIndex + 1} must be 0, got ${cell}`);
        }
      });
    });
    if (rows.length >= 4 && rows[3]?.[1] !== 'X') {
      violations.push('design-matrix.md: FR4/DP2 must be X because root-level rules gate public Issue/PR actions');
    }
  }
}

if (violations.length > 0) {
  console.error(violations.join('\n'));
  process.exitCode = 1;
} else {
  console.log(`PASS: ${retiredSkillPaths.length} retired packages absent; ${activeMarkdown.length} write-skill Markdown files contain no retired names; ${routeEdgeCount} route edges are acyclic; the revised matrix is square with X diagonal and a zero upper triangle.`);
}
