const VALID_MATRIX_CELL_VALUES = new Set(['X', '0', '?']);
const SEPARATOR_CELL_PATTERN = /^:?-+:?$/;
const FENCE_OPEN_PATTERN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
const MAX_EVIDENCE_FRAGMENT_LENGTH = 32;

/**
 * 反转义 Markdown 表格单元格中的 `\|` 与 `\\`。
 * @param {string} rawCell
 * @returns {string}
 */
function unescapePipeCell(rawCell) {
  let out = '';
  for (let i = 0; i < rawCell.length; i += 1) {
    if (rawCell[i] === '\\' && i + 1 < rawCell.length) {
      const next = rawCell[i + 1];
      if (next === '|' || next === '\\') {
        out += next;
        i += 1;
        continue;
      }
    }
    out += rawCell[i];
  }
  return out;
}

/**
 * 构建单个单元格的结构与 1-based 列号定位。
 * @param {string} rawLine
 * @param {number} sliceStart
 * @param {number} sliceEnd
 */
function buildCell(rawLine, sliceStart, sliceEnd) {
  const raw = rawLine.slice(sliceStart, sliceEnd);
  const trimmedRaw = raw.trim();
  let column;
  if (trimmedRaw.length > 0) {
    const leadingWhitespace = raw.length - raw.trimStart().length;
    column = sliceStart + leadingWhitespace + 1;
  } else {
    column = sliceStart + 1;
  }

  return {
    raw,
    value: unescapePipeCell(raw).trim(),
    column,
  };
}

/**
 * 解析单行 Markdown pipe 表格行；支持标准首尾 pipe、可选首尾 pipe 与 escaped pipe。
 * 非表格行返回 null。
 * @param {string} rawLine
 */
function parsePipeRow(rawLine) {
  const trimmedStart = rawLine.trimStart();
  if (trimmedStart.length === 0) {
    return null;
  }

  const firstNonWs = rawLine.length - trimmedStart.length;
  const lastNonWs = rawLine.trimEnd().length - 1;
  const pipeIndices = [];

  for (let i = firstNonWs; i <= lastNonWs; i += 1) {
    const ch = rawLine[i];
    if (ch === '\\' && i + 1 <= lastNonWs) {
      const next = rawLine[i + 1];
      if (next === '|' || next === '\\') {
        i += 1;
        continue;
      }
    }
    if (ch === '|') {
      pipeIndices.push(i);
    }
  }

  if (pipeIndices.length === 0) {
    return null;
  }

  const hasLeadingPipe = pipeIndices[0] === firstNonWs;
  const hasTrailingPipe = pipeIndices[pipeIndices.length - 1] === lastNonWs;

  if (pipeIndices.length === 1 && hasLeadingPipe && hasTrailingPipe) {
    return null;
  }

  const innerPipes = pipeIndices.slice(
    hasLeadingPipe ? 1 : 0,
    hasTrailingPipe ? -1 : pipeIndices.length,
  );
  const rowContentStart = hasLeadingPipe ? firstNonWs + 1 : firstNonWs;
  const rowContentEnd = hasTrailingPipe ? lastNonWs : lastNonWs + 1;

  const cells = [];
  let cellStart = rowContentStart;
  for (const pipePos of innerPipes) {
    cells.push(buildCell(rawLine, cellStart, pipePos));
    cellStart = pipePos + 1;
  }
  cells.push(buildCell(rawLine, cellStart, rowContentEnd));

  return {
    column: firstNonWs + 1,
    cells,
  };
}

/**
 * 判断解析后的表格行是否为合法的 Markdown 分隔行。
 * @param {{ cells: Array<{ value: string }> } | null} parsedRow
 * @returns {boolean}
 */
function isSeparatorRow(parsedRow) {
  if (!parsedRow || parsedRow.cells.length === 0) {
    return false;
  }
  return parsedRow.cells.every((cell) => SEPARATOR_CELL_PATTERN.test(cell.value));
}

/**
 * 规范化表头首格，判断是否等于 `DP \ FR`。
 * @param {string} rawCell
 * @returns {string}
 */
function normalizeHeaderCorner(rawCell) {
  let text = unescapePipeCell(rawCell).trim();
  const wrappedMatch = text.match(/^(\*\*|__|`)([\s\S]+?)\1$/);
  if (wrappedMatch) {
    text = wrappedMatch[2].trim();
  }
  return text
    .replace(/\s+/g, ' ')
    .replace(/\s*\\\s*/g, ' \\ ')
    .trim()
    .toUpperCase();
}

/**
 * 检测围栏代码块开围栏。
 * @param {string} line
 * @returns {{ char: string, length: number } | null}
 */
function matchFenceOpen(line) {
  const match = line.match(FENCE_OPEN_PATTERN);
  if (!match) {
    return null;
  }
  const marker = match[1];
  const info = match[2];
  if (marker[0] === '`' && info.includes('`')) {
    return null;
  }
  return { char: marker[0], length: marker.length };
}

/**
 * 检测围栏代码块闭围栏。
 * @param {string} line
 * @param {{ char: string, length: number }} activeFence
 * @returns {boolean}
 */
function isFenceClose(line, activeFence) {
  const trimmed = line.replace(/^ {0,3}/, '');
  if (!trimmed.startsWith(activeFence.char.repeat(activeFence.length))) {
    return false;
  }
  let idx = 0;
  while (idx < trimmed.length && trimmed[idx] === activeFence.char) {
    idx += 1;
  }
  return trimmed.slice(idx).trim().length === 0;
}

/**
 * 截断文本以保持 evidence 精简有界且不泄露超长原文。
 * @param {string} text
 * @param {number} [maxLen]
 * @returns {string}
 */
function truncateText(text, maxLen = MAX_EVIDENCE_FRAGMENT_LENGTH) {
  const normalized = String(text).replace(/\s+/g, ' ').trim();
  if (normalized.length <= maxLen) {
    return normalized;
  }
  return `${normalized.slice(0, maxLen)}...`;
}

/**
 * 构造表头 FR 列预览文本用于 evidence。
 * @param {Array<{ value: string }>} headerCells
 * @returns {string}
 */
function formatHeaderPreview(headerCells) {
  const frLabels = headerCells.slice(1, 4).map((cell) => truncateText(cell.value, 20));
  if (headerCells.length > 4) {
    frLabels.push('...');
  }
  return frLabels.join(', ');
}

/**
 * 扫描单个文件内容中的所有 `DP \ FR` Markdown 设计矩阵并返回 findings。
 * @param {string} file
 * @param {string} content
 */
/**
 * 仅依据矩阵可见形状分类，不证明 FR/DP 的语义正确性。
 * @param {{ dpLabels: string[], frLabels: string[], rows: string[][] }} matrix
 */
export function classifyDesignMatrix({ dpLabels, frLabels, rows }) {
  const invalid = !Array.isArray(dpLabels) || !Array.isArray(frLabels) || !Array.isArray(rows)
    || rows.some((row) => !Array.isArray(row)
      || row.some((value) => !VALID_MATRIX_CELL_VALUES.has(value)));
  const ragged = !invalid && rows.some((row) => row.length !== frLabels.length);
  const square = !invalid && !ragged && dpLabels.length === frLabels.length
    && rows.length === dpLabels.length;
  const limitations = [
    '此分类仅描述静态矩阵形状，不证明 FR/DP 的业务语义、零关系证据或实际行为正确。',
  ];
  if (invalid) {
    return { status: 'invalid-format', adjustmentOrder: [], evidence: ['矩阵包含缺失行或非 X/0/? 关系值。'], limitations };
  }
  if (ragged) {
    return { status: 'invalid-format', adjustmentOrder: [], evidence: ['各矩阵行的关系单元格数量不一致。'], limitations };
  }
  if (!square) {
    return {
      status: 'non-square', adjustmentOrder: [],
      evidence: [`DP=${dpLabels.length}, FR=${frLabels.length}, rows=${rows.length}。`], limitations,
    };
  }
  if (rows.some((row) => row.includes('?'))) {
    return { status: 'unknown', adjustmentOrder: [], evidence: ['至少一个关系为 ?，无法确定三角结构。'], limitations };
  }
  const diagonalComplete = rows.every((row, index) => row[index] === 'X');
  const lower = rows.every((row, rowIndex) => row.every((value, colIndex) => colIndex <= rowIndex || value === '0'));
  const upper = rows.every((row, rowIndex) => row.every((value, colIndex) => colIndex >= rowIndex || value === '0'));
  if (diagonalComplete && lower) {
    return { status: 'lower-triangular', adjustmentOrder: [...dpLabels].reverse(), evidence: ['方阵主对角线均为 X，主对角线以上关系均为 0。'], limitations };
  }
  if (diagonalComplete && upper) {
    return { status: 'upper-triangular', adjustmentOrder: [...dpLabels], evidence: ['方阵主对角线均为 X，主对角线以下关系均为 0。'], limitations };
  }
  return {
    status: 'coupled', adjustmentOrder: [],
    evidence: [diagonalComplete ? '已知方阵不满足完整下三角或上三角形状。' : '方阵主对角线至少缺少一个 X，不能判为完整三角结构。'], limitations,
  };
}

/**
 * 扫描单个文件内容中的所有 `DP \\ FR` Markdown 设计矩阵并返回 findings。
 * @param {string} file
 * @param {string} content
 */
function scanFileDesignMatrices(file, content, matrices) {
  const findings = [];
  const lines = content.split(/\r\n|\n|\r/);
  let activeFence = null;

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];

    if (activeFence) {
      if (isFenceClose(line, activeFence)) {
        activeFence = null;
      }
      continue;
    }

    const openedFence = matchFenceOpen(line);
    if (openedFence) {
      activeFence = openedFence;
      continue;
    }

    if (i + 1 >= lines.length) {
      continue;
    }

    const headerRow = parsePipeRow(line);
    if (!headerRow) {
      continue;
    }

    const separatorRow = parsePipeRow(lines[i + 1]);
    if (!isSeparatorRow(separatorRow)) {
      continue;
    }

    // 仅识别表头首格规范化后等于 `DP \ FR` 的矩阵表；普通表跳过其数据行且不报错
    const isDesignMatrix = normalizeHeaderCorner(headerRow.cells[0].raw) === 'DP \\ FR';

    const dataRows = [];
    let nextIndex = i + 2;
    while (nextIndex < lines.length) {
      const candidateLine = lines[nextIndex];
      if (matchFenceOpen(candidateLine)) {
        break;
      }
      const parsedCandidate = parsePipeRow(candidateLine);
      if (!parsedCandidate) {
        break;
      }
      // 若紧邻行本身是下一张表的表头（其后紧跟分隔行），在此结束当前表
      if (
        nextIndex + 1 < lines.length &&
        isSeparatorRow(parsePipeRow(lines[nextIndex + 1]))
      ) {
        break;
      }
      dataRows.push({
        lineNumber: nextIndex + 1,
        parsed: parsedCandidate,
      });
      nextIndex += 1;
    }

    const headerLineNumber = i + 1;
    const separatorLineNumber = i + 2;
    i = nextIndex - 1;

    if (!isDesignMatrix) {
      continue;
    }

    const expectedColumns = headerRow.cells.length;
    const headerPreview = formatHeaderPreview(headerRow.cells);
    const dpLabels = dataRows.map(({ parsed }) => parsed.cells[0]?.value ?? '');
    const frLabels = headerRow.cells.slice(1).map((cell) => cell.value);
    const relationRows = dataRows.map(({ parsed }) => parsed.cells.slice(1).map((cell) => cell.value));
    const classification = classifyDesignMatrix({ dpLabels, frLabels, rows: relationRows });
    matrices.push({
      file,
      line: headerLineNumber,
      dpLabels,
      frLabels,
      rows: relationRows,
      classification,
      status: classification.status,
      adjustmentOrder: classification.adjustmentOrder,
      evidence: classification.evidence,
      limitations: classification.limitations,
    });

    if (expectedColumns < 2) {
      findings.push({
        ruleId: 'design-matrix-missing-fr-columns',
        file,
        line: headerLineNumber,
        column: headerRow.column,
        detail: 'DP \\ FR 设计矩阵表头缺少 FR 列（至少需要 1 列 FR）',
        suggestion: '在表头 `DP \\ FR` 后补充至少一个 FR 列（例如 `| DP \\\\ FR | FR-01 |`），并同步更新分隔行与 DP 数据行。',
        evidence: `header="${truncateText(headerRow.cells[0].value)}" columns=${expectedColumns}`,
      });
      continue;
    }

    if (separatorRow.cells.length !== expectedColumns) {
      findings.push({
        ruleId: 'design-matrix-separator-column-mismatch',
        file,
        line: separatorLineNumber,
        column: separatorRow.column,
        detail: `DP \\ FR 设计矩阵分隔行列数为 ${separatorRow.cells.length}，与表头列数 ${expectedColumns} 不一致`,
        suggestion: `调整分隔行使其包含 ${expectedColumns} 列（例如补齐或删除 \`---\` 分隔单元），与表头列数保持一致。`,
        evidence: `headers=[${headerPreview}] separatorCols=${separatorRow.cells.length} expectedCols=${expectedColumns}`,
      });
    }

    if (dataRows.length === 0) {
      findings.push({
        ruleId: 'design-matrix-missing-dp-rows',
        file,
        line: separatorLineNumber,
        column: separatorRow.column,
        detail: 'DP \\ FR 设计矩阵缺少 DP 数据行（至少需要 1 行 DP 数据）',
        suggestion: '在分隔行之后补充至少 1 行 DP 数据行，并将每个 FR 关系单元格显式填写为 `X`、`0` 或 `?`。',
        evidence: `headers=[${headerPreview}] dataRows=0`,
      });
      continue;
    }

    for (const row of dataRows) {
      const { lineNumber, parsed } = row;
      const dpLabel = truncateText(parsed.cells[0]?.value ?? '');

      if (parsed.cells.length !== expectedColumns) {
        findings.push({
          ruleId: 'design-matrix-row-column-mismatch',
          file,
          line: lineNumber,
          column: parsed.column,
          detail: `DP 数据行列数为 ${parsed.cells.length}，与表头列数 ${expectedColumns} 不一致`,
          suggestion: `将该 DP 数据行调整为 ${expectedColumns} 列（首列为 DP 标签，其余每列填写 \`X\`、\`0\` 或 \`?\`）。`,
          evidence: `dp="${dpLabel}" rowCols=${parsed.cells.length} expectedCols=${expectedColumns}`,
        });
        continue;
      }

      for (let colIdx = 1; colIdx < expectedColumns; colIdx += 1) {
        const cell = parsed.cells[colIdx];
        if (!VALID_MATRIX_CELL_VALUES.has(cell.value)) {
          const frLabel = truncateText(headerRow.cells[colIdx]?.value ?? `col-${colIdx}`);
          const displayValue = truncateText(cell.value);
          findings.push({
            ruleId: 'design-matrix-invalid-cell',
            file,
            line: lineNumber,
            column: cell.column,
            detail: `设计矩阵单元格值无效（实际为 "${displayValue}"），仅允许 X、0 或 ?`,
            suggestion: '将该单元格修改为 `X`（影响）、`0`（已确认无影响）或 `?`（证据不足），不要留空或使用其他符号。',
            evidence: `dp="${dpLabel}" fr="${frLabel}" value="${displayValue}"`,
          });
        }
      }
    }
  }

  return findings;
}

/**
 * 扫描多个文件的 `DP \ FR` Markdown 设计矩阵并返回结构与单元格格式 findings。
 * 仅校验静态 Markdown 表格结构与单元格符号（X/0/?），不评价耦合语义。
 *
 * @param {Array<{ file: string, content: string }>} files
 * @returns {Array<{
 *   ruleId: string,
 *   file: string,
 *   line: number,
 *   column: number,
 *   detail: string,
 *   suggestion: string,
 *   evidence: string
 * }>}
 */
export function scanDesignMatricesDetailed(files) {
  if (!Array.isArray(files)) {
    throw new TypeError('scanDesignMatricesDetailed expects an array of { file, content } items');
  }
  const findings = [];
  const matrices = [];
  for (const entry of files) {
    if (!entry || typeof entry.file !== 'string' || typeof entry.content !== 'string') {
      throw new TypeError('Each item passed to scanDesignMatricesDetailed must have string file and content fields');
    }
    findings.push(...scanFileDesignMatrices(entry.file, entry.content, matrices));
  }
  return { findings, matrices };
}

/**
 * 保持历史 API：只返回 findings 数组。
 * @param {Array<{ file: string, content: string }>} files
 */
export function scanDesignMatrices(files) {
  return scanDesignMatricesDetailed(files).findings;
}
