import path from 'node:path';

export const writeSkillRoot = 'agent-skills/write-skill';

const rootSkillPath = `${writeSkillRoot}/SKILL.md`;
const dispatchVerb = /调用|进入|转到|交给|返回|回到|派发|优先走|优先配合|\b(?:invoke|dispatch|routes?\s+to)\b/i;
const negation = /(?:无需|不要|不能|不可|不应|禁止|避免|暂不|不默认|不会|不再|不|未)\s*$|\b(?:do not|don't|never|must not)\s*$/i;
const namedTarget = /^\s*(?:`([^`]+)`|["“‘']([^"”’']+)["”’']|([\p{L}\p{N}][\p{L}\p{N}_/-]*))/u;
const exampleHeading = /(?:使用)?示例|few[ -]?shot|案例|样例|样本|examples?|templates?/i;
const routeHeading = /任务分类|意图层路由|功能层路由|常用(?:配套|功能层)|回流映射|执行顺序|调用顺序|默认推荐|当判定为|路由(?:规则|路径|表|入口|策略|映射|决策)?|路由到|routing/i;
const skillCandidateText = /(?:子\s*skill|intention[- ]skill|feature[- ]skill|skill|技能)/i;

/**
 * 从 Git 跟踪路径和同步文件读取器中采集写 skill 套件的活动路由证据。
 * 支持 Markdown/wiki Skill 链接、路由分类段落和显式派发语句；过滤 frontmatter、注释、代码块、示例段及否定派发。
 * @param {string[]} files Git 跟踪路径列表，可为全库或写 skill 前缀。
 * @param {(relativePath: string) => string} readFile 同步读取仓库文件。
 * @returns {{ nodes: Set<string>, documents: Map<string, string>, edges: Array<{from: string, to: string, path: string, line: number}>, unresolved: Array<{from: string, path: string, line: number, reason: string}> }} 路由节点、活动文档、已解析边和待核实派发。
 */
export function collectWriteSkillRouteEvidence(files, readFile) {
  const normalizedFiles = normalizeFiles(files);
  const fileSet = new Set(normalizedFiles);
  const nodes = getSkillNodes(normalizedFiles);
  const nodeSet = new Set(nodes);
  const rootNode = nodeSet.has(rootSkillPath) ? rootSkillPath : undefined;
  const documentPaths = new Set();
  const documents = new Map();
  const indexTexts = new Map();

  for (const relativePath of normalizedFiles) {
    if (isRootRouteDocument(relativePath)) documentPaths.add(relativePath);
    if (isSameLevelIndex(relativePath)) indexTexts.set(relativePath, readFile(relativePath));
  }

  for (const node of nodes) {
    if (node === rootSkillPath) continue;
    documentPaths.add(node);
    const packageReadme = `${path.posix.dirname(node)}/README.md`;
    if (fileSet.has(packageReadme)) documentPaths.add(packageReadme);
  }

  for (const [relativePath, content] of indexTexts) {
    if (!rootNode) continue;
    const parsed = parseRouteDocument(relativePath, content, rootNode, nodeSet);
    if (parsed.edges.length || parsed.unresolved.length) documentPaths.add(relativePath);
  }

  for (const relativePath of [...documentPaths].sort()) {
    documents.set(relativePath, indexTexts.get(relativePath) ?? readFile(relativePath));
  }

  const edges = [];
  const unresolved = [];
  for (const [relativePath, content] of documents) {
    const source = routeSourceFor(relativePath, nodeSet);
    if (!source) continue;
    const parsed = parseRouteDocument(relativePath, content, source, nodeSet);
    edges.push(...parsed.edges);
    unresolved.push(...parsed.unresolved);
  }

  return { nodes: nodeSet, documents, edges, unresolved };
}

function normalizeFiles(files) {
  return [...new Set(files.map((relativePath) => relativePath.replaceAll('\\', '/')))].sort();
}

function getSkillNodes(files) {
  return files.filter((relativePath) => (
    relativePath === rootSkillPath
    || new RegExp(`^${writeSkillRoot}/(?:intention-skills|feature-skills)/[^/]+/SKILL\\.md$`).test(relativePath)
  ));
}

function isRootRouteDocument(relativePath) {
  return relativePath === rootSkillPath || relativePath === `${writeSkillRoot}/README.md`;
}

function isSameLevelIndex(relativePath) {
  return new RegExp(`^${writeSkillRoot}/(?:intention-skills|feature-skills)/[^/]+\\.(?:md|markdown|mdx)$`).test(relativePath);
}

function routeSourceFor(relativePath, nodes) {
  if (isRootRouteDocument(relativePath) || isSameLevelIndex(relativePath)) {
    return nodes.has(rootSkillPath) ? rootSkillPath : null;
  }
  const expected = `${path.posix.dirname(relativePath)}/SKILL.md`;
  return nodes.has(expected) ? expected : null;
}

function parseRouteDocument(relativePath, content, source, nodes) {
  const lines = visibleLines(content);
  const edges = [];
  const unresolved = [];
  const headingStack = [];

  lines.forEach((line, index) => {
    const heading = line.match(/^\s{0,3}(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      const level = heading[1].length;
      while (headingStack.length && headingStack.at(-1).level >= level) headingStack.pop();
      const parent = headingStack.at(-1);
      const title = heading[2].trim();
      headingStack.push({
        level,
        route: Boolean(parent?.route || routeHeading.test(title) || (relativePath === rootSkillPath && title === 'Darwin')),
        example: Boolean(parent?.example || exampleHeading.test(title)),
      });
      return;
    }

    if (!line.trim() || line.trimStart().startsWith('>') || headingStack.some((headingItem) => headingItem.example)) return;
    const routeContext = Boolean(headingStack.at(-1)?.route);
    const evidence = { from: source, path: relativePath, line: index + 1 };
    for (const clause of line.split(/[。；;]/)) {
      const links = extractLinkedLinks(clause);
      const prose = clause.replace(linkPattern, '\uFFFC');
      const dispatch = [...prose.matchAll(new RegExp(dispatchVerb.source, 'gi'))];
      if (dispatch.some(({ index: position }) => negation.test(prose.slice(0, position)))) continue;

      if (links.length) {
        if (!routeContext && !dispatch.length) continue;
        for (const { target, label } of links) {
          const result = resolveSkillTarget(relativePath, target, nodes);
          if (result.target) edges.push({ ...evidence, to: result.target });
          else if (isSkillRouteCandidate(target, label)) unresolved.push({ ...evidence, reason: result.reason });
        }
        continue;
      }

      for (const match of dispatch) {
        const rest = clause.slice(match.index + match[0].length);
        const name = rest.match(namedTarget)?.slice(1).find(Boolean);
        if (!name) continue;
        const exactPath = resolveSkillTarget(relativePath, name, nodes).target;
        const byName = [...nodes].filter((node) => path.posix.basename(path.posix.dirname(node)) === name);
        const target = exactPath ?? (byName.length === 1 ? byName[0] : undefined);
        if (target) edges.push({ ...evidence, to: target });
        else if (byName.length > 1 || isExplicitSkillCandidate(name)) {
          unresolved.push({ ...evidence, reason: `无法确认派发目标：${name}` });
        }
      }
    }
  });

  return { edges, unresolved };
}

export function visibleLines(content) {
  const rawLines = content.split(/\r?\n/);
  const lines = [];
  let fenced = false;
  let fenceMarker = '';
  let inFrontmatter = rawLines[0]?.trim() === '---';
  let inComment = false;

  for (let index = 0; index < rawLines.length; index += 1) {
    const rawLine = rawLines[index];
    if (index > 0 && inFrontmatter && /^(?:---|\.\.\.)\s*$/.test(rawLine.trim())) {
      inFrontmatter = false;
      lines.push('');
      continue;
    }
    if (inFrontmatter) {
      lines.push('');
      continue;
    }

    const fence = rawLine.match(/^\s{0,3}(```+|~~~+)/);
    if (fence) {
      if (!fenced) {
        fenced = true;
        fenceMarker = fence[1][0];
      } else if (fence[1][0] === fenceMarker) {
        fenced = false;
        fenceMarker = '';
      }
      lines.push('');
      continue;
    }
    if (fenced) {
      lines.push('');
      continue;
    }

    let line = rawLine;
    let visible = '';
    while (line.length) {
      if (inComment) {
        const end = line.indexOf('-->');
        if (end < 0) {
          line = '';
          continue;
        }
        line = line.slice(end + 3);
        inComment = false;
      } else {
        const start = line.indexOf('<!--');
        if (start < 0) {
          visible += line;
          line = '';
          continue;
        }
        visible += line.slice(0, start);
        line = line.slice(start + 4);
        inComment = true;
      }
    }
    lines.push(visible);
  }

  return lines;
}

const linkPattern = /\[\[([^\]]+)\]\]|\[([^\]]*)\]\(([^)]+)\)/g;

function extractLinkedLinks(line) {
  const links = [];
  for (const match of line.matchAll(linkPattern)) {
    links.push({ target: (match[1] ?? match[3]).trim(), label: match[2] ?? match[1] ?? '' });
  }
  return links;
}

function resolveSkillTarget(sourcePath, rawTarget, nodes) {
  let target = rawTarget.trim().split('|', 1)[0].split('#', 1)[0].replaceAll('\\', '/');
  try {
    target = decodeURIComponent(target);
  } catch {
    return { target: null, reason: `invalid URI encoding in skill route target: ${rawTarget.trim()}` };
  }
  if (!target || /^(?:[a-z][a-z0-9+.-]*:|\/\/)/i.test(target)) {
    return { target: null, reason: `external skill route target: ${rawTarget.trim()}` };
  }
  const candidates = target.startsWith('/') ? [target.slice(1)] : [
    path.posix.normalize(path.posix.join(path.posix.dirname(sourcePath), target)),
    ...(!/^\.{1,2}\//.test(target) ? [target, path.posix.join(writeSkillRoot, target)] : []),
  ];
  for (const candidate of candidates) {
    const normalized = path.posix.normalize(candidate);
    const possible = [normalized];
    if (!/\.(?:md|markdown|mdx)$/i.test(normalized)) {
      possible.push(`${normalized}.md`, `${normalized}/SKILL.md`);
    }
    if (normalized.endsWith('/README.md')) {
      possible.push(normalized.replace(/README\.md$/, 'SKILL.md'));
    }
    for (const resolved of possible) {
      if (nodes.has(resolved)) return { target: resolved, reason: null };
    }
  }
  return { target: null, reason: `unresolved skill route target: ${rawTarget.trim()}` };
}

function isSkillRouteCandidate(rawTarget, label) {
  return /(?:^|\/)(?:intention-skills|feature-skills)(?:\/|$)/i.test(rawTarget)
    || /(?:^|\/)SKILL\.md(?:[?#]|$)/i.test(rawTarget)
    || skillCandidateText.test(rawTarget)
    || skillCandidateText.test(label);
}

function isExplicitSkillCandidate(target) {
  return /(?:intention-skills|feature-skills|skill|技能)/i.test(target)
    || (!target.includes('/') && /[_-]/.test(target));
}
