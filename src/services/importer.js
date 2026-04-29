import fs from 'fs/promises';
import path from 'path';
import { parse as parseCsv } from 'csv-parse/sync';
import xlsx from 'xlsx';

import { normalizeAction, sanitizeModuleName, toId } from './utils.js';

const REQUIRED_COLUMNS = ['module', 'test_name', 'step_order', 'action'];

export async function parseInputFile(filePath, originalName) {
  const ext = path.extname(originalName || filePath).toLowerCase();
  const rawRows = ext === '.xlsx' || ext === '.xls'
    ? readWorkbook(filePath)
    : await readCsv(filePath);

  const { modules, errors, rowCount } = normalizeRows(rawRows);
  if (!modules.length)
    throw new Error(`No valid test rows found. ${errors.length ? `Errors: ${errors.join(' | ')}` : ''}`.trim());

  return {
    id: toId('dataset'),
    name: originalName,
    rowCount,
    createdAt: new Date().toISOString(),
    modules,
    errors,
  };
}

async function readCsv(filePath) {
  const content = await fs.readFile(filePath, 'utf-8');
  return parseCsv(content, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
}

function readWorkbook(filePath) {
  const workbook = xlsx.readFile(filePath, { cellDates: false });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName)
    return [];
  return xlsx.utils.sheet_to_json(workbook.Sheets[firstSheetName], { defval: '' });
}

function normalizeRows(rows) {
  const errors = [];
  const normalized = [];

  rows.forEach((rawRow, index) => {
    const row = normalizeKeys(rawRow);
    const rowNumber = index + 2;

    const missingColumns = REQUIRED_COLUMNS.filter(column => !row[column]);
    if (missingColumns.length) {
      errors.push(`Row ${rowNumber}: missing ${missingColumns.join(', ')}`);
      return;
    }

    normalized.push({
      sourceRow: rowNumber,
      module: sanitizeModuleName(row.module),
      moduleLabel: String(row.module).trim(),
      testName: String(row.test_name).trim(),
      testCaseId: resolveTestCaseId(row, rowNumber),
      stepOrder: toStepOrder(row.step_order, rowNumber),
      action: normalizeAction(row.action),
      target: String(row.target || '').trim(),
      value: String(row.value || '').trim(),
      expected: String(row.expected || '').trim(),
      url: String(row.url || '').trim(),
      notes: String(row.notes || '').trim(),
    });
  });

  const sorted = normalized.sort((a, b) => {
    if (a.module !== b.module)
      return a.module.localeCompare(b.module);
    if (a.testCaseId !== b.testCaseId)
      return a.testCaseId.localeCompare(b.testCaseId);
    return a.stepOrder - b.stepOrder;
  });

  const groupedModules = new Map();
  for (const row of sorted) {
    if (!groupedModules.has(row.module)) {
      groupedModules.set(row.module, {
        name: row.module,
        label: row.moduleLabel,
        testCases: new Map(),
      });
    }
    const module = groupedModules.get(row.module);
    if (!module.testCases.has(row.testCaseId)) {
      module.testCases.set(row.testCaseId, {
        id: row.testCaseId,
        name: row.testName,
        steps: [],
      });
    }
    module.testCases.get(row.testCaseId).steps.push({
      sourceRow: row.sourceRow,
      order: row.stepOrder,
      action: row.action,
      target: row.target,
      value: row.value,
      expected: row.expected,
      url: row.url,
      notes: row.notes,
    });
  }

  const modules = [...groupedModules.values()].map(module => ({
    name: module.name,
    label: module.label,
    testCases: [...module.testCases.values()],
  }));

  return {
    modules,
    errors,
    rowCount: rows.length,
  };
}

function normalizeKeys(row) {
  const normalized = {};
  for (const [key, value] of Object.entries(row)) {
    const normalizedKey = String(key).trim().toLowerCase().replace(/\s+/g, '_');
    normalized[normalizedKey] = value;
  }
  return normalized;
}

function resolveTestCaseId(row, rowNumber) {
  const explicit = String(row.test_case_id || '').trim();
  if (explicit)
    return explicit;

  const moduleKey = sanitizeModuleName(row.module);
  const testNameKey = sanitizeModuleName(row.test_name);
  if (!testNameKey)
    return `tc_${rowNumber}`;
  return `${moduleKey}_${testNameKey}`;
}

function toStepOrder(value, rowNumber) {
  const parsed = Number(value);
  if (Number.isFinite(parsed))
    return parsed;
  return rowNumber;
}
