import fs from 'fs/promises';
import path from 'path';

import { callToolAndParse, withMcpClient } from './mcpClient.js';
import { toMcpTool, toPlaywrightLine } from './stepMapper.js';

const GENERATED_TESTS_DIR = path.resolve(process.cwd(), 'generated-tests');

export async function generateModuleScripts(dataset, options = {}) {
  const mode = options.mode || 'review';
  const generated = [];

  for (const module of dataset.modules) {
    const source = await generateModuleSource(module, {
      useMcp: true,
    });

    const moduleFile = path.join(GENERATED_TESTS_DIR, `${module.name}.spec.ts`);
    await fs.writeFile(moduleFile, source, 'utf-8');

    generated.push({
      module: module.name,
      label: module.label,
      filePath: moduleFile,
      testCaseCount: module.testCases.length,
      mode,
    });
  }

  return generated;
}

async function generateModuleSource(module, options) {
  let mcpCodesByKey = new Map();
  if (options.useMcp) {
    try {
      mcpCodesByKey = await collectMcpCode(module);
    } catch (error) {
      mcpCodesByKey = new Map();
    }
  }

  const blocks = module.testCases.map(testCase => {
    const lines = [];
    lines.push(`test('${escapeSingle(testCase.name)} @module:${module.name}', async ({ page }) => {`);

    for (const step of testCase.steps) {
      const key = `${testCase.id}:${step.order}`;
      const mcpCode = mcpCodesByKey.get(key);
      const line = mcpCode || toPlaywrightLine(step);
      lines.push(`  ${line}`);

      if (step.expected && !mcpCode)
        lines.push(`  await expect(page.getByText(${JSON.stringify(step.expected)})).toBeVisible();`);
    }

    lines.push('});');
    return lines.join('\n');
  });

  return [
    "import { test, expect } from '@playwright/test';",
    '',
    `test.describe('${escapeSingle(module.label)} module', () => {`,
    ...blocks.map(block => indent(block, 2)),
    '});',
    '',
  ].join('\n');
}

async function collectMcpCode(module) {
  return withMcpClient(async client => {
    const codeByStep = new Map();

    if (process.env.SF_LOGIN_URL) {
      await callToolAndParse(client, 'browser_navigate', {
        url: process.env.SF_LOGIN_URL,
      });

      if (process.env.SF_USERNAME) {
        await callToolAndParse(client, 'browser_type', {
          element: 'Username input',
          text: process.env.SF_USERNAME,
          submit: false,
        });
      }

      if (process.env.SF_PASSWORD) {
        await callToolAndParse(client, 'browser_type', {
          element: 'Password input',
          text: process.env.SF_PASSWORD,
          submit: false,
        });
      }

      await callToolAndParse(client, 'browser_click', {
        element: 'Log In button',
      });
    }

    for (const testCase of module.testCases) {
      for (const step of testCase.steps) {
        const mapped = toMcpTool(step);
        if (!mapped)
          continue;

        const result = await callToolAndParse(client, mapped.name, mapped.arguments);
        if (!result.isError && result.code)
          codeByStep.set(`${testCase.id}:${step.order}`, result.code);
      }
    }

    return codeByStep;
  });
}

function indent(block, spaces) {
  const prefix = ' '.repeat(spaces);
  return block
    .split('\n')
    .map(line => `${prefix}${line}`)
    .join('\n');
}

function escapeSingle(value) {
  return String(value || '').replace(/'/g, "\\'");
}
