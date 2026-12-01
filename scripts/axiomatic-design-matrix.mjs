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
    hasOuterPipes: hasLeadingPipe && hasTrailingPipe,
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

function isRecognizableDataRow(row) {
  return row && (
    /^DP(?:\b|\d)/i.test(row.cells[0].value)
    || row.cells.slice(1).some((cell) => VALID_MATRIX_CELL_VALUES.has(cell.value))
  );
}

function looksLikeDamagedSeparator(row) {
  return row && !isRecognizableDataRow(row)
    && row.cells.some((cell) => /^[-:=+]+$/.test(cell.value));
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
  const hasUnknown = rows.some((row) => row.includes('?'));
  if (!square) {
    if (hasUnknown) limitations.push('矩阵含未知关系 ?，需补充证据后才能作出确定判断。');
    return {
      status: 'non-square', adjustmentOrder: [],
      evidence: [`DP=${dpLabels.length}, FR=${frLabels.length}, rows=${rows.length}。`], limitations,
    };
  }
  if (hasUnknown) {
    return { status: 'unknown', adjustmentOrder: [], evidence: ['至少一个关系为 ?，无法确定三角结构。'], limitations };
  }
  const diagonalComplete = rows.every((row, index) => row[index] === 'X');
  const hasAboveDiagonalX = rows.some((row, rowIndex) =>
    row.some((value, colIndex) => colIndex > rowIndex && value === 'X'));
  const hasBelowDiagonalX = rows.some((row, rowIndex) =>
    row.some((value, colIndex) => colIndex < rowIndex && value === 'X'));
  if (hasAboveDiagonalX && hasBelowDiagonalX) {
    const evidence = ['方阵主对角线两侧均有非对角 X 关系。'];
    if (!diagonalComplete) evidence.push('主对角线也至少缺少一个 X。');
    return { status: 'coupled', adjustmentOrder: [], evidence, limitations };
  }
  if (!diagonalComplete) {
    return { status: 'incomplete-diagonal', adjustmentOrder: [], evidence: ['方阵主对角线至少缺少一个 X，无法确认每个 DP 对应其 FR。'], limitations };
  }
  if (!hasAboveDiagonalX && !hasBelowDiagonalX) {
    return { status: 'diagonal', adjustmentOrder: [], evidence: ['方阵主对角线均为 X，其余关系均为 0，各 DP 无顺序依赖。'], limitations };
  }
  if (hasBelowDiagonalX) {
    return { status: 'lower-triangular', adjustmentOrder: [...dpLabels].reverse(), evidence: ['方阵主对角线均为 X，主对角线以上关系均为 0。'], limitations };
  }
  return { status: 'upper-triangular', adjustmentOrder: [...dpLabels], evidence: ['方阵主对角线均为 X，主对角线以下关系均为 0。'], limitations };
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

    // 仅识别表头首格规范化后等于 `DP \ FR` 的矩阵表；普通表跳过其数据行且不报错
    const isDesignMatrix = normalizeHeaderCorner(headerRow.cells[0].raw) === 'DP \\ FR';
    const separatorRow = parsePipeRow(lines[i + 1]);
    const validSeparator = isSeparatorRow(separatorRow);
    let separatorError;
    let nextIndex = i + 2;
    if (!validSeparator) {
      if (!matrices || !isDesignMatrix) continue;
      if (looksLikeDamagedSeparator(separatorRow) && !isSeparatorRow(parsePipeRow(lines[i + 2] ?? ''))) {
        separatorError = 'invalid-separator';
      } else {
        nextIndex = lines[i + 1].trim() ? i + 1 : i + 2;
        const candidate = parsePipeRow(lines[nextIndex] ?? '');
        const adjacentPipeRow = nextIndex === i + 1 && candidate?.hasOuterPipes && candidate.cells.length > 1;
        if (!adjacentPipeRow && !isRecognizableDataRow(candidate)) continue;
        separatorError = 'missing-separator';
      }
    }

    const dataRows = [];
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
        (matrices && isDesignMatrix && normalizeHeaderCorner(parsedCandidate.cells[0].raw) === 'DP \\ FR')
        || (nextIndex + 1 < lines.length && isSeparatorRow(parsePipeRow(lines[nextIndex + 1])))
      ) {
        break;
      }
      dataRows.push({
        lineNumber: nextIndex + 1,
        parsed: parsedCandidate,
      });
      nextIndex += 1;
    }

    if (separatorError === 'missing-separator' && dataRows.length === 0) continue;
    const headerLineNumber = i + 1;
    const separatorIndex = i + 1;
    const separatorLineNumber = separatorIndex + 1;
    i = nextIndex - 1;

    if (!isDesignMatrix) {
      continue;
    }

    const expectedColumns = headerRow.cells.length;
    const headerPreview = formatHeaderPreview(headerRow.cells);
    if (separatorError) {
      const detail = separatorError === 'invalid-separator' ? 'Markdown 表格分隔行格式无效' : '缺少 Markdown 表格分隔行';
      const source = truncateText(lines[separatorIndex], 64);
      findings.push({
        ruleId: `design-matrix-${separatorError}`,
        file,
        line: separatorLineNumber,
        column: separatorRow?.column ?? 1,
        detail: `DP \\ FR 设计矩阵${detail}`,
        suggestion: `在表头正下方使用 ${expectedColumns} 个由管道符分隔的 \`---\` 单元格，并保留后续 DP 数据行。`,
        evidence: `headers=[${headerPreview}] dataRows=${dataRows.length} separatorLine="${source}"`,
      });
    }

    if (matrices) {
      const dpLabels = dataRows.map(({ parsed }) => parsed.cells[0].value);
      const frLabels = headerRow.cells.slice(1).map((cell) => cell.value);
      const rows = dataRows.map(({ parsed }) => parsed.cells.slice(1).map((cell) => cell.value));
      const classification = classifyDesignMatrix({ dpLabels, frLabels, rows });
      if (!validSeparator || separatorRow.cells.length !== expectedColumns || !frLabels.length || !rows.length) {
        classification.status = 'invalid-format';
        classification.adjustmentOrder = [];
        classification.evidence = ['表头、分隔行或数据行格式有误，详见下方逐条发现。'];
      }
      matrices.push({ file, line: headerLineNumber, dpLabels, frLabels, rows, classification, ...classification });
    }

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

    if (validSeparator && separatorRow.cells.length !== expectedColumns) {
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
        column: separatorRow?.column ?? 1,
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
 * 扫描多个文件的 `DP \ FR` 设计矩阵；提供 matrices 时也恢复损坏的表体。
 */
function scanFiles(files, matrices) {
  if (!Array.isArray(files)) {
    throw new TypeError('scanDesignMatricesDetailed expects an array of { file, content } items');
  }
  const findings = [];
  for (const entry of files) {
    if (!entry || typeof entry.file !== 'string' || typeof entry.content !== 'string') {
      throw new TypeError('Each item passed to scanDesignMatricesDetailed must have string file and content fields');
    }
    findings.push(...scanFileDesignMatrices(entry.file, entry.content, matrices));
  }
  return findings;
}

export function scanDesignMatricesDetailed(files) {
  const matrices = [];
  const findings = scanFiles(files, matrices);
  return { findings, matrices };
}

/**
 * 保持历史 API：只返回 findings 数组。
 * @param {Array<{ file: string, content: string }>} files
 */
export function scanDesignMatrices(files) {
  return scanFiles(files);
}
