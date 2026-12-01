import { visibleLines, writeSkillRoot } from './write-skill-route-evidence.mjs';

// These are the routing acceptance points of FR5/DP5, not new library-level FRs.
export const routingRoles = [
  { id: 'R', fr: '入口能按任务分类并选择处理路径', dp: '根入口的分类与直接派发', declaration: /^###\s+任务分类\s*$/ },
  { id: 'I', fr: '意图层能编排所需步骤与交接', dp: 'intention 的策略和派发指令', declaration: /^#{2,3}\s+(?:输出|流程)/ },
  { id: 'F', fr: '功能层能执行具体工作并给出产物', dp: 'feature 的执行和交接指令', declaration: /^#{2,3}\s+(?:输出|执行流程|流程)/ },
];

export function routingRole(file) {
  if (!file?.startsWith(`${writeSkillRoot}/`)) return undefined;
  const [layer, packageName, document] = file.slice(writeSkillRoot.length + 1).split('/');
  if (!document && /\.(?:md|markdown|mdx)$/.test(packageName ?? '')) return 'R';
  return { 'SKILL.md': 'R', 'README.md': 'R', 'intention-skills': 'I', 'feature-skills': 'F' }[layer];
}

function declarationLine(document, declaration) {
  let inSection = false;
  for (const [index, text] of visibleLines(document).entries()) {
    if (/^#{1,6}\s/.test(text)) inSection = declaration.test(text);
    else if (inSection && /^\s*(?:[-*]|\d+\.)\s+\S/.test(text)) return index + 1;
  }
  return 0;
}

export function buildRoutingMatrix({ nodes, documents, edges, unresolved }, unclassified = []) {
  const ownedEvidence = new Map();
  for (const file of nodes) {
    const role = routingRoles.find(({ id }) => id === routingRole(file));
    if (!role || ownedEvidence.has(role.id)) continue;
    const line = declarationLine(documents.get(file), role.declaration);
    if (line) ownedEvidence.set(role.id, { path: file, line });
  }

  return routingRoles.map(({ id: dp }) => routingRoles.map(({ id: fr }) => {
    // A caller's acceptance result depends on the callee's design parameter.
    const calls = edges.filter(({ from, to }) => routingRole(from) === fr && routingRole(to) === dp);
    const own = dp === fr ? ownedEvidence.get(dp) : undefined;
    const evidence = own ? [own, ...calls] : calls;
    if (evidence.length) return { dp, fr, value: 'X', evidence };

    const gaps = [...unresolved, ...unclassified].filter(({ from }) => routingRole(from) === fr);
    if (gaps.length || !ownedEvidence.has(fr) || !ownedEvidence.has(dp)) {
      return { dp, fr, value: '?', evidence: gaps };
    }
    const inspected = [...documents.keys()].filter((file) => routingRole(file) === fr);
    return { dp, fr, value: '0', evidence: [], inspected };
  }));
}

export function classifyRoutingMatrix(matrix) {
  if (matrix.flat().some(({ value }) => value === '?')) return { label: '证据不足，无法确定是否解耦' };
  const below = matrix.some((row, index) => row.slice(0, index).some(({ value }) => value === 'X'));
  const above = matrix.some((row, index) => row.slice(index + 1).some(({ value }) => value === 'X'));
  const order = routingRoles.map(({ id }) => `DP-${id}`);
  if (below && above) return { label: '当前排列非三角（是否有实际回派环见调用路径）' };
  if (below) return { label: '下三角', order: order.reverse() };
  if (above) return { label: '上三角', order };
  return { label: '对角' };
}

const edgeKey = ({ from, to }) => JSON.stringify([from, to]);

function returnPath(edges, { from, to }) {
  const queue = [{ node: to, route: [] }];
  const visited = new Set([to]);
  for (const { node, route } of queue) {
    if (node === from) return route;
    for (const edge of edges) {
      if (edge.from !== node || visited.has(edge.to)) continue;
      visited.add(edge.to);
      queue.push({ node: edge.to, route: [...route, edge] });
    }
  }
  return null;
}

export function newLayerCouplings(previous, candidate) {
  return candidate.flatMap((row, index) => row.slice(index + 1).flatMap((forward, offset) => {
    const other = index + offset + 1;
    const reverse = candidate[other][index];
    const verifiedNew = previous[index][other].value === '0' || previous[other][index].value === '0';
    return forward.value === 'X' && reverse.value === 'X' && verifiedNew ? [[forward, reverse]] : [];
  }));
}

export function compareRoutingEdges(base, candidate) {
  const before = new Map(base.map((edge) => [edgeKey(edge), edge]));
  const after = new Map(candidate.map((edge) => [edgeKey(edge), edge]));
  const added = [...after.values()].filter((edge) => !before.has(edgeKey(edge)));
  const removed = [...before.values()].filter((edge) => !after.has(edgeKey(edge)));
  const cycles = new Map();
  for (const edge of added) {
    const back = returnPath(candidate, edge);
    if (back) {
      const cycle = [edge, ...back];
      cycles.set(JSON.stringify(cycle.map(edgeKey).sort()), cycle);
    }
  }
  return { added, removed, cycles: [...cycles.values()] };
}
