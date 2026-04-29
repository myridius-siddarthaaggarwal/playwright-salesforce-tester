import path from 'path';

import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';

const REPO_ROOT = path.resolve(process.cwd(), '../..');
const MCP_CLI_PATH = path.join(REPO_ROOT, 'cli.js');

export async function withMcpClient(fn) {
  const client = new Client({ name: 'salesforce-mcp-tester', version: '0.1.0' });
  const args = [MCP_CLI_PATH];

  if (process.env.SF_HEADLESS !== 'false')
    args.push('--headless');

  if (process.env.SF_BROWSER)
    args.push(`--browser=${process.env.SF_BROWSER}`);

  const transport = new StdioClientTransport({
    command: 'node',
    args,
    cwd: REPO_ROOT,
    stderr: 'pipe',
    env: {
      ...process.env,
      DEBUG_COLORS: '0',
      DEBUG_HIDE_DATE: '1',
    },
  });

  await client.connect(transport);
  await client.ping();

  try {
    return await fn(client);
  } finally {
    await client.close();
  }
}

export async function callToolAndParse(client, toolName, toolArguments) {
  const response = await client.callTool({
    name: toolName,
    arguments: toolArguments,
  });

  const text = response?.content?.[0]?.text || '';
  const sections = parseSections(text);
  const code = unwrapCodeFence(sections.get('Ran Playwright code'));

  return {
    isError: !!response?.isError,
    code,
    rawText: text,
    sections,
  };
}

function parseSections(text) {
  const sections = new Map();
  const chunks = String(text).split(/^### /m).slice(1);

  for (const chunk of chunks) {
    const newLineIndex = chunk.indexOf('\n');
    if (newLineIndex < 0)
      continue;
    const name = chunk.slice(0, newLineIndex).trim();
    const value = chunk.slice(newLineIndex + 1).trim();
    sections.set(name, value);
  }

  return sections;
}

function unwrapCodeFence(codeSection) {
  if (!codeSection)
    return '';
  return String(codeSection)
    .replace(/^```(?:js|javascript)?\n/, '')
    .replace(/\n```$/, '')
    .trim();
}
